"""Pure routing rules. Never interpret model-generated entity names or services."""

import re


def clean(text):
    return re.sub(r"\s+", "", text).strip("。！!，,")


def names(label):
    label = re.sub(r"\s+灯$", "", label)
    return clean(label).replace("的", "")


def light_name(label):
    name = names(label)
    return name + "灯" if name.endswith("浴霸") else name


DEVICE_TERMS = {
    "light": {"灯带": ("灯条", "氛围灯"), "吊灯": ("悬挂灯",), "壁灯": ("墙灯",)},
    "fan": {"风扇": ("电扇", "吊扇")},
    "cover": {"窗帘": ("帘子",), "纱帘": ("纱窗帘", "白纱", "窗纱"), "布帘": ("布窗帘", "遮光帘")},
    "climate": {"空调": ("冷气", "冷风"), "浴霸": ("暖风机", "换气扇")},
    "floor_heating": {"地暖": ("暖气", "供暖", "地板暖")},
    "switch": {"咖啡机": ("咖啡机开关",)},
}

ROOM = r"(?:主卧|次卧|客厅|餐厅|书房|厨房|玄关|阳台|走廊|公卫|主卫|儿童房|卧室)"


def extract_room(label):
    m = re.search(ROOM, label or "")
    return m[0] if m else ""


def clean_device_name(label, domain, area=""):
    raw_orig = label or ""
    raw = clean(raw_orig)
    if domain == "light":
        if "晾衣机" in raw or "晾衣架" in raw:
            return "晾衣机灯"
        name = light_name(raw_orig)
        if name == "风扇灯" and area:
            return area + "风扇灯"
        return name
    name = names(raw_orig)
    if domain == "climate":
        if name.endswith("空调空调"):
            name = name.removesuffix("空调")
        if "地暖" in name:
            room = extract_room(name) or area
            return (room + "地暖") if room else "地暖"
        return name
    if domain == "floor_heating":
        room = extract_room(name) or area
        return (room + "地暖") if room else "地暖"
    if domain == "cover":
        if "晾衣机" in name or "晾衣架" in name:
            return (area + "晾衣机") if area and not name.startswith(area) else "晾衣机"
        return name.removesuffix("窗帘电机").removesuffix("窗帘") + ("窗帘" if name.endswith("窗帘电机") and not re.search("帘$", name.removesuffix("窗帘电机")) else "")
    if domain == "fan":
        if "风扇灯" in name:
            return (area + "风扇") if area else "风扇"
        if name.endswith("风扇风扇"):
            name = name.removesuffix("风扇")
        return name
    if domain == "switch":
        name = re.sub(r"(?:开关){2,}$", "", name)
        if name.endswith("开关") and "离家" not in name and "总" not in name:
            base = name.removesuffix("开关")
            if len(base) >= 2:
                return base
        return name
    return name


def device_aliases(name, domain, area=""):
    base = name
    if domain == "climate" and base.endswith("空调空调"):
        base = base.removesuffix("空调")
    if domain == "cover":
        base = base.removesuffix("窗帘电机").removesuffix("晾衣架")
    if domain == "fan" and base.endswith("风扇灯风扇"):
        base = base.removesuffix("风扇")
    aliases = {base} - {name, ""}
    for suffix, alternatives in DEVICE_TERMS.get(domain, {}).items():
        if base.endswith(suffix) and len(base) > len(suffix):
            aliases.update(base.removesuffix(suffix) + alias for alias in alternatives)
    if domain == "fan" and area and (base.endswith("风扇灯") or base.endswith("风扇")):
        aliases.update((area + "风扇", area + "电扇", area + "吊扇", "风扇灯风扇"))
    if domain == "cover" and ("晾衣机" in name or "晾衣架" in name):
        aliases.update(("晾衣架", "晾衣机", "晾衣杆", "阳台晾衣架", "阳台晾衣机", "米家智能晾衣机2Pro"))
    if domain == "light" and ("晾衣机" in name or "晾衣架" in name):
        aliases.update(("晾衣架灯", "晾衣机灯", "阳台晾衣架灯", "阳台晾衣机灯", "米家智能晾衣机2Pro灯"))
    if domain == "climate" and "浴霸" in name:
        if "主卫" in name:
            aliases.update(("主卧卫生间浴霸", "主浴室浴霸", "主卫暖风", "主卫换气"))
        elif "公卫" in name:
            aliases.update(("客卫浴霸", "公共卫生间浴霸", "公卫暖风", "公卫换气"))
    return aliases - {name, ""}

