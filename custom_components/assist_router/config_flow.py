import probatio
from homeassistant.config_entries import ConfigFlow, OptionsFlow
from homeassistant.core import callback
from homeassistant.helpers.selector import (
    TextSelector,
    TextSelectorConfig,
    TextSelectorType,
)
from . import DOMAIN, provider


class RouterFlow(ConfigFlow, domain=DOMAIN):
    VERSION = 1

    @staticmethod
    @callback
    def async_get_options_flow(config_entry):
        return RouterOptions()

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


class RouterOptions(OptionsFlow):
    async def async_step_init(self, user_input=None):
        if user_input is not None:
            return self.async_create_entry(title="", data=user_input)
        defaults = {**self.config_entry.data, **self.config_entry.options}
        return self.async_show_form(
            step_id="init",
            data_schema=probatio.Schema(
                {
                    probatio.Required(name, default=defaults.get(name, False)): bool
                    for name in (
                        "search",
                        "auto_search",
                        "streaming",
                        "model_first",
                        "use_openai",
                        "continuous",
                        "direct_lights",
                        "autonomous",
                        "fuzzy_direct",
                        "open_meteo",
                        "weather_card",
                        "qweather_enabled",
                    )
                }
                | {
                    probatio.Optional(
                        "qweather_credentials",
                        default=defaults.get("qweather_credentials", ""),
                    ): TextSelector(TextSelectorConfig(type=TextSelectorType.PASSWORD)),
                    probatio.Optional(
                        "preload_city", default=defaults.get("preload_city", "")
                    ): str,
                    probatio.Optional(
                        "home_city", default=defaults.get("home_city", "")
                    ): str,
                }
            ),
        )
