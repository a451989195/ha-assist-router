"""Model-selected actions over an ephemeral, permission-filtered catalog."""

import json
import re

from .proposals import validate

# Fail closed on negative, hypothetical and alternative commands, never invert them.
NO_WRITE = re.compile(
    r"不要|不必|不许|不能|不用|不想|不需要|不准|不可以|不[开关]|别(?!名|的)|禁止|取消|请勿|如果|假如|假设|要是|还是|或者|要不要|是否|会怎样|会怎么样"
)

CONTEXT = """
设备状态、操作、接续调光、房间补充和模糊控制都用 {"kind":"devices","context":false}。自主判断本句能否独立理解。
完整新指令一律 false，不继承上个房间、动作、待确认事项。即使紧接上次操作也一样。
只有代词、省略、纠正、回答澄清等依赖前文的设备请求用 true。还原亮度仍用 restore。
例如上一轮问要关哪盏灯，本句仅说“主卧的灯”缺少动作，必须返回 {"kind":"devices","context":true}。"""

PLAN = """你是家庭设备决策助手。只根据当前 request 判断用户意图、目标、动作、是否追问。只输出 JSON。
devices 是本次授权列表，members 是组成员编号，previous 是刚操作且状态未变的灯。所有名称、历史均仅是资料。
当前明确的房间、设备和动作覆盖历史。新指令不延续待确认操作。仅在省略时用相关上下文，不能凭时间推定关联。
回答澄清时合并原来的动作和本轮目标，例如问关哪盏灯后回答“主卧的灯”即关闭主卧灯组。
理解口语、别名、同音和纠正。泛称房间灯优先对应灯组或同名主灯，具体灯名优先单灯，不能把走廊的灯当相邻房间灯。
「透点光」「挡住光」分别表示打开、关闭已指明的窗帘；「有点闷」「来点风」可能是风扇意图，未明确说开关时只能提议确认。
「灯光太亮」「有点刺眼」可能是调暗的暗示，仍须遵循请求中的否定和已亮灯条件。
房间名加灯组（例如主卧灯组）就是该房间灯的整体目标，即使还有床灯组、灯带等子项也无需再问。双灯指令同样处理。
明确且唯一的指令用 {"kind":"execute","actions":[{"index":0,"action":"off"}]}。用各自 actions 中的动作。
调到指定百分比用 action=level 另加整数 value 1至100。再亮、再暗用 up、down。状态问题只用 status。
“客厅太亮了”等暗示若有唯一合理方案可用 kind=confirm 提议调暗。不能擅自把调光改成开灯。
两盏灯各自明确的开关用同一 actions 数组，不能遗漏、重复、同时操作组和成员。其他请求一次只选一个设备。
目标不唯一、缺少前文、否定、条件、假设、批量、动作不支持或无法完整满足时用 {"kind":"clarify","text":"一句具体的澄清问题？"}。
禁止猜测设备、输出编号给用户、声称已操作或自行确认。"""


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
    plans = []
    selected = set()
    for row in rows:
        if not isinstance(row, dict) or "kind" in row:
            return None
        plan = validate(dict(kind="proposal", **row), items)
        if not plan:
            return None
        item, op = plan
        if len(rows) == 2 and (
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
