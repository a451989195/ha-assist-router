"""Self-contained streaming PCM client for Volcengine Doubao V3 binary ASR."""

import asyncio
import gzip
import json
import logging
import struct
from time import monotonic
import uuid

import aiohttp

_LOGGER = logging.getLogger(__name__)

STT_API_URL = "wss://openspeech.bytedance.com/api/v3/sauc/bigmodel"

# Binary frame header: [ver<<4|hdrsize, msgtype<<4|flags, serial<<4|compress, 0x00]
_ASR_PROTO_VER = 0b0001
_ASR_HDR_SIZE = 0b0001
_ASR_M_FULL_REQ = 0b0001
_ASR_M_AUDIO = 0b0010
_ASR_M_ERROR = 0b1111
_ASR_F_NONE = 0b0000
_ASR_F_LAST = 0b0010
_ASR_S_NONE = 0b0000
_ASR_S_JSON = 0b0001
_ASR_C_GZIP = 0b0001

_KNOWN_REASONS = {
    "Invalid WAV header": "invalid_wav",
    "Empty or truncated audio": "missing_or_truncated_audio",
    "ASR closed without final frame": "closed_before_final",
    "Premature ASR final frame": "early_final",
    "Initial silence": "initial_silence",
    "Empty final transcript": "empty_transcript",
    "Invalid ASR response": "invalid_response",
    "Provider error": "provider_error",
}


class StreamError(Exception):
    """Protocol or stream error raised by the local ASR adapter."""


def _asr_header(mtype: int, flags: int, serial: int, compress: int) -> bytes:
    return bytes(
        [
            (_ASR_PROTO_VER << 4) | _ASR_HDR_SIZE,
            (mtype << 4) | flags,
            (serial << 4) | compress,
            0x00,
        ]
    )


def _asr_frame(header: bytes, payload: bytes) -> bytes:
    return header + struct.pack(">I", len(payload)) + payload


def _asr_parse(data: bytes):
    """Parse one server frame -> ('resp', json, is_last) | ('error', code, msg)."""
    if len(data) < 4:
        raise ValueError("Short ASR frame")
    mtype = (data[1] >> 4) & 0x0F
    flags = data[1] & 0x0F
    serial = (data[2] >> 4) & 0x0F
    compress = data[2] & 0x0F
    off = (data[0] & 0x0F) * 4
    if off < 4 or off > len(data):
        raise ValueError("Invalid ASR header size")
    if mtype == _ASR_M_ERROR:
        if off + 8 > len(data):
            raise ValueError("Short ASR error frame")
        code = struct.unpack(">I", data[off : off + 4])[0]
        off += 4
        size = struct.unpack(">I", data[off : off + 4])[0]
        off += 4
        if off + size > len(data):
            raise ValueError("Truncated ASR error payload")
        return ("error", code, data[off : off + size].decode("utf-8", "ignore"))
    if flags & 0b0001:  # has sequence number
        off += 4
    if off + 4 > len(data):
        raise ValueError("Short ASR payload header")
    size = struct.unpack(">I", data[off : off + 4])[0]
    off += 4
    if off + size > len(data):
        raise ValueError("Truncated ASR payload")
    payload = data[off : off + size]
    if compress == _ASR_C_GZIP and payload:
        payload = gzip.decompress(payload)
    obj = (
        json.loads(payload.decode("utf-8"))
        if serial == _ASR_S_JSON and payload
        else {}
    )
    return ("resp", obj, bool(flags & 0b0010))


def error_reason(error):
    return _KNOWN_REASONS.get(str(error), type(error).__name__)


async def packets(stream, size):
    """Keep one packet to mark the actual final audio frame."""
    buf = bytearray()
    header = True
    remaining = None
    async for block in stream:
        buf.extend(block)
        if header:
            if len(buf) < 12:
                continue
            if buf[:4] == b"RIFF" and buf[8:12] == b"WAVE":
                offset = 12
                while offset + 8 <= len(buf):
                    count = int.from_bytes(buf[offset + 4 : offset + 8], "little")
                    if buf[offset : offset + 4] == b"data":
                        del buf[: offset + 8]
                        remaining = count if count not in (0, 0xFFFFFFFF) else None
                        break
                    offset += 8 + count + (count & 1)
                else:
                    if len(buf) > 65536:
                        raise StreamError("Invalid WAV header")
                    continue
            header = False
        if remaining is not None:
            del buf[remaining:]
        while len(buf) > size:
            yield bytes(buf[:size]), False
            del buf[:size]
            if remaining is not None:
                remaining -= size
    if (
        not buf
        or header
        or len(buf) % 2
        or (remaining is not None and len(buf) != remaining)
    ):
        raise StreamError("Empty or truncated audio")
    yield bytes(buf), True


def quiet(block):
    # Signed 16-bit PCM, only near-silence (RMS below about -54 dBFS).
    samples = memoryview(block).cast("h")
    return sum(v * v for v in samples) < len(samples) * 64 * 64


