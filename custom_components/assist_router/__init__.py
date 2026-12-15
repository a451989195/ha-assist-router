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


async def async_setup_entry(hass, entry):
    await hass.config_entries.async_forward_entry_setups(entry, ["conversation"])
    return True


async def async_unload_entry(hass, entry):
    return await hass.config_entries.async_unload_platforms(entry, ["conversation"])
