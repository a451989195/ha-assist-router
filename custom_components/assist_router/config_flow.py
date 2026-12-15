import probatio
from homeassistant.config_entries import ConfigFlow
from . import DOMAIN, provider


class RouterFlow(ConfigFlow, domain=DOMAIN):
    VERSION = 1

    async def async_step_user(self, user_input=None):
        await self.async_set_unique_id(DOMAIN)
        self._abort_if_unique_id_configured()
        source = provider(self.hass)
        if source is None:
            return self.async_abort(reason="provider")
        if user_input is not None:
            return self.async_create_entry(
                title="Assist Router",
                data={"source": source.entry_id, "search": user_input["search"]},
            )
        return self.async_show_form(
            step_id="user",
            data_schema=probatio.Schema(
                {probatio.Required("search", default=False): bool}
            ),
        )
