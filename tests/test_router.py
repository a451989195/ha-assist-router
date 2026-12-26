"""Isolated fake HA. No network or devices."""

import unittest
from unittest.mock import AsyncMock, MagicMock, patch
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
from custom_components.assist_router.conversation import Router, conversation, intent
from custom_components.assist_router.rules import RESTRICTED, device_aliases, clear_light_request, route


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
        self.r.model = AsyncMock(
            return_value={"kind": "proposal", "index": 0, "action": "down"}
        )
        conversation.async_converse = AsyncMock()

        async def apply(domain, service, data, **kwargs):
            self.assertEqual((domain, data["entity_id"]), ("light", "light.demo"))
            self.s.state = service.removeprefix("turn_")
            self.s.attributes.update(data)
            self.s.last_updated += 1

        self.call = h.services.async_call = AsyncMock(side_effect=apply)

    async def say(self, text, cid="abc"):
        return await self.r.async_process(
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
        self.assertTrue(
            all(c.args[1] in ("plan", "chat") for c in self.r.model.await_args_list)
        )
        self.assertEqual(route("打开台灯", {"a": "台灯", "b": "台灯"})[0], "ask")

    async def test_openai_router_uses_existing_key_and_parses_text(self):
        self.r.options["use_openai"] = True
        self.r.hass.config_entries.async_entries.return_value = [
            NS(disabled_by=None, data={"api_key": "fixture-key"})
        ]
        response = NS(status=200, json=AsyncMock(return_value={
            "output": [{"type": "message", "role": "assistant", "content": [
                {"type": "output_text", "text": '{"kind":"answer","text":"你好"}'}
            ]}]
        }))
        session = MagicMock()
        session.post.return_value.__aenter__.return_value = response
        with patch("custom_components.assist_router.conversation.async_get_clientsession", return_value=session):
            self.assertEqual(await Router.model(self.r, "你好", "chat", []), {
                "kind": "answer", "text": "你好"
            })
            args, kwargs = session.post.call_args
            self.assertEqual(args, ("https://api.openai.com/v1/responses",))
            self.assertEqual(kwargs["headers"]["Authorization"], "Bearer fixture-key")
            self.assertFalse(kwargs["allow_redirects"])
            self.assertFalse(kwargs["json"]["store"])
            self.assertEqual(kwargs["json"]["text"], {"format": {"type": "json_object"}})
            self.assertEqual(kwargs["json"]["input"][0]["role"], "developer")
            self.assertIn("JSON", kwargs["json"]["input"][0]["content"])
            self.assertNotIn("tools", kwargs["json"])
            response.json.return_value["output"].insert(0, {
                "type": "web_search_call", "status": "completed"
            })
            self.assertIn("你好", await Router.model(self.r, "公开天气", "search", []))
            self.assertEqual(session.post.call_args.kwargs["json"]["tools"], [{"type": "web_search"}])

    async def test_restricted_devices_scope(self):
        for label in ("门锁", "开门", "监控", "摄像头", "路由器", "防火墙"):
            self.assertIsNotNone(RESTRICTED.search(label))
            self.assertEqual(route("请联网搜索" + label, {})[0], "deny")
        for label in ("燃气", "浴霸", "洗衣机", "烘干机", "电暖", "加热", "插座"):
            self.assertIsNone(RESTRICTED.search(label))
            self.assertNotEqual(route("查询" + label, {})[0], "deny")

    async def test_bath_mode_is_local_and_uses_device_permissions(self):
        self.r.options["model_first"] = True
        hass = self.r.hass
        bath = NS(
            name="主卫浴霸",
            entity_id="climate.bath",
            state="off",
            attributes={
                "preset_modes": ["待机", "换气", "干燥", "AI恒温暖"],
                "preset_mode": "待机",
                "hvac_modes": ["off", "auto"],
            },
        )
        hass.states.async_all.side_effect = lambda domain: [bath] if domain == "climate" else []
        hass.states.get.return_value = bath

        async def apply(domain, service, data, **kwargs):
            self.assertEqual((domain, data["entity_id"]), ("climate", bath.entity_id))
            self.assertTrue(kwargs["blocking"])
            if service == "set_preset_mode":
                bath.attributes["preset_mode"] = data["preset_mode"]
                bath.state = "auto"
            else:
                self.assertEqual((service, data["hvac_mode"]), ("set_hvac_mode", "off"))
                bath.state = "off"

        hass.services.async_call.side_effect = apply
        await self.say("打开主卫浴霸换气功能。")
        self.assertEqual(bath.attributes["preset_mode"], "换气")
        await self.say("开启主卫浴霸干燥模式")
        await self.say("关闭主卫浴霸换气")
        self.assertEqual(bath.state, "auto")
        self.assertEqual(hass.services.async_call.await_count, 2)
        await self.say("主卫浴霸关闭干燥")
        self.assertEqual(bath.state, "off")
        await self.say("主卫浴霸打开换气功能")
        self.assertEqual(bath.state, "auto")
        await self.say("主谓浴霸关闭换气。")
        self.assertEqual(bath.state, "off")
        await self.say("开启主位浴霸。")
        intent.IntentResponse().async_set_speech.assert_called_with(
            "主卫浴霸要开哪个模式？可选换气、干燥、AI恒温暖。"
        )
        await self.say("主谓浴霸要开。")
        intent.IntentResponse().async_set_speech.assert_called_with(
            "主卫浴霸要开哪个模式？可选换气、干燥、AI恒温暖。"
        )
        await self.say("主谓浴霸。")
        intent.IntentResponse().async_set_speech.assert_called_with(
            "要关闭主卫浴霸，还是打开哪个模式？"
        )
        for phrase in ("打开主卫浴霸取暖功能", "打开主位浴霸取暖"):
            await self.say(phrase)
            self.assertEqual(bath.attributes["preset_mode"], "AI恒温暖")
        await self.say("关闭主卫浴霸恒温功能。")
        self.assertEqual(bath.state, "off")
        await self.say("打开主卫浴霸恒温暖")
        self.assertEqual(bath.attributes["preset_mode"], "AI恒温暖")
        bath.attributes["preset_modes"].append("速暖")
        await self.say("打开主卫浴霸取暖功能")
        intent.IntentResponse().async_set_speech.assert_called_with(
            "主卫浴霸有AI恒温暖、速暖，你指哪一个？"
        )
        bath.attributes["preset_modes"].remove("速暖")
        await self.say("主卫浴霸的取暖可以停了")
        self.assertEqual(bath.state, "off")
        await self.say("开启公卫浴霸换气")
        await self.say("打开主卫浴霸制冷")
        await self.say("打开主卫浴霸换气并开门锁")
        hass.auth.async_get_user.return_value.permissions.check_entity.return_value = False
        await self.say("打开主卫浴霸换气")
        self.assertEqual(hass.services.async_call.await_count, 10)
        self.r.model.assert_not_called()

    async def test_bath_colloquial_aliases_and_mode_followup(self):
        self.r.options.update(model_first=True, direct_lights=True, continuous=True)
        hass = self.r.hass
        presets = ["待机", "吹风", "干燥", "换气", "AI恒温暖", "除臭"]

        def device(name, eid):
            return NS(name=name, entity_id=eid, state="off", last_updated=0, attributes={
                "preset_modes": presets, "preset_mode": "待机", "hvac_modes": ["off", "auto"]
            })

        primary = device("主卫浴霸", "climate.primary")
        guest = device("公卫浴霸", "climate.guest")
        lights = NS(name="主卫浴霸", entity_id="light.primary", state="off", attributes={}, last_updated=0)
        all_states = {obj.entity_id: obj for obj in (primary, guest, lights)}
        hass.states.async_all.side_effect = lambda domain: [
            obj for obj in all_states.values() if obj.entity_id.startswith(domain + ".")
        ]
        hass.states.get.side_effect = all_states.get

        async def apply(domain, service, data, **kwargs):
            target = all_states[data["entity_id"]]
            if domain == "climate":
                if service == "set_preset_mode":
                    target.state = "auto"
                    target.attributes["preset_mode"] = data["preset_mode"]
                else:
                    self.assertEqual(data["hvac_mode"], "off")
                    target.state = "off"
            else:
                self.assertEqual(domain, "light")
                target.state = service.removeprefix("turn_")

        self.call.side_effect = apply
        await self.say("打开主卧卫生间的浴霸")
        self.call.assert_not_called()
        await self.say("取暖功能")
        self.assertEqual(primary.attributes["preset_mode"], "AI恒温暖")
        await self.say("主卫浴霸现在在运行吗？")
        intent.IntentResponse().async_set_speech.assert_called_with("主卫浴霸正在运行，模式为AI恒温暖。")
        await self.say("主浴室浴霸的热风可以停了")
        self.assertEqual(primary.state, "off")
        await self.say("客卫浴霸打开通风")
        self.assertEqual(guest.attributes["preset_mode"], "换气")
        await self.say("公卫浴霸开去味")
        self.assertEqual(guest.attributes["preset_mode"], "除臭")
        await self.say("打开主卫生间浴霸照明灯")
        self.assertEqual(lights.state, "on")
        await self.say("打开公卫浴霸", cid="old")
        key = next(key for key in self.r.sessions if key[-1] == "old")
        saved = self.r.sessions[key]
        self.r.sessions[key] = (*saved[:-1], (0, *saved[-1][1:]))
        await self.say("取暖", cid="old")
        self.assertEqual(guest.attributes["preset_mode"], "除臭")
        await self.say("取暖", cid="other")
        self.assertEqual(self.call.await_count, 5)

        exact = device("客卫浴霸", "climate.guest_exact")
        all_states[exact.entity_id] = exact
        await self.say("客卫浴霸打开通风")
        self.assertEqual(exact.attributes["preset_mode"], "换气")
        self.assertEqual(guest.attributes["preset_mode"], "除臭")

    def test_device_aliases_and_literal_multi_room_name(self):
        from custom_components.assist_router import proposals

        self.assertIn("主卧冷气", device_aliases("主卧空调空调", "climate", "主卧"))
        self.assertIn("主卧纱窗帘", device_aliases("主卧纱帘窗帘电机", "cover", "主卧"))
        self.assertIn("主卧电扇", device_aliases("风扇灯风扇", "fan", "主卧"))
        self.assertEqual(clear_light_request("打开玄关灯条", {"light.entrance": "玄关灯带"}, []),
                         ("on", "light.entrance"))
        self.assertIsNone(clear_light_request("打开玄关灯条",
            {"light.entrance": "玄关灯带", "light.second": "玄关灯条"}, []))
        item = proposals.Candidate("light.hall", 0, {
            "name": "走廊书房灯", "area": "客厅", "domain": "light", "state": "on"
        })
        self.assertIsNone(proposals.conflict("关掉走廊书房灯", item, "off"))
        self.assertIsNotNone(proposals.conflict("把玄关灯和走廊书房灯关掉", item, "off"))
        self.assertIsNotNone(proposals.conflict("调亮主卧灯", item, "up"))

    async def test_bath_light_does_not_target_same_named_climate(self):
        self.r.options.update(model_first=True, direct_lights=True)
        hass = self.r.hass
        light = NS(name="主卫浴霸", entity_id="light.bath", state="on",
                   attributes={}, last_updated=0)
        bath = NS(name="主卫浴霸", entity_id="climate.bath", state="auto",
                  attributes={"preset_modes": ["换气"], "preset_mode": "换气"},
                  last_updated=0)
        hass.states.async_all.side_effect = lambda domain: [light] if domain == "light" else [bath]
        hass.states.get.side_effect = {light.entity_id: light, bath.entity_id: bath}.get

        async def apply(domain, service, data, **kwargs):
            self.assertEqual((domain, data["entity_id"]), ("light", light.entity_id))
            light.state = service.removeprefix("turn_")
            light.last_updated += 1

        self.call.side_effect = apply
        await self.say("关闭主位浴霸灯。")
        self.assertEqual((light.state, bath.state, bath.attributes["preset_mode"]),
                         ("off", "auto", "换气"))
        intent.IntentResponse().async_set_speech.assert_called_with("主卫浴霸灯已关闭")
        await self.say("主卫浴霸打开照明。")
        self.assertEqual(light.state, "on")
        await self.say("主卫浴霸灯先关了吧。")
        self.assertEqual(light.state, "off")
        await self.say("主卫浴霸灯要开一下")
        self.assertEqual(light.state, "on")
        self.r.options["direct_lights"] = False
        await self.say("关闭主卫浴霸灯。")
        self.assertEqual(light.state, "on")
        intent.IntentResponse().async_set_speech.assert_called_with(
            "要关闭主卫浴霸灯吗？请在45秒内说确认或取消。"
        )
        await self.say("确认")
        self.assertEqual(light.state, "off")
        hass.auth.async_get_user.return_value.permissions.check_entity.return_value = False
        self.r.options["direct_lights"] = True
        await self.say("打开主卫浴霸灯")
        self.assertEqual(light.state, "off")
        self.assertEqual(self.call.await_count, 5)
        self.r.model.assert_not_called()

    async def test_check(self):
        await self.say("书房台灯有点刺眼，帮我调一下")
        self.call.assert_not_called()
        await self.say("确认")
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
        self.assertTrue(
            all(c.args[1] in ("plan", "chat") for c in self.r.model.await_args_list)
        )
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

    async def test_brightness_sequence(self):
        for index, phrase in enumerate(
            [
                "把书房台灯调亮一点。",
                "再亮一点。再亮一点。",
                "把书房台灯亮度调高一点。",
                "把书房台灯亮度调亮一点。",
            ],
            1,
        ):
            await self.say(phrase)
            self.assertEqual(self.call.await_count, index)
            self.assertEqual(self.s.attributes["brightness"], 120 + index * 26)
        self.r.model.assert_not_called()
        conversation.async_converse.assert_not_called()

    async def test_brightness_variants(self):
        await self.say("把书房台灯的亮度调低一点")
        await self.say("再调高一点，再调高一点")
        await self.say("亮度调暗一点")
        self.assertEqual(self.s.attributes["brightness"], 94)
        self.assertEqual(self.call.await_count, 3)
        self.r.model.assert_not_called()

    async def test_brightness_guards(self):
        await self.say("再亮一点。再亮一点。")
        await self.say("调高一点")
        await self.say("把书房台灯亮度调高一点", "first")
        await self.say("再亮一点", "other")
        await self.say("再亮一点。再暗一点。", "first")
        await self.say("不要把书房台灯亮度调高一点")
        self.call.assert_awaited_once()
        self.assertTrue(
            all(c.args[1] in ("plan", "chat") for c in self.r.model.await_args_list)
        )
        conversation.async_converse.assert_not_called()

    async def test_room_and_fuzzy(self):
        self.s.name = "书房过道灯  灯"
        await self.say("书房")
        self.r.model.return_value = {"kind": "proposal", "index": 0, "action": "up"}
        await self.say("过道灯太暗了，你帮我调高一点。")
        await self.say("确认")
        self.assertEqual(self.s.attributes["brightness"], 146)
        await self.say("还是有点暗。")
        await self.say("确认")
        self.assertEqual(self.s.attributes["brightness"], 172)
        await self.say("恢复到最开始的亮度")
        await self.say("确认")
        self.assertEqual(self.s.attributes["brightness"], 120)
        self.assertEqual(self.call.await_count, 3)

    async def test_no_authority_from_model(self):
        self.r.model.return_value = {
            "kind": "proposal",
            "index": 0,
            "action": "down",
            "service": "untrusted",
        }
        await self.say("书房台灯光线太强了，柔和一点")
        self.r.model.assert_awaited_once()
        await self.say("好的")
        self.call.assert_not_called()
        self.r.model.return_value = "up"
        await self.say("书房台灯太暗了，调低一点")
        self.call.assert_not_called()

    async def test_room_isolation(self):
        await self.say("书房")
        await self.say("台灯太暗了，帮我调一下", "other")
        await self.say("台灯太暗了，帮我调一下", "abc")
        self.assertEqual(self.call.await_count, 0)
        self.assertEqual(self.r.model.await_count, 2)
        import json

        self.assertEqual(
            [json.loads(c.args[0])["room"] for c in self.r.model.await_args_list],
            [None, "书房"],
        )

    async def test_opt_in(self):
        self.assertNotEqual(route("今天金价多少", {})[0], "search")
        for q in ("今天黄金多少钱", "明天上海天气怎么样", "最新科技新闻"):
            self.assertEqual(route(q, {}, auto_search=True)[0], "search")
        for q in (
            "明天天气怎么样",
            "不要联网搜今天金价",
            "今天会议安排",
            "联网查我的钉钉待办",
            "公司园区天气",
            "我家附近天气",
        ):
            self.assertNotEqual(route(q, {}, auto_search=True)[0], "search")
        self.assertEqual(route("联网搜一下杭州明天天气", {})[0], "search")
        await self.say("介绍下太阳")
        self.r.options["auto_search"] = True
        await self.say("实时金价")
        self.r.model.assert_awaited_with("实时金价", "search", [])
        self.call.assert_not_called()

    async def test_revoked(self):
        await self.say("把书房台灯调亮一点")
        self.r.hass.states.async_all.return_value = []
        await self.say("再亮一点")
        self.call.assert_awaited_once()

    async def test_model_protocol(self):
        from unittest.mock import patch
        from custom_components.assist_router import conversation as module

        self.r.options["source"] = "fake"
        self.r.model = Router.model.__get__(self.r)
        source = NS(entry_id="fake", data={"api_key": "fake"})
        with (
            patch.object(module, "provider", return_value=source),
            patch.object(module, "async_get_clientsession") as client,
        ):
            request = client.return_value.post
            res = request.return_value.__aenter__.return_value
            res.status = 200
            for value in (
                '{"action":"down","service":"turn_off"}',
                '{"action":"up"}',
                "broken",
                '{"action":"unknown"}',
                '{"kind":"proposal","index":0,"action":"down"}',
            ):
                res.json = AsyncMock(
                    return_value={"choices": [{"message": {"content": value}}]}
                )
                await self.say("书房台灯太亮了调一下")
                self.call.assert_not_called()
            await self.say("确认")
            self.call.assert_awaited_once()
            body = request.call_args.kwargs["json"]
            self.assertNotIn("tools", body)
            self.assertEqual(body["response_format"], {"type": "json_object"})
            self.assertNotIn("light.demo", str(body["messages"]))
            await self.say("联网查最新新闻")
            self.assertEqual(
                request.call_args.kwargs["json"]["tools"],
                [{"type": "deepseek_web_search"}],
            )
            self.call.assert_awaited_once()

    async def test_private_data_and_conflict(self):
        self.r.options["auto_search"] = True
        for text in (
            "联网查我的会议",
            "查询钉钉待办",
            "不要把书房台灯调亮",
            "如果书房台灯太暗了调亮一点",
        ):
            await self.say(text)
        self.call.assert_not_called()
        self.r.model.assert_not_called()

    async def test_homophone(self):
        response = await self.say("叔房的台灯调暗一点")
        self.assertTrue(response.continue_conversation)
        self.r.model.assert_awaited_once()
        self.call.assert_not_called()
        await self.say("确认", "other")
        self.call.assert_not_called()
        await self.say("确认")
        await self.say("确认")
        self.call.assert_awaited_once()
        self.assertEqual(self.s.attributes["brightness"], 94)

    async def test_expiry_cancel_and_stale(self):
        for change in ("time", "state", "cancel", "revoke"):
            await self.say("叔房的台灯调暗一点")
            k = next(iter(self.r.sessions))
            session = self.r.sessions[k]
            if change == "time":
                self.r.sessions[k] = (*session[:-1], (0, *session[-1][1:]))
            elif change == "state":
                self.s.last_updated += 1
            elif change == "cancel":
                await self.say("取消")
            else:
                self.r.hass.auth.async_get_user.return_value.permissions.check_entity.return_value = False
            await self.say("确认")
            self.call.assert_not_called()

    async def test_unknown_phrase(self):
        self.r.model.side_effect = [
            {"kind": "devices"},
            {"kind": "proposal", "index": 0, "action": "level", "value": 35},
        ]
        await self.say("这里看书费劲，帮我改善一下")
        self.assertEqual(
            [c.args[1] for c in self.r.model.await_args_list], ["chat", "plan"]
        )
        self.call.assert_not_called()
        await self.say("确认")
        self.assertEqual(self.s.attributes["brightness"], 89)

    async def test_bad_plan(self):
        for fields in (
            {"index": -1},
            {"index": False},
            {"index": 2},
            {"action": "level", "value": 101},
            {"action": "off", "value": 0},
            {"action": "unlock"},
            {"action": "level", "value": True},
        ):
            self.r.model.return_value = {
                "kind": "proposal",
                "index": 0,
                "action": "on",
                **fields,
            }
            await self.say("灯有点暗")
            await self.say("确认")
        self.call.assert_not_called()

    async def test_hidden(self):
        from unittest.mock import patch
        from custom_components.assist_router import proposals

        with patch.object(proposals, "async_should_expose", return_value=False):
            await self.say("灯有点暗")
        self.s.name = "摄像头照明"
        await self.say("灯有点暗")
        self.s.name = "台灯"
        self.r.hass.auth.async_get_user.return_value.permissions.check_entity.return_value = False
        await self.say("灯有点暗")
        self.r.model.assert_not_called()
        self.call.assert_not_called()

    async def test_native_failures(self):
        from custom_components.assist_router.conversation import intent

        no_match = intent.IntentResponseErrorCode.NO_INTENT_MATCH
        for err, success in (
            ("failed_to_handle", []),
            (no_match, [1]),
            ("no_valid_targets", []),
            (no_match, []),
        ):
            conversation.async_converse.return_value = NS(
                response=NS(error_code=err, success_results=success, failed_results=[])
            )
            await self.say("打开窗帘")
        self.r.model.assert_awaited_once()
        self.call.assert_not_called()

    async def test_other_domains(self):
        for domain, attrs, op, service, after in [
            ("fan", {}, "off", "turn_off", "off"),
            (
                "cover",
                {"device_class": "curtain", "supported_features": 3},
                "close",
                "close_cover",
                "closed",
            ),
        ]:
            self.s.entity_id = domain + ".demo"
            self.s.name = "书房设备"
            self.s.state = "on" if domain == "fan" else "open"
            self.s.attributes = attrs
            self.r.model.return_value = {"kind": "proposal", "index": 0, "action": op}

            async def apply(d, svc, data, **kwargs):
                self.assertEqual(
                    (d, svc, data), (domain, service, {"entity_id": self.s.entity_id})
                )
                self.s.state = after

            self.call.side_effect = apply
            self.call.reset_mock()
            await self.say("书房设备帮我关掉")
            self.call.assert_not_called()
            await self.say("确认")
            self.call.assert_awaited_once()

    async def test_clarification_and_read_only(self):
        from homeassistant.auth.permissions.const import POLICY_READ

        self.r.hass.auth.async_get_user.return_value.permissions.check_entity.side_effect = (
            lambda eid, policy: policy is POLICY_READ
        )
        self.r.model.side_effect = [
            {"kind": "clarify", "text": "哪个房间？"},
            {"kind": "proposal", "index": 0, "action": "off"},
        ]
        await self.say("帮我把那盏灯关掉")
        await self.say("书房")
        self.assertEqual(len(self.r.model.call_args.args[2]), 2)
        await self.say("确认")
        self.call.assert_not_called()

    async def test_room_mishearing_and_correction(self):
        self.s.name = "主卫灯组"
        other = NS(**{**vars(self.s), "name": "主卧灯组", "entity_id": "light.b"})
        self.r.hass.states.async_all.return_value = [self.s, other]
        result = await self.say("主谓的灯调暗点")
        self.assertTrue(result.continue_conversation)
        self.r.model.assert_not_called()
        await self.say("主卫灯组")
        self.assertEqual(self.r.model.call_args.args[1], "plan")
        self.assertEqual(self.r.model.call_args.args[2][0]["content"], "主谓的灯调暗点")
        self.call.assert_not_called()
        await self.say("确认")
        self.call.assert_awaited_once()

    async def test_wrong_room_or_direction(self):
        for text in ("客厅灯有点刺眼", "帮我把书房的灯再调亮一些"):
            await self.say(text)
            await self.say("确认")
        self.call.assert_not_called()

    async def test_off_dimming(self):
        self.s.state = "off"
        self.s.attributes = {"supported_color_modes": ["color_temp"]}
        self.r.model.return_value = {"kind": "proposal", "index": 0, "action": "on"}
        result = await self.say("书房台灯帮我调暗一点")
        self.assertIn("关着", result.response.async_set_speech.call_args.args[0])
        await self.say("确认")
        self.call.assert_not_called()

    async def test_query_follow_up(self):
        for text in ("书房台灯开着吗", "书房那盏灯开着吗"):
            self.r.model.return_value = {
                "kind": "proposal",
                "index": 0,
                "action": "status",
            }
            await self.say(text)
            self.r.model.return_value = {
                "kind": "proposal",
                "index": 0,
                "action": "down",
            }
            await self.say("再暗一点")
            self.assertIn("书房台灯开着", self.r.model.call_args.args[2][-1]["content"])
            await self.say("取消")
            await self.say("确认")
        self.call.assert_not_called()

    async def test_off_after_correction(self):
        self.s.name = "主卫灯组"
        self.s.state = "off"
        self.s.attributes = {"supported_color_modes": ["color_temp"]}
        self.r.model.return_value = {"kind": "clarify", "text": "只能开关，要打开吗？"}
        await self.say("主谓的灯调暗一点")
        result = await self.say("主卫灯组")
        self.assertIn(
            "支持调光，现在关着", result.response.async_set_speech.call_args.args[0]
        )
        self.r.model.assert_not_called()
        await self.say("确认")
        self.call.assert_not_called()

    async def test_chat_question_is_not_device_clarification(self):
        self.r.model.return_value = {"kind": "answer", "text": "想听哪个故事？"}
        await self.say("讲故事")
        await self.say("神话故事")
        self.assertEqual(self.r.model.call_args.args[1], "chat")

    async def test_wrong_level_or_named_device(self):
        other = NS(**{**vars(self.s), "name": "书房顶灯", "entity_id": "light.b"})
        self.r.hass.states.async_all.return_value = [self.s, other]
        self.r.model.return_value = {
            "kind": "proposal",
            "index": 0,
            "action": "level",
            "value": 85,
        }
        for text in ("书房台灯帮忙调到35%", "书房顶灯帮忙调到85%"):
            await self.say(text)
            await self.say("确认")
        self.call.assert_not_called()

    async def test_model_first_forecast(self):
        from datetime import datetime, timezone
        from unittest.mock import patch

        self.r.options.update(model_first=True, home_city="杭州", continuous=True)
        self.r.local_now = lambda: datetime(2026, 12, 20, tzinfo=timezone.utc)
        state = NS(
            entity_id="weather.test",
            state="sunny",
            attributes={"temperature": 5, "secret": "private"},
        )
        self.r.hass.states.async_all.side_effect = lambda domain: (
            [state] if domain == "weather" else [self.s]
        )
        self.call.side_effect = None
        self.call.return_value = {
            "weather.test": {
                "forecast": [
                    dict(
                        datetime=f"2026-12-{d}T10:00:00+00:00",
                        condition="cloudy",
                        latitude=90,
                    )
                    for d in range(20, 26)
                ]
            }
        }
        dt = NS(parse_datetime=datetime.fromisoformat, as_local=lambda t: t)
        answers = ["今天晴", "明天多云", "目前有6天预报", "目前有6天预报"]
        self.r.model.side_effect = [
            v for a in answers for v in ({"kind": "weather", "city": ""}, a)
        ]
        with patch.dict(sys.modules, {"homeassistant.util": NS(dt=dt)}):
            for i, q in enumerate(
                ["今天天气怎么样？", "明天呢？", "来一周怎么样呢？", "未来一周的天气。"]
            ):
                self.assertTrue((await self.say(q)).continue_conversation)
                dispatch, forecast = self.r.model.await_args_list[-2:]
                self.assertEqual(dispatch.args[1], "dispatch")
                self.assertEqual(len(dispatch.args[2]), i * 2)
                self.assertEqual(forecast.args[1], "forecast")
                self.assertIn('"available_days": 6', forecast.args[0])
                for field in ("weather.test", "latitude", "private"):
                    self.assertNotIn(field, forecast.args[0])
            self.r.model.side_effect = [{"kind": "weather", "city": "上海"}]
            await self.say("上海呢", "other")
            self.assertEqual(self.r.model.call_args.args[2], [])
        self.assertEqual(self.call.await_count, 4)
        for c in self.call.await_args_list:
            self.assertEqual(c.args[:2], ("weather", "get_forecasts"))
        conversation.async_converse.assert_not_called()

    async def test_model_first_search(self):
        self.r.options.update(model_first=True, auto_search=True)
        self.r.model.side_effect = [
            {"kind": "search", "query": "今天黄金的行情怎么样？"},
            "已搜索",
            {"kind": "search", "query": "今天黄金的行情怎么样？"},
            {"kind": "search", "query": "今天黄金的行情怎么样？"},
        ]
        q = "今天黄金的行情怎么样？"
        await self.say(q)
        self.r.model.assert_awaited_with(q, "search", [])
        await self.say("不要联网查黄金行情")
        await self.say("我家附近天气")
        await self.say("我的验证码")
        self.assertEqual(self.r.model.await_count, 4)
        self.call.assert_not_called()

    async def test_model_first_controls(self):
        self.r.options["model_first"] = True
        self.r.model.side_effect = [
            {"kind": "devices"},
            {"kind": "proposal", "index": 0, "action": "down"},
            {"kind": "devices"},
            {"kind": "proposal", "index": 0, "action": "down"},
            {"kind": "restore", "initial": True},
        ]
        await self.say("书房台灯调暗一点")
        self.call.assert_not_called()
        await self.say("确认", "other")
        self.call.assert_not_called()
        await self.say("确认")
        self.assertEqual(self.s.attributes["brightness"], 94)
        await self.say("再暗一点")
        await self.say("是的")
        self.assertEqual(self.s.attributes["brightness"], 68)
        await self.say("恢复最开始的亮度")
        self.assertEqual(self.call.await_count, 2)
        await self.say("确认")
        self.assertEqual(self.s.attributes["brightness"], 120)
        self.assertEqual(self.call.await_count, 3)
        conversation.async_converse.assert_not_called()

    async def test_model_first_fail_closed(self):
        self.r.options["model_first"] = True
        self.r.model.side_effect = [
            {"kind": "devices"},
            {"kind": "proposal", "index": 0, "action": "off"},
            {"kind": "execute", "service": "turn_on"},
            TimeoutError(),
        ]
        await self.say("关闭书房台灯")
        self.s.last_updated += 1
        await self.say("确认")
        await self.say("打开书房台灯")
        await self.say("打开书房台灯")
        await self.say("确认")
        self.call.assert_not_called()
        conversation.async_converse.assert_not_called()

    async def test_model_first_api_contract(self):
        from unittest.mock import patch
        from custom_components.assist_router import conversation as module

        self.r.options.update(source="fake", model_first=True, auto_search=True)
        self.r.hass.config.time_zone = "Asia/Shanghai"
        self.r.model = Router.model.__get__(self.r)
        source = NS(entry_id="fake", data={"api_key": "fake"})
        with (
            patch.object(module, "provider", return_value=source),
            patch.object(module, "async_get_clientsession") as client,
        ):
            request = client.return_value.post
            res = request.return_value.__aenter__.return_value
            res.status = 200
            res.json = AsyncMock(
                side_effect=[
                    {
                        "choices": [
                            {
                                "message": {
                                    "content": '{"kind":"search","query":"黄金行情"}'
                                }
                            }
                        ]
                    },
                    {"choices": [{"message": {"content": "unverified"}}]},
                ]
            )
            result = await self.say("今天黄金的行情怎么样？")
            self.assertIn(
                "未确认搜索", result.response.async_set_speech.call_args.args[0]
            )
            a, b = request.call_args_list
            for req in (a, b):
                self.assertEqual(req.kwargs["json"]["max_tokens"], 500)
            self.assertEqual(
                a.kwargs["json"]["response_format"], {"type": "json_object"}
            )
            self.assertNotIn("tools", a.kwargs["json"])
            self.assertIn("tools", b.kwargs["json"])
            self.assertEqual(len(b.kwargs["json"]["messages"]), 2)
        self.call.assert_not_called()

    async def test_model_first_cancel_and_expiry(self):
        self.r.options["model_first"] = True
        self.r.model.side_effect = [
            {"kind": "devices"},
            {"kind": "proposal", "index": 0, "action": "off"},
        ] * 2
        await self.say("关闭书房台灯")
        await self.say("取消")
        await self.say("确认")
        await self.say("关闭书房台灯")
        key = next(iter(self.r.sessions))
        entry = self.r.sessions[key]
        self.r.sessions[key] = (*entry[:-1], (0, *entry[-1][1:]))
        await self.say("是的")
        self.call.assert_not_called()

    async def test_weather_failure_recovery(self):
        from unittest.mock import patch
        from custom_components.assist_router import conversation as module

        self.r.options["model_first"] = True
        self.r.hass.config.time_zone = "Asia/Shanghai"
        weather = {"kind": "weather", "city": "杭州"}
        self.r.model.side_effect = [
            weather,
            "明天晴",
            weather,
            "后天多云",
            ValueError("private"),
            weather,
            TimeoutError("private"),
            weather,
            weather,
            None,
        ]
        data = {
            "unit": "°C",
            "daily": {
                "2026-12-21": {"condition": "sunny", "templow": -2, "temperature": 5}
            },
        }
        with patch.object(module, "forecast", new_callable=AsyncMock) as read:
            read.side_effect = [data, data, data, RuntimeError("private"), data]
            await self.say("明天杭州天气怎么样？")
            await self.say("后天呢？")
            with self.assertLogs(module.__name__, level="WARNING") as logs:
                await self.say("未来一周都怎么样？")
                result = await self.say("未来一周都怎么样？")
                self.assertEqual(len(self.r.model.await_args_list[-2].args[2]), 4)
                self.assertIn(
                    "21日晴", result.response.async_set_speech.call_args.args[0]
                )
                result = await self.say("后天呢？")
                self.assertIn(
                    "读取天气预报", result.response.async_set_speech.call_args.args[0]
                )
                result = await self.say("一周呢？")
                self.assertIn(
                    "1天预报", result.response.async_set_speech.call_args.args[0]
                )
            for phase in ("dispatch", "weather_read", "forecast"):
                self.assertIn(phase, str(logs.output))
            for private in ("private", "杭州", "后天", "未来一周"):
                self.assertNotIn(private, str(logs.output))
        self.call.assert_not_called()
        conversation.async_converse.assert_not_called()

    async def test_public_follow_up(self):
        self.r.options.update(model_first=True, auto_search=True)
        long_question = "请帮我分析近期国际黄金价格变化，并结合最近一个交易日的公开数据解释美元指数、实际利率和央行购金需求对走势的影响。"
        self.assertGreater(len(long_question), 48)
        self.r.model.side_effect = [
            {"kind": "search", "query": "近期黄金价格与走势"},
            "公开行情摘要",
            {"kind": "answer", "text": "结合刚才行情分析"},
            {"kind": "search", "query": "最新黄金价格与实际利率变化"},
            "补充数据",
            {"kind": "search", "query": long_question},
            "完整分析",
        ]
        await self.say("最近的黄金行情怎么样？")
        await self.say("你怎么看待黄金的行情趋势呢？")
        self.assertEqual(self.r.model.call_args.args[2][-1]["content"], "公开行情摘要")
        self.assertEqual(self.r.model.await_count, 3)
        await self.say("那结合最新数据呢？")
        self.r.model.assert_awaited_with("最新黄金价格与实际利率变化", "search", [])
        await self.say(long_question)
        self.r.model.assert_awaited_with(long_question, "search", [])
        self.call.assert_not_called()

    async def test_rewritten_search_privacy(self):
        from custom_components.assist_router.semantic import search_allowed

        opts = dict(search=True, auto_search=True)
        for q in (
            "我的验证码",
            "家庭地址",
            "主卧灯组",
            "我家附近",
            "不要联网",
            "别再上网",
            "禁止搜索",
            "不要再搜",
            "请查聊天记录",
            "银行卡",
            "12345678901",
            "light.private",
        ):
            self.assertFalse(search_allowed(q, opts, "公开新闻"), q)
            self.assertFalse(search_allowed("公开新闻", opts, q), q)
        for query in (None, {}, "  "):
            self.assertFalse(search_allowed("最近黄金行情", opts, query))
        self.assertFalse(
            search_allowed("联网查天气", dict(search=False, auto_search=True), "天气")
        )
        self.assertFalse(search_allowed("最近黄金行情", dict(search=True), "黄金行情"))
        self.assertTrue(search_allowed("联网查黄金行情", dict(search=True), "黄金行情"))

    async def test_model_memory_boundaries(self):
        from unittest.mock import patch

        self.r.options["model_first"] = True
        self.r.model.return_value = {"kind": "answer", "text": "回答"}
        with patch(
            "custom_components.assist_router.conversation.monotonic", return_value=100
        ) as clock:
            for i in range(21):
                await self.say(str(i))
            clock.return_value = 999
            await self.say("继续")
            history = self.r.model.call_args.args[2]
            self.assertEqual(len(history), 40)
            self.assertEqual(history[0]["content"], "1")
            clock.return_value = 1899
            await self.say("下一段")
            self.assertEqual(self.r.model.call_args.args[2], [])

    async def test_continuous_answers_and_stop(self):
        self.r.options.update(model_first=True, continuous=True, auto_search=True)
        self.r.model.side_effect = [
            {"kind": "answer", "text": "普通回答"},
            {"kind": "search", "query": "近期新闻"},
            "搜索回答",
            {"kind": "answer", "text": "新会话"},
        ]
        self.assertTrue((await self.say("你好")).continue_conversation)
        self.assertTrue((await self.say("最近有什么新闻")).continue_conversation)
        for phrase in (
            "结束对话。",
            "没事了",
            "谢谢，再见！",
            "停止聆听",
            "拜拜",
            "结束会话吧",
            "  ",
        ):
            self.assertFalse((await self.say(phrase)).continue_conversation)
            self.assertFalse(self.r.sessions)
        self.assertEqual(self.r.model.await_count, 3)
        await self.say("再见用英语怎么说？")
        self.assertEqual(self.r.model.call_args.args[2], [])
        self.call.assert_not_called()

    async def test_continuous_device_and_cancel(self):
        self.r.options.update(model_first=True, continuous=True)
        self.r.model.side_effect = [
            {"kind": "devices"},
            {"kind": "proposal", "index": 0, "action": "off"},
        ] * 3
        self.assertTrue((await self.say("关闭书房台灯")).continue_conversation)
        self.assertTrue((await self.say("是的。")).continue_conversation)
        self.call.assert_awaited_once()
        for phrase in ("没事了", "取消。"):
            self.assertTrue((await self.say("关闭书房台灯")).continue_conversation)
            self.assertFalse((await self.say(phrase)).continue_conversation)
            self.assertFalse((await self.say("确认")).continue_conversation)
        self.call.assert_awaited_once()

    async def test_continuous_opt_in(self):
        self.r.options["model_first"] = True
        self.r.model.return_value = {"kind": "answer", "text": "你好"}
        self.assertFalse((await self.say("你好")).continue_conversation)
        self.r.options["continuous"] = True
        self.assertTrue((await self.say("你好")).continue_conversation)
        self.assertFalse((await self.say("我的验证码")).continue_conversation)
        self.r.model.side_effect = TimeoutError()
        self.assertFalse((await self.say("你好")).continue_conversation)

    async def test_repeated_confirmation_once(self):
        self.r.options.update(model_first=True, continuous=True)
        for phrase in ("确定。确定。", "确认，确认。", "是的是的"):
            self.r.model.side_effect = [
                {"kind": "devices"},
                {"kind": "proposal", "index": 0, "action": "off"},
            ]
            self.s.state = "on"
            self.call.reset_mock()
            await self.say("关闭书房台灯。")
            result = await self.say(phrase)
            self.assertTrue(result.continue_conversation)
            self.assertEqual(self.s.state, "off")
            await self.say(phrase)
            self.call.assert_awaited_once()

    async def test_repeated_confirmation_guards(self):
        self.r.options.update(model_first=True, continuous=True)
        for change in ("other", "expired", "changed", "cancel", "mixed"):
            self.r.model.side_effect = [
                {"kind": "devices"},
                {"kind": "proposal", "index": 0, "action": "off"},
                {"kind": "answer", "text": "请再说明一下。"},
            ]
            await self.say("关闭书房台灯。")
            if change == "expired":
                key = next(iter(self.r.sessions))
                entry = self.r.sessions[key]
                self.r.sessions[key] = (*entry[:-1], (0, *entry[-1][1:]))
            elif change == "changed":
                self.s.last_updated += 1
            elif change == "cancel":
                await self.say("取消")
            await self.say(
                "确定。取消。" if change == "mixed" else "确定。确定。",
                "other" if change == "other" else "abc",
            )
            self.call.assert_not_called()
            self.r.sessions.clear()

    async def test_direct_lights(self):
        self.r.options.update(model_first=True, continuous=True, direct_lights=True)
        for name, phrase, op in [
            ("书房灯", "关闭书房灯。", "off"),
            ("客厅主灯  灯", "帮我打开客厅的主灯", "on"),
            ("主卧灯组", "把主卧灯调到50%", 50),
            ("主卧灯组", "再亮一点", "up"),
            ("餐边柜灯组", "请把餐边柜灯组关掉", "off"),
        ]:
            self.s.name = name
            decision = {"kind": "proposal", "index": 0, "action": op}
            if type(op) is int:
                decision.update(action="level", value=op)
            self.r.model.side_effect = [{"kind": "devices"}, decision]
            self.call.reset_mock()
            result = await self.say(phrase)
            self.call.assert_awaited_once()
            self.assertTrue(result.continue_conversation)
            if op in ("on", "off"):
                self.assertEqual(self.s.state, op)
                self.assertEqual(
                    result.response.async_set_speech.call_args.args[0],
                    "已打开" if op == "on" else "已关闭",
                )
            else:
                self.assertEqual(
                    self.s.attributes["brightness"], 127 if op == 50 else 153
                )
            if op == "off":
                await self.say("确认")
                self.call.assert_awaited_once()
        conversation.async_converse.assert_not_called()

    async def test_direct_lights_require_agreement(self):
        self.r.options.update(model_first=True, direct_lights=True)
        for phrase in (
            "不要关闭书房台灯",
            "如果关闭书房台灯",
            "关闭书房台灯吗？",
            "关闭书房台灯，算了",
            "关闭那盏灯",
            "关掉全屋灯",
            "打开书房台灯",
            "关闭书房台灯和顶灯",
            "关闭叔房台灯",
            "你能关闭书房台灯吗",
        ):
            self.r.model.side_effect = [
                {"kind": "devices"},
                {"kind": "proposal", "index": 0, "action": "off"},
            ]
            await self.say(phrase, phrase)
            self.call.assert_not_called()
        self.s.name = "主卧灯组"
        self.r.hass.states.async_all.return_value = [
            self.s,
            NS(**{**vars(self.s), "name": "主卧灯", "entity_id": "light.other"}),
        ]
        self.r.model.side_effect = [
            {"kind": "devices"},
            {"kind": "proposal", "index": 0, "action": "off"},
        ]
        await self.say("关闭主卧灯")
        self.call.assert_not_called()

    async def test_direct_light_context_guard(self):
        from unittest.mock import patch

        self.r.options.update(model_first=True, direct_lights=True)
        self.r.model.side_effect = [
            {"kind": "devices"},
            {"kind": "proposal", "index": 0, "action": "up"},
        ] * 4
        with patch(
            "custom_components.assist_router.conversation.monotonic", return_value=100
        ) as clock:
            await self.say("书房台灯调亮一点")
            await self.say("再亮一点", "other")
            clock.return_value = 146
            await self.say("再亮一点")
            await self.say("再亮一点")
            self.call.assert_awaited_once()

    async def test_direct_light_state_change(self):
        self.r.options.update(model_first=True, direct_lights=True)

        async def decide(text, mode, history):
            if mode == "dispatch":
                return {"kind": "devices"}
            self.s.last_updated += 1
            return {"kind": "proposal", "index": 0, "action": "off"}

        self.r.model.side_effect = decide
        await self.say("关闭书房台灯")
        self.call.assert_not_called()

    async def test_new_room_does_not_inherit_previous_lamp(self):
        import json

        self.r.options.update(model_first=True, direct_lights=True)
        self.s.name = "书房灯"
        self.r.model.side_effect = [
            {"kind": "devices"},
            {"kind": "proposal", "index": 0, "action": "on"},
            {"kind": "devices"},
            {"kind": "proposal", "index": 0, "action": "off"},
        ]
        await self.say("打开书房灯。")
        study = NS(**{**vars(self.s), "entity_id": "light.study"})
        self.s.name = "主卧灯组"
        self.r.hass.states.async_all.return_value = [study, self.s]
        await self.say("关闭主卧灯。")
        dispatch, plan = self.r.model.await_args_list[-2:]
        self.assertEqual(dispatch.args[2], [])
        self.assertEqual(plan.args[2], [])
        payload = json.loads(plan.args[0])
        self.assertIsNone(payload["room"])
        self.assertEqual([i["name"] for i in payload["devices"]], ["主卧灯组"])
        self.assertFalse(payload["devices"][0]["previous"])
        self.assertEqual(self.s.state, "off")

    async def test_named_command_supersedes_old_prompt(self):
        from unittest.mock import patch

        self.r.options.update(model_first=True, direct_lights=True)
        self.s.name = "主卧床尾灯  灯"
        other = NS(**{**vars(self.s), "name": "主卧灯组", "entity_id": "light.group"})
        self.r.hass.states.async_all.return_value = [self.s, other]
        for delay in (1, 10, 44, 45, 130):
            with patch(
                "custom_components.assist_router.conversation.monotonic",
                return_value=100,
            ) as clock:
                self.r.model.side_effect = [
                    {"kind": "devices"},
                    {"kind": "proposal", "index": 1, "action": "off"},
                    {"kind": "devices"},
                    {"kind": "proposal", "index": 0, "action": "off"},
                ]
                self.call.reset_mock()
                self.s.state = "on"
                await self.say("主卧的灯。", str(delay))
                self.call.assert_not_called()
                clock.return_value += delay
                await self.say("关闭主卧床尾灯。", str(delay))
                self.call.assert_awaited_once()
                self.assertEqual(self.s.state, "off")
                self.assertEqual(self.r.model.await_args_list[-2].args[2], [])
                self.assertEqual(self.r.model.await_args_list[-1].args[2], [])
                session = next(
                    v for k, v in self.r.sessions.items() if k[-1] == str(delay)
                )
                self.assertIsNone(session[-1])
                self.assertEqual(len(session[2]), 2)
                result = await self.say("确认", str(delay))
                self.assertIn(
                    "没有待确认", result.response.async_set_speech.call_args.args[0]
                )
                self.call.assert_awaited_once()

    def test_stt_diagnostics_are_redacted(self):
        from unittest.mock import patch

        with patch.dict(sys.modules, {"homeassistant.components.stt": MagicMock()}):
            from custom_components.assist_router.stt import failure_reason
        self.assertEqual(
            failure_reason(ValueError("Empty final transcript")), "empty_transcript"
        )
        self.assertEqual(
            failure_reason(ValueError("Empty or truncated audio")),
            "missing_or_truncated_audio",
        )
        self.assertEqual(
            failure_reason(ValueError("private provider detail")), "ValueError"
        )

    def auto(self, *rows, kind="execute", context=False):
        self.r.options.update(
            model_first=True, autonomous=True, direct_lights=True, continuous=True
        )
        self.r.model.side_effect = [
            dict(kind="devices", context=context),
            dict(kind=kind, actions=list(rows)),
        ]

    async def test_auto_context(self):
        import json

        self.auto(dict(index=0, action="down"))
        await self.say("书房的台灯给我弄暗点")
        self.assertEqual(self.s.attributes["brightness"], 94)
        calls_before = self.r.model.await_count
        await self.say("再暗一点")
        self.assertEqual(self.r.model.await_count, calls_before)
        self.assertEqual(self.s.attributes["brightness"], 68)
        self.auto(dict(index=0, action="down"), context=True)
        await self.say("再柔和点")
        data = json.loads(self.r.model.await_args.args[0])
        self.assertTrue(data["devices"][0]["previous"])
        self.assertEqual(len(data["history"]), 4)
        self.assertEqual(self.s.attributes["brightness"], 42)
        self.auto(dict(index=0, action="off"), kind="confirm")
        await self.say("这灯是不是该关了")
        self.assertEqual(self.call.await_count, 3)
        self.auto(dict(index=0, action="off"))
        await self.say("把书房的台灯熄掉吧")
        data = json.loads(self.r.model.await_args.args[0])
        self.assertEqual(data["history"], [])
        self.assertNotIn("previous", data["devices"][0])
        await self.say("确认")
        self.assertEqual(self.call.await_count, 4)

    async def test_auto_invalid(self):
        for row in (
            dict(index=True, action="on"),
            dict(index=0, action="level", value=101),
            dict(index=0, action="off", service="other"),
            dict(index=0, action="off", kind="proposal"),
            dict(index=0, action="open"),
        ):
            self.auto(row)
            await self.say("测试")
        self.auto(dict(index=0, action="off"))
        self.r.hass.auth.async_get_user.return_value.permissions.check_entity.return_value = False
        await self.say("关闭台灯")
        self.call.assert_not_called()

    async def test_auto_pair(self):
        from copy import deepcopy

        other = deepcopy(self.s)
        other.name, other.entity_id, other.state = "主卧灯组", "light.group", "off"
        states = {s.entity_id: s for s in (self.s, other)}
        self.r.hass.states.async_all.return_value = list(states.values())
        self.r.hass.states.get.side_effect = states.get

        async def change(domain, service, data, **kwargs):
            states[data["entity_id"]].state = service.removeprefix("turn_")

        self.call.side_effect = change
        rows = [dict(index=0, action="off"), dict(index=1, action="on")]
        other.attributes["entity_id"] = [self.s.entity_id]
        self.auto(*rows)
        await self.say("书房台灯关掉，主卧打开")
        self.call.assert_not_called()
        other.attributes.clear()
        self.auto(*rows)
        self.r.options["direct_lights"] = False
        await self.say("书房台灯关掉，主卧打开")
        self.call.assert_not_called()
        other.last_updated += 1
        await self.say("确定")
        self.call.assert_not_called()
        self.auto(*rows)
        await self.say("书房台灯关掉，主卧打开")
        self.assertEqual((self.s.state, other.state), ("off", "on"))
        self.assertEqual(self.call.await_count, 2)
        calls_before = self.r.model.await_count
        await self.say("关闭主卧灯")
        self.assertEqual(other.state, "off")
        self.assertEqual(self.r.model.await_count, calls_before)
        self.auto(dict(index=0, action="on"))
        await self.say("把主卧灯亮起来吧")
        self.assertEqual(other.state, "on")
        self.assertNotIn("书房台灯关掉", self.r.model.await_args.args[0])

    async def test_auto_clarify_and_status(self):
        self.auto()
        self.r.model.side_effect = [
            dict(kind="devices"),
            dict(kind="clarify", text="您是指哪盏灯？"),
        ]
        result = await self.say("那个呢")
        self.assertTrue(result.continue_conversation)
        self.auto(dict(index=0, action="status"), context=True)
        result = await self.say("书房灯开着吗")
        self.assertIn("开着", result.response.async_set_speech.call_args.args[0])
        self.call.assert_not_called()

    async def test_auto_fan_permission_and_confirmation(self):
        self.s.entity_id = "fan.demo"
        self.s.name = "书房风扇"
        self.auto(dict(index=0, action="off"))
        await self.say("把书房风扇关一下")
        self.call.assert_not_called()
        self.r.hass.auth.async_get_user.return_value.permissions.check_entity.return_value = False
        await self.say("确认")
        self.call.assert_not_called()

    async def test_auto_no_write_on_stale_context(self):
        self.auto(dict(index=0, action="down"))
        await self.say("书房台灯暗一点")
        self.s.last_updated += 1
        self.auto(dict(index=0, action="down"), context=True)
        await self.say("再暗一点")
        self.call.assert_awaited_once()

    async def test_auto_selective_context_and_denial(self):
        self.auto(dict(index=0, action="off"))
        await self.say("关闭摄像头")
        self.r.model.assert_not_awaited()
        self.auto(dict(index=0, action="off"), kind="confirm")
        await self.say("这里好亮")
        self.call.assert_not_called()
        await self.say("确定。确定。")
        self.call.assert_awaited_once()

    async def test_auto_no_inverted_negative(self):
        for sentence in (
            "别打开书房灯。",
            "请不要关书房灯",
            "如果关灯会怎么样",
            "书房还是主卧",
        ):
            self.auto(dict(index=0, action="off"))
            await self.say(sentence)
            await self.say("确认")
        self.call.assert_not_called()

    def enable_meteo(self):
        self.r.options.update(
            model_first=True,
            open_meteo=True,
            home_city="杭州",
            auto_search=True,
            continuous=True,
        )
        self.r.hass.config.time_zone = "Asia/Shanghai"
        import asyncio

        self.r.hass.async_create_task = asyncio.create_task

    async def test_weather_cities(self):
        from unittest.mock import patch

        self.enable_meteo()
        with patch(
            "custom_components.assist_router.meteo.read", new_callable=AsyncMock
        ) as read:
            read.side_effect = [dict(city="杭州"), dict(city="上海")]
            for text, city in [
                ("明天天气怎么样", ""),
                ("后天呢", "杭州"),
                ("上海呢", "上海市"),
                ("未来一周呢", "上海"),
            ]:
                self.r.model.side_effect = [dict(kind="weather", city=city), "多云"]
                result = await self.say(text)
                self.assertTrue(result.continue_conversation)
                self.assertIn(
                    city.removesuffix("市") or "杭州",
                    result.response.async_set_speech.call_args.args[0],
                )
            self.assertEqual(
                [x.args[1] for x in read.await_args_list], ["杭州", "上海"]
            )
            self.r.model.side_effect = [dict(kind="weather", city="上海")]
            await self.say("后天呢", "different")
            self.assertEqual(self.r.model.await_args.args[1], "dispatch")
            self.call.assert_not_called()

    async def test_weather_public_search(self):
        from unittest.mock import patch

        self.enable_meteo()
        with patch(
            "custom_components.assist_router.meteo.read", side_effect=TimeoutError
        ) as read:
            for live in (True, False):
                self.r.model.side_effect = [
                    dict(kind="weather", city="", query="气象预警", live=live),
                    "来源测试",
                ]
                await self.say("有预警吗")
                self.assertEqual(self.r.model.await_args.args[1:], ("search", []))
                self.assertIn("杭州", self.r.model.await_args.args[0])
            read.assert_awaited_once()
            self.r.options["auto_search"] = False
            self.r.model.side_effect = [dict(kind="weather", city="", live=True)]
            await self.say("有预警吗")
            self.assertEqual(self.r.model.await_args.args[1], "dispatch")

    async def test_weather_no_network(self):
        from unittest.mock import patch

        self.enable_meteo()
        with patch(
            "custom_components.assist_router.meteo.read", new_callable=AsyncMock
        ) as read:
            for text, city in [
                ("不要联网查天气", ""),
                ("我家附近天气", ""),
                ("测试小区天气", "测试小区"),
                ("今天呢", "其他城市"),
            ]:
                self.r.model.side_effect = [dict(kind="weather", city=city)]
                await self.say(text)
            read.assert_not_awaited()

    async def test_weather_daily(self):
        from unittest.mock import patch
        from custom_components.assist_router import meteo

        places = dict(
            results=[dict(name="北京", feature_code="PPLA", latitude=31, longitude=121)]
        )
        rows = dict(
            time=[f"2026-01-0{i}" for i in range(1, 8)],
            weather_code=[61] * 7,
            temperature_2m_min=[3] * 7,
            temperature_2m_max=[8] * 7,
            precipitation_sum=[1] * 7,
            precipitation_probability_max=[80] * 7,
        )
        data = dict(
            current=dict(time="2026-01-01T12:00", weather_code=3, temperature_2m=6),
            hourly=dict(
                time=[f"2026-01-01T{h:02d}:00" for h in range(24)]
                + [f"2026-01-02T{h:02d}:00" for h in range(24)],
                temperature_2m=[5] * 48,
                weather_code=[0] * 48,
                is_day=[0] * 48,
                precipitation_probability=[0] * 48,
            ),
            daily=rows,
        )
        with patch.object(meteo, "fetch", side_effect=[places, data, places, data]):
            forecast = await meteo.read(self.r.hass, "北京")
            self.assertEqual(len(forecast["daily"]), 7)
            self.assertEqual(len(forecast["hourly"]), 24)
            self.assertEqual(forecast["hourly"][0]["time"], "2026-01-01T13:00")
            self.assertEqual(forecast["hourly"][-1]["time"], "2026-01-02T12:00")
            self.assertEqual(forecast["daily"]["2026-01-03"]["condition"], "小雨")
            self.assertNotIn("latitude", str(forecast))
            rows["time"][0] = "2025-12-31"
            with self.assertRaises(ValueError):
                await meteo.read(self.r.hass, "北京")

    async def test_qweather_primary_and_fallback(self):
        from unittest.mock import patch
        from custom_components.assist_router import meteo

        data = {"source": "和风天气", "daily": {}, "hourly": []}
        with (
            patch.object(meteo.qweather, "read", return_value=data) as primary,
            patch.object(meteo, "fetch") as fallback,
        ):
            self.assertEqual(await meteo.read(self.r.hass, "杭州", "credentials"), data)
            primary.assert_awaited_once()
            fallback.assert_not_awaited()
        rows = dict(
            time=[f"2026-01-0{i}" for i in range(1, 8)],
            weather_code=[0] * 7,
            temperature_2m_min=[1] * 7,
            temperature_2m_max=[2] * 7,
            precipitation_sum=[0] * 7,
            precipitation_probability_max=[0] * 7,
        )
        backup = dict(
            current=dict(time="2026-01-01T12:00", weather_code=0, temperature_2m=1),
            daily=rows,
        )
        for error in (TimeoutError, ValueError, KeyError):
            with (
                patch.object(meteo.qweather, "read", side_effect=error),
                patch.object(meteo, "fetch", return_value=backup) as fallback,
            ):
                result = await meteo.read(self.r.hass, "杭州", "credentials")
                self.assertEqual(result["source"], "Open-Meteo")
                self.assertEqual(len(result["daily"]), 7)
                fallback.assert_awaited_once()

    async def test_meteo_background(self):
        import asyncio
        from unittest.mock import patch
        from custom_components.assist_router import meteo

        self.enable_meteo()
        ready = asyncio.Event()

        async def slow(*args):
            await ready.wait()
            return {"city": "杭州"}

        with patch.object(meteo, "read", side_effect=slow) as read:
            first = asyncio.create_task(meteo.cached(self.r, "杭州"))
            await asyncio.sleep(0)
            self.assertIsNone(await meteo.cached(self.r, "杭州"))
            ready.set()
            self.assertEqual(await first, await meteo.cached(self.r, "杭州"))
            read.assert_awaited_once()
            self.assertFalse(self.r.weather_tasks)

    async def test_meteo_retry_cooldown(self):
        from unittest.mock import patch
        from custom_components.assist_router import meteo

        self.enable_meteo()
        with patch.object(meteo, "read", side_effect=TimeoutError) as read:
            for _ in range(2):
                self.assertIsNone(await meteo.cached(self.r, "上海"))
            read.assert_awaited_once()

    async def test_short_weather(self):
        from unittest.mock import patch

        self.enable_meteo()
        data = dict(
            city="杭州",
            today="2026-12-31",
            daily={
                "2027-01-01": dict(
                    condition="晴",
                    templow=1,
                    temperature=8,
                    precipitation_probability_pct=20,
                )
            },
        )
        with patch("custom_components.assist_router.meteo.read", return_value=data):
            self.r.model.side_effect = [dict(kind="weather", day=1)]
            response = await self.say("明天天气怎么样")
            answer = response.response.async_set_speech.call_args.args[0]
            self.assertIn("杭州明天（01月01日）晴", answer)
            self.assertLess(len(answer), 50)
            self.r.model.assert_awaited_once()
            self.r.model.side_effect = [dict(kind="weather", day=None), "出行建议"]
            await self.say("适合出行吗")
            self.assertEqual(self.r.model.await_args.args[1], "forecast")

    async def test_weather_city_only_followup_preserves_date(self):
        from unittest.mock import patch

        self.enable_meteo()

        def data(city):
            return dict(
                city=city,
                today="2026-12-21",
                daily={
                    "2026-12-22": dict(
                        condition="晴",
                        templow=1,
                        temperature=8,
                        precipitation_probability_pct=0,
                    ),
                    "2026-12-23": dict(
                        condition="多云",
                        templow=5,
                        temperature=12,
                        precipitation_probability_pct=0,
                    ),
                },
            )

        with patch(
            "custom_components.assist_router.meteo.read",
            side_effect=[data("杭州"), data("玉环")],
        ):
            self.r.model.side_effect = [
                dict(kind="weather", city="杭州", day=1),
                dict(kind="weather", city="玉环", day=2),
            ]
            first = await self.say("杭州明天天气")
            self.assertIn(
                "明天（12月22日）", first.response.async_set_speech.call_args.args[0]
            )
            second = await self.say("玉环呢？")
            self.assertIn(
                "玉环明天（12月22日）",
                second.response.async_set_speech.call_args.args[0],
            )

    async def test_weather_entity(self):
        import asyncio
        from unittest.mock import patch
        from custom_components.assist_router import meteo

        self.enable_meteo()
        mock = MagicMock()
        mock.WeatherEntity = object
        with patch.dict(
            sys.modules,
            {
                "homeassistant.components.weather": mock,
                "homeassistant.const": MagicMock(),
            },
        ):
            from custom_components.assist_router.weather import CityWeather
        entity = CityWeather(NS(entry_id="demo", runtime_data=self.r), "杭州", "上海")
        entity.entity_id = None
        row = dict(
            condition="小雨",
            temperature=12,
            templow=6,
            precipitation_mm=2,
            precipitation_probability_pct=70,
        )
        data = dict(
            current="晴",
            is_day=0,
            timezone="Asia/Shanghai",
            temperature=10,
            daily={f"2026-12-{i}": row for i in range(21, 28)},
        )
        with patch.object(meteo, "read", return_value=data) as read:
            await entity.async_update()
            self.assertEqual(entity._attr_condition, "clear-night")
            entity.data["hourly"] = [
                dict(
                    time="2026-12-21T02:00",
                    condition="晴",
                    is_day=0,
                    temperature=8,
                    probability=20,
                )
            ]
            hours = await entity.async_forecast_hourly()
            self.assertEqual(hours[0]["condition"], "clear-night")
            self.assertTrue(hours[0]["datetime"].endswith("+08:00"))
            rows = await entity.async_forecast_daily()
            self.assertEqual(len(rows), 7)
            self.assertEqual(rows[0]["condition"], "rainy")
            self.assertEqual(rows[0]["native_templow"], 6)
            self.assertEqual(await meteo.cached(self.r, "上海"), data)
            self.assertEqual(read.await_count, 2)

    async def test_quiet_start(self):
        from unittest.mock import patch
        import struct

        with patch.dict(sys.modules, {"custom_components.doubao_speech": MagicMock()}):
            from custom_components.assist_router.streaming import quiet
        self.assertTrue(quiet(bytes(3200)))
        self.assertFalse(quiet(struct.pack("<h", 500) * 1600))

    async def test_fuzzy_direct_multi_domain_and_risk_tiers(self):
        from custom_components.assist_router import proposals

        self.r.options.update(
            model_first=True, autonomous=True, direct_lights=True, fuzzy_direct=True
        )
        hass = self.r.hass
        lamp = NS(
            name="书房灯",
            entity_id="light.study",
            state="off",
            last_updated=0,
            attributes={"supported_color_modes": ["color_temp"]},
        )
        whole = NS(
            name="全屋灯组",
            entity_id="light.whole",
            state="on",
            last_updated=0,
            attributes={"supported_color_modes": ["color_temp"], "entity_id": ["light.study"]},
        )
        bath = NS(
            name="主卫浴霸",
            entity_id="climate.bath_primary",
            state="off",
            last_updated=0,
            attributes={
                "preset_modes": ["待机", "吹风", "干燥", "换气", "AI恒温暖", "除臭"],
                "preset_mode": "待机",
                "hvac_modes": ["auto", "off"],
                "current_temperature": 22,
            },
        )
        ac = NS(
            name="客厅空调  空调",
            entity_id="climate.living_ac",
            state="off",
            last_updated=0,
            attributes={
                "hvac_modes": ["cool", "heat", "dry", "fan_only", "off"],
                "current_temperature": 26,
                "temperature": 25,
                "min_temp": 16,
                "max_temp": 32,
            },
        )
        fh_clim = NS(
            name="客厅地暖  温控器",
            entity_id="climate.cnhdm_cn_1_hdmwk",
            state="auto",
            last_updated=0,
            attributes={"current_temperature": 21.8, "temperature": 16},
        )
        fh_num = NS(
            name="客厅地暖 * 地暖 地暖设定温度",
            entity_id="number.cnhdm_cn_1_hdmwk_floor_heating_p_7_1",
            state="22",
            last_updated=0,
            attributes={"min": 5, "max": 90, "step": 1},
        )
        fh_load = NS(
            name="客厅地暖 * 功能 负载状态",
            entity_id="binary_sensor.cnhdm_cn_1_hdmwk_status_p_4_16",
            state="off",
            last_updated=0,
            attributes={},
        )
        airer = NS(
            name="米家智能晾衣机 2 Pro  晾衣架",
            entity_id="cover.xiaomi_airer",
            state="open",
            last_updated=0,
            attributes={"device_class": "blind", "supported_features": 15, "current_position": 50},
        )
        coffee = NS(
            name="咖啡机  开关 开关",
            entity_id="switch.coffee",
            state="off",
            last_updated=0,
            attributes={},
        )
        ipad_plug = NS(
            name="Ipad充电插座",
            entity_id="switch.ipad_plug",
            state="off",
            last_updated=0,
            attributes={},
        )
        states = {
            s.entity_id: s
            for s in (lamp, whole, bath, ac, fh_clim, fh_num, fh_load, airer, coffee, ipad_plug)
        }
        hass.states.async_all.side_effect = lambda d: [
            s for s in states.values() if s.entity_id.startswith(d + ".")
        ]
        hass.states.get.side_effect = states.get

        from collections import UserDict

        ent_map = UserDict({
            fh_clim.entity_id: NS(entity_id=fh_clim.entity_id, device_id="dev_fh1", area_id=None, aliases=[], disabled_by=None),
            fh_num.entity_id: NS(entity_id=fh_num.entity_id, device_id="dev_fh1", area_id=None, aliases=[], disabled_by=None),
            fh_load.entity_id: NS(entity_id=fh_load.entity_id, device_id="dev_fh1", area_id=None, aliases=[], disabled_by=None),
        })
        ent_reg = MagicMock(entities=ent_map)
        ent_reg.async_get.side_effect = ent_map.get
        dev_reg = MagicMock()
        dev_reg.async_get.return_value = None
        area_reg = MagicMock()
        area_reg.async_get_area.return_value = None

        async def apply(domain, service, data, **kwargs):
            st = states[data["entity_id"]]
            if domain == "light":
                st.state = service.removeprefix("turn_")
                if "brightness" in data:
                    st.attributes["brightness"] = data["brightness"]
            elif domain == "climate":
                if service == "set_preset_mode":
                    st.state = "auto"
                    st.attributes["preset_mode"] = data["preset_mode"]
                elif service == "set_hvac_mode":
                    st.state = data["hvac_mode"]
            elif domain == "number":
                st.state = str(data["value"])
            elif domain == "cover":
                if service == "close_cover":
                    st.state = "closed"
                elif service == "open_cover":
                    st.state = "open"
            elif domain == "switch":
                st.state = service.removeprefix("turn_")
            st.last_updated += 1

        self.call.side_effect = apply

        with (
            patch.object(proposals.entity_registry, "async_get", return_value=ent_reg),
            patch.object(proposals.device_registry, "async_get", return_value=dev_reg),
            patch.object(proposals.area_registry, "async_get_area", return_value=area_reg),
        ):
            items = proposals.catalog(hass, hass.auth.async_get_user.return_value, extended=True)
            by_eid = {i.eid: idx for idx, i in enumerate(items)}
            # iPad charging plug is excluded; AC must never expose heat.
            self.assertNotIn(ipad_plug.entity_id, by_eid)
            self.assertIn(fh_num.entity_id, by_eid)
            self.assertNotIn("heat", items[by_eid[ac.entity_id]].info["actions"])
            self.assertEqual(items[by_eid[whole.entity_id]].info["actions"], ["status", "off"])

            def auto_model(target_specs, context=False):
                async def _mock(text, mode, history):
                    import json

                    if mode == "dispatch":
                        return {"kind": "devices", "context": context}
                    payload = json.loads(text)
                    devices = payload["devices"]
                    actions = []
                    for dev_name, extra in target_specs:
                        idx = next(i for i, d in enumerate(devices) if d["name"] == dev_name)
                        actions.append({"index": idx, **extra})
                    return {"kind": "execute", "actions": actions}

                return _mock

            # 1) Off light + fuzzy "太暗了" -> auto turn on with comfortable brightness
            self.r.model.side_effect = auto_model([("书房灯", {"action": "up"})])
            await self.say("书房太暗了", "c1")
            self.assertEqual(lamp.state, "on")
            self.assertEqual(lamp.attributes.get("brightness"), 153)

            # 2) Bath heater fuzzy scene ("洗完澡有点湿") -> direct preset without regex (room-filtered!)
            self.r.model.side_effect = auto_model([("主卫浴霸", {"action": "preset", "value": "干燥"})])
            await self.say("主卫洗完澡有点湿", "c2")
            self.assertEqual(bath.attributes["preset_mode"], "干燥")

            # 3) Floor heating small step (+2°C) -> direct number.set_value (24°C)
            self.r.model.side_effect = auto_model([("客厅地暖", {"action": "temp_up", "delta": 2})])
            await self.say("客厅有点冷暖和两度", "c3")
            self.assertEqual(fh_num.state, "24")

            # 4) Floor heating large jump (>4°C, 24->18) -> requires confirmation
            self.r.model.side_effect = auto_model([("客厅地暖", {"action": "temp", "value": 18})])
            await self.say("客厅地暖降到18度", "c4")
            self.assertEqual(fh_num.state, "24")
            await self.say("确认", "c4")
            self.assertEqual(fh_num.state, "18")

            # 5) Coffee machine turn on -> requires confirmation; turn off -> direct
            self.r.model.side_effect = auto_model([("咖啡机", {"action": "on"})])
            await self.say("帮我泡杯咖啡", "c5")
            self.assertEqual(coffee.state, "off")
            await self.say("确认", "c5")
            self.assertEqual(coffee.state, "on")
            self.r.model.side_effect = auto_model([("咖啡机", {"action": "off"})])
            await self.say("咖啡机不用了", "c6")
            self.assertEqual(coffee.state, "off")

            # 6) Whole home light off -> always requires confirmation
            self.r.model.side_effect = auto_model([("全屋灯组", {"action": "off"})])
            await self.say("把家里所有灯都关了吧", "c7")
            self.assertEqual(whole.state, "on")

            # 7) Cross-domain 2-action combo: turn off lamp + lower airer
            self.r.model.side_effect = auto_model([
                ("书房灯", {"action": "off"}),
                ("晾衣机", {"action": "close"}),
            ])
            await self.say("关书房灯顺便把晾衣架降下来", "c8")
            self.assertEqual(lamp.state, "off")
            self.assertEqual(airer.state, "closed")

            # 8) Colloquial bath phrase hitting regex with unknown mode falls through to model
            self.r.model.side_effect = auto_model([("主卫浴霸", {"action": "preset", "value": "AI恒温暖"})])
            await self.say("打开主卫浴霸暖和暖和", "c9")
            self.assertEqual(bath.attributes["preset_mode"], "AI恒温暖")

    async def test_fast_path_0_llm_and_guards(self):
        from datetime import datetime
        from zoneinfo import ZoneInfo

        self.r.options.update(
            model_first=True, autonomous=True, direct_lights=True, continuous=True
        )
        self.r.hass.config.time_zone = "Asia/Shanghai"
        self.r.local_now = lambda: datetime(2026, 12, 26, 14, 5, tzinfo=ZoneInfo("Asia/Shanghai"))
        whole = NS(
            name="全屋灯组",
            entity_id="light.whole",
            state="on",
            last_updated=0,
            attributes={"entity_id": [self.s.entity_id]},
        )
        other = NS(
            name="主卧灯组",
            entity_id="light.primary",
            state="off",
            last_updated=0,
            attributes={"supported_color_modes": ["color_temp"]},
        )
        states = {s.entity_id: s for s in (self.s, other, whole)}
        self.r.hass.states.async_all.side_effect = lambda d: [
            s for s in states.values() if s.entity_id.startswith(d + ".")
        ]
        self.r.hass.states.get.side_effect = states.get

        async def apply(domain, service, data, **kwargs):
            st = states[data["entity_id"]]
            st.state = service.removeprefix("turn_")
            if "brightness" in data:
                st.attributes["brightness"] = data["brightness"]
            st.last_updated += 1

        self.call.side_effect = apply
        self.r.model.reset_mock()

        # Time & date queries -> 0 LLM
        res_t = await self.say("现在几点了？", "fp")
        self.assertEqual(res_t.response.async_set_speech.call_args.args[0], "现在是14点05分。")
        res_d = await self.say("今天星期几", "fp")
        self.assertIn("2026年12月26日", res_d.response.async_set_speech.call_args.args[0])
        self.r.model.assert_not_called()

        # Explicit single-light status query -> 0 LLM
        res_s = await self.say("书房台灯开着吗？", "fp")
        self.assertIn("开着", res_s.response.async_set_speech.call_args.args[0])
        self.assertIn("47", res_s.response.async_set_speech.call_args.args[0])
        res_s2 = await self.say("主卧灯关着吗", "fp")
        self.assertIn("关着", res_s2.response.async_set_speech.call_args.args[0])
        self.r.model.assert_not_called()

        # Explicit light control + 45s follow-up -> 0 LLM
        await self.say("把书房台灯调到50%", "fp")
        self.assertEqual(self.s.attributes["brightness"], 127)
        with patch("custom_components.assist_router.conversation.monotonic", return_value=200) as clock:
            await self.say("打开主卧灯", "fp2")
            self.assertEqual(other.state, "on")
            await self.say("再亮一点", "fp2")
            self.assertEqual(other.attributes.get("brightness"), 204)
            await self.say("再暗一点", "fp2")
            self.assertEqual(other.attributes.get("brightness"), 178)
            self.r.model.assert_not_called()

            # Expired (>45s) follow-up must NOT Fast Path
            self.r.model.side_effect = [{"kind": "devices", "context": True}, {"kind": "clarify", "text": "哪盏灯？"}]
            clock.return_value = 246
            await self.say("再亮一点", "fp2")
            self.assertEqual(self.r.model.await_count, 2)

        # Guards: negative / hypothetical / whole-home / dual-device / off-dimming / pending / clarifying / direct_lights=False
        self.r.model.reset_mock()
        self.r.model.side_effect = lambda *args, **kwargs: {"kind": "answer", "text": "走模型"}
        for guarded in (
            "别关书房台灯",
            "不要打开主卧灯",
            "如果打开主卧灯",
            "关闭全屋灯组",
            "全屋灯开着吗",
            "书房台灯有点暗",
            "打开书房台灯，再关主卧灯",
            "纽约现在几点",
            "现在几点适合出门吗",
        ):
            self.call.reset_mock()
            await self.say(guarded, "guard_" + guarded)
            self.call.assert_not_called()
        self.assertEqual(self.r.model.await_count, 9)

        # Stale state follow-up must NOT Fast Path
        other.last_updated += 1
        self.r.model.reset_mock()
        self.r.model.side_effect = [{"kind": "devices", "context": True}, {"kind": "clarify", "text": "哪个？"}]
        await self.say("再暗一点", "fp2")
        self.assertEqual(self.r.model.await_count, 2)

        # Off-light dimming must NOT Fast Path
        other.state = "off"
        self.r.model.reset_mock()
        self.r.model.side_effect = [{"kind": "devices", "context": False}, {"kind": "clarify", "text": "要开吗？"}]
        await self.say("主卧灯亮一点", "fp_off")
        self.assertEqual(self.r.model.await_count, 2)

        # Pending confirmation blocks Fast Path
        self.r.sessions[("mock", None, None, "fp_pend")] = (
            1e12, None, [], None, False, (1e12, NS(eid="x"), "on")
        )
        self.r.model.reset_mock()
        self.r.model.side_effect = [{"kind": "devices", "context": False}, {"kind": "clarify", "text": "确认？"}]
        await self.say("打开书房台灯", "fp_pend")
        self.assertEqual(self.r.model.await_count, 2)

        # Clarifying blocks Fast Path
        self.r.sessions[("mock", None, None, "fp_clar")] = (
            1e12, None, [], None, True, None
        )
        self.r.model.reset_mock()
        self.r.model.side_effect = [{"kind": "devices", "context": True}, {"kind": "clarify", "text": "哪盏？"}]
        await self.say("打开书房台灯", "fp_clar")
        self.assertEqual(self.r.model.await_count, 2)

        # direct_lights=False disables Fast Path
        self.r.options["direct_lights"] = False
        self.r.model.reset_mock()
        self.r.model.side_effect = [{"kind": "devices", "context": False}, {"kind": "clarify", "text": "哪盏？"}]
        await self.say("打开书房台灯", "fp_nodirect")
        self.assertEqual(self.r.model.await_count, 2)

        # Read-only user cannot Fast Path control
        self.r.options["direct_lights"] = True
        from homeassistant.auth.permissions.const import POLICY_READ

        self.r.hass.auth.async_get_user.return_value.permissions.check_entity.side_effect = (
            lambda eid, policy: policy is POLICY_READ
        )
        self.call.reset_mock()
        self.r.model.reset_mock()
        self.r.model.side_effect = [{"kind": "devices", "context": False}, {"kind": "clarify", "text": "无权限？"}]
        await self.say("打开书房台灯", "fp_ro")
        self.call.assert_not_called()
        self.assertEqual(self.r.model.await_count, 2)

    async def test_room_prefilter_and_fallbacks(self):
        import json
        from custom_components.assist_router import autonomous, proposals

        def mk(eid, name, area, domain="light", **extra):
            info = {"name": name, "area": area, "aliases": [], "domain": domain, "state": "off", "actions": ["status", "on", "off"], **extra}
            return proposals.Candidate(eid, 0, info)

        items = [
            mk("light.living", "客厅总灯组", "客厅", default=True),
            mk("number.living_fh", "客厅地暖", "", domain="floor_heating", actions=["status", "temp"]),
            mk("light.study", "书房灯", "书房", default=True),
            mk("light.hall_study", "走廊书房灯", "客厅"),
            mk("climate.bath1", "主卫浴霸", "主卫", domain="climate", role="bath_heater", actions=["status", "off"]),
            mk("climate.bath2", "公卫浴霸", "公卫", domain="climate", role="bath_heater", actions=["status", "off"]),
            mk("light.whole", "全屋灯组", "", whole_home=True, actions=["status", "off"]),
        ]

        # Single room keeps matching area + extract_room + whole_home only
        living = [i.info["name"] for i in autonomous.filter_by_room("客厅有点冷", items)]
        self.assertEqual(set(living), {"客厅总灯组", "客厅地暖", "走廊书房灯", "全屋灯组"})

        # Compound bathroom aliases normalize cleanly
        mbath = [i.info["name"] for i in autonomous.filter_by_room("主卧卫生间有点湿", items)]
        self.assertEqual(set(mbath), {"主卫浴霸", "全屋灯组"})
        gbath = [i.info["name"] for i in autonomous.filter_by_room("客卫有点味", items)]
        self.assertEqual(set(gbath), {"公卫浴霸", "全屋灯组"})

        # Fallbacks return full catalog
        for phrase in (
            "儿童房灯太暗了",  # 0 room hits
            "主卧灯和客厅灯关了",  # multiple rooms
            "打开走廊书房灯",  # two room tokens
            "主谓有点湿",  # homophone
            "卫生间太暗了",  # generic bathroom
            "把全屋客厅灯关了",  # whole-home skip
            "关书房灯顺便把晾衣架降下来",  # multi-action cross-room
            "关书房灯，降下晾衣架",  # comma + second verb cross-room
            "太暗了",  # no room
        ):
            self.assertEqual(autonomous.filter_by_room(phrase, items), items, phrase)

        # Single action naming a room with a comma pause stays room-filtered
        self.assertEqual(
            {i.info["name"] for i in autonomous.filter_by_room("客厅，有点冷", items)},
            {"客厅总灯组", "客厅地暖", "走廊书房灯", "全屋灯组"},
        )
        self.assertEqual(
            {i.info["name"] for i in autonomous.filter_by_room("打开书房风扇", items)},
            {"书房灯", "走廊书房灯", "全屋灯组"},
        )

        # End-to-end: contextual=False pre-filters payload, contextual=True sends full catalog
        self.r.options.update(model_first=True, autonomous=True, direct_lights=True, fuzzy_direct=True)
        with patch.object(proposals, "async_should_expose", return_value=True):
            living_s = NS(name="客厅总灯组", entity_id="light.living", state="off", last_updated=0, attributes={})
            study_s = NS(name="书房灯", entity_id="light.study", state="off", last_updated=0, attributes={})
            whole_s = NS(name="全屋灯组", entity_id="light.whole", state="off", last_updated=0, attributes={"entity_id": ["light.living", "light.study"]})
            all_s = [living_s, study_s, whole_s]
            self.r.hass.states.async_all.side_effect = lambda d: all_s if d == "light" else []
            self.r.hass.states.get.side_effect = {s.entity_id: s for s in all_s}.get
            captured = []

            async def capture(text, mode, history):
                if mode == "dispatch":
                    return {"kind": "devices", "context": False}
                captured.append(json.loads(text)["devices"])
                return {"kind": "clarify", "text": "哪盏灯？"}

            self.r.model.side_effect = capture
            await self.say("客厅有点暗", "pf1")
            self.assertEqual({d["name"] for d in captured[-1]}, {"客厅总灯组", "全屋灯组"})

            async def capture_ctx(text, mode, history):
                if mode == "dispatch":
                    return {"kind": "devices", "context": True}
                captured.append(json.loads(text)["devices"])
                return {"kind": "clarify", "text": "哪盏灯？"}

            self.r.model.side_effect = capture_ctx
            await self.say("那书房呢", "pf1")
            self.assertEqual({d["name"] for d in captured[-1]}, {"客厅总灯组", "书房灯", "全屋灯组"})

    async def test_streaming_self_contained_codec_and_sanitized_logs(self):
        import asyncio
        import gzip
        import json
        import struct
        import sys
        from custom_components.assist_router import streaming

        # Ensure zero import dependency on doubao_speech
        self.assertNotIn("api", vars(streaming))
        self.assertTrue(streaming.STT_API_URL.startswith("wss://"))

        # Codec round-trip + truncated frame guards
        raw_json = json.dumps({"result": {"text": "你好世界"}}).encode()
        frame = streaming._asr_frame(
            streaming._asr_header(
                streaming._ASR_M_FULL_REQ,
                streaming._ASR_F_LAST,
                streaming._ASR_S_JSON,
                streaming._ASR_C_GZIP,
            ),
            gzip.compress(raw_json),
        )
        self.assertEqual(streaming._asr_parse(frame), ("resp", {"result": {"text": "你好世界"}}, True))
        err_msg = b"secret provider text"
        err_frame = streaming._asr_header(streaming._ASR_M_ERROR, 0, 0, 0) + struct.pack(">II", 45000001, len(err_msg)) + err_msg
        self.assertEqual(streaming._asr_parse(err_frame), ("error", 45000001, "secret provider text"))
        for bad in (b"", b"\x11", frame[:6], err_frame[:-3]):
            with self.assertRaises(ValueError):
                streaming._asr_parse(bad)

        def server_resp(text, last=True):
            payload = json.dumps({"result": {"text": text}}).encode()
            return NS(
                type=2,
                data=streaming._asr_frame(
                    streaming._asr_header(2, 2 if last else 0, 1, 0), payload
                ),
            )

        fake_aiohttp = NS(WSMsgType=NS(BINARY=2, CLOSE=8))
        with patch.object(streaming, "aiohttp", fake_aiohttp):
            # 1) Normal non-silent recognition logs sanitized metrics only
            session = MagicMock()
            ws = session.ws_connect.return_value.__aenter__.return_value
            final_sent = asyncio.Event()

            async def send_bytes(data):
                if data[1] >> 4 == 2 and (data[1] & 2):
                    final_sent.set()

            async def receive():
                await final_sent.wait()
                return server_resp("隐私语音内容不应出现在日志", True)

            ws.send_bytes = AsyncMock(side_effect=send_bytes)
            ws.receive = AsyncMock(side_effect=receive)

            async def speech_stream():
                yield struct.pack("<h", 800) * 1600
                yield struct.pack("<h", 600) * 1600

            stats = {}
            with self.assertLogs(streaming.__name__, level="INFO") as logs:
                out = await streaming.recognize_stream(
                    session, "super-secret-key", "res-id-123", speech_stream(), 16000, stats=stats
                )
            self.assertEqual(out, "隐私语音内容不应出现在日志")
            self.assertEqual(stats["outcome"], "ok")
            self.assertEqual(stats["bytes"], 6400)
            self.assertTrue(stats["non_silent"])
            self.assertIsInstance(stats["ws_connect_ms"], int)
            self.assertIsInstance(stats["last_to_result_ms"], int)
            joined = "\n".join(logs.output)
            for metric in ("outcome=ok", "bytes=6400", "non_silent=True", "ws_connect_ms=", "last_to_result_ms="):
                self.assertIn(metric, joined)
            for secret in ("隐私语音内容", "super-secret-key", "res-id-123"):
                self.assertNotIn(secret, joined)

            # 2) Initial silence logs non_silent=False and raises StreamError
            ws.send_bytes = AsyncMock()
            ws.receive = AsyncMock(side_effect=asyncio.Event().wait)

            async def silence_stream():
                for _ in range(80):
                    yield bytes(3200)

            sil_stats = {}
            with self.assertLogs(streaming.__name__, level="INFO") as logs:
                with self.assertRaises(streaming.StreamError):
                    await streaming.recognize_stream(
                        session, "super-secret-key", "res-id-123", silence_stream(), 16000, stats=sil_stats
                    )
            self.assertEqual(sil_stats["outcome"], "initial_silence")
            self.assertFalse(sil_stats["non_silent"])
            self.assertEqual(sil_stats["bytes"], 16000 * 2 * 8)
            self.assertIn("non_silent=False", "\n".join(logs.output))

            # 3) Provider error logs numeric code only, never message text
            ws.receive = AsyncMock(return_value=NS(type=2, data=err_frame))
            err_stats = {}
            with self.assertLogs(streaming.__name__, level="WARNING") as logs:
                with self.assertRaises(streaming.StreamError) as ctx:
                    await streaming.recognize_stream(
                        session, "super-secret-key", "res-id-123", speech_stream(), 16000, stats=err_stats
                    )
            self.assertEqual(str(ctx.exception), "Provider error")
            self.assertEqual(err_stats["outcome"], "provider_error")
            self.assertEqual(err_stats["error_code"], 45000001)
            err_log = "\n".join(logs.output)
            self.assertIn("error_code=45000001", err_log)
            self.assertNotIn("secret provider text", err_log)

            # 4) Close without final frame & premature final frame
            ws.receive = AsyncMock(side_effect=[server_resp("半句", False), NS(type=8)])
            with self.assertRaises(streaming.StreamError):
                await streaming.recognize_stream(session, "k", "r", speech_stream(), 16000)
            ws.receive = AsyncMock(return_value=server_resp("提前", True))

            async def slow_stream():
                yield bytes(6400)
                await asyncio.Event().wait()

            with self.assertRaises(streaming.StreamError):
                await streaming.recognize_stream(session, "k", "r", slow_stream(), 16000)

        with patch.dict(sys.modules, {"homeassistant.components.stt": MagicMock()}):
            from custom_components.assist_router.stt import failure_reason
        self.assertEqual(failure_reason(streaming.StreamError("Provider error")), "provider_error")

    async def test_cover_multi_feedback_and_transitions(self):
        from custom_components.assist_router import proposals

        self.r.options.update(model_first=True, autonomous=True, fuzzy_direct=True)
        cloth = NS(
            name="客厅布帘窗帘电机",
            entity_id="cover.living_cloth",
            state="open",
            last_updated=1,
            attributes={"device_class": "curtain", "supported_features": 15, "current_position": 100},
        )
        sheer = NS(
            name="客厅纱帘窗帘电机",
            entity_id="cover.living_sheer",
            state="open",
            last_updated=1,
            attributes={"device_class": "curtain", "supported_features": 15, "current_position": 100},
        )
        fan = NS(name="书房风扇", entity_id="fan.study", state="on", last_updated=1, attributes={})
        states = {cloth.entity_id: cloth, sheer.entity_id: sheer, fan.entity_id: fan}
        self.r.hass.states.async_all.side_effect = lambda d: [
            s for s in states.values() if s.entity_id.startswith(d + ".")
        ]
        self.r.hass.states.get.side_effect = states.get

        def auto_model(specs):
            async def _mock(text, mode, history):
                import json

                if mode == "dispatch":
                    return {"kind": "devices", "context": False}
                devices = json.loads(text)["devices"]
                actions = []
                for name, act in specs:
                    idx = next(i for i, d in enumerate(devices) if d["name"] == name)
                    actions.append({"index": idx, "action": act})
                return {"kind": "execute", "actions": actions}

            return _mock

        def last_speech():
            return intent.IntentResponse().async_set_speech.call_args.args[0]

        empty_reg = NS(async_get=lambda _eid: None, entities={})
        with (
            patch.object(proposals.entity_registry, "async_get", return_value=empty_reg),
            patch.object(proposals.device_registry, "async_get", return_value=empty_reg),
            patch("custom_components.assist_router.conversation.asyncio.sleep", new=AsyncMock()),
        ):
            # 1) Both curtains stay open past poll window -> single grouped honest reply, no "。，"
            self.r.model.side_effect = auto_model([("客厅布帘", "close"), ("客厅纱帘", "close")])
            self.call.side_effect = AsyncMock()
            await self.say("关闭所有窗帘。", "cv1")
            self.assertEqual(self.call.await_count, 2)
            self.assertEqual(last_speech(), "已发出关闭指令：客厅布帘、客厅纱帘，状态稍后同步。")
            self.assertNotIn("。，", last_speech())

            # 2) Both curtains report "closing" -> grouped moving feedback
            async def set_closing(d, svc, data, **kwargs):
                states[data["entity_id"]].state = "closing"

            self.call.side_effect = set_closing
            await self.say("关闭所有窗帘。", "cv2")
            self.assertEqual(last_speech(), "客厅布帘、客厅纱帘正在关闭。")

            # 3) Mixed outcomes: one closed, one moving via current_position decrease
            cloth.state = "open"
            cloth.attributes["current_position"] = 100
            sheer.state = "open"
            sheer.attributes["current_position"] = 100

            async def set_mixed(d, svc, data, **kwargs):
                eid = data["entity_id"]
                if eid == cloth.entity_id:
                    cloth.state = "closed"
                    cloth.attributes["current_position"] = 0
                else:
                    sheer.attributes["current_position"] = 85

            self.call.side_effect = set_mixed
            await self.say("关闭所有窗帘。", "cv3")
            self.assertEqual(last_speech(), "客厅布帘已关闭，客厅纱帘正在关闭。")

            # 4) Both reach "closed" -> grouped done feedback
            cloth.state = "open"
            sheer.state = "open"

            async def set_closed(d, svc, data, **kwargs):
                states[data["entity_id"]].state = "closed"

            self.call.side_effect = set_closed
            await self.say("关闭所有窗帘。", "cv4")
            self.assertEqual(last_speech(), "客厅布帘、客厅纱帘已关闭。")

            # 5) Single unconfirmed fan includes device name and action
            self.r.model.side_effect = auto_model([("书房风扇", "off")])
            self.call.side_effect = AsyncMock()
            await self.say("关闭书房风扇", "cv5")
            self.assertEqual(last_speech(), "已发出关闭书房风扇指令，尚未确认状态。")

        # 6) format_status translates opening/closing for curtain and airer
        curtain_item = NS(eid="cover.c", label="客厅布帘", info={"domain": "cover", "role": "curtain", "state": "closing"})
        airer_item = NS(eid="cover.a", label="晾衣机", info={"domain": "cover", "role": "airer", "state": "opening"})
        self.assertEqual(self.r.format_status(curtain_item), "客厅布帘正在关闭")
        self.assertEqual(self.r.format_status(airer_item), "晾衣机正在升起")
        # 7) _join_sentences removes duplicate "。，"
        from custom_components.assist_router.conversation import _join_sentences
        self.assertEqual(_join_sentences(["主卫灯已关闭", "主卫浴霸已切换到干燥。"]), "主卫灯已关闭，主卫浴霸已切换到干燥。")
        self.assertEqual(_join_sentences(["已发出指令。", "已发出指令。"]), "已发出指令。")
