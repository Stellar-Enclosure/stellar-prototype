# 星垣 Stellar Enclosure · 基线架构与全量功能清单

> 状态：基于 `ziwei-test` 现网与各前端/后端代码仓整理（可在此文档直接批注或补充新需求）。

---

## 一、当前前端认证与加载态痛点分析

| 现象 | 技术根因 | 建议优化目标 |
|---|---|---|
| 频繁出现「校验登录态 / 校验 OAuth / 跳转 OAuth」近乎空白页 | Portal 与 6 个子工作台各自独立运行 OIDC PKCE 初始化流程，过渡态仅渲染一行无样式裸文本 | 在 `web-sdk` 统一封装居中品牌化 `<AuthBootShell />`（徽标 + 步骤进度 + 300ms 延迟展示，快速命中缓存时不闪烁） |
| 「加载当前身份与权限范围」Loading 一直在左上角 | 子应用 `RouteGuards` / `PermissionGate` 未包裹全屏 Flex 居中容器，直接输出裸 `<Spin />` | 统一全屏居中骨架屏，并将有效权限快照缓存至 `sessionStorage` 实现“先渲染后静默校验” |
| 权限过期打断操作、要求手动刷新 | 定时失效直接阻断界面，未在 HTTP 请求层无感续签 | 改为 401/权限版本变化时自动静默刷新 + Single-Flight 合并，仅真正失效时优雅引导登录 |
| Portal 嵌入子应用跳转授权体验割裂 | 子应用在 Wujie 嵌入态下仍走完整页面级跳转 | 由 Portal 主会话统一托管，子应用优先静默换票，仅首次授权弹居中轻量确认框 |

---

## 二、基线系统架构（`ziwei-test`）

1. **多租户入口层（Cilium Gateway）**
   - 泛域名：`*.stellar.k8s.internal.egon.top`（如 `control` / `test1` / `test2`）+ 独立认证子域 `auth-{tenant}.stellar.k8s.internal.egon.top`
   - 路径式前端挂载：`/portal/`、`/jianshen/`、`/tianshu/`、`/yuheng/`、`/yaoguang/`、`/tianji/`、`/tianxuan/`
2. **统一身份与权限底座（`tianquan` 单体融合服务）**
   - 合并原 `tianquan-shoubing`（OAuth2/OIDC IdP）与 `tianquan-jianshen`（RBAC3 权限引擎）
   - 统一数据库：`tianquan_shoubing_test`（PG CNPG）
   - RBAC3 层级模型：`岗位 (Position)` → `角色继承 (APP_SUPER_ADMIN_* 继承 TENANT_ADMIN_*)` → `权限目录`
3. **紫微平台能力（仅系统超级管理员可见）**
   - **天枢 (`tianshu-service` + `tianshu-web`)**：配置中心、发布任务、K8s Service Registry、i18n 语言包、缓存与 AI/SI 资源
   - **玉衡 (`yuheng-service` + `yuheng-web`)**：API 网关分组、接口目录、暴露发布、LLM 配置、MCP Server 审批工作台、链路追踪
   - **天璇 (`tianxuan-service` + `tianxuan-web`)**：全集群 DTP 动态线程池监控（10 个微服务已接入）、单实例/批量调参、虚拟线程限流、Prometheus 趋势指标、PostgreSQL 审计与 Redis 回执
4. **租户业务与协作应用（租户管理员可见）**
   - **天权·剑身 (`tianquan-jianshen-web`)**：租户用户目录、组织与岗位、角色与权限分配、授权模拟、审计日志
   - **瑶光 (`yaoguang-service` + `yaoguang-web`)**：企业知识库、结构化 Wiki、RAG 知识问答助手
   - **天机 (`tianji-service` + `tianji-web`)**：流程定义/发布、运行实例时间线、人工任务 Case、Agent Run 与 Worker 失败诊断

---

## 三、待你补充完善的需求区

- [ ] **认证与加载态视觉规范**：确认是否采用原型中「居中品牌卡片 + 步骤进度 + 静默续签」方案
- [ ] **Portal 与子应用导航体验**：是否需要统一顶部面包屑/多标签页，或保持独立工作台卡片
- [ ] **各工作台功能增删**：请在原型右侧「需求批注」导出 Markdown 或直接在此处补充
