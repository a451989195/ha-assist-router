"""Isolated fake HA. No network or devices."""

import unittest
from unittest.mock import AsyncMock, MagicMock
from types import SimpleNamespace as NS
import sys

sys.modules["aiohttp"] = NS(ClientError=ConnectionError)
for module in (
    "auth.permissions.const",
    "components",
    "components.homeassistant.exposed_entities",
    "helpers",
    "helpers.aiohttp_client",
    "exceptions",
):
    sys.modules["homeassistant." + module] = MagicMock()
sys.modules["homeassistant.components"].conversation.ConversationEntity = object
sys.modules["homeassistant.components"].conversation.ConversationResult = NS
sys.modules["homeassistant.exceptions"].HomeAssistantError = RuntimeError
from custom_components.assist_router.conversation import Router, conversation
from custom_components.assist_router.rules import route


class Tests(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        self.r = Router(NS(entry_id="demo", data={"search": True}))
        h = self.r.hass = MagicMock()
        h.auth.async_get_user = AsyncMock(return_value=MagicMock())
        self.s = NS(
            name="书房台灯  灯",
            entity_id="light.demo",
            state="on",
            attributes={"brightness": 120},
            last_updated=0,
        )
        h.states.async_all.return_value = [self.s]
        h.states.get.return_value = self.s
        self.r.model = AsyncMock(return_value="down")
        conversation.async_converse = AsyncMock()

        async def apply(domain, service, data, **kwargs):
            self.assertEqual((domain, data["entity_id"]), ("light", "light.demo"))
            self.s.state = service.removeprefix("turn_")
            self.s.attributes.update(data)
            self.s.last_updated += 1

        self.call = h.services.async_call = AsyncMock(side_effect=apply)

    async def say(self, text, cid="abc"):
        await self.r.async_process(
            NS(
                text=text,
                language="zh",
                context=NS(user_id="mock"),
                conversation_id=cid,
                device_id=None,
                satellite_id=None,
            )
        )

    async def test_local(self):
        await self.say("打开书房台灯")
        await self.say("再亮一点")
        self.assertEqual(self.s.attributes["brightness"], 146)
        await self.say("恢复原来的吧")
        self.assertEqual(self.s.attributes["brightness"], 120)
        await self.say("打开窗帘")
        conversation.async_converse.assert_awaited_once()
        self.r.model.assert_not_called()

    async def test_invalid(self):
        for sentence in (
            "别打开书房台灯",
            "如果打开书房台灯会怎样",
            "有点暗",
            "再亮一点",
            "打开门锁",
            "关闭摄像头",
            "开启浴霸",
            "打开书房台灯和窗帘",
            "空调调到35度",
            "关掉所有灯",
        ):
            await self.say(sentence)
        self.call.assert_not_called()
        conversation.async_converse.assert_not_called()
        self.r.model.assert_not_called()
        self.assertEqual(route("打开台灯", {"a": "台灯", "b": "台灯"})[0], "ask")

    async def test_check(self):
        await self.say("书房台灯有点刺眼，帮我调一下")
        self.assertEqual(self.s.attributes["brightness"], 94)
        await self.say("书房台灯太暗了调一下")
        self.r.model.return_value = "turn_off"
        await self.say("书房台灯太亮了调一下")
        self.call.assert_awaited_once()

    async def test_sessions(self):
        await self.say("书房台灯调到50%")
        await self.say("再亮一点", "another")
        self.s.last_updated += 1
        await self.say("恢复原样")
        self.call.assert_awaited_once()

    async def test_search(self):
        await self.say("联网查一下太阳的直径")
        self.r.model.assert_awaited_once_with("太阳的直径", "search", [])
        await self.say("介绍一下太阳")
        self.assertEqual(self.r.model.call_args.args[1], "chat")
        self.call.assert_not_called()

    async def test_expired(self):
        await self.say("书房台灯调到50%")
        k = next(iter(self.r.sessions))
        self.r.sessions[k] = (0, *self.r.sessions[k][1:])
        await self.say("再亮一点")
        self.call.assert_awaited_once()

    async def test_permissions(self):
        self.r.hass.auth.async_get_user.return_value.permissions.check_entity.return_value = False
        await self.say("打开书房台灯")
        self.call.assert_not_called()

    async def test_pair(self):
        h = self.r.hass
        other = NS(
            name="书房壁灯", entity_id="light.other", state="off", last_updated=0
        )
        states = {s.entity_id: s for s in (self.s, other)}
        h.states.async_all.return_value = list(states.values())
        h.states.get.side_effect = states.get

        async def apply(domain, service, data, **kwargs):
            states[data["entity_id"]].state = service.removeprefix("turn_")

        self.call.side_effect = apply
        await self.say("帮我关闭书房的台灯，再帮我书房壁灯打开。")
        self.assertEqual([self.s.state, other.state], ["off", "on"])
        self.assertEqual(self.call.await_count, 2)
        self.r.model.assert_not_called()

    async def test_reject_pair(self):
        await self.say("帮我关闭书房台灯，再帮我走廊灯打开。")
        await self.say("关闭书房台灯，再打开书房台灯")
        await self.say("别关书房台灯，再打开走廊灯")
        self.call.assert_not_called()
        self.r.model.assert_not_called()
        conversation.async_converse.assert_not_called()

    async def test_confirmation(self):
        await self.say("可以的，帮我书房台灯也打开吧。")
        self.call.assert_awaited_once()
        await self.say("书房台灯开着吗？")
        self.call.assert_awaited_once()
        self.r.model.assert_not_called()
        conversation.async_converse.assert_not_called()

    async def test_search_prefix(self):
        for prefix in ("联网搜一下", "帮我联网搜索", "请联网查一下"):
            self.assertEqual(route(prefix + "今日新闻", {}), ("search", "今日新闻"))
        self.assertNotEqual(route("不要联网搜一下", {})[0], "search")
