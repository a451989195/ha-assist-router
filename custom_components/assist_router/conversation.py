"""Chinese conversation agent. No device APIs are available to the model."""

import asyncio
import json
import re
from time import monotonic
from uuid import uuid4

from aiohttp import ClientError
from homeassistant.auth.permissions.const import POLICY_CONTROL, POLICY_READ
from homeassistant.components import conversation
from homeassistant.components.homeassistant.exposed_entities import async_should_expose
from homeassistant.helpers import intent
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.exceptions import HomeAssistantError

from . import provider
from .rules import ROOM, names, route


async def async_setup_entry(hass, entry, async_add_entities):
    async_add_entities([Router(entry)])


class Router(conversation.ConversationEntity):
    _attr_name = "Assist Router"

    def __init__(self, entry):
        self._attr_unique_id = entry.entry_id
        self.options = {**entry.data, **getattr(entry, "options", {})}
        self.sessions = {}

    @property
    def supported_languages(self):
        return ["zh"]

    async def model(self, text, mode, history):
        source = provider(self.hass)
        if source is None or source.entry_id != self.options["source"]:
            return None
        system = (
            "简洁中文回答，适合语音。你无设备控制和实时家庭数据权限，不能声称操作成功。"
        )
        if mode == "check":
            system = "只判断调光方向。输出 JSON 对象，仅含 action 字段，值为 up、down 或 unknown。含否定、条件、疑问、矛盾或多项要求时返回 unknown。"
        if mode == "search":
            system += "请实际联网搜索，简短说明来源。"
        body = dict(
            model="deepseek-flash",
            thinking={"type": "disabled"},
            messages=[
                dict(role="system", content=system),
                *history,
                dict(role="user", content=text),
            ],
            max_tokens=500,
        )
        if mode == "check":
            body["response_format"] = {"type": "json_object"}
            body["max_tokens"] = 48
        if mode == "search":
            body["tools"] = [{"type": "deepseek_web_search"}]
        async with asyncio.timeout(24):
            async with async_get_clientsession(self.hass).post(
                "https://api.deepseek.com/chat/completions",
                json=body,
                headers={"Authorization": "Bearer " + source.data["api_key"]},
                allow_redirects=False,
            ) as response:
                if response.status != 200:
                    return None
                data = await response.json()
        if mode == "search" and not data.get("usage", {}).get(
            "server_tool_use", {}
        ).get("tool_search"):
            return "本次未确认搜索成功，请换个具体问题。"
        answer = data["choices"][0]["message"]["content"]
        if mode == "check":
            if not isinstance(answer, str):
                return None
            decision = json.loads(answer)
            if decision == {"action": "up"} or decision == {"action": "down"}:
                return decision["action"]
            return None
        return answer.strip() if answer and "DSML" not in answer else None

    def remember(self, key, last=None, history=None, room=None):
        deadline = monotonic() + 300
        self.sessions[key] = (deadline, last, history or [], room)

        def expire():
            if self.sessions.get(key, (None,))[0] == deadline:
                self.sessions.pop(key, None)

        asyncio.get_running_loop().call_later(300, expire)

    async def async_process(self, user_input):
        u = user_input
        cid = u.conversation_id or uuid4().hex
        key = (u.context.user_id, u.device_id, u.satellite_id, cid)
        now = monotonic()
        self.sessions = {k: v for k, v in self.sessions.items() if v[0] > now}
        _, last, history, room = self.sessions.pop(key, (0, None, [], None))

        def reply(text):
            response = intent.IntentResponse(language=u.language)
            response.async_set_speech(text)
            return conversation.ConversationResult(
                response=response, conversation_id=cid
            )

        lights = {
            s.entity_id: names(s.name)
            for s in self.hass.states.async_all("light")
            if async_should_expose(self.hass, "conversation", s.entity_id)
        }
        action, target = route(
            u.text,
            lights,
            last[0] if last else None,
            room,
            self.options.get("search", False)
            and self.options.get("auto_search", False),
        )
        if action == "room":
            self.remember(key, room=target)
            return reply("本轮按" + target + "理解，请说设备和操作。")
        try:
            if action == "local":
                return await conversation.async_converse(
                    self.hass,
                    text=target,
                    conversation_id=cid,
                    context=u.context,
                    language=u.language,
                    device_id=u.device_id,
                    satellite_id=u.satellite_id,
                    agent_id=conversation.HOME_ASSISTANT_AGENT,
                )
            if action == "no_search":
                return reply("这次没有联网，请直接说要查询的内容。")
            if action == "deny":
                return reply("该请求涉及受限设备或私人信息，未提交给模型。")
            if action == "ask":
                return reply(
                    "没有操作设备。请说完整的设备名和动作，比如把书房台灯调亮一点。"
                )
            if action in ("chat", "search"):
                if action == "search":
                    if not self.options["search"] or not target:
                        return reply("搜索未启用或缺少查询内容。")
                    history = []
                answer = await self.model(target, action, history.copy())
                if not answer:
                    return reply("暂时没有取得有效回答。")
                history.extend(
                    [
                        dict(role="user", content=target),
                        dict(role="assistant", content=answer),
                    ]
                )
                self.remember(key, history=history[-20:])
                return reply(answer)

            targets = [eid for _, eid in target] if action == "pair" else [target]
            if any(eid not in lights for eid in targets) or not u.context.user_id:
                return reply("请用已登录的账号，并确认灯已开放给语音助手。")
            user = await self.hass.auth.async_get_user(u.context.user_id)
            policy = POLICY_READ if action == "status" else POLICY_CONTROL
            if (
                not user
                or not user.is_active
                or not all(
                    user.permissions.check_entity(eid, policy) for eid in targets
                )
            ):
                return reply("没有此设备的访问权限。")
            states = {eid: self.hass.states.get(eid) for eid in targets}
            if any(
                not item or item.state not in ("on", "off") for item in states.values()
            ):
                return reply("有灯当前不可用，未操作。")
            if action == "pair":
                results = []
                for desired, eid in target:
                    label = lights[eid]
                    if self.hass.states.get(eid) is not states[
                        eid
                    ] or not async_should_expose(self.hass, "conversation", eid):
                        results.append(label + "状态变化，未操作")
                        continue
                    try:
                        await self.hass.services.async_call(
                            "light",
                            "turn_" + desired,
                            {"entity_id": eid},
                            blocking=True,
                            context=u.context,
                        )
                        for _ in range(10):
                            after = self.hass.states.get(eid)
                            if after and after.state == desired:
                                results.append(
                                    label + ("已打开" if desired == "on" else "已关闭")
                                )
                                break
                            await asyncio.sleep(0.2)
                        else:
                            results.append(label + "未确认")
                    except (HomeAssistantError, TimeoutError):
                        results.append(label + "执行未确认")
                return reply("，".join(results))
            state = states[target]
            if action == "status":
                if last and last[0] == target and last[2] == state.last_updated:
                    self.remember(key, last=last, room=room)
                return reply(
                    lights[target] + ("开着" if state.state == "on" else "关着")
                )
            if last and last[0] == target and last[2] != state.last_updated:
                return reply("灯的状态变过，请重新说出灯名和操作。")
            if action in ("check_up", "check_down", "suggest"):
                direction = await self.model(
                    u.text.replace(lights[target], "这盏灯"), "check", []
                )
                if action == "suggest" and direction in ("up", "down"):
                    word = "调亮" if direction == "up" else "调暗"
                    return reply(
                        f"还没有操作。要{word}{lights[target]}吗？请说把{lights[target]}{word}一点。"
                    )
                if action == "suggest" or direction != action[6:]:
                    return reply("请明确说要调亮还是调暗。")
                action = direction
            value = state.attributes.get("brightness")
            original = (state.state, value)
            level = None
            if action in ("restore", "initial"):
                action, level = last[1] if action == "restore" else last[3]
            elif action in ("up", "down") or isinstance(action, int):
                if state.state != "on" or not isinstance(value, int):
                    return reply("请先打开支持调光的灯。")
                level = (
                    round(action * 2.55)
                    if isinstance(action, int)
                    else max(1, min(255, value + (26 if action == "up" else -26)))
                )
                action = "on"
            if (
                action not in ("on", "off")
                or not user.permissions.check_entity(target, POLICY_CONTROL)
                or self.hass.states.get(target) is not state
                or not async_should_expose(self.hass, "conversation", target)
            ):
                return reply("状态有变化，未操作。")
            payload = {"entity_id": target}
            if level is not None and action == "on":
                payload["brightness"] = level
            await self.hass.services.async_call(
                "light", "turn_" + action, payload, blocking=True, context=u.context
            )
            for _ in range(10):
                after = self.hass.states.get(target)
                if (
                    after
                    and after.state == action
                    and (
                        level is None
                        or action == "off"
                        or (
                            isinstance(after.attributes.get("brightness"), int)
                            and abs(after.attributes["brightness"] - level) <= 3
                        )
                    )
                ):
                    initial = last[3] if last and last[0] == target else original
                    area = re.match(ROOM, lights[target])
                    self.remember(
                        key,
                        last=(target, original, after.last_updated, initial),
                        room=area[0] if area else None,
                    )
                    return reply(
                        lights[target]
                        + (
                            "已关闭"
                            if action == "off"
                            else "已打开"
                            if level is None
                            else f"亮度已调到百分之{round(level / 2.55)}"
                        )
                    )
                await asyncio.sleep(0.2)
            return reply("已发出指令，尚未确认设备状态。")
        except (
            TimeoutError,
            ClientError,
            ValueError,
            KeyError,
            IndexError,
            HomeAssistantError,
        ):
            return reply("服务暂时不可用，请查看状态再试。")
