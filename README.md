# 星垣 Stellar Enclosure · 全量功能与体验优化原型

本仓库用于梳理 **星垣（Stellar Enclosure）** 当前全部已上线功能、基线架构、以及前端认证/加载体验痛点，提供零依赖单文件 HTML 交互原型供产品与架构需求打磨。

## 快速打开原型

直接双击或在浏览器打开 [index.html](./index.html) 即可（无需 Node/构建环境，内置完整 Mock 数据）：

- **顶部原型控制栏**：
  - 切换租户域名（`control` / `test1` / `test2`）
  - 切换登录角色（`系统超级管理员 6 工作台` vs `租户管理员 3 非紫微工作台`）
  - **⚡ 认证/加载过渡态实验室**：预览「校验登录态」「校验 OAuth」「跳转 OAuth」「加载当前身份与权限范围」「静默续签」「无权限拦截」，并支持一键勾选 **对比旧版痛点（左上角纯文字）**
  - **📝 需求批注面板**：在任意页面记录修改需求，一键导出 Markdown 需求清单
- **基线架构文档**：见 [docs/baseline-architecture.md](./docs/baseline-architecture.md)