# Only short, public queries qualify for opt-in automatic search.
PUBLIC = re.compile(
    r"(?:今天|今日|现在|最新|最近|实时)?(?:黄金|金价|国际金价|油价|汇率|新闻|科技新闻|财经新闻)"
    r"(?:的|最新|价格|行情|走势|现在|今天|多少钱|怎么样|如何|有什么|是多少|一克|多少|了|呢|吗|[？?])*"
    r"|(?:今天|明天|后天)?(?:北京|上海|广州|深圳|杭州|南京|苏州|成都|重庆|武汉|宁波|厦门|天津|西安|长沙|合肥|香港)(?:市)?(?:今天|明天|后天)?(?:的)?(?:天气|气温|会下雨|要带伞)(?:怎么样|如何|多少度|吗)?[？?]?"
)
PRIVATE = re.compile(
    r"[A-Za-z_]+\.[A-Za-z0-9_]+|钉钉|日程|待办|会议|密码|密钥|验证码|通讯录|身份证|手机号|公司内部|工作群|客户名单|工资单|门锁|摄像头|路由器|https?://|\d{7,}",
    re.I,
)
RESTRICTED = re.compile(
    "门锁|智能锁|指纹锁|密码锁|解锁|开门|锁门|摄像|监控|路由|防火墙"
)


