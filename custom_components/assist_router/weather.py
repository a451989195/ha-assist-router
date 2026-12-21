"""Open-Meteo daily weather shared with the voice assistant."""

import asyncio
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

from homeassistant.components.weather import WeatherEntity, WeatherEntityFeature
from homeassistant.const import UnitOfTemperature, UnitOfPrecipitationDepth

from . import meteo

SCAN_INTERVAL = timedelta(minutes=10)

CONDITIONS = {
    "晴": "sunny",
    "大部晴朗": "partlycloudy",
    "多云": "partlycloudy",
    "阴": "cloudy",
    "雾": "fog",
    "毛毛雨": "rainy",
    "小雨": "rainy",
    "中雨": "rainy",
    "大雨": "pouring",
    "冻雨": "snowy-rainy",
    "雨夹雪": "snowy-rainy",
    "降雪": "snowy",
    "阵雨": "rainy",
    "阵雪": "snowy",
    "雷雨": "lightning-rainy",
    "雷雨伴冰雹": "hail",
}


async def async_setup_entry(hass, entry, async_add_entities):
    options = {**entry.data, **entry.options}
    city = options.get("home_city", "").strip().removesuffix("市")
    if (
        not options.get("weather_card")
        or not options.get("open_meteo")
        or not meteo.valid_city(city)
    ):
        return
    extra = options.get("preload_city", "").strip().removesuffix("市")
    async_add_entities([CityWeather(entry, city, extra)], True)


class CityWeather(WeatherEntity):
    _attr_supported_features = (
        WeatherEntityFeature.FORECAST_DAILY | WeatherEntityFeature.FORECAST_HOURLY
    )
    _attr_native_temperature_unit = UnitOfTemperature.CELSIUS
    _attr_native_precipitation_unit = UnitOfPrecipitationDepth.MILLIMETERS
    _attr_attribution = "Weather by Open-Meteo, locations by GeoNames (CC BY 4.0)"

    def __init__(self, entry, city, extra):
        super().__init__()
        self._attr_unique_id = entry.entry_id + "_city"
        self._attr_name = "Open-Meteo " + city
        self.store = entry.runtime_data
        self.cities = [city]
        if extra != city and meteo.valid_city(extra):
            self.cities.append(extra)
        self.data = None

    async def async_update(self):
        results = await asyncio.gather(
            *(meteo.preload(self.store, c) for c in self.cities)
        )
        self.data = results[0]
        self._attr_available = bool(self.data)
        if self.data:
            source = self.data.get("source", "Open-Meteo")
            attributions = self.data.get("attributions", [])
            self._attr_extra_state_attributes = dict(
                weather_source=source, weather_attributions=attributions
            )
            self._attr_attribution = (
                ", ".join([source, *attributions])
                if source == "和风天气"
                else "Weather by Open-Meteo, locations by GeoNames (CC BY 4.0)"
            )
            self._attr_native_temperature = self.data["temperature"]
            self._attr_condition = CONDITIONS.get(self.data["current"])
            if self._attr_condition == "sunny" and not self.data.get("is_day", True):
                self._attr_condition = "clear-night"
        if self.entity_id:
            await self.async_update_listeners(("daily", "hourly"))

    async def async_forecast_daily(self):
        if not self.data:
            return None
        zone = ZoneInfo(self.data["timezone"])
        return [
            dict(
                datetime=datetime.fromisoformat(day)
                .replace(tzinfo=zone, hour=12)
                .isoformat(),
                condition=CONDITIONS.get(row["condition"]),
                native_temperature=row["temperature"],
                native_templow=row["templow"],
                native_precipitation=row["precipitation_mm"],
                precipitation_probability=row["precipitation_probability_pct"],
            )
            for day, row in self.data["daily"].items()
        ]

    async def async_forecast_hourly(self):
        if not self.data:
            return None
        zone = ZoneInfo(self.data["timezone"])
        return [
            dict(
                datetime=datetime.fromisoformat(row["time"])
                .replace(tzinfo=zone)
                .isoformat(),
                condition="clear-night"
                if not row["is_day"] and row["condition"] == "晴"
                else CONDITIONS.get(row["condition"]),
                native_temperature=row["temperature"],
                precipitation_probability=row["probability"],
            )
            for row in self.data.get("hourly", [])
        ]
