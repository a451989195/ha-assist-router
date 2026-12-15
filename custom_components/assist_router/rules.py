"""Pure routing rules. Never interpret model-generated entity names or services."""

import re


def clean(text):
    return re.sub(r"\s+", "", text).strip("。！!，,")


def names(label):
    label = re.sub(r"\s+灯$", "", label)
    return clean(label).replace("的", "")


def route(text, lights, previous=None):
    s = clean(text)
    if m := re.match(r"^(?:请|帮我|请帮我)?联网(?:查询?|搜索?)(?:一下)?[，,：:]?", s):
        return "search", s[m.end() :]
    if re.search(
        "门锁|解锁|开门|摄像|监控|路由|防火墙|燃气|浴霸|洗衣机|烘干机|电暖|加热|插座", s
    ):
        return "deny", None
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
        if not re.fullmatch(r"[^，,]+[，,](?:帮我|给我)?调(?:一下|一调|整一下)", s):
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
    if re.fullmatch("再?(?:调)?[亮暗]一?点儿?", s):
        return (
            (("up" if "亮" in s else "down"), previous) if previous else ("ask", None)
        )
    for pat, action in [
        ("(?:打开|开启|开)(.+)", "on"),
        ("(?:关闭|关掉|关)(.+)", "off"),
        ("(.+?)(?:打开|开启)", "on"),
        ("(.+?)(?:关闭|关掉)", "off"),
        ("(.+?)再?调?亮一?点儿?", "up"),
        ("(.+?)再?调?暗一?点儿?", "down"),
        ("(.+?)(?:调到|调成|设为)(?:百分之([0-9]{1,3})|([0-9]{1,3})[%％])", "level"),
        (
            "(.+?)(?:有点|太|稍微有点)(亮|暗|刺眼)了?[，,]?(?:帮我|给我)?调(?:一下|一调|整一下)",
            "infer",
        ),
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
                if action == "infer":
                    action = "check_up" if m[2] == "暗" else "check_down"
                return action, matches[0]
            break
    if re.fullmatch(
        r"(打开|关闭|关掉|拉开|合上|关上)[\u4e00-\u9fffA-Za-z0-9]{0,12}(灯|灯带|空调|风扇|窗帘)|[\u4e00-\u9fff]{0,6}空调调到(1[89]|2\d|30)度",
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
            r"[\u4e00-\u9fff]{0,10}(灯|窗帘|空调|风扇)(开着|开了|关了|关着)吗[？?]?", s
        ):
            return "local", text
        return "ask", None
    return "chat", text