def route(text, lights, previous=None, room=None, auto_search=False):

    s = clean(text)
    if PRIVATE.search(s) or RESTRICTED.search(s):
        return "deny", None
    if re.search("不要联网|不联网|别联网|禁止联网", s):
        return "no_search", None
    if m := re.match(r"^(?:请|帮我|请帮我)?联网(?:查询?|搜索?)(?:一下)?[，,：:]?", s):
        return "search", s[m.end() :]
    if s.startswith(
        ("如果", "不要", "别", "不许", "禁止", "先别", "请勿")
    ) and re.search("灯|亮|暗|调高|调低|窗帘|空调|风扇", s):
        return "stop", None
    if re.fullmatch(rf"(?:我在|现在在|切到)?({ROOM})", s):
        place = re.search(ROOM, s)[0]
        if any(label.startswith(place) for label in lights.values()):
            return "room", place
        return "ask", None
    if (
        auto_search
        and len(s) <= 48
        and PUBLIC.fullmatch(s)
        and not re.search(
            rf"我|家|这里|本地|附近|不要|不许|禁止|别|联网|隐私|个人|单位|{ROOM}", s
        )
    ):
        return "search", s
    if re.fullmatch(
        r"(?:恢复到?|回到)(?:最开始|最初|一开始)(?:的)?(?:亮度|状态)?[吧啊]?", s
    ):
        return ("initial", previous) if previous in lights else ("ask", None)
    # A room alone identifies no appliance. Require a unique suffix inside it.
    if room and not re.search(ROOM, s) and "灯" in s:
        candidates = [
            (e, label[len(room) :])
            for e, label in lights.items()
            if label.startswith(room)
        ]
        suffixes = {
            suffix for _, suffix in candidates if len(suffix) >= 2 and suffix in s
        }
        if len(suffixes) == 1:
            suffix = next(iter(suffixes))
            if s.count(suffix) == 1 and not any(
                label in s for label in lights.values() if label != suffix
            ):
                s = s.replace(suffix, room + suffix)
    if re.search(
        "天气|气温|^(?:今天|明天|后天)多少度|洗车|晒被子|晒衣服|晾衣服|晾晒|带雨?伞|下雨|降雨|降水|雨停",
        s,
    ):
        if re.search("打开|开启|关闭|关掉|启动|调到|拉开|关上|灯|空调|风扇|窗帘", s):
            return "ask", None
        return "local", text
    if re.fullmatch("现在几点[了呢]?([？?])?|今天几号[？?]?", s):
        return "local", text
    s = re.sub(r"^(?:可以的|好的|好)[，,]", "", s)
    parts = re.split(r"[，,](?:然后再?|再|并且)?|然后再?|再(?=帮我|把|打开|关闭)", s)
    if len(parts) > 1 and "灯" in s:
        if len(parts) == 2 and all("灯" in part for part in parts):
            pair = [route(part, lights) for part in parts]
            if all(a in ("on", "off") for a, _ in pair) and pair[0][1] != pair[1][1]:
                return "pair", pair
            return "ask", None
        return "ask", None
    s = re.sub(r"^(?:麻烦|请|帮我|给我|把|将)+", "", s).replace("的", "")
    s = re.sub("[吧啊呀]$", "", s)
    s = re.sub(r"也(?=打开$|关闭$|关掉$)", "", s)
    if m := re.fullmatch(r"(.+?)(?:开着|开了|关了|关着)吗[？?]?", s):
        matches = [e for e, name in lights.items() if name == m[1]]
        if len(matches) == 1:
            return "status", matches[0]
        if len(matches) > 1:
            return "ask", None
    if re.fullmatch("恢复原来|恢复原样|改回去|调回去", s):
        return ("restore", previous) if previous else ("ask", None)
    # An ASR utterance may contain the same short follow-up twice.
    step = r"(?:亮度)?再?(?:调?[亮暗]|调[高低])一?点儿?"
    if m := re.fullmatch(rf"({step})(?:[。！!，,.]*\1)?", s):
        if not previous or previous not in lights:
            return "ask", None
        return ("up" if re.search("亮一?点|高一?点", m[1]) else "down"), previous
    if re.fullmatch(rf"{step}[。！!，,.]*{step}", s):
        return "ask", None
    for pat, action in [
        ("(?:打开|开启|开)(.+)", "on"),
        ("(?:关闭|关掉|关)(.+)", "off"),
        ("(.+?)(?:打开|开启)", "on"),
        ("(.+?)(?:关闭|关掉)", "off"),
        ("(.+?)(?:亮度)?再?(?:调?亮|调高)一?点儿?", "up"),
        ("(.+?)(?:亮度)?再?(?:调?暗|调低)一?点儿?", "down"),
        ("(.+?)(?:调到|调成|设为)(?:百分之([0-9]{1,3})|([0-9]{1,3})[%％])", "level"),
    ]:
        if m := re.fullmatch(pat, s):
            matches = [eid for eid, name in lights.items() if name == m[1]]
            if len(matches) > 1:
                return "ask", None
            if len(matches) == 1:
                if action == "level":
                    pct = int(m[2] or m[3])
                    if not 1 <= pct <= 100:
                        return "ask", None
                    action = pct
                return action, matches[0]
            break
    if re.fullmatch(
        r"(打开|关闭|关掉|拉开|合上|关上)[\u4e00-\u9fffA-Za-z0-9]{0,12}(空调|风扇|窗帘)|[\u4e00-\u9fff]{0,6}空调调到(1[89]|2\d|30)度",
        s,
    ) and not re.search(
        "不|别|和|再|然后|所有|全屋|全部|如果|还是|或者|除了|不要|并|顺便|能否|要不要|开关|其他|只|先|后|除|全|或|开了|没|未|等|秒|分钟",
        s,
    ):
        return "local", text
    if re.search("灯|空调|风扇|窗帘|有点暗|太暗|太亮|刺眼|调亮|调暗|关掉|打开|关闭", s):
        if re.search("为什么|原理|怎么选|区别|推荐|如何选", s):
            return "chat", text
        if re.fullmatch(
            r"[\u4e00-\u9fff]{0,10}(窗帘|空调|风扇)(开着|开了|关了|关着)吗[？?]?", s
        ):
            return "local", text
        return "ask", None
    return "chat", text


