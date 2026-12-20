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

_LOGGER = logging.getLogger(__name__)

DISPATCH = """
天气、雨雪、洗车、晾晒、带伞及天气后的明天呢、来一周怎么样等连续追问统一返回 {"kind":"weather","city":"","query":"明天天气预报","live":false}。
city 填公开城市名，不带省或区县。新话题未指定城市留空，天气追问沿用最近一次回答的城市。
query 为可单独理解的公开天气问题，补全日期和天气需求，不含地点、个人信息或历史原文。
例如先问明天杭州天气，再问后天呢，仍查杭州后天。接着问上海呢，查上海后天。再问未来一周或周末适合出游吗，沿用上海并更新时段。
台风路径、气象预警、实时灾情、预报范围外的天气或明确要求搜索用 live=true。普通预报和生活建议用 false。
"""

FORECAST = """根据本轮 JSON 的 Open-Meteo 数据用中文答复。开头说城市，说明日期，优先本轮数据，不能沿用上次的数值。
today 是当地日期。明天为第二行，后天为第三行。仅用本轮数据，逐日最低最高不要颠倒，降雨概率与降水量分开。
未来一周先概括七天温度和降雨趋势。周末出行结合具体日期、温度和降雨概率给建议。超出范围明确说明。"""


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


async def read(hass, city):
    session = async_get_clientsession(hass)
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
    data = await fetch(
        session,
        "https://api.open-meteo.com/v1/forecast",
        latitude=place["latitude"],
        longitude=place["longitude"],
        timezone="auto",
        forecast_days=7,
        current="temperature_2m,weather_code",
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
    return dict(
        city=city,
        today=str(today),
        current=condition(data["current"]["weather_code"]),
        temperature=data["current"]["temperature_2m"],
        unit="°C",
        daily=days,
    )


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
    if len(city) < 2 or re.search(
        "小区|街道|路口|单元|公寓|住址|电话|密码|家里|楼栋", city
    ):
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
        now = monotonic()
        key = (city, router.local_now().date())
        try:
            expires, data = router.forecasts.get(key, (0, None))
            if expires <= now:
                async with asyncio.timeout(6):
                    data = await read(router.hass, city)
                router.forecasts = {
                    k: v for k, v in router.forecasts.items() if v[0] > now
                }
                router.forecasts[key] = (now + 600, data)
            return dict(data, question=u.text, topic=query)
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
    public = city + "气象信息，" + query
    if search_allowed(u.text, router.options, public):
        answer = await router.model(
            public + "。优先当地气象部门，核对日期和来源，无法核实请明确说明。",
            "search",
            [],
        )
        if answer:
            return answer if city in answer else city + "，" + answer
    return city + "暂时没有可核实的天气信息。"
