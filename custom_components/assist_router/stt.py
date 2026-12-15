"""Optional second engine for installations with Doubao Speech 1.3.0."""

import logging
from importlib import import_module

from aiohttp import ClientError
from homeassistant.components.stt import SpeechResult, SpeechResultState
from homeassistant.helpers.aiohttp_client import async_get_clientsession

_LOGGER = logging.getLogger(__name__)


async def async_setup_entry(hass, entry, async_add_entities):
    if not entry.options.get("streaming", False):
        return
    sources = hass.config_entries.async_entries("doubao_speech")
    if len(sources) != 1:
        _LOGGER.warning("Streaming requires a single Doubao Speech entry")
        return
    vendor = await hass.async_add_executor_job(
        import_module, "custom_components.doubao_speech.stt"
    )
    streaming = await hass.async_add_executor_job(
        import_module, __package__ + ".streaming"
    )

    class StreamingSTT(vendor.DoubaoSTTEntity):
        def __init__(self):
            super().__init__(hass, sources[0])
            self._attr_name = "Doubao Live ASR"
            self._attr_unique_id = f"{entry.entry_id}_live_asr"

        async def async_process_audio_stream(self, metadata, stream):
            if sources[0] not in hass.config_entries.async_entries("doubao_speech"):
                return SpeechResult("", SpeechResultState.ERROR)
            try:
                text = await streaming.recognize_stream(
                    async_get_clientsession(hass),
                    self._api_key,
                    self._resource_id,
                    stream,
                    int(metadata.sample_rate or 16000),
                )
            except (
                streaming.api.DoubaoError,
                ClientError,
                TimeoutError,
                OSError,
            ) as err:
                _LOGGER.warning("Live recognition failed (%s)", type(err).__name__)
                return SpeechResult("", SpeechResultState.ERROR)
            return SpeechResult(text, SpeechResultState.SUCCESS)

    async_add_entities([StreamingSTT()])
