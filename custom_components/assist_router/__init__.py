"""Chinese Assist router."""

from urllib.parse import urlsplit

DOMAIN = "assist_router"


def provider(hass):
    entries = [
        e
        for e in hass.config_entries.async_entries("litellm")
        if urlsplit(e.data.get("url") or "").netloc == "api.deepseek.com"
        and e.data["url"].startswith("https://")
        and e.data.get("api_key")
    ]
    return entries[0] if len(entries) == 1 else None


async def _reload(hass, entry):
    await hass.config_entries.async_reload(entry.entry_id)


async def async_setup(hass, config):
    from pathlib import Path
    from homeassistant.components.http import StaticPathConfig

    await hass.http.async_register_static_paths(
        [
            StaticPathConfig(
                f"/assist_router/{name}", str(Path(__file__).with_name(name)), False
            )
            for name in ("sky.js", "lake.js", "lake.jpg")
        ]
    )
    return True


async def async_setup_entry(hass, entry):
    from types import SimpleNamespace
    from homeassistant.util import dt

    entry.runtime_data = SimpleNamespace(
        hass=hass,
        forecasts={},
        weather_tasks={},
        local_now=dt.now,
        qweather_credentials=entry.options.get("qweather_credentials")
        if entry.options.get("qweather_enabled")
        else None,
    )
    entry.async_on_unload(entry.add_update_listener(_reload))
    await hass.config_entries.async_forward_entry_setups(
        entry, ["conversation", "stt", "weather"]
    )
    return True


async def async_unload_entry(hass, entry):
    return await hass.config_entries.async_unload_platforms(
        entry, ["conversation", "stt", "weather"]
    )
