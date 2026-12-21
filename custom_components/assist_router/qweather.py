"""QWeather v1 city forecasts, normalized for the shared weather cache."""

import asyncio
from datetime import datetime, timedelta, timezone
import base64
import json
import math
import re
from time import time
from zoneinfo import ZoneInfo


SOURCE = "和风天气"


def bearer(credentials):
    from cryptography.hazmat.primitives.serialization import load_pem_private_key

    key = load_pem_private_key(credentials["private_key"].encode(), password=None)
    now = int(time())

    def encode(value):
        return base64.urlsafe_b64encode(value).rstrip(b"=")

    header = dict(alg="EdDSA", kid=credentials["kid"])
    payload = dict(
        iss=credentials["developer"],
        sub=credentials["project"],
        iat=now - 30,
        exp=now + 600,
    )
    message = b".".join(encode(json.dumps(part).encode()) for part in (header, payload))
    return (message + b"." + encode(key.sign(message))).decode()


def condition(value):
    code = int(value["code"])
    if code in (100, 150):
        return "晴"
    if code in (101, 102, 103, 151, 152, 153):
        return "多云"
    if code == 104:
        return "阴"
    if code in (302, 303):
        return "雷雨"
    if code == 304:
        return "雷雨伴冰雹"
    if code == 313:
        return "冻雨"
    if code in (404, 405, 406, 456):
        return "雨夹雪"
    if code in (300, 350):
        return "阵雨"
    if code in (306, 314):
        return "中雨"
    if code == 309:
        return "毛毛雨"
    if 300 <= code < 400:
        return (
            "大雨"
            if code in (301, 307, 308, 310, 311, 312, 315, 316, 317, 318, 351)
            else "小雨"
        )
    if 400 <= code < 500:
        return "降雪"
    if 500 <= code < 600:
        return "雾"
    return "天气现象未知"


def value(field, unit):
    number = field["value"]
    if (
        field["unit"] != unit
        or not isinstance(number, (int, float))
        or not math.isfinite(number)
    ):
        raise ValueError("invalid weather measurement")
    return round(number, 1)


def probability(row):
    number = row["precipitation"]["probability"]
    if not isinstance(number, (int, float)) or not 0 <= number <= 1:
        raise ValueError("invalid precipitation probability")
    return round(number * 100)


def normalize(city, zone_name, current, daily, hourly, now=None):
    zone = ZoneInfo(zone_name)
    now = (now or datetime.now(timezone.utc)).astimezone(zone)
    observed = datetime.fromisoformat(current["validTime"]).astimezone(zone)
    if abs(now - observed) > timedelta(hours=2):
        raise ValueError("stale current weather")
    days = {}
    daylight = {}
    for row in daily["days"]:
        day = datetime.fromisoformat(row["forecastStartTime"]).astimezone(zone).date()
        high = value(row["temperatureMax"], "°C")
        low = value(row["temperatureMin"], "°C")
        daytime, nighttime = row["daytime"], row["nighttime"]
        if low > high or day in daylight:
            raise ValueError("invalid daily weather")
        days[str(day)] = dict(
            condition=condition(daytime["condition"]),
            templow=low,
            temperature=high,
            precipitation_mm=round(
                sum(
                    value(part["precipitation"]["amount"], "mm")
                    for part in (daytime, nighttime)
                ),
                1,
            ),
            precipitation_probability_pct=max(
                probability(daytime), probability(nighttime)
            ),
        )
        daylight[day] = tuple(
            datetime.fromisoformat(row["astro"][field])
            for field in ("sunrise", "sunset")
        )
    expected = [str(now.date() + timedelta(days=i)) for i in range(7)]
    if list(days) != expected:
        raise ValueError("incomplete daily weather")

    def is_day(stamp):
        sunrise, sunset = daylight[stamp.date()]
        return sunrise <= stamp < sunset

    hours = []
    for row in hourly["hours"]:
        stamp = datetime.fromisoformat(row["forecastTime"]).astimezone(zone)
        if stamp <= now:
            continue
        hours.append(
            dict(
                time=stamp.replace(tzinfo=None).isoformat(timespec="minutes"),
                temperature=value(row["temperature"], "°C"),
                condition=condition(row["condition"]),
                is_day=is_day(stamp),
                probability=probability(row),
            )
        )
        if len(hours) == 24:
            break
    if len(hours) != 24 or any(
        datetime.fromisoformat(b["time"]) - datetime.fromisoformat(a["time"])
        != timedelta(hours=1)
        for a, b in zip(hours, hours[1:])
    ):
        raise ValueError("incomplete hourly weather")
    attributions = list(
        dict.fromkeys(
            text
            for data in (current, daily, hourly)
            for text in data["metadata"]["attributions"]
        )
    )
    return dict(
        city=city,
        source=SOURCE,
        attributions=attributions,
        timezone=zone_name,
        today=str(now.date()),
        current=condition(current["condition"]),
        temperature=value(current["temperature"], "°C"),
        is_day=is_day(now),
        unit="°C",
        daily=days,
        hourly=hours,
    )


async def read(session, city, place, credential_json):
    credentials = json.loads(credential_json)
    host = credentials["host"]
    if not re.fullmatch(r"[a-z0-9-]+(?:\.[a-z0-9-]+)*\.qweatherapi\.com", host):
        raise ValueError("invalid QWeather API host")
    token = bearer(credentials)
    coords = f"{place['latitude']:.2f}/{place['longitude']:.2f}"

    async def request(kind, **params):
        async with session.get(
            f"https://{host}/weather/v1/{kind}/{coords}",
            params=dict(localTime="true", lang="zh", **params),
            headers={"Authorization": "Bearer " + token},
            allow_redirects=False,
        ) as response:
            if response.status != 200:
                raise ValueError(f"QWeather HTTP {response.status}")
            return await response.json()

    results = await asyncio.gather(
        request("current"),
        request("daily", days=7),
        request("hourly", hours=25),
        return_exceptions=True,
    )
    for result in results:
        if isinstance(result, BaseException):
            raise result
    return normalize(city, place["timezone"], *results)
