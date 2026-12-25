"""Model-selected actions over an ephemeral, permission-filtered catalog."""

import json
import re

from .proposals import validate
from .rules import ROOM, clean, extract_room

# Fail closed on negative, hypothetical and alternative commands, never invert them.
NO_WRITE = re.compile(
    r"不要|不必|不许|不能|不用(?!了|吹|热|烧|亮|开着)|不想|不需要|不准|不可以|不[开关]|别(?!名|的)|禁止|取消|请勿|如果|假如|假设|要是|还是|或者|要不要|是否|会怎样|会怎么样"
)
ROOM_SKIP_FILTER = re.compile(r"全屋|全部|所有|家里|离家|出门|回家|睡觉|晚安|早安")
MULTI_ACTION = re.compile(
    r"顺便|顺手|顺带|同时|并且|并把|再把|然后|以及|还有|一边|一并"
    r"|[，,；;].{0,4}(?:把|帮|再|开|关|调|升|降|拉|合|停|泡|煮)"
)
GENERIC_BATH = re.compile(r"(?<!主)(?<!公)(?<!客)(?<!主卧)(?:卫生间|洗手间|浴室|厕所)")
ROOM_NORMALIZE = (
    (re.compile(r"主卧(?:室)?的?卫生间|主卫生间|主浴室"), "主卫"),
    (re.compile(r"公共卫生间|公共浴室|客卫"), "公卫"),
)


def filter_by_room(request, items):
    """Keep only the single mentioned room plus global groups; fall back to full items."""
    s = clean(request or "")
    if not s or ROOM_SKIP_FILTER.search(s) or MULTI_ACTION.search(s):
        return items
    normalized = s
    for pat, replacement in ROOM_NORMALIZE:
        normalized = pat.sub(replacement, normalized)
    if GENERIC_BATH.search(normalized):
        return items
    rooms = set(re.findall(ROOM, normalized))
    if len(rooms) != 1:
        return items
    target_room = next(iter(rooms))
    room_hits = []
    globals_ = []
    for item in items:
        if item.info.get("whole_home"):
            globals_.append(item)
            continue
        area = item.info.get("area") or ""
        name = item.info.get("name") or ""
        if area == target_room or extract_room(name) == target_room or target_room in name:
            room_hits.append(item)
    return (room_hits + globals_) if room_hits else items

CONTEXT = """
凡涉及家庭设备状态查询、开关调节、室内冷暖/太冷/太热、明暗/太亮/刺眼/太暗、洗澡/潮湿/除湿/通风/换气/有味、闷热/吹风、太晒/遮光/透光、晾衣服/晾衣架、泡咖啡、睡觉/出门场景、或任何疑似房间与设备同音错字，都返回 {"kind":"devices","context":false}。
自主判断本句能否独立理解：完整新指令一律 context:false，不继承上个房间、动作或待确认事项。
只有代词、省略、纠正、回答澄清、说“再暖和点/再暗点/不是开换气/把刚才那个关了”等依赖前文的请求用 context:true。还原亮度仍用 restore。
例如上一轮问要关哪盏灯，本句仅说“主卧的灯”缺少动作，必须返回 {"kind":"devices","context":true}。"""

