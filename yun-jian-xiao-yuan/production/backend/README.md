# 后端基础设施

本目录提供 Supabase PostgreSQL 初始数据结构和 API 契约，作为正式后端实现的基础。

1. 新建独立 Supabase 项目。
2. 在 SQL Editor 审阅并执行 `001_schema.sql`。
3. 使用 Edge Functions 或独立 Node 服务实现 `API_CONTRACT.md` 中接口。
4. 将 service-role key 仅存放在服务端密钥管理中，绝不写入客户端或 Git。
5. 配置备份、日志、限流、监控、隐私政策和数据删除流程。

当前状态：数据库结构与接口规范已提交；**未创建 Supabase 项目、未部署 API、未配置密钥**。客户端不可直接写入金币、星星、订单结算或云存档。
