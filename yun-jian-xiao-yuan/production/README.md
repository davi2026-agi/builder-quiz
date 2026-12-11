# 云间小院 · 三端生产化工程

本目录是现有可玩原型之上的正式化共享核心，**不会覆盖或删除**上层的微信/浏览器原型。

## 三个发行目标
- 微信小游戏：使用微信小游戏 API 适配登录、存档、分享；正式登录需服务端校验 code，支付需服务端下单和签名。
- Android：计划以 Cocos Creator 原生 Android 构建，接入 Google Play Billing。
- iOS：计划以 Cocos Creator 导出 Xcode 工程，接入 StoreKit。

## 已有共享模块
- src/types.ts：玩家资料、存档结构和平台类型。
- src/platform.ts：平台服务接口与浏览器开发环境适配。
- src/platform-adapters.ts：微信小游戏 API 适配器、Cocos 原生桥接契约。
- src/save-service.ts：本地存档读取、校验和版本化。
- src/game-rules.ts：金币、装饰、闯关进度规则。
- src/game-service.ts：每日奖励、茶馆订单、宠物互动、旧物修复。
- src/i18n.ts：中文、英语、阿拉伯语、西班牙语、日语、韩语初始文案。
- release-matrix.json：三端发行前置条件清单。

## 本地检查
在本目录执行 npm install，然后执行 npm run typecheck。

## 不能冒充已完成的发行工作
当前提交的是共享核心和平台接入契约，不是可直接上传的 APK/AAB、IPA 或微信审核包。要生成签名发行包，还需要：
1. 将共享核心接入完整 Cocos Creator 3.8+ 场景工程，并制作/购买可合法商用的原创美术、动画、音效。
2. 使用开发者自己的微信 AppID、Google Play Console、Apple Developer 账号与签名凭据。
3. 部署可信后端，实现账号、跨设备云存档、服务端经济校验、好友关系、排行榜、活动和内容审核。
4. 在各平台真机完成性能、兼容性、隐私、年龄分级、支付和审核测试。
5. 生成微信上传包、Android AAB、iOS Xcode Archive 并提交审核。

支付和奖励必须由服务端验证；当前未配置真实支付，也不会显示虚假购买成功。广告默认关闭，未来只考虑用户主动选择的激励广告。
