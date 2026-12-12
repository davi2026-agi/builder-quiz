# Cocos Creator 3.8+ 客户端接入脚手架

本目录提供可复制进 Cocos Creator 3.8+ 项目的 TypeScript 组件脚本。它是**客户端接入脚手架**，不是已经生成好的完整 Cocos 工程或可直接构建的安装包。

## 文件
- `assets/scripts/runtime-contract.ts`：Cocos 场景与共享核心之间的窄接口，避免场景脚本直接依赖工程外部源码路径。
- `assets/scripts/RuntimeBootstrap.ts`：启动组件，调用打包器注入的运行时工厂，启动存档并通过 Cocos director 事件总线广播就绪事件。
- `assets/scripts/CourtyardScene.ts`：小院首页控制器，订阅状态并连接签到、闯关入口、茶馆订单、装饰解锁和灵宠互动按钮。

## 在 Cocos Creator 中接入
1. 使用 Cocos Creator 3.8 或兼容版本新建 2D 项目。
2. 将本目录的 `assets/scripts` 复制到新项目的 `assets/scripts`。
3. 将 `RuntimeBootstrap` 挂到启动场景中的常驻节点；将启动状态 Label 拖到 `statusLabel`。
4. 将 `CourtyardScene` 挂到小院 UI 根节点；把标题、金币状态、消息 Label，以及签到、闯关、茶馆、装饰、宠物按钮节点拖入对应属性。
5. 用项目构建工具把 `../src` 共享核心及其依赖打包，并在首个场景加载前设置 `globalThis.__YUNJIAN_CREATE_RUNTIME__` 工厂。工厂应返回 `{ runtime, boot(locale) }`，其中 runtime 实现 `runtime-contract.ts` 的接口。存储适配器应接入 Cocos `sys.localStorage`；正式账号、云存档和支付不可用本地访客模式代替。
6. 运行 Cocos 编辑器预览，检查启动、签到、茶馆订单和按钮事件；再分别在微信开发者工具、Android 真机和 iOS 真机验证平台适配。

## 当前明确未完成
- 尚未生成 Cocos Creator 的 `.scene` 场景资源、Prefab、完整 UI 美术和动画。
- 尚未配置共享核心 bundle 工具链，也没有注入真实运行时工厂。
- 这组脚本尚未通过 Cocos Creator 编辑器编译和真机验收；仓库 CI 的共享核心检查不等于 Cocos 工程构建成功。
- 当前按钮连接的是可用的运行时操作入口；闯关按钮只切换到 puzzle 页面状态，尚未接入完整三消棋盘视图。