def _log_diagnostics(diag):
    code_suffix = (
        f" error_code={diag['error_code']}"
        if isinstance(diag.get("error_code"), int)
        else ""
    )
    outcome = diag["outcome"]
    message = (
        "Live ASR stats outcome=%s bytes=%d non_silent=%s ws_connect_ms=%s last_to_result_ms=%s%s"
    )
    args = (
        outcome,
        diag["bytes"],
        diag["non_silent"],
        diag["ws_connect_ms"],
        diag["last_to_result_ms"],
        code_suffix,
    )
    if outcome in ("ok", "initial_silence", "empty_transcript", "cancelled"):
        _LOGGER.info(message, *args)
    else:
        _LOGGER.warning(message, *args)


async def recognize_stream(session, api_key, resource_id, stream, rate, stats=None):
    cid = str(uuid.uuid4())
    headers = {
        "X-Api-Key": api_key,
        "X-Api-Resource-Id": resource_id,
        "X-Api-Connect-Id": cid,
        "X-Api-Request-Id": cid,
        "X-Api-Sequence": "-1",
    }
    cfg = {
        "user": {"uid": "home-assistant"},
        "audio": {
            "format": "pcm",
            "codec": "raw",
            "rate": rate,
            "bits": 16,
            "channel": 1,
        },
        "request": {
            "model_name": "bigmodel",
            "enable_itn": True,
            "enable_punc": True,
            "result_type": "full",
            "show_utterances": True,
        },
    }
    diag = {
        "outcome": "unknown",
        "bytes": 0,
        "non_silent": False,
        "ws_connect_ms": None,
        "last_to_result_ms": None,
        "error_code": None,
    }
    t_start = monotonic()
    t_last_sent = None
    try:
        async with asyncio.timeout(45):
            async with session.ws_connect(STT_API_URL, headers=headers) as ws:
                diag["ws_connect_ms"] = round((monotonic() - t_start) * 1000)
                await ws.send_bytes(
                    _asr_frame(
                        _asr_header(
                            _ASR_M_FULL_REQ,
                            _ASR_F_NONE,
                            _ASR_S_JSON,
                            _ASR_C_GZIP,
                        ),
                        gzip.compress(json.dumps(cfg).encode()),
                    )
                )
                sent_last = False

                async def send():
                    nonlocal sent_last, t_last_sent
                    silent_bytes = 0
                    async for block, last in packets(stream, rate // 10 * 2):
                        diag["bytes"] += len(block)
                        if not diag["non_silent"]:
                            if not quiet(block):
                                diag["non_silent"] = True
                                silent_bytes = None
                            else:
                                silent_bytes += len(block)
                                if silent_bytes >= rate * 2 * 8:
                                    raise StreamError("Initial silence")
                        flags = _ASR_F_LAST if last else _ASR_F_NONE
                        sent_last = last
                        if last:
                            t_last_sent = monotonic()
                        await ws.send_bytes(
                            _asr_frame(
                                _asr_header(
                                    _ASR_M_AUDIO,
                                    flags,
                                    _ASR_S_NONE,
                                    _ASR_C_GZIP,
                                ),
                                gzip.compress(block),
                            )
                        )

                async def receive():
                    while True:
                        msg = await ws.receive()
                        if msg.type != aiohttp.WSMsgType.BINARY:
                            raise StreamError("ASR closed without final frame")
                        try:
                            kind, data, last = _asr_parse(msg.data)
                            if kind == "error":
                                if isinstance(data, int):
                                    diag["error_code"] = data
                                raise StreamError("Provider error")
                            if last:
                                if not sent_last:
                                    raise StreamError("Premature ASR final frame")
                                if t_last_sent is not None:
                                    diag["last_to_result_ms"] = round(
                                        (monotonic() - t_last_sent) * 1000
                                    )
                                text = (data.get("result") or {}).get("text")
                                if not isinstance(text, str) or not text.strip():
                                    raise StreamError("Empty final transcript")
                                return text.strip()
                        except (
                            IndexError,
                            ValueError,
                            AttributeError,
                            struct.error,
                            OSError,
                            EOFError,
                        ) as err:
                            raise StreamError("Invalid ASR response") from err

                jobs = [asyncio.create_task(send()), asyncio.create_task(receive())]
                try:
                    _, text = await asyncio.gather(*jobs)
                    diag["outcome"] = "ok"
                    return text
                finally:
                    for task in jobs:
                        task.cancel()
                    await asyncio.gather(*jobs, return_exceptions=True)
    except asyncio.CancelledError:
        diag["outcome"] = "cancelled"
        raise
    except Exception as err:
        diag["outcome"] = error_reason(err)
        raise
    finally:
        if isinstance(stats, dict):
            stats.update(diag)
        _log_diagnostics(diag)
