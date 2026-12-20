"""Streaming PCM adapter for Doubao Speech 1.3.0."""

import asyncio
import gzip
import json
import struct
import uuid

import aiohttp

from custom_components.doubao_speech import api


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
                        raise api.DoubaoError("Invalid WAV header")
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
        raise api.DoubaoError("Empty or truncated audio")
    yield bytes(buf), True


def quiet(block):
    # Signed 16-bit PCM, only near-silence (RMS below about -54 dBFS).
    samples = memoryview(block).cast("h")
    return sum(v * v for v in samples) < len(samples) * 64 * 64


async def recognize_stream(session, api_key, resource_id, stream, rate):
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

    async with asyncio.timeout(45):
        async with session.ws_connect(api.STT_API_URL, headers=headers) as ws:
            await ws.send_bytes(
                api._asr_frame(
                    api._asr_header(
                        api._ASR_M_FULL_REQ,
                        api._ASR_F_NONE,
                        api._ASR_S_JSON,
                        api._ASR_C_GZIP,
                    ),
                    gzip.compress(json.dumps(cfg).encode()),
                )
            )
            sent_last = False

            async def send():
                nonlocal sent_last
                silent_bytes = 0
                async for block, last in packets(stream, rate // 10 * 2):
                    if silent_bytes is not None:
                        if not quiet(block):
                            silent_bytes = None
                        else:
                            silent_bytes += len(block)
                            if silent_bytes >= rate * 2 * 8:
                                raise api.DoubaoError("Initial silence")
                    flags = api._ASR_F_LAST if last else api._ASR_F_NONE
                    sent_last = last
                    await ws.send_bytes(
                        api._asr_frame(
                            api._asr_header(
                                api._ASR_M_AUDIO,
                                flags,
                                api._ASR_S_NONE,
                                api._ASR_C_GZIP,
                            ),
                            gzip.compress(block),
                        )
                    )

            async def receive():
                while True:
                    msg = await ws.receive()
                    if msg.type != aiohttp.WSMsgType.BINARY:
                        raise api.DoubaoError("ASR closed without final frame")
                    try:
                        kind, data, last = api._asr_parse(msg.data)
                        if kind == "error":
                            api._raise_for_error(data, last)
                        if last:
                            if not sent_last:
                                raise api.DoubaoError("Premature ASR final frame")
                            text = (data.get("result") or {}).get("text")
                            if not isinstance(text, str) or not text.strip():
                                raise api.DoubaoError("Empty final transcript")
                            return text.strip()
                    except (
                        IndexError,
                        ValueError,
                        AttributeError,
                        struct.error,
                        OSError,
                        EOFError,
                    ) as err:
                        raise api.DoubaoError("Invalid ASR response") from err

            jobs = [asyncio.create_task(send()), asyncio.create_task(receive())]
            try:
                _, text = await asyncio.gather(*jobs)
                return text
            finally:
                for task in jobs:
                    task.cancel()
                await asyncio.gather(*jobs, return_exceptions=True)
