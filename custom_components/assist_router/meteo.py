"""City forecasts for voice conversations. No household location or entity data."""

import asyncio
from datetime import date, timedelta
import logging
import re
from time import monotonic

from aiohttp import ClientError
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .semantic import search_allowed, NO_SEARCH
from .rules import clean
from . import qweather

_LOGGER = logging.getLogger(__name__)

DISPATCH = """
天气、雨雪、洗车、晾晒、带伞及天气后的明天呢、来一周怎么样等连续追问统一返回 {"kind":"weather","city":"","query":"明天天气预报","live":false,"day":1}。
day 仅用于简单单日天气概览，今天0、明天1、后天2，日期追问和换城市延用所问日期。其他情况包括当前实况、周报、降雨专题、出行和详细问题填 null。
city 填公开城市名，不带省或区县。新话题未指定城市留空，天气追问沿用最近一次回答的城市。
query 为可单独理解的公开天气问题，补全日期和天气需求，不含地点、个人信息或历史原文。
例如先问明天杭州天气，再问后天呢，仍查杭州后天。接着问上海呢，查上海后天。再问未来一周或周末适合出游吗，沿用上海并更新时段。
台风路径、气象预警、实时灾情、预报范围外的天气或明确要求搜索用 live=true。普通预报和生活建议用 false。
"""

FORECAST = """根据本轮 JSON 的天气数据用中文答复。结尾简短说明 source 字段中的天气来源。开头说城市，说明日期，优先本轮数据，不能沿用上次的数值。
today 是当地日期。明天为第二行，后天为第三行。仅用本轮数据，逐日最低最高不要颠倒，降雨概率与降水量分开。
只回答所问时段，单日绝不补充一周。仅问周报时概括七天温度和降雨趋势。只有问周末出行才给周末建议。"""


def condition(code):
    for codes, word in (
        ((0,), "晴"),
        ((1,), "大部晴朗"),
        ((2,), "多云"),
        ((3,), "阴"),
        ((45, 48), "雾"),
        ((51, 53, 55), "毛毛雨"),
        ((56, 57, 66, 67), "冻雨"),
        ((61,), "小雨"),
        ((63,), "中雨"),
        ((65,), "大雨"),
        ((71, 73, 75, 77), "降雪"),
        ((80, 81, 82), "阵雨"),
        ((85, 86), "阵雪"),
        ((95,), "雷雨"),
        ((96, 99), "雷雨伴冰雹"),
    ):
        if code in codes:
            return word
    return "天气现象未知"


async def fetch(session, url, **params):
    async with session.get(url, params=params, allow_redirects=False) as response:
        if response.status != 200:
            raise ValueError("forecast unavailable")
        return await response.json()


async def read(hass, city, credentials=None):
    session = async_get_clientsession(hass)
    # Public city centres from GeoNames via Open-Meteo (not HA locations).
    place = {
        "杭州": {
            "latitude": 30.29365,
            "longitude": 120.16142,
            "timezone": "Asia/Shanghai",
        },
        "上海": {
            "latitude": 31.22222,
            "longitude": 121.45806,
            "timezone": "Asia/Shanghai",
        },
        "玉环": {
            "latitude": 28.13304,
            "longitude": 121.22657,
            "timezone": "Asia/Shanghai",
        },
    }.get(city)
    if not place:
        places = await fetch(
            session,
            "https://geocoding-api.open-meteo.com/v1/search",
            name=city,
            language="zh",
            count=10,
        )
        place = next(
            (
                p
                for p in places.get("results", [])
                if p["name"].removesuffix("市") == city
                and p["feature_code"].startswith("PPL")
            ),
            None,
        )
        if not place:
            raise ValueError("city not found")
    if credentials:
        try:
            async with asyncio.timeout(5):
                return await qweather.read(session, city, place, credentials)
        except (
            TimeoutError,
            ClientError,
            OSError,
            ValueError,
            KeyError,
            TypeError,
            IndexError,
            AttributeError,
            ImportError,
        ) as exc:
            _LOGGER.warning(
                "QWeather unavailable, using Open-Meteo (%s)", type(exc).__name__
            )
    data = await fetch(
        session,
        "https://api.open-meteo.com/v1/forecast",
        latitude=place["latitude"],
        longitude=place["longitude"],
        timezone="auto",
        forecast_days=7,
        current="temperature_2m,weather_code,is_day",
        hourly="temperature_2m,weather_code,is_day,precipitation_probability",
        daily="weather_code,temperature_2m_min,temperature_2m_max,precipitation_sum,precipitation_probability_max",
    )
    rows = data["daily"]
    today = date.fromisoformat(data["current"]["time"][:10])
    days = {}
    for i in range(7):
        day = str(today + timedelta(days=i))
        low, high = rows["temperature_2m_min"][i], rows["temperature_2m_max"][i]
        if rows["time"][i] != day or low is None or high is None or low > high:
            raise ValueError("invalid daily forecast")
        days[day] = dict(
            condition=condition(rows["weather_code"][i]),
            templow=low,
            temperature=high,
            precipitation_mm=rows["precipitation_sum"][i],
            precipitation_probability_pct=rows["precipitation_probability_max"][i],
        )
    hourly = data.get("hourly", {})
    hours = []
    for stamp, temp, code, daylight, chance in zip(
        *(
            hourly.get(k, [])
            for k in (
                "time",
                "temperature_2m",
                "weather_code",
                "is_day",
                "precipitation_probability",
            )
        )
    ):
        if stamp > data["current"]["time"] and temp is not None:
            hours.append(
                dict(
                    time=stamp,
                    temperature=temp,
                    condition=condition(code),
                    is_day=daylight,
                    probability=chance,
                )
            )
        if len(hours) == 24:
            break
    return dict(
        hourly=hours,
        city=city,
        source="Open-Meteo",
        is_day=data["current"].get("is_day", 1),
        timezone=data.get("timezone", "UTC"),
        today=str(today),
        current=condition(data["current"]["weather_code"]),
        temperature=data["current"]["temperature_2m"],
        unit="°C",
        daily=days,
    )


