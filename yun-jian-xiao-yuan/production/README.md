# 云间小院 · 三端正式版工程

本目录是现有可玩原型之上的正式化共享核心，**不会覆盖或删除**上层微信/浏览器原型。

## 已提交的正式版基础
- `src/types.ts`：玩家资料、存档结构和平台类型。
- `src/platform.ts`、`src/platform-adapters.ts`：平台服务接口、浏览器开发适配器、微信小游戏 API 适配器、Cocos 原生桥接契约。
- `src/save-service.ts`、`src/cloud-service.ts`：版本化本地存档、云存档传输契约和 revision 冲突保护。
- `src/game-rules.ts`、`src/game-service.ts`：金币、装饰、关卡奖励、每日奖励、茶馆订单、宠物互动、旧物修复。
- `src/puzzle-engine.ts`：8×8 消除核心，包含匹配识别、合法交换、消除、重力补位和连锁计分。
- `src/puzzle-engine.test.ts`：棋盘生成、匹配、交换和首通奖励单元测试。
- `src/client-runtime.ts`：框架无关的客户端运行层，负责启动本地访客存档、页面导航、签到、关卡结果、茶馆订单、装饰、宠物和旧物修复；可供 Cocos Creator 场景组件订阅状态。
- `src/client-runtime.test.ts`：启动存档、状态订阅/导航、每日奖励重复领取保护测试。
- `cocos/assets/scripts/`：Cocos Creator 场景运行时桥接、启动组件和小院首页控制器脚手架；接入步骤见 `cocos/README.md`。
- `src/i18n.ts`：中文、英语、阿拉伯语、西班牙语、日语、韩语初始文案。
- `backend/001_schema.sql`：Supabase 数据表、索引和行级安全策略初稿。
- `backend/API_CONTRACT.md`：登录、存档、经济、好友、拜访、排行榜和支付接口契约。
- `release-matrix.json`、`LOCALIZATION.md`、`TESTING.md`：发行和质量门槛。

## 本地开发检查
在本目录执行：
```sh
npm install
npm run typecheck
npm test
```

## 发行状态必须如实区分
当前完成的是共享游戏逻辑、平台接入契约、后端数据库方案和自动化测试基础；不是可直接上传的 APK/AAB、IPA 或微信审核包。仍需完成：
1. Cocos Creator 3.8+ 正式客户端工程、完整场景、动画、原创商用美术和音效。
2. 将共享核心集成到实际游戏界面，并完成三端适配与真机测试。
3. 创建并部署后端项目，落实 API、云存档、好友、排行榜、经济校验和内容审核。
4. 接入微信登录/支付、Google Play Billing、Apple StoreKit。
5. 完成隐私政策、数据删除/导出、年龄分级、地区合规、商店素材和审核。

不得把测试模拟、客户端回调或未部署的接口描述成真实线上服务。支付和奖励必须由服务端验证；广告默认关闭，未来只考虑用户主动选择的激励广告。
