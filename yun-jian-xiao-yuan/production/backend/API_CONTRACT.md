# 云间小院后端 API 契约（v1）

所有接口要求 HTTPS。除登录交换接口外，均要求 `Authorization: Bearer <access-token>`。服务端从已验证 token 读取玩家 ID，**不得接受客户端传入的 player_id 作为身份依据**。

## 账号与存档
- `POST /v1/auth/wechat/exchange`：接收微信临时 code，在服务端向微信换取身份；返回本产品 access token。不得把 app secret 放进小游戏包。
- `GET /v1/save`：返回 `{ save, revision, updatedAt }`。
- `PUT /v1/save`：请求体 `{ save, expectedRevision }`；使用数据库事务做 revision compare-and-swap，冲突返回 HTTP 409 和当前 revision。验证 schema、字段范围和玩家归属。

## 服务端经济与进度
- `POST /v1/puzzle/complete`：接收关卡、服务器可验证的结果摘要；服务端检查关卡解锁、步数/分数上限、重复请求幂等键后发放奖励。
- `POST /v1/rewards/daily/claim`：服务端按统一 UTC 规则计算连续签到，不信任客户端时间。
- `POST /v1/tea/orders/{orderId}/complete`：服务端检查订单状态和装饰条件后发放金币/经验。
- 每次经济变化必须在同一事务写入 `economy_ledger`，用唯一 event_key 防止重放。

## 好友与拜访
- `GET /v1/friends`、`POST /v1/friend-requests`、`POST /v1/friend-requests/{id}/accept`。
- `POST /v1/courtyard-visits`：检查双方好友关系、频率限制、文本长度和屏蔽状态。
- `GET /v1/leaderboard?period=weekly`：只返回公开昵称、头像占位和排名所需字段；提供举报/屏蔽机制。

## 支付
- `POST /v1/purchases`：服务端根据 product_id 查询价格，不接受客户端传入金额作为结算依据。
- `POST /v1/purchases/{id}/verify`：由服务端验证微信/Google Play/App Store 收据或服务器通知，幂等结算。
- 只有已验证的支付回调可将订单置为 paid 并发放 premium currency；客户端回调仅用于刷新订单状态。

## 通用要求
- 登录、奖励、订单和拜访接口启用速率限制与审计日志。
- 所有写操作支持幂等键；存档更新采用乐观锁。
- 不记录密码、支付凭据或完整平台收据到普通应用日志。
- 上线前完成隐私政策、数据删除/导出流程、未成年人保护与地区合规评估。

本契约是服务端实现规范，不代表后端已部署或平台登录/支付已接通。