async def refresh(router, key):
    try:
        async with asyncio.timeout(18):
            credentials = getattr(router, "qweather_credentials", None)
            data = (
                await read(router.hass, key[0], credentials)
                if credentials
                else await read(router.hass, key[0])
            )
    except (
        TimeoutError,
        ClientError,
        OSError,
        ValueError,
        KeyError,
        TypeError,
        IndexError,
        AttributeError,
    ) as exc:
        _LOGGER.warning("Open-Meteo unavailable (%s)", type(exc).__name__)
        data = None
    finally:
        router.weather_tasks.pop(key, None)
    if not data and key in router.forecasts and router.forecasts[key][0] > monotonic():
        return router.forecasts[key][1]
    router.forecasts[key] = (monotonic() + (900 if data else 120), data)
    return data


async def preload(store, city):
    key = (city, store.local_now().date())
    task = store.weather_tasks.get(key)
    if task is None:
        task = store.hass.async_create_task(refresh(store, key))
        store.weather_tasks[key] = task
    return await asyncio.shield(task)


def valid_city(city):
    return bool(
        re.fullmatch(r"[一-鿿]{2,15}", city)
        and not re.search("小区|街道|路口|单元|公寓|住址|电话|密码|家里|楼栋", city)
        and search_allowed(city, dict(search=True, auto_search=True), city)
    )


def single_day(data, day):
    if type(day) is not int or day not in (0, 1, 2):
        return None
    stamp = str(date.fromisoformat(data["today"]) + timedelta(days=day))
    row = data["daily"].get(stamp)
    if not row:
        return None
    label = ("今天", "明天", "后天")[day]
    prob = row.get("precipitation_probability_pct")
    rain = f"，降水概率百分之{prob}" if prob is not None else ""
    source = f"（{data['source']}）" if data.get("source") else ""
    return f"{data['city']}{label}（{stamp[5:7]}月{stamp[8:]}日）{row['condition']}，{row['templow']}到{row['temperature']}度{rain}。{source}"


async def cached(router, city):
    key = (city, router.local_now().date())
    now = monotonic()
    for old in list(router.forecasts):
        if router.forecasts[old][0] <= now:
            del router.forecasts[old]
    if key in router.forecasts:
        return router.forecasts[key][1]
    # Do not stall a second spoken request behind an already slow upstream.
    if key in router.weather_tasks:
        return None
    task = router.hass.async_create_task(refresh(router, key))
    router.weather_tasks[key] = task
    try:
        return await asyncio.wait_for(asyncio.shield(task), timeout=3.5)
    except TimeoutError:
        return None


async def weather(router, u, decision, history):
    if not u.context.user_id:
        return "请先登录再查询天气。"
    user = await router.hass.auth.async_get_user(u.context.user_id)
    if not user or not user.is_active:
        return "请先登录再查询天气。"
    home = router.options.get("home_city", "").removesuffix("市")
    city = decision.get("city", "") or home
    if not isinstance(city, str) or not re.fullmatch(r"[一-鿿]{2,15}", city):
        return "请说要查询的城市名。"
    city = city.removesuffix("市")
    if not valid_city(city):
        return "请只提供城市名称。"
    if (
        city != home
        and city not in u.text
        and not any(city in h["content"] for h in history)
    ):
        return "请再说一下要查哪个城市。"
    if NO_SEARCH.search(clean(u.text)):
        return "这次没有联网，无法取得新预报。"
    if not search_allowed(u.text, dict(search=True, auto_search=True), city):
        return "请只提供公开城市名和天气问题。"
    query = decision.get("query")
    if not isinstance(query, str) or not query.strip():
        query = "天气预报"
    if decision.get("live") is not True:
        data = await cached(router, city)
        if data:
            day = decision.get("day")
            if history and re.fullmatch(
                r"(?:那)?" + re.escape(city) + r"市?(?:呢|怎么样)?[？?]?", clean(u.text)
            ):
                previous = (
                    re.match(
                        r"^[一-鿿]{2,15}?(今天|明天|后天)（(\d{2})月(\d{2})日）",
                        history[-1]["content"],
                    )
                    if history[-1].get("role") == "assistant"
                    else None
                )
                if previous:
                    today = date.fromisoformat(data["today"])
                    for offset in range(3):
                        requested = today + timedelta(days=offset)
                        if (requested.month, requested.day) == (
                            int(previous[2]),
                            int(previous[3]),
                        ):
                            day = offset
                            break
            return single_day(data, day) or dict(
                {k: v for k, v in data.items() if k != "hourly"},
                question=u.text,
                topic=query,
            )
    public = city + "气象信息，" + query
    if search_allowed(u.text, router.options, public):
        answer = await router.model(
            public
            + "。请查当地气象台或中国天气网城市逐日预报，按日期核实。只回答所问时段，单日只说当天，禁止额外补充周报。只用两三句简短口语，开头说城市和时段，末尾简述来源，不用表格或星号。无法核实的日期不编造。",
            "search",
            [],
        )
        if answer:
            return answer if city in answer else city + "，" + answer
    return city + "暂时没有可核实的天气信息。"