TIME_QUERY = re.compile(
    r"(?:请问|麻烦问一下|帮我看看)?(?:现在|目前)?(?:几点(?:了|钟|钟了|呢)?|什么时间(?:了|呢)?)"
    r"|(?:请问)?今天(?:是)?(?:几月几号|几号|星期几|周几|礼拜几)(?:了|呢)?"
    r"|(?:请问)?今天几月几号(?:星期几|周几|礼拜几)(?:了|呢)?"
)
LIGHT_STATUS_QUERY = re.compile(
    r"^(?:请问|麻烦|帮我|请)?(?:现在|目前|这会儿)?(?:查一下|查下|看看|看下)?"
    r"(.+?)"
    r"(?:现在|目前|这会儿)?"
    r"(?:(?:开着|开了|关着|关了|亮着|灭着|是开的|是关的|在开着|在关着)(?:吗|没|没有)"
    r"|(?:的)?状态(?:怎么样|如何|是什么)?|有没有(?:开|关|亮|灭)|开没开|关没关)[？?]?$"
)
LIGHT_BLOCKED_REQUEST = re.compile(
    r"不要|别|不|否|如果|假如|假设|要是|还是|或者|然后|除了|全屋|所有|全部|取消|请勿|禁止"
)


def _light_candidates(lights, items):
    # Include exposed names even if unavailable, so a duplicate cannot silently win.
    labels = {eid: {name, *device_aliases(name, "light")} for eid, name in lights.items()}
    for item in items:
        if item.eid in labels:
            labels[item.eid].add(names(item.label))
    candidates = {}
    for eid, variants in labels.items():
        for label in variants:
            for value in (
                label,
                label.removesuffix("组") if label.endswith("灯组") else label,
            ):
                if (
                    value
                    not in (
                        "灯",
                        "灯组",
                        "主灯",
                        "那个灯",
                        "这个灯",
                        "那盏灯",
                        "这盏灯",
                    )
                    and len(value) >= 2
                ):
                    candidates.setdefault(value, set()).add(eid)
    return candidates


def is_time_query(text):
    s = clean(text).rstrip("？?")
    return bool(s and TIME_QUERY.fullmatch(s))


def clear_light_status_request(text, lights, items):
    """Independently match an explicit, single-light status query to a unique name."""
    s = clean(text)
    if (
        not s
        or LIGHT_BLOCKED_REQUEST.search(s)
        or re.search(r"[，,]|和|跟|与|以及", s)
    ):
        return None
    match = LIGHT_STATUS_QUERY.fullmatch(s)
    if not match:
        return None
    candidates = _light_candidates(lights, items)
    label = names(match[1])
    matches = candidates.get(label, set())
    return next(iter(matches)) if len(matches) == 1 else None


def clear_light_request(text, lights, items, previous=None):
    """Independently match an explicit, single-light request to a unique name."""
    s = clean(text)
    if LIGHT_BLOCKED_REQUEST.search(s) or re.search(r"[?？]", s):
        return None
    candidates = _light_candidates(lights, items)
    # route() is only a cross-check. A model proposal still has to agree.
    op, label = route(s, {name: name for name in candidates})
    if (
        label is None
        and previous
        and re.fullmatch(r"再(?:调)?[亮暗]一?点儿?[吧啊呀]?", s)
    ):
        return ("up" if "亮" in s else "down"), previous
    if op not in ("on", "off", "up", "down") and type(op) is not int:
        return None
    matches = candidates.get(label, set())
    if len(matches) == 1:
        return op, next(iter(matches))
    return None