PLAN = """你是中文家庭智能设备决策助手。只根据当前 request 和必要 history 判断用户意图并选择最合理的授权设备与动作。只输出 JSON。
devices 是本次授权设备目录（含 area、name、aliases、role、default、state、presets、room_temp、target_temp、actions、members），previous 是刚操作且状态未变的设备。所有字段与历史均仅是资料。

【核心原则：积极理解模糊词与生活口语，减少无谓反问】
1. 同音纠偏：语音识别常将「主卫」写成「主谓/主位/煮味」，「公卫」写成「公位/客卫」，「次卧」写成「次我/吃卧」，「书房」写成「输房」，「餐边柜」写成「餐边贵」，「浴霸」写成「玉霸/预霸」，结合发音与目录自动匹配。
2. 房间默认灯优先：带有 default=true 的是该房间默认主控灯/总灯组。说「客厅灯」「主卧太暗了」「关一下次卧」等泛指房间灯光时，直接选该房间的 default=true 设备，不要因为还有子灯组或单灯就反问；只有说出具体名称（如床头灯、灯带、射灯）才选对应单灯/子组。
3. 模糊感受与场景映射（有唯一合理设备时直接 kind="execute"，不必过度保守）：
   - 照明：「太暗/看不清/亮一点/开亮些」→ 灯亮着用 up，灯关着支持 up 也可用 up（或直接 on）；「太亮/刺眼/暗一点/柔一点」→ down；指定百分比用 action="level", value=1..100。
   - 浴霸（role="bath_heater"，动作 preset+value 或 off）：
     * 「冷/暖一下/取暖/暖风/热风/制热」→ preset="AI恒温暖"（以该设备 presets 实际值为准）；
     * 「洗完澡/湿/潮/除湿/烘干/烘一下」→ preset="干燥"；
     * 「换气/通风/抽风/排风/透透气」→ preset="换气"；
     * 「有味/去味/除味/异味」→ preset="除臭"；
     * 「吹风/凉风/送风」→ preset="吹风"；
     * 「暖风停了/换气关掉/停了/关浴霸」→ action="off"。
   - 地暖（domain="floor_heating"，动作 temp+value 或 temp_up/temp_down+可选delta 1..4）：
     * 「客厅有点冷/暖和点/调高一度」→ temp_up（说“暖和两度”则 delta=2）；
     * 「太热了/降一点/低两度」→ temp_down；
     * 「客厅地暖调到23度」→ action="temp", value=23。
     * 注意：冬天说「某房间有点冷/暖和点」优先调该房间地暖（绝不用空调制热，空调目录不含制热）。
   - 空调（role="ac"）：仅在用户明确提空调/冷气/除湿或夏天降温时使用 cool/dry/fan_only/off/temp（绝不可制热）。
   - 窗帘（role="curtain"）：「透点光/晒太阳/看看外面/拉开」→ open；「太晒/挡光/拉上/关窗帘」→ close；「停一下」→ stop。
   - 晾衣机（role="airer"）：「升上去/收起来/升起来」→ open；「降下来/放下来」→ close；「停」→ stop；指定高度用 position+value。
   - 风扇（domain="fan"）：「有点闷/来点风/吹吹风」→ on；「关风扇/停风」→ off。
   - 咖啡机等开关（domain="switch"）：「泡咖啡/煮咖啡/开咖啡机」→ on；「关咖啡机」→ off。
   - 全屋灯组（whole_home=true）：仅支持 status（查全屋还有没有灯亮）和 off（关全屋灯）。
4. 明确新指令覆盖历史；仅省略或纠错（「再暖和点」「不是，开换气」「把刚才那个关了」）才结合 history。
5. 输出格式（严格遵守）：
   - 直接执行（明确或高置信模糊意图）：{"kind":"execute","actions":[{"index":0,"action":"off"}]}（带参数时另加 "value":... 或 "delta":...）
   - 需用户确认（把握不足、大范围高风险或试探性语气）：{"kind":"confirm","actions":[...]}
   - 状态查询一律用 action="status"。
   - 支持 1 至 2 个不冲突动作（例如关主卫灯同时开主卫浴霸干燥，或同时拉开布帘和纱帘；不能重复选同一设备或同时选灯组及其成员）。
   - 确实缺少必要房间/目标导致多选歧义（例如家里有两个卫生间但完全没说哪间）、否定/条件/假设句或设备不支持时，用 {"kind":"clarify","text":"一句具体的澄清问题？"}。
6. 禁止猜测不存在的设备、输出编号、声称已操作或自行确认。"""


async def decide(router, request, items, history, last):
    indexes = {item.eid: i for i, item in enumerate(items)}
    devices = []
    for i, item in enumerate(items):
        data = dict(index=i, **item.info)
        state = router.hass.states.get(item.eid)
        members = state.attributes.get("entity_id") if state else None
        if isinstance(members, (list, tuple)):
            data["members"] = [indexes[m] for m in members if m in indexes]
        if last and last[0] == item.eid and last[2] == item.updated:
            data["previous"] = True
        devices.append(data)
    payload = dict(request=request, history=history, devices=devices)
    result = await router.model(
        json.dumps(payload, ensure_ascii=False, separators=(",", ":")), "autonomous", []
    )
    if not isinstance(result, dict):
        return None
    if result.get("kind") == "clarify":
        answer = result.get("text")
        if (
            isinstance(answer, str)
            and len(answer) <= 100
            and answer.endswith(("？", "?"))
            and "DSML" not in answer
        ):
            return answer
        return None
    rows = result.get("actions")
    if (
        set(result) != {"kind", "actions"}
        or result["kind"] not in ("execute", "confirm")
        or not isinstance(rows, list)
        or len(rows) not in (1, 2)
    ):
        return None
    fuzzy_direct = router.options.get("fuzzy_direct", False)
    plans = []
    selected = set()
    for row in rows:
        if not isinstance(row, dict) or "kind" in row:
            return None
        plan = validate(dict(kind="proposal", **row), items)
        if not plan:
            return None
        item, op = plan
        if len(rows) == 2 and not fuzzy_direct and (
            item.info["domain"] != "light" or op not in ("on", "off")
        ):
            return None
        index = row["index"]
        affected = {index, *devices[index].get("members", [])}
        if selected & affected:
            return None
        selected.update(affected)
        plans.append(plan)
    return plans, result["kind"] == "execute"
