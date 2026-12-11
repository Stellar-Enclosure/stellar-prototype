# 星垣前端 1:1 现网基线架构与痛点定位

本文档与 [index.html](../index.html) 均严格对齐现网 7 个前端仓库的真实布局、路由、菜单树与认证/加载态源码。

## 1. 门户壳层（Portal）真实结构

- **源码**：`portal/src/app/PortalLayout.tsx`、`portal/src/app/portal.css`、`portal/src/app/workbench/WorkbenchTabs.tsx`
- **视觉与尺寸基线**：
  - 顶部品牌栏 `portal-brandbar`：高度 `60px`，白底 `#FFFFFF`，下边框 `#E3E8F1`；左侧为「应用目录」抽屉按钮 + Logo +「星垣工作台」，右侧为用户菜单下拉（个人资料 / 语言切换 / 退出登录）。
  - 工作区页签栏 `workbench-tabbar`：高度 `47px`，左侧固定入口为 `Agent 助手 (/agent)` 与 `门户首页 (/)`，右侧为可横向滚动的已打开页签 `workbench-tab-chip`（支持切换与关闭）。
  - **三种真实内容布局模式**：
    1. **首页模式 (`/`)**：左侧 `54px` 图标导航条 `portal-home-rail`（应用首字快捷按钮）+ 3 列 Ant Design 卡片网格（`PortalHomePage.tsx`），每张卡片含「进入工作台」「进入平台」「独立打开」。
    2. **工作台模式 (`/xingyuan/{app}/workbench`)**：左侧 `233px` 可折叠侧边栏 `portal-app-sider`（按子应用通过 Wujie 上报的 `AppPageDescriptor[]` 分组渲染）+ 工作台概览卡（`AppWorkbenchOverview`）。
    3. **子应用业务页模式 (`/xingyuan/{app}/{subpath}`)**：点击左侧二级菜单后，在 `WorkbenchTabs` 打开独立页签，并以 **全宽无左侧栏**（`portal-stage-content-full`）挂载 Wujie 子应用。
  - **应用目录抽屉**：左侧 `340px` `Drawer`，按 `平台治理 / 身份与权限 / 知识与协作` 三个业务域分组并支持关键字过滤。

## 2. 六大在役子应用真实菜单树

| 应用 | 域 | 真实菜单分组与页面 |
|---|---|---|
| 剑身 (`tianquan-jianshen`) | 身份与权限 | `IAM`（治理概览）；`目录`（用户、组织、岗位）；`授权`（角色、授权策略、角色绑定、委托策略、激活角色）；`资源目录`（租户应用、资源、字段定义、权限、业务目录、候选与激活、Manifest 差异）；`诊断`（授权模拟、授权审计、运行状态） |
| 玉衡 (`yuheng`) | 平台治理 | `总览`；`网关治理`（Yuheng Group、Application / Credential、OpenAPI 同步、接口目录）；`MCP`（MCP Control Plane）；`模型网关`（模型与渠道）；`观测与审计`（调用观测、审计日志） |
| 天枢 (`tianshu`) | 平台治理 | `SI 资源`（SI 目录、环境矩阵）；`AI 资源`（Prompts、Skills）；`运行态`（服务注册中心、实例、操作日志、发布任务、缓存）；`配置管理`（配置项）；`元数据`（资源元数据、国际化 i18n、业务线、环境、应用、命名空间、绑定） |
| 瑶光 (`yaoguang`) | 知识与协作 | `企业知识`（知识库） |
| 天机 (`tianji`) | 平台治理 | `编排设计`（流程设计）；`运行监控`（流程实例查找、运行记录、案件查询）；`运维诊断`（流程发布元数据、流程关联查询、Worker 失败观察） |
| 天璇 (`tianxuan`) | 平台治理 | `运行治理`（动态线程池工作台） |

## 3. 认证跳转与加载态现网痛点定位

1. **玉衡 / 瑶光「校验登录态」贴左上角**
   - 源码：`yuheng-web/src/auth/RouteGuards.tsx:13`、`yaoguang-web/src/auth/RouteGuards.tsx:13`
   - 现状：`<div role="status" style={{padding: 24}}><Spin description="校验登录态" /></div>`，未做全屏居中。
2. **剑身「加载当前身份与权限范围」贴左上角**
   - 源码：`tianquan-jianshen-web/src/features/auth/CurrentAuthorizationProvider.tsx:106-108`
   - 现状：在 Wujie 容器高度未撑满时，居中容器坍缩导致大号 Spin 贴左上角，且每次切入阻塞整页。
3. **Portal「正在前往统一身份登录 / 正在验证登录」空白 Result 页**
   - 源码：`portal/src/app/router.tsx:56`、`portal/src/app/router.tsx:110-113`
   - 现状：裸用 `<Result status="info" title="..." />`，仅大号感叹号和一行字，且跳转与回调之间连续闪白。
4. **「应用权限已过期」频繁要求手动点按钮**
   - 源码：`portal/src/app/PortalLayout.tsx:348-352, 380-383`
   - 现状：权限快照过期后直接弹黄色 Alert 并在抽屉里阻断列表，需手动点「刷新应用权限」。
   - 建议：改为请求拦截器 + SWR 静默续期，仅在真实 401/403 或连续刷新失败时轻量提示。
