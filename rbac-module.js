// ============================================================================
// 天权 (Tianquan) 角色与权限配置模块
// - 所有租户（含 control）统一通过 tenants[].subscribedApps 驱动应用与角色可见性（零特殊分支）
// - 角色列表移除「分配职员」（统一在职员列表做角色绑定）
// - 超大宽屏「配置权限」弹窗（1320px × 86vh）：
//     左栏：完整分组可展开/收起菜单树（含分组全选）
//     右栏：选中 Page 后清晰呈现 3 块配置：
//       ① 页面访问权限 + 页面级 DataScope（含区划→关联组织二层双树配置弹窗）
//       ② 按钮权限（勾选 + 跟随页面范围 / 单独指定 DataScope）
//       ③ 列表/详情字段权限（明文可写 / 明文只读 / 脱敏可见 / 不可见）
// ============================================================================

window.RBAC_STORE = {
  scopeOptions: [
    { value: 'ALL', label: '不限制（本租户全部）' },
    { value: 'ORG', label: '本组织' },
    { value: 'ORG_AND_SUB', label: '本组织及下级' },
    { value: 'DEPT', label: '本部门' },
    { value: 'DEPT_AND_SUB', label: '本部门及下级' },
    { value: 'SELF', label: '仅本人' },
    { value: 'REGION', label: '按监管区划（关联组织）' },
    { value: 'CUSTOM', label: '自定义（指定部门 / 区划）' }
  ],
  buttonScopeOptions: [
    { value: 'FOLLOW_PAGE', label: '跟随页面数据范围' },
    { value: 'ALL', label: '不限制（本租户全部）' },
    { value: 'ORG', label: '本组织' },
    { value: 'ORG_AND_SUB', label: '本组织及下级' },
    { value: 'DEPT', label: '本部门' },
    { value: 'DEPT_AND_SUB', label: '本部门及下级' },
    { value: 'SELF', label: '仅本人' },
    { value: 'REGION', label: '按监管区划（关联组织）' },
    { value: 'CUSTOM', label: '自定义（指定部门 / 区划）' }
  ],
  fieldAccessOptions: [
    { value: 'HIDDEN', label: '不可见' },
    { value: 'MASKED', label: '脱敏可见' },
    { value: 'READONLY', label: '明文只读' },
    { value: 'WRITABLE', label: '明文可写' }
  ],
  fieldAccessRank: { HIDDEN: 0, MASKED: 1, READONLY: 2, WRITABLE: 3 },

  roleGroups: [
    { id: 'rg-sys', tenantId: -1, code: 'SYS_CORE', name: '平台系统组', note: '仅系统管理员可见' },
    { id: 'rg-builtin', tenantId: 0, code: 'BUILTIN_PRESET', name: '系统预置组', note: '随已开通应用自动提供的预置角色' },
    { id: 'rg-t1-biz', tenantId: 'test1', code: 'T1_BIZ', name: '人事与财务组', note: 'test1 企业自定义角色组' },
    { id: 'rg-t2-biz', tenantId: 'test2', code: 'T2_BIZ', name: '业务运营组', note: 'test2 企业自定义角色组' }
  ],

  roles: [
    {
      id: 'role-sys', tenantId: -1, code: 'SYSTEM_SUPER_ADMIN', name: '系统超级管理员', groupId: 'rg-sys',
      appCode: 'tianquan', status: '已启用',
      parentCodes: ['TIANQUAN_ADMIN', 'TIANXUAN_ADMIN', 'TIANSHU_ADMIN', 'YUHENG_ADMIN', 'YAOGUANG_ADMIN', 'TIANJI_ADMIN', 'HR_APP_ADMIN', 'EXPENSE_APP_ADMIN', 'CRM_APP_ADMIN'],
      mutexCodes: ['AUDIT_READONLY'],
      note: '按 RBAC3 继承全部应用管理员权限（对普通业务租户不可见）'
    },
    { id: 'role-tenant-adm', tenantId: 0, code: 'TENANT_ADMIN', name: '租户管理员', groupId: 'rg-builtin', appCode: 'tianquan', status: '已启用', parentCodes: [], mutexCodes: [], note: '管理本企业组织架构、职员、用户与角色，在 control 修改对全企业生效' },
    { id: 'role-tq-adm', tenantId: 0, code: 'TIANQUAN_ADMIN', name: '天权应用管理员', groupId: 'rg-sys', appCode: 'tianquan', isPlatformAdmin: true, status: '已启用', parentCodes: [], mutexCodes: [], note: '天权全量治理模板（含租户与资源目录）' },
    { id: 'role-ts-adm', tenantId: 0, code: 'TIANSHU_ADMIN', name: '天枢应用管理员', groupId: 'rg-builtin', appCode: 'tianshu', status: '已启用', parentCodes: [], mutexCodes: [], note: '配置中心与应用注册管理' },
    { id: 'role-yh-adm', tenantId: 0, code: 'YUHENG_ADMIN', name: '玉衡应用管理员', groupId: 'rg-builtin', appCode: 'yuheng', status: '已启用', parentCodes: [], mutexCodes: [], note: 'API 网关与模型渠道管理' },
    { id: 'role-yg-adm', tenantId: 0, code: 'YAOGUANG_ADMIN', name: '瑶光应用管理员', groupId: 'rg-builtin', appCode: 'yaoguang', status: '已启用', parentCodes: [], mutexCodes: [], note: '企业知识库与 Wiki 管理' },
    { id: 'role-tj-adm', tenantId: 0, code: 'TIANJI_ADMIN', name: '天机应用管理员', groupId: 'rg-builtin', appCode: 'tianji', status: '已启用', parentCodes: [], mutexCodes: [], note: '流程编排与运行监控管理' },
    { id: 'role-tx-adm', tenantId: 0, code: 'TIANXUAN_ADMIN', name: '天璇应用管理员', groupId: 'rg-builtin', appCode: 'tianxuan', status: '已启用', parentCodes: [], mutexCodes: [], note: '动态线程池与运行治理管理' },
    { id: 'role-hr-adm', tenantId: 0, code: 'HR_APP_ADMIN', name: 'HR 应用管理员', groupId: 'rg-builtin', appCode: 'hr', status: '已启用', parentCodes: [], mutexCodes: [], note: 'HR 人力资源系统全部权限' },
    { id: 'role-exp-adm', tenantId: 0, code: 'EXPENSE_APP_ADMIN', name: '费控报销应用管理员', groupId: 'rg-builtin', appCode: 'expense', status: '已启用', parentCodes: [], mutexCodes: [], note: '费控报销系统全部权限' },
    { id: 'role-crm-adm', tenantId: 0, code: 'CRM_APP_ADMIN', name: 'CRM 应用管理员', groupId: 'rg-builtin', appCode: 'crm', status: '已启用', parentCodes: [], mutexCodes: [], note: 'CRM 客户管理系统全部权限' },
    { id: 'role-audit', tenantId: 0, code: 'AUDIT_READONLY', name: '合规审计员', groupId: 'rg-builtin', appCode: 'tianquan', status: '已启用', parentCodes: [], mutexCodes: ['SYSTEM_SUPER_ADMIN'], note: '只读查看操作日志' },
    { id: 'role-t1-hr', tenantId: 'test1', code: 'T1_EAST_HR', name: '华东人事专员', groupId: 'rg-t1-biz', appCode: 'hr', status: '已启用', parentCodes: [], mutexCodes: [], note: '管理华东区（上海市区划关联组织）的职员与人事单据' },
    { id: 'role-t1-exp', tenantId: 'test1', code: 'T1_DEPT_APPROVER', name: '部门报销审核员', groupId: 'rg-t1-biz', appCode: 'expense', status: '已启用', parentCodes: [], mutexCodes: [], note: '审核本部门及下级部门的费用报销单' },
    { id: 'role-t2-exp', tenantId: 'test2', code: 'T2_EXP_CLERK', name: 'test2 费用专员', groupId: 'rg-t2-biz', appCode: 'expense', status: '已启用', parentCodes: [], mutexCodes: [], note: 'test2 企业自定义角色' }
  ],

  // 完整对齐 9 大应用的真实菜单树（含全部 Page、按钮动作、列表/详情字段）
  resourceApps: [
    {
      appCode: 'tianquan', appName: '天权 · 组织与身份',
      menus: [
        { id: 'm-tq-tenants', group: '目录', code: 'tianquan.page.tenants', name: '租户管理', route: '/iam/tenants', superOnly: true,
          actions: [{ id: 'a-ten-list', code: 'tenant:list', name: '查询租户', followMenu: true }, { id: 'a-ten-write', code: 'tenant:write', name: '新增 / 编辑租户', followMenu: false }, { id: 'a-ten-apps', code: 'tenant:apps', name: '开通应用配置', followMenu: false }],
          fields: [{ id: 'f-ten-domain', key: 'tenant.domain', name: '访问域名', sensitive: false, defaultAccess: 'READONLY' }] },
        { id: 'm-tq-regions', group: '目录', code: 'tianquan.page.regions', name: '监管区划', route: '/iam/regions',
          actions: [{ id: 'a-reg-list', code: 'region:list', name: '查询区划', followMenu: true }, { id: 'a-reg-write', code: 'region:write', name: '新增 / 编辑区划', followMenu: false }, { id: 'a-reg-lvl', code: 'region:level', name: '层级设置', followMenu: false }],
          fields: [] },
        { id: 'm-tq-orgs', group: '目录', code: 'tianquan.page.orgs', name: '组织管理', route: '/iam/organizations',
          actions: [{ id: 'a-org-list', code: 'org:list', name: '查询组织', followMenu: true }, { id: 'a-org-create', code: 'org:create', name: '新增组织', followMenu: false }, { id: 'a-org-edit', code: 'org:edit', name: '编辑 / 启停组织', followMenu: false }, { id: 'a-org-del', code: 'org:delete', name: '删除组织', followMenu: false }],
          fields: [{ id: 'f-org-legal', key: 'org.legalRep', name: '法定代表人', sensitive: false, defaultAccess: 'READONLY' }, { id: 'f-org-credit', key: 'org.creditCode', name: '统一社会信用代码', sensitive: false, defaultAccess: 'READONLY' }, { id: 'f-org-phone', key: 'org.contactPhone', name: '联系电话', sensitive: true, defaultAccess: 'MASKED' }] },
        { id: 'm-tq-depts', group: '目录', code: 'tianquan.page.depts', name: '部门管理', route: '/iam/departments',
          actions: [{ id: 'a-dept-list', code: 'dept:list', name: '查询部门', followMenu: true }, { id: 'a-dept-write', code: 'dept:write', name: '新增 / 编辑部门', followMenu: false }, { id: 'a-dept-del', code: 'dept:delete', name: '删除部门', followMenu: false }],
          fields: [] },
        { id: 'm-tq-positions', group: '目录', code: 'tianquan.page.positions', name: '岗位管理', route: '/iam/positions',
          actions: [{ id: 'a-pos-list', code: 'position:list', name: '查询岗位', followMenu: true }, { id: 'a-pos-write', code: 'position:write', name: '新增 / 编辑岗位', followMenu: false }, { id: 'a-pos-del', code: 'position:delete', name: '停用 / 删除岗位', followMenu: false }],
          fields: [] },
        { id: 'm-tq-staffs', group: '目录', code: 'tianquan.page.staffs', name: '职员管理', route: '/iam/staffs',
          actions: [{ id: 'a-stf-list', code: 'staff:list', name: '查询职员列表', followMenu: true }, { id: 'a-stf-create', code: 'staff:create', name: '新增职员', followMenu: false }, { id: 'a-stf-edit', code: 'staff:edit', name: '编辑职员档案', followMenu: false }, { id: 'a-stf-bind', code: 'staff:role:assign', name: '角色绑定', followMenu: false }, { id: 'a-stf-archive', code: 'staff:archive', name: '停用 / 离职归档', followMenu: false }, { id: 'a-stf-rule', code: 'staff:empno:rule', name: '工号规则设置', followMenu: false }],
          fields: [{ id: 'f-stf-empno', key: 'staff.empNo', name: '工号', sensitive: false, defaultAccess: 'READONLY' }, { id: 'f-stf-work', key: 'staff.workExperiences', name: '就业经历与附件', sensitive: true, defaultAccess: 'MASKED' }, { id: 'f-stf-edu', key: 'staff.educationExperiences', name: '学习经历与附件', sensitive: true, defaultAccess: 'MASKED' }, { id: 'f-stf-resume', key: 'staff.resumes', name: '个人简历附件', sensitive: true, defaultAccess: 'HIDDEN' }] },
        { id: 'm-tq-users', group: '目录', code: 'tianquan.page.users', name: '用户管理', route: '/iam/users',
          actions: [{ id: 'a-usr-list', code: 'user:list', name: '查询用户列表', followMenu: true }, { id: 'a-usr-create', code: 'user:create', name: '新增用户', followMenu: false }, { id: 'a-usr-edit', code: 'user:edit', name: '编辑用户与证件', followMenu: false }, { id: 'a-usr-status', code: 'user:status', name: '停用 / 启用用户', followMenu: false }],
          fields: [{ id: 'f-usr-mobile', key: 'user.mobile', name: '手机号', sensitive: true, defaultAccess: 'MASKED' }, { id: 'f-usr-docs', key: 'user.identityDocs', name: '国籍与法定证件（身份证/护照/驾照/照片）', sensitive: true, defaultAccess: 'HIDDEN' }, { id: 'f-usr-bank', key: 'user.bankCards', name: '银行卡号及照片', sensitive: true, defaultAccess: 'HIDDEN' }] },
        { id: 'm-tq-roles', group: '授权', code: 'tianquan.page.roles', name: '角色与权限', route: '/iam/roles',
          actions: [{ id: 'a-role-list', code: 'role:list', name: '查看角色列表', followMenu: true }, { id: 'a-role-write', code: 'role:write', name: '新增 / 编辑 / 删除角色', followMenu: false }, { id: 'a-role-grant', code: 'role:grant', name: '配置权限与数据范围', followMenu: false }],
          fields: [] },
        { id: 'm-tq-catalog', group: '资源目录', code: 'tianquan.page.catalog', name: '应用与资源目录', route: '/iam/catalog/apps', superOnly: true,
          actions: [{ id: 'a-cat-read', code: 'catalog:read', name: '查看资源目录', followMenu: true }, { id: 'a-cat-write', code: 'catalog:write', name: '维护应用菜单与字段', followMenu: false }],
          fields: [] },
        { id: 'm-tq-oplogs', group: '日志', code: 'tianquan.page.oplogs', name: '操作日志', route: '/iam/operation-logs',
          actions: [{ id: 'a-oplog-read', code: 'oplog:read', name: '查询操作日志', followMenu: true }, { id: 'a-oplog-json', code: 'oplog:summary', name: '查看 JSONB 摘要明细', followMenu: true }],
          fields: [] }
      ]
    },
    {
      appCode: 'hr', appName: 'HR · 人力资源系统',
      menus: [
        { id: 'm-hr-onboard', group: '人事业务', code: 'hr.page.onboarding', name: '入转调离管理', route: '/hr/onboarding',
          actions: [{ id: 'a-hr-ob-list', code: 'hr:onboard:list', name: '查询单据', followMenu: true }, { id: 'a-hr-ob-create', code: 'hr:onboard:create', name: '发起入转调离', followMenu: false }, { id: 'a-hr-ob-approve', code: 'hr:onboard:approve', name: '审批通过 / 驳回', followMenu: false }],
          fields: [{ id: 'f-hr-salary', key: 'hr.offerSalary', name: '定薪金额', sensitive: true, defaultAccess: 'HIDDEN' }] },
        { id: 'm-hr-contract', group: '人事业务', code: 'hr.page.contracts', name: '劳动合同档案', route: '/hr/contracts',
          actions: [{ id: 'a-hr-ct-list', code: 'hr:contract:list', name: '查看合同', followMenu: true }, { id: 'a-hr-ct-sign', code: 'hr:contract:sign', name: '发起续签 / 变更', followMenu: false }],
          fields: [] }
      ]
    },
    {
      appCode: 'expense', appName: '费控 · 报销管理系统',
      menus: [
        { id: 'm-exp-claims', group: '费用报销', code: 'expense.page.claims', name: '报销单管理', route: '/expenses',
          actions: [{ id: 'a-exp-list', code: 'expense:list', name: '查询报销单', followMenu: true }, { id: 'a-exp-submit', code: 'expense:submit', name: '提交报销单', followMenu: false }, { id: 'a-exp-approve', code: 'expense:approve', name: '审批报销单', followMenu: false }, { id: 'a-exp-pay', code: 'expense:pay', name: '财务打款', followMenu: false }],
          fields: [{ id: 'f-exp-account', key: 'expense.payBankCard', name: '收款银行卡号', sensitive: true, defaultAccess: 'MASKED' }] }
      ]
    },
    {
      appCode: 'crm', appName: 'CRM · 客户管理系统',
      menus: [
        { id: 'm-crm-cust', group: '客户经营', code: 'crm.page.customers', name: '客户公海与线索', route: '/crm/customers',
          actions: [{ id: 'a-crm-list', code: 'crm:customer:list', name: '查询客户', followMenu: true }, { id: 'a-crm-assign', code: 'crm:customer:assign', name: '分配跟进人', followMenu: false }],
          fields: [{ id: 'f-crm-phone', key: 'crm.contactPhone', name: '客户决策人电话', sensitive: true, defaultAccess: 'MASKED' }] }
      ]
    },
    {
      appCode: 'tianshu', appName: '天枢 · 配置中心',
      menus: [
        { id: 'm-ts-reg', group: '运行态', code: 'tianshu.page.registry', name: '服务注册中心', route: '/registry',
          actions: [{ id: 'a-ts-reg-read', code: 'tianshu:registry:read', name: '查看服务与实例', followMenu: true }], fields: [] },
        { id: 'm-ts-cfg', group: '配置管理', code: 'tianshu.page.configs', name: '配置项管理', route: '/configs',
          actions: [{ id: 'a-ts-cfg-read', code: 'tianshu:config:read', name: '查询配置项', followMenu: true }, { id: 'a-ts-cfg-pub', code: 'tianshu:config:publish', name: '发布配置项', followMenu: false }],
          fields: [{ id: 'f-ts-val', key: 'config.secretValue', name: '加密配置值', sensitive: true, defaultAccess: 'MASKED' }] }
      ]
    },
    {
      appCode: 'yuheng', appName: '玉衡 · API 网关',
      menus: [
        { id: 'm-yh-dash', group: '网关治理', code: 'yuheng.page.dashboard', name: '网关总览与接口目录', route: '/dashboard',
          actions: [{ id: 'a-yh-read', code: 'yuheng:api:read', name: '查看网关路由', followMenu: true }, { id: 'a-yh-write', code: 'yuheng:api:write', name: '编辑网关策略', followMenu: false }], fields: [] }
      ]
    },
    {
      appCode: 'yaoguang', appName: '瑶光 · 知识库与 Wiki',
      menus: [
        { id: 'm-yg-kb', group: '企业知识', code: 'yaoguang.page.knowledge', name: '知识库文档', route: '/knowledge',
          actions: [{ id: 'a-yg-read', code: 'yaoguang:kb:read', name: '浏览知识库', followMenu: true }, { id: 'a-yg-write', code: 'yaoguang:kb:write', name: '编辑文档与索引', followMenu: false }], fields: [] }
      ]
    },
    {
      appCode: 'tianji', appName: '天机 · 流程编排',
      menus: [
        { id: 'm-tj-def', group: '编排设计', code: 'tianji.page.defs', name: '流程设计与实例', route: '/process-definitions',
          actions: [{ id: 'a-tj-read', code: 'tianji:proc:read', name: '查看流程', followMenu: true }, { id: 'a-tj-pub', code: 'tianji:proc:publish', name: '发布流程版本', followMenu: false }], fields: [] }
      ]
    },
    {
      appCode: 'tianxuan', appName: '天璇 · 运行治理',
      menus: [
        { id: 'm-tx-dtp', group: '运行治理', code: 'tianxuan.page.dtp', name: '动态线程池工作台', route: '/dtp',
          actions: [{ id: 'a-tx-read', code: 'tianxuan:dtp:read', name: '查看运行指标', followMenu: true }, { id: 'a-tx-tune', code: 'tianxuan:dtp:tune', name: '动态调参与告警配置', followMenu: false }], fields: [] }
      ]
    }
  ],

  // 角色权限结构：
  // pages[menuId] = { scope: 'ALL'|..., targets: [...] }   // Page 页面权限 + 页面级 DataScope
  // actions[actionId] = { scope: 'FOLLOW_PAGE'|'ALL'|..., targets: [...] }  // 按钮动作权限
  // fields[fieldId] = 'HIDDEN'|'MASKED'|'READONLY'|'WRITABLE'               // 字段展示与脱敏权限
  grantsByRole: {
    TIANQUAN_ADMIN: {
      pages: {
        'm-tq-tenants': { scope: 'ALL', targets: [] }, 'm-tq-regions': { scope: 'ALL', targets: [] },
        'm-tq-orgs': { scope: 'ALL', targets: [] }, 'm-tq-depts': { scope: 'ALL', targets: [] },
        'm-tq-positions': { scope: 'ALL', targets: [] }, 'm-tq-staffs': { scope: 'ALL', targets: [] },
        'm-tq-users': { scope: 'ALL', targets: [] }, 'm-tq-roles': { scope: 'ALL', targets: [] },
        'm-tq-catalog': { scope: 'ALL', targets: [] }, 'm-tq-oplogs': { scope: 'ALL', targets: [] }
      },
      actions: {
        'a-ten-list': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-ten-write': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-ten-apps': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-reg-list': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-reg-write': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-reg-lvl': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-org-list': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-org-create': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-org-edit': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-org-del': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-dept-list': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-dept-write': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-dept-del': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-pos-list': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-pos-write': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-pos-del': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-stf-list': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-stf-create': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-stf-edit': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-stf-bind': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-stf-archive': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-stf-rule': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-usr-list': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-usr-create': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-usr-edit': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-usr-status': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-role-list': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-role-write': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-role-grant': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-cat-read': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-cat-write': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-oplog-read': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-oplog-json': { scope: 'FOLLOW_PAGE', targets: [] }
      },
      fields: { 'f-stf-empno': 'READONLY', 'f-stf-work': 'WRITABLE', 'f-stf-edu': 'WRITABLE', 'f-stf-resume': 'WRITABLE', 'f-usr-mobile': 'WRITABLE', 'f-usr-docs': 'WRITABLE', 'f-usr-bank': 'WRITABLE', 'f-org-legal': 'WRITABLE', 'f-org-credit': 'WRITABLE', 'f-org-phone': 'WRITABLE' }
    },
    TENANT_ADMIN: {
      pages: {
        'm-tq-regions': { scope: 'ALL', targets: [] }, 'm-tq-orgs': { scope: 'ALL', targets: [] },
        'm-tq-depts': { scope: 'ALL', targets: [] }, 'm-tq-positions': { scope: 'ALL', targets: [] },
        'm-tq-staffs': { scope: 'ALL', targets: [] }, 'm-tq-users': { scope: 'ALL', targets: [] },
        'm-tq-roles': { scope: 'ALL', targets: [] }, 'm-tq-oplogs': { scope: 'ALL', targets: [] }
      },
      actions: {
        'a-reg-list': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-reg-write': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-reg-lvl': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-org-list': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-org-create': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-org-edit': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-org-del': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-dept-list': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-dept-write': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-dept-del': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-pos-list': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-pos-write': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-pos-del': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-stf-list': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-stf-create': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-stf-edit': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-stf-bind': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-stf-archive': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-stf-rule': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-usr-list': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-usr-create': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-usr-edit': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-usr-status': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-role-list': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-role-write': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-role-grant': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-oplog-read': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-oplog-json': { scope: 'FOLLOW_PAGE', targets: [] }
      },
      fields: { 'f-stf-empno': 'READONLY', 'f-stf-work': 'WRITABLE', 'f-stf-edu': 'WRITABLE', 'f-stf-resume': 'WRITABLE', 'f-usr-mobile': 'READONLY', 'f-usr-docs': 'MASKED', 'f-usr-bank': 'READONLY', 'f-org-legal': 'READONLY', 'f-org-credit': 'READONLY', 'f-org-phone': 'READONLY' }
    },
    HR_APP_ADMIN: {
      pages: { 'm-hr-onboard': { scope: 'ALL', targets: [] }, 'm-hr-contract': { scope: 'ALL', targets: [] } },
      actions: { 'a-hr-ob-list': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-hr-ob-create': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-hr-ob-approve': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-hr-ct-list': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-hr-ct-sign': { scope: 'FOLLOW_PAGE', targets: [] } },
      fields: { 'f-hr-salary': 'WRITABLE' }
    },
    EXPENSE_APP_ADMIN: {
      pages: { 'm-exp-claims': { scope: 'ALL', targets: [] } },
      actions: { 'a-exp-list': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-exp-submit': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-exp-approve': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-exp-pay': { scope: 'FOLLOW_PAGE', targets: [] } },
      fields: { 'f-exp-account': 'READONLY' }
    },
    CRM_APP_ADMIN: {
      pages: { 'm-crm-cust': { scope: 'ALL', targets: [] } },
      actions: { 'a-crm-list': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-crm-assign': { scope: 'FOLLOW_PAGE', targets: [] } },
      fields: { 'f-crm-phone': 'WRITABLE' }
    },
    TIANSHU_ADMIN: { pages: { 'm-ts-reg': { scope: 'ALL', targets: [] }, 'm-ts-cfg': { scope: 'ALL', targets: [] } }, actions: { 'a-ts-reg-read': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-ts-cfg-read': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-ts-cfg-pub': { scope: 'FOLLOW_PAGE', targets: [] } }, fields: { 'f-ts-val': 'WRITABLE' } },
    YUHENG_ADMIN: { pages: { 'm-yh-dash': { scope: 'ALL', targets: [] } }, actions: { 'a-yh-read': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-yh-write': { scope: 'FOLLOW_PAGE', targets: [] } }, fields: {} },
    YAOGUANG_ADMIN: { pages: { 'm-yg-kb': { scope: 'ALL', targets: [] } }, actions: { 'a-yg-read': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-yg-write': { scope: 'FOLLOW_PAGE', targets: [] } }, fields: {} },
    TIANJI_ADMIN: { pages: { 'm-tj-def': { scope: 'ALL', targets: [] } }, actions: { 'a-tj-read': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-tj-pub': { scope: 'FOLLOW_PAGE', targets: [] } }, fields: {} },
    TIANXUAN_ADMIN: { pages: { 'm-tx-dtp': { scope: 'ALL', targets: [] } }, actions: { 'a-tx-read': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-tx-tune': { scope: 'FOLLOW_PAGE', targets: [] } }, fields: {} },
    AUDIT_READONLY: { pages: { 'm-tq-oplogs': { scope: 'ALL', targets: [] } }, actions: { 'a-oplog-read': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-oplog-json': { scope: 'FOLLOW_PAGE', targets: [] } }, fields: {} },
    T1_EAST_HR: {
      pages: { 'm-tq-staffs': { scope: 'REGION', targets: [{ type: 'REGION', id: 'reg-1', includeSub: true }] }, 'm-hr-onboard': { scope: 'REGION', targets: [{ type: 'REGION', id: 'reg-1', includeSub: true }] } },
      actions: { 'a-stf-list': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-stf-edit': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-hr-ob-list': { scope: 'FOLLOW_PAGE', targets: [] } },
      fields: { 'f-stf-work': 'WRITABLE', 'f-stf-resume': 'READONLY', 'f-hr-salary': 'MASKED' }
    },
    T1_DEPT_APPROVER: {
      pages: { 'm-exp-claims': { scope: 'DEPT_AND_SUB', targets: [] } },
      actions: { 'a-exp-list': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-exp-approve': { scope: 'FOLLOW_PAGE', targets: [] } },
      fields: { 'f-exp-account': 'MASKED' }
    },
    T2_EXP_CLERK: {
      pages: { 'm-exp-claims': { scope: 'SELF', targets: [] } },
      actions: { 'a-exp-list': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-exp-submit': { scope: 'FOLLOW_PAGE', targets: [] } },
      fields: {}
    },
    SYSTEM_SUPER_ADMIN: { pages: {}, actions: {}, fields: {} }
  },

  ui: {
    roles: { selectedGroupId: '', name: '', code: '', roleOrigin: '', status: '' },
    grantModal: { open: false, roleCode: null, appCode: 'tianquan', activeMenuId: null, collapsedGroups: new Set(), draft: null },
    catalog: { appCode: 'tianquan' }
  }
};

window.RBAC_HELPERS = {
  sessionMode() { return window.getProtoRole?.() || 'super'; },
  isSuperSession() { return this.sessionMode() === 'super'; },
  currentTenantCode() { const m = this.sessionMode(); return m === 'super' ? 'control' : m; },

  // 统一走 tenants[].subscribedApps，control 没有任何代码层特权判断！
  subscribedAppCodes(tenantCode = this.currentTenantCode()) {
    const t = window.DIR_STORE.tenants.find(x => x.code === tenantCode);
    return new Set(t?.subscribedApps || []);
  },
  availableAppsForSession() {
    const sub = this.subscribedAppCodes();
    return window.RBAC_STORE.resourceApps.filter(a => sub.has(a.appCode));
  },
  isGroupVisible(g) {
    if (this.isSuperSession()) return g.tenantId === -1 || g.tenantId === 0 || g.tenantId === 'test1';
    return g.tenantId === 0 || g.tenantId === this.currentTenantCode();
  },
  isRoleVisible(r) {
    const sub = this.subscribedAppCodes();
    if (this.isSuperSession()) {
      if (r.tenantId === -1) return true;
      if (r.tenantId === 0) return sub.has(r.appCode);
      return true;
    }
    if (r.tenantId === -1 || r.isPlatformAdmin) return false;
    if (r.tenantId === 0) return sub.has(r.appCode);
    return r.tenantId === this.currentTenantCode();
  },
  canEditRole(r) { return this.isSuperSession() ? true : r.tenantId === this.currentTenantCode(); },
  roleOriginTag(r) {
    if (r.tenantId === -1 || r.isPlatformAdmin) return '<span class="ant-tag ant-tag-error">平台系统</span>';
    if (r.tenantId === 0) return '<span class="ant-tag ant-tag-processing">系统预置</span>';
    return `<span class="ant-tag ant-tag-success">企业自定义 (${r.tenantId})</span>`;
  },
  appName(appCode) { return window.RBAC_STORE.resourceApps.find(a => a.appCode === appCode)?.appName.split(' · ')[0] || appCode; },
  scopeLabel(v) { return window.RBAC_STORE.buttonScopeOptions.find(s => s.value === v)?.label || v || '不限制（本租户全部）'; },
  accessLabel(v) { return window.RBAC_STORE.fieldAccessOptions.find(a => a.value === v)?.label || v || '不可见'; },
  groupName(id) { return window.RBAC_STORE.roleGroups.find(g => g.id === id)?.name || '—'; },
  roleByCode(code) { return window.RBAC_STORE.roles.find(r => r.code === code) || null; },

  descendantRegionIds(regId, includeSub = true) {
    const set = new Set([regId]);
    if (!includeSub) return set;
    let added = true;
    while (added) { added = false; for (const r of window.DIR_STORE.regions) if (r.parentId && set.has(r.parentId) && !set.has(r.id)) { set.add(r.id); added = true; } }
    return set;
  },
  orgsMatchedByRegionTargets(regionTargets) {
    const allRegIds = new Set();
    (regionTargets || []).filter(t => t.type === 'REGION').forEach(t => this.descendantRegionIds(t.id, t.includeSub !== false).forEach(id => allRegIds.add(id)));
    return window.DIR_STORE.orgs.filter(o => o.regionId && allRegIds.has(o.regionId));
  },

  ancestorRoles(roleCode, visited = new Set()) {
    const r = this.roleByCode(roleCode); if (!r) return [];
    const out = [];
    for (const pc of (r.parentCodes || [])) {
      if (visited.has(pc) || pc === roleCode) continue;
      visited.add(pc);
      const pr = this.roleByCode(pc);
      if (pr) { out.push(pr); out.push(...this.ancestorRoles(pc, visited)); }
    }
    return out;
  },
  wouldCycle(roleCode, candidateParentCode) { return roleCode === candidateParentCode || this.ancestorRoles(candidateParentCode).some(r => r.code === roleCode); },
  inheritedSources(roleCode) {
    const pages = new Map(), actions = new Map(), fields = new Map();
    for (const anc of this.ancestorRoles(roleCode)) {
      const g = window.RBAC_STORE.grantsByRole[anc.code]; if (!g) continue;
      for (const [mid, cfg] of Object.entries(g.pages || {})) { if (!pages.has(mid)) pages.set(mid, []); pages.get(mid).push({ roleName: anc.name, ...cfg }); }
      for (const [aid, cfg] of Object.entries(g.actions || {})) { if (!actions.has(aid)) actions.set(aid, []); actions.get(aid).push({ roleName: anc.name, ...cfg }); }
      for (const [fid, acc] of Object.entries(g.fields || {})) { if (!fields.has(fid)) fields.set(fid, []); fields.get(fid).push({ roleName: anc.name, access: acc }); }
    }
    return { pages, actions, fields };
  },
  ensureGrant(roleCode) {
    if (!window.RBAC_STORE.grantsByRole[roleCode]) window.RBAC_STORE.grantsByRole[roleCode] = { pages: {}, actions: {}, fields: {} };
    return window.RBAC_STORE.grantsByRole[roleCode];
  },
  cloneGrant(g) {
    return {
      pages: Object.fromEntries(Object.entries(g.pages || {}).map(([k, v]) => [k, { scope: v.scope || 'ALL', targets: (v.targets || []).map(t => ({ ...t })) }])),
      actions: Object.fromEntries(Object.entries(g.actions || {}).map(([k, v]) => [k, { scope: v.scope || 'FOLLOW_PAGE', targets: (v.targets || []).map(t => ({ ...t })) }])),
      fields: { ...(g.fields || {}) }
    };
  },

  ceilingForTenant(tenantCode) {
    const sub = this.subscribedAppCodes(tenantCode);
    const rank = window.RBAC_STORE.fieldAccessRank;
    const merged = { pages: {}, actions: {}, fields: {} };
    window.RBAC_STORE.roles.filter(r => r.tenantId === 0 && !r.isPlatformAdmin && sub.has(r.appCode)).forEach(tr => {
      const g = this.ensureGrant(tr.code);
      Object.assign(merged.pages, g.pages || {});
      Object.assign(merged.actions, g.actions || {});
      for (const [fid, acc] of Object.entries(g.fields || {})) {
        if (!merged.fields[fid] || (rank[acc] ?? 0) > (rank[merged.fields[fid]] ?? 0)) merged.fields[fid] = acc;
      }
    });
    return merged;
  },
  ceilingForRole(role) {
    if (!role) return null;
    if (typeof role.tenantId === 'string') return this.ceilingForTenant(role.tenantId);
    if (role.code === 'TENANT_ADMIN') return this.ensureGrant('TIANQUAN_ADMIN');
    return null;
  },
  cascadePruneAllTenants() {
    const rank = window.RBAC_STORE.fieldAccessRank;
    const affected = [];
    window.DIR_STORE.tenants.forEach(t => {
      const ceil = this.ceilingForTenant(t.code);
      window.RBAC_STORE.roles.filter(r => r.tenantId === t.code).forEach(r => {
        const g = this.ensureGrant(r.code);
        let touched = false;
        for (const mid of Object.keys(g.pages)) if (!ceil.pages[mid]) { delete g.pages[mid]; touched = true; }
        for (const aid of Object.keys(g.actions)) if (!ceil.actions[aid]) { delete g.actions[aid]; touched = true; }
        for (const [fid, acc] of Object.entries(g.fields)) {
          const maxAcc = ceil.fields[fid] || 'HIDDEN';
          if ((rank[acc] ?? 0) > (rank[maxAcc] ?? 0)) { if (maxAcc === 'HIDDEN') delete g.fields[fid]; else g.fields[fid] = maxAcc; touched = true; }
        }
        if (touched) affected.push(r.name);
      });
    });
    return affected;
  },
  formatTargets(targets) {
    if (!targets || targets.length === 0) return '点击右侧配置范围';
    return targets.map(t => `${t.type === 'DEPT' ? '部门' : '区划'}:${t.type === 'DEPT' ? window.DIR_HELPERS.deptName(t.id) : window.DIR_HELPERS.regionName(t.id)}${t.includeSub ? '(含下级)' : ''}`).join('；');
  },

  // 二层双树弹窗 #scope-modal（支持组织/部门树 + 监管区划树，实时解析区划→关联组织）
  openScopeDialog({ title, scope, targets, onConfirm }) {
    const isCustom = scope === 'CUSTOM';
    let selected = (targets || []).map(t => ({ ...t }));
    const S = window.DIR_STORE, H = window.DIR_HELPERS, RH = this;
    const modal = document.getElementById('scope-modal');
    const bodyEl = document.getElementById('scope-modal-body');
    document.getElementById('scope-modal-title').textContent = title;

    const renderInner = () => {
      const deptSel = new Set(selected.filter(t => t.type === 'DEPT').map(t => t.id));
      const regSel = new Set(selected.filter(t => t.type === 'REGION').map(t => t.id));
      const orgTree = H.buildTree(S.orgs);
      const regTree = H.flattenTree(H.buildTree(S.regions), new Set());
      const matchedOrgs = RH.orgsMatchedByRegionTargets(selected);

      const renderDeptTree = (orgNodes, depth = 0) => orgNodes.map(on => {
        const ownDepts = H.flattenTree(H.buildTree(S.depts.filter(d => d.orgId === on.record.id)), new Set());
        const allIds = ownDepts.map(x => x.record.id);
        const allChecked = allIds.length > 0 && allIds.every(id => deptSel.has(id));
        return `<div style="padding-left:${depth * 14}px;margin:4px 0;"><label class="checkbox-item" style="font-weight:600;"><input type="checkbox" data-sc2-org="${on.record.id}" ${allChecked ? 'checked' : ''} ${allIds.length === 0 ? 'disabled' : ''} /><span>🏢 ${on.record.name}</span></label></div>` +
          ownDepts.map(dn => `<div style="padding-left:${(depth + 1 + dn.depth) * 16}px;margin:3px 0;"><label class="checkbox-item"><input type="checkbox" data-sc2-dept="${dn.record.id}" ${deptSel.has(dn.record.id) ? 'checked' : ''} /><span>📁 ${dn.record.name} <span class="mono" style="color:#64748B;">${dn.record.code}</span></span></label></div>`).join('') +
          renderDeptTree(on.children, depth + 1);
      }).join('');

      bodyEl.innerHTML = `
        <div style="display:grid;grid-template-columns:${isCustom ? '1fr 1fr' : '1fr'};gap:12px;">
          ${isCustom ? `<div class="list-editor"><div style="font-weight:600;font-size:13px;">组织 / 部门树（已选 ${deptSel.size}）</div><div style="max-height:240px;overflow-y:auto;">${renderDeptTree(orgTree)}</div></div>` : ''}
          <div class="list-editor"><div style="font-weight:600;font-size:13px;">监管区划树（已选 ${regSel.size}）</div><div style="max-height:240px;overflow-y:auto;">
            ${regTree.map(rn => `<div style="padding-left:${rn.depth * 16}px;margin:3px 0;"><label class="checkbox-item"><input type="checkbox" data-sc2-reg="${rn.record.id}" ${regSel.has(rn.record.id) ? 'checked' : ''} /><span>📍 ${rn.record.name} <span class="mono" style="color:#64748B;">${rn.record.code}</span></span></label></div>`).join('')}
          </div></div>
        </div>
        <div class="list-editor" style="margin-top:6px;">
          <div style="font-weight:600;font-size:12px;color:#64748B;">已选目标（点击标签切换「含下级 / 仅本级」）：</div>
          <div class="att-chips">
            ${selected.length === 0 ? '<span style="font-size:12px;color:#94A3B8;">暂未选择</span>' : selected.map((t, i) => `
              <span class="att-chip">
                <button type="button" style="border:0;background:transparent;cursor:pointer;color:#18253C;font-size:12px;" data-sc2-sub="${i}">${t.type === 'DEPT' ? '部门' : '区划'}：${t.type === 'DEPT' ? H.deptName(t.id) : H.regionName(t.id)} <strong>${t.includeSub ? '[含下级✓]' : '[仅本级]'}</strong></button>
                <button type="button" style="border:0;background:transparent;cursor:pointer;color:#CF1322;font-weight:700;" data-sc2-rem="${i}">×</button>
              </span>
            `).join('')}
          </div>
          ${regSel.size > 0 ? `<div style="font-size:12px;color:#003EB3;background:#E6F4FF;padding:6px 10px;border-radius:6px;">区划 → 关联组织解析（业务表无 region_id）：<strong>${matchedOrgs.length ? matchedOrgs.map(o => `${o.name} (${o.id})`).join('、') : '所选区划暂无绑定组织'}</strong></div>` : ''}
        </div>
      `;
      bodyEl.querySelectorAll('[data-sc2-org]').forEach(cb => cb.addEventListener('change', () => { const ids = S.depts.filter(d => d.orgId === cb.getAttribute('data-sc2-org')).map(d => d.id); if (cb.checked) ids.forEach(id => { if (!selected.some(t => t.type === 'DEPT' && t.id === id)) selected.push({ type: 'DEPT', id, includeSub: true }); }); else selected = selected.filter(t => !(t.type === 'DEPT' && ids.includes(t.id))); renderInner(); }));
      bodyEl.querySelectorAll('[data-sc2-dept]').forEach(cb => cb.addEventListener('change', () => { const id = cb.getAttribute('data-sc2-dept'); if (cb.checked) selected.push({ type: 'DEPT', id, includeSub: true }); else selected = selected.filter(t => !(t.type === 'DEPT' && t.id === id)); renderInner(); }));
      bodyEl.querySelectorAll('[data-sc2-reg]').forEach(cb => cb.addEventListener('change', () => { const id = cb.getAttribute('data-sc2-reg'); if (cb.checked) selected.push({ type: 'REGION', id, includeSub: true }); else selected = selected.filter(t => !(t.type === 'REGION' && t.id === id)); renderInner(); }));
      bodyEl.querySelectorAll('[data-sc2-sub]').forEach(b => b.addEventListener('click', () => { const i = Number(b.getAttribute('data-sc2-sub')); selected[i].includeSub = !selected[i].includeSub; renderInner(); }));
      bodyEl.querySelectorAll('[data-sc2-rem]').forEach(b => b.addEventListener('click', () => { selected.splice(Number(b.getAttribute('data-sc2-rem')), 1); renderInner(); }));
    };

    renderInner();
    modal.classList.add('open');
    document.getElementById('btn-scope-close').onclick = () => modal.classList.remove('open');
    document.getElementById('btn-scope-cancel').onclick = () => modal.classList.remove('open');
    document.getElementById('btn-scope-ok').onclick = () => { if (selected.length === 0) { window.showToast('请至少选择一个目标', true); return; } modal.classList.remove('open'); onConfirm(selected); };
  },

  // 一级超大弹窗 #grant-modal：完整菜单树 + 3 块配置（Page 权限 / 按钮权限 / 列表字段权限）
  openGrantModal(roleCode) {
    const gm = window.RBAC_STORE.ui.grantModal;
    const role = this.roleByCode(roleCode); if (!role) return;
    const availApps = this.availableAppsForSession();
    gm.open = true;
    gm.roleCode = roleCode;
    gm.appCode = availApps.some(a => a.appCode === role.appCode) ? role.appCode : (availApps[0]?.appCode || 'tianquan');
    gm.activeMenuId = null;
    gm.collapsedGroups = new Set();
    gm.draft = this.cloneGrant(this.ensureGrant(roleCode));
    this.renderGrantModalInner();
    document.getElementById('grant-modal')?.classList.add('open');
  },

  renderGrantModalInner() {
    const S = window.RBAC_STORE, H = this, gm = S.ui.grantModal;
    const role = H.roleByCode(gm.roleCode); if (!role || !gm.draft) return;
    const readonly = !H.canEditRole(role);
    const ceiling = H.ceilingForRole(role);
    const rank = S.fieldAccessRank;
    const inh = H.inheritedSources(role.code);
    const availApps = H.availableAppsForSession();
    const curApp = availApps.find(a => a.appCode === gm.appCode) || availApps[0];

    const visibleMenus = (curApp?.menus || []).filter(m => (!m.superOnly || H.isSuperSession()) && (!ceiling || Boolean(ceiling.pages?.[m.id])));
    let activeMenu = visibleMenus.find(m => m.id === gm.activeMenuId) || visibleMenus[0];
    gm.activeMenuId = activeMenu?.id || null;

    document.getElementById('grant-modal-title').innerHTML = `${readonly ? '查看权限' : '配置权限'} · ${role.name} ${H.roleOriginTag(role)}`;

    const groups = new Map();
    visibleMenus.forEach(m => { if (!groups.has(m.group)) groups.set(m.group, []); groups.get(m.group).push(m); });

    const pageDirectCfg = activeMenu ? gm.draft.pages?.[activeMenu.id] : null;
    const pageInhList = activeMenu ? (inh.pages.get(activeMenu.id) || []) : [];
    const pageOn = Boolean(pageDirectCfg) || pageInhList.length > 0;
    const pageScope = pageDirectCfg?.scope || pageInhList[0]?.scope || 'ALL';
    const pageTargets = pageDirectCfg?.targets || pageInhList[0]?.targets || [];
    const pageNeedPicker = pageScope === 'REGION' || pageScope === 'CUSTOM';

    let rightHtml = '';
    if (!activeMenu) {
      rightHtml = `<div class="ant-card"><div class="ant-card-body" style="color:#64748B;text-align:center;">该应用下暂无可配置页面</div></div>`;
    } else {
      const visibleActions = activeMenu.actions.filter(a => !ceiling || Boolean(ceiling.actions?.[a.id]));
      rightHtml = `
        <!-- ① Page 页面权限与页面级 DataScope -->
        <div class="ant-card">
          <div class="ant-card-head">
            <div><strong>① 页面权限 (Page)</strong> · ${activeMenu.name} <span class="mono" style="color:#64748B;margin-left:4px;">${activeMenu.route}</span></div>
            <label class="checkbox-item" style="font-weight:600;">
              <input type="checkbox" id="gm-page-enable" ${pageOn ? 'checked' : ''} ${(readonly || (pageInhList.length > 0 && !pageDirectCfg)) ? 'disabled' : ''} />
              <span>允许访问该页面</span>
            </label>
          </div>
          <div class="ant-card-body" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <span style="font-size:13px;color:#475569;">页面行级数据范围 (Page DataScope)：</span>
              <select class="ant-select ant-select-sm" id="gm-page-scope" style="width:210px;" ${(!pageOn || readonly) ? 'disabled' : ''}>
                ${S.scopeOptions.map(o => `<option value="${o.value}" ${o.value === pageScope ? 'selected' : ''}>${o.label}</option>`).join('')}
              </select>
              ${pageOn && pageNeedPicker ? `
                <span style="font-size:12px;color:#334155;">${H.formatTargets(pageTargets)}</span>
                ${!readonly ? `<button type="button" class="ant-btn ant-btn-sm ant-btn-primary" id="btn-gm-page-pick">配置范围</button>` : ''}
              ` : ''}
            </div>
            ${pageInhList.length ? `<span class="ant-tag ant-tag-processing">继承自：${pageInhList.map(x => x.roleName).join('、')}</span>` : ''}
          </div>
        </div>

        <!-- ② 按钮权限 (Button Actions) -->
        <div class="ant-card">
          <div class="ant-card-head"><strong>② 页面按钮权限 (${visibleActions.length})</strong><span style="font-size:12px;color:#64748B;">默认跟随页面数据范围，也可按按钮单独指定 DataScope</span></div>
          <div class="ant-card-body" style="padding:0;">
            <table class="ant-table">
              <thead><tr><th style="width:46px;">授权</th><th>按钮名称</th><th>权限编码</th><th>按钮数据范围</th><th>自定义 / 区划范围</th></tr></thead>
              <tbody id="gm-actions-tbody">
                ${visibleActions.map(act => {
                  const directCfg = gm.draft.actions?.[act.id];
                  const inhList = inh.actions.get(act.id) || [];
                  const checked = Boolean(directCfg) || inhList.length > 0;
                  const curScope = directCfg?.scope || inhList[0]?.scope || 'FOLLOW_PAGE';
                  const curTargets = directCfg?.targets || inhList[0]?.targets || [];
                  const needPicker = curScope === 'REGION' || curScope === 'CUSTOM';
                  return `<tr>
                    <td><input type="checkbox" data-gm-act-cb="${act.id}" ${checked ? 'checked' : ''} ${(readonly || !pageOn || (inhList.length > 0 && !directCfg)) ? 'disabled' : ''} /></td>
                    <td><strong>${act.name}</strong>${inhList.length ? ` <span class="ant-tag ant-tag-processing">继承:${inhList.map(x => x.roleName).join(',')}</span>` : ''}</td>
                    <td class="mono">${act.code}</td>
                    <td>${checked ? `<select class="ant-select ant-select-sm" data-gm-act-scope="${act.id}" ${readonly ? 'disabled' : ''}>${S.buttonScopeOptions.map(o => `<option value="${o.value}" ${o.value === curScope ? 'selected' : ''}>${o.label}</option>`).join('')}</select>` : '<span style="color:#94A3B8;font-size:12px;">未授权</span>'}</td>
                    <td>${checked && needPicker ? `<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;"><span style="font-size:12px;">${H.formatTargets(curTargets)}</span>${!readonly ? `<button type="button" class="ant-btn ant-btn-sm ant-btn-primary" data-gm-act-pick="${act.id}">配置范围</button>` : ''}</div>` : '<span style="color:#94A3B8;font-size:12px;">—</span>'}</td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- ③ 列表与详情字段权限 (Field Access) -->
        <div class="ant-card">
          <div class="ant-card-head"><strong>③ 列表 / 详情字段权限 (${activeMenu.fields.length})</strong><span style="font-size:12px;color:#64748B;">控制页面列表及详情中的敏感字段展示与可写性</span></div>
          <div class="ant-card-body" style="padding:0;">
            ${activeMenu.fields.length === 0 ? `<div style="padding:16px;color:#64748B;font-size:13px;text-align:center;">该页面无受控敏感字段</div>` : `
              <table class="ant-table">
                <thead><tr><th>字段名称</th><th>字段 Key</th><th>默认策略</th><th>当前角色字段权限</th></tr></thead>
                <tbody id="gm-fields-tbody">
                  ${activeMenu.fields.map(fld => {
                    const maxAcc = ceiling ? (ceiling.fields?.[fld.id] || 'HIDDEN') : 'WRITABLE';
                    const inhList = inh.fields.get(fld.id) || [];
                    const curAcc = gm.draft.fields?.[fld.id] || inhList[0]?.access || (rank[fld.defaultAccess] <= rank[maxAcc] ? fld.defaultAccess : maxAcc);
                    return `<tr>
                      <td><strong>${fld.name}</strong> ${fld.sensitive ? '<span class="ant-tag ant-tag-warning">敏感</span>' : ''}</td>
                      <td class="mono">${fld.key}</td>
                      <td>${H.accessLabel(fld.defaultAccess)}</td>
                      <td><select class="ant-select ant-select-sm" data-gm-fld-acc="${fld.id}" ${(!pageOn || readonly) ? 'disabled' : ''}>${S.fieldAccessOptions.map(o => `<option value="${o.value}" ${o.value === curAcc ? 'selected' : ''} ${rank[o.value] > rank[maxAcc] ? 'disabled' : ''}>${o.label}</option>`).join('')}</select></td>
                    </tr>`;
                  }).join('')}
                </tbody>
              </table>
            `}
          </div>
        </div>
      `;
    }

    const bodyEl = document.getElementById('grant-modal-body');
    bodyEl.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;flex-shrink:0;">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <span style="font-size:13px;font-weight:600;">已开通应用：</span>
          ${availApps.map(a => `<button type="button" class="ant-btn ant-btn-sm ${a.appCode === curApp?.appCode ? 'ant-btn-primary' : ''}" data-gm-app-btn="${a.appCode}">${a.appName}</button>`).join('')}
        </div>
        <span style="font-size:12px;color:#64748B;">已授权页面 ${Object.keys(gm.draft.pages).length} · 按钮 ${Object.keys(gm.draft.actions).length}</span>
      </div>
      <div class="grant-split">
        <aside class="grant-tree-pane">
          <div class="dir-tree-title">${curApp?.appName || ''} · 菜单树</div>
          <div class="dir-tree-list">
            ${[...groups.entries()].map(([gName, mList]) => {
              const collapsed = gm.collapsedGroups.has(gName);
              const allOn = mList.every(m => Boolean(gm.draft.pages?.[m.id]) || inh.pages.has(m.id));
              return `
                <div style="margin-bottom:4px;">
                  <div class="dir-tree-node" style="font-weight:600;background:#F8FAFC;padding:6px 8px;">
                    <span style="display:inline-flex;align-items:center;gap:6px;">
                      <button type="button" style="border:0;background:transparent;cursor:pointer;padding:0;width:16px;" data-gm-grp-tog="${gName}">${collapsed ? '▸' : '▾'}</button>
                      <input type="checkbox" data-gm-grp-cb="${gName}" ${allOn ? 'checked' : ''} ${readonly ? 'disabled' : ''} />
                      <span>${gName}</span>
                    </span>
                    <span class="dir-tree-count">${mList.length}</span>
                  </div>
                  ${collapsed ? '' : mList.map(m => {
                    const on = Boolean(gm.draft.pages?.[m.id]);
                    const inhM = inh.pages.has(m.id);
                    return `
                      <div class="dir-tree-node ${m.id === activeMenu?.id ? 'active' : ''}" style="padding:6px 8px 6px 26px;">
                        <label style="display:inline-flex;align-items:center;gap:6px;flex:1;min-width:0;cursor:pointer;">
                          <input type="checkbox" data-gm-menu-cb="${m.id}" ${(on || inhM) ? 'checked' : ''} ${(readonly || (inhM && !on)) ? 'disabled' : ''} />
                          <span class="dir-tree-label" data-gm-menu-sel="${m.id}">${m.name}</span>
                        </label>
                        ${inhM ? '<span class="ant-tag ant-tag-processing" style="font-size:10px;padding:0 4px;">继承</span>' : ''}
                      </div>
                    `;
                  }).join('')}
                </div>
              `;
            }).join('')}
          </div>
        </aside>
        <div class="grant-right-pane">${rightHtml}</div>
      </div>
    `;

    document.getElementById('btn-grant-save').style.display = readonly ? 'none' : 'inline-flex';

    // Wire GrantModal internal events
    const togglePage = (m, checked) => {
      if (checked) {
        if (!gm.draft.pages[m.id]) gm.draft.pages[m.id] = { scope: 'ALL', targets: [] };
        m.actions.filter(a => a.followMenu && (!ceiling || ceiling.actions?.[a.id])).forEach(a => {
          if (!gm.draft.actions[a.id]) gm.draft.actions[a.id] = { scope: 'FOLLOW_PAGE', targets: [] };
        });
      } else {
        delete gm.draft.pages[m.id];
        m.actions.forEach(a => delete gm.draft.actions[a.id]);
      }
    };

    bodyEl.querySelectorAll('[data-gm-app-btn]').forEach(b => b.addEventListener('click', () => { gm.appCode = b.getAttribute('data-gm-app-btn'); gm.activeMenuId = null; H.renderGrantModalInner(); }));
    bodyEl.querySelectorAll('[data-gm-grp-tog]').forEach(b => b.addEventListener('click', () => { const g = b.getAttribute('data-gm-grp-tog'); if (gm.collapsedGroups.has(g)) gm.collapsedGroups.delete(g); else gm.collapsedGroups.add(g); H.renderGrantModalInner(); }));
    bodyEl.querySelectorAll('[data-gm-grp-cb]').forEach(cb => cb.addEventListener('change', () => {
      const mList = groups.get(cb.getAttribute('data-gm-grp-cb')) || [];
      mList.forEach(m => { if (!inh.pages.has(m.id)) togglePage(m, cb.checked); });
      H.renderGrantModalInner();
    }));
    bodyEl.querySelectorAll('[data-gm-menu-sel]').forEach(el => el.addEventListener('click', (e) => { e.preventDefault(); gm.activeMenuId = el.getAttribute('data-gm-menu-sel'); H.renderGrantModalInner(); }));
    bodyEl.querySelectorAll('[data-gm-menu-cb]').forEach(cb => cb.addEventListener('change', () => {
      const m = curApp.menus.find(x => x.id === cb.getAttribute('data-gm-menu-cb'));
      togglePage(m, cb.checked);
      if (cb.checked) gm.activeMenuId = m.id;
      H.renderGrantModalInner();
    }));

    document.getElementById('gm-page-enable')?.addEventListener('change', (e) => { togglePage(activeMenu, e.target.checked); H.renderGrantModalInner(); });
    document.getElementById('gm-page-scope')?.addEventListener('change', (e) => {
      const val = e.target.value;
      const prev = gm.draft.pages[activeMenu.id]?.targets || [];
      gm.draft.pages[activeMenu.id] = { scope: val, targets: (val === 'REGION' || val === 'CUSTOM') ? prev : [] };
      H.renderGrantModalInner();
      if ((val === 'REGION' || val === 'CUSTOM') && gm.draft.pages[activeMenu.id].targets.length === 0) {
        H.openScopeDialog({ title: `配置页面范围 · ${activeMenu.name}`, scope: val, targets: [], onConfirm: (targets) => { gm.draft.pages[activeMenu.id].targets = targets; H.renderGrantModalInner(); } });
      }
    });
    document.getElementById('btn-gm-page-pick')?.addEventListener('click', () => {
      if (!gm.draft.pages[activeMenu.id]) gm.draft.pages[activeMenu.id] = { scope: pageScope, targets: [...pageTargets] };
      const cfg = gm.draft.pages[activeMenu.id];
      H.openScopeDialog({ title: `配置页面范围 · ${activeMenu.name}`, scope: cfg.scope, targets: cfg.targets, onConfirm: (targets) => { gm.draft.pages[activeMenu.id].targets = targets; H.renderGrantModalInner(); } });
    });

    document.getElementById('gm-actions-tbody')?.addEventListener('change', (e) => {
      const cb = e.target.closest('[data-gm-act-cb]');
      if (cb) {
        const aid = cb.getAttribute('data-gm-act-cb');
        if (cb.checked) gm.draft.actions[aid] = { scope: 'FOLLOW_PAGE', targets: [] };
        else delete gm.draft.actions[aid];
        H.renderGrantModalInner(); return;
      }
      const sel = e.target.closest('[data-gm-act-scope]');
      if (sel) {
        const aid = sel.getAttribute('data-gm-act-scope'), val = sel.value;
        const prev = gm.draft.actions[aid]?.targets || [];
        gm.draft.actions[aid] = { scope: val, targets: (val === 'REGION' || val === 'CUSTOM') ? prev : [] };
        H.renderGrantModalInner();
        if ((val === 'REGION' || val === 'CUSTOM') && gm.draft.actions[aid].targets.length === 0) {
          const act = activeMenu.actions.find(a => a.id === aid);
          H.openScopeDialog({ title: `配置按钮范围 · ${activeMenu.name} / ${act.name}`, scope: val, targets: [], onConfirm: (targets) => { gm.draft.actions[aid].targets = targets; H.renderGrantModalInner(); } });
        }
      }
    });
    document.getElementById('gm-actions-tbody')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-gm-act-pick]'); if (!btn) return;
      const aid = btn.getAttribute('data-gm-act-pick'), act = activeMenu.actions.find(a => a.id === aid);
      if (!gm.draft.actions[aid]) gm.draft.actions[aid] = { scope: 'CUSTOM', targets: [] };
      const cfg = gm.draft.actions[aid];
      H.openScopeDialog({ title: `配置按钮范围 · ${activeMenu.name} / ${act.name}`, scope: cfg.scope, targets: cfg.targets, onConfirm: (targets) => { gm.draft.actions[aid].targets = targets; H.renderGrantModalInner(); } });
    });
    document.getElementById('gm-fields-tbody')?.addEventListener('change', (e) => {
      const sel = e.target.closest('[data-gm-fld-acc]'); if (!sel) return;
      gm.draft.fields[sel.getAttribute('data-gm-fld-acc')] = sel.value;
      H.renderGrantModalInner();
    });
  }
};

// ============================================================================
// 1. 角色管理页 (/iam/roles) — 移除「分配职员」，仅在职员列表做角色绑定
// ============================================================================
window.selectRoleGroup = function (id) { window.RBAC_STORE.ui.roles.selectedGroupId = id; window.render(); };

window.renderRolesAndGrantsPage = function () {
  const S = window.RBAC_STORE, H = window.RBAC_HELPERS, ui = S.ui.roles;
  const visGroups = S.roleGroups.filter(g => H.isGroupVisible(g));
  const visRoles = S.roles.filter(r => H.isRoleVisible(r));
  const filtered = visRoles.filter(r =>
    (!ui.selectedGroupId || r.groupId === ui.selectedGroupId) &&
    (!ui.name || r.name.toLowerCase().includes(ui.name.toLowerCase())) &&
    (!ui.code || r.code.toLowerCase().includes(ui.code.toLowerCase())) &&
    (!ui.roleOrigin || (ui.roleOrigin === 'PRESET' ? r.tenantId === 0 : typeof r.tenantId === 'string')) &&
    (!ui.status || r.status === ui.status)
  );

  return `
    <div class="page-header-row">
      <h2 class="page-header-title">角色与权限</h2>
      <div style="display:flex;gap:8px;"><button class="ant-btn" id="btn-rg-create">+ 新增角色组</button><button class="ant-btn ant-btn-primary" id="btn-role-create">+ 新增角色</button></div>
    </div>
    <div class="dir-split">
      <aside class="dir-tree-pane">
        <div class="dir-tree-title">角色分组</div>
        <div class="dir-tree-list">
          <button type="button" class="dir-tree-node ${!ui.selectedGroupId ? 'active' : ''}" onclick="selectRoleGroup('')"><span class="dir-tree-label">🛡️ 全部角色</span><span class="dir-tree-count">${visRoles.length}</span></button>
          ${visGroups.map(g => `<button type="button" class="dir-tree-node ${ui.selectedGroupId === g.id ? 'active' : ''}" onclick="selectRoleGroup('${g.id}')"><span class="dir-tree-label">📂 ${g.name}</span><span class="dir-tree-count">${visRoles.filter(r => r.groupId === g.id).length}</span></button>`).join('')}
        </div>
      </aside>
      <div class="dir-main-pane">
        <div class="filter-bar"><div class="filter-group">
          <input class="ant-input" id="rl-f-name" style="width:140px;" placeholder="角色名称" value="${ui.name.replace(/"/g, '&quot;')}" />
          <input class="ant-input" id="rl-f-code" style="width:150px;" placeholder="角色编码" value="${ui.code.replace(/"/g, '&quot;')}" />
          <select class="ant-select" id="rl-f-origin"><option value="">全部来源</option><option value="PRESET" ${ui.roleOrigin === 'PRESET' ? 'selected' : ''}>系统预置</option><option value="CUSTOM" ${ui.roleOrigin === 'CUSTOM' ? 'selected' : ''}>企业自定义</option></select>
          <select class="ant-select" id="rl-f-status"><option value="">全部状态</option><option value="已启用" ${ui.status === '已启用' ? 'selected' : ''}>已启用</option><option value="已停用" ${ui.status === '已停用' ? 'selected' : ''}>已停用</option></select>
          <button class="ant-btn ant-btn-primary" id="btn-rl-search">查询</button><button class="ant-btn" id="btn-rl-reset">重置</button>
        </div></div>
        <div class="ant-table-wrap">
          <table class="ant-table">
            <thead><tr><th>角色名称</th><th>角色编码</th><th>来源</th><th>所属应用</th><th>职责说明</th><th>已授权功能</th><th>已绑职员</th><th>状态</th><th>操作</th></tr></thead>
            <tbody id="rl-tbody">
              ${filtered.length === 0 ? `<tr><td colspan="9" style="text-align:center;color:#64748B;padding:28px;">暂无匹配角色</td></tr>` : filtered.map(r => {
                const g = H.ensureGrant(r.code), inh = H.inheritedSources(r.code);
                const pageTotal = new Set([...Object.keys(g.pages || {}), ...inh.pages.keys()]).size;
                const actTotal = new Set([...Object.keys(g.actions || {}), ...inh.actions.keys()]).size;
                const editable = H.canEditRole(r);
                const staffCnt = window.DIR_STORE.staffs.filter(st => (st.roles || []).includes(r.code)).length;
                return `<tr>
                  <td><strong>${r.name}</strong>${(r.parentCodes || []).length ? `<div style="font-size:11px;color:#315ACB;">继承 ${r.parentCodes.length} 个角色</div>` : ''}</td>
                  <td class="mono">${r.code}</td><td>${H.roleOriginTag(r)}</td><td>${H.appName(r.appCode)}</td>
                  <td style="max-width:220px;color:#475569;font-size:12px;">${r.note || '—'}</td>
                  <td style="font-size:12px;">${pageTotal} 页面 · ${actTotal} 按钮</td>
                  <td>${staffCnt} 人</td>
                  <td>${window.STATUS_TAG(r.status)}</td>
                  <td><div class="table-actions">
                    <button class="ant-btn ant-btn-link" data-rl-act="grant" data-code="${r.code}">${editable ? '配置权限' : '查看权限'}</button>
                    ${editable ? `<button class="ant-btn ant-btn-link" data-rl-act="edit" data-code="${r.code}">编辑</button>${typeof r.tenantId === 'string' ? `<button class="ant-btn ant-btn-link danger" data-rl-act="delete" data-code="${r.code}">删除</button>` : ''}` : ''}
                  </div></td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
          <div class="table-footer"><span>共 ${filtered.length} 个角色</span><span>职员授权请在「目录 -> 职员管理 -> 角色绑定」中操作</span></div>
        </div>
      </div>
    </div>
  `;
};

window.wireRolesAndGrantsHandlers = function () {
  const S = window.RBAC_STORE, H = window.RBAC_HELPERS, ui = S.ui.roles, gm = S.ui.grantModal;

  const closeGm = () => { gm.open = false; document.getElementById('grant-modal')?.classList.remove('open'); };
  document.getElementById('btn-grant-close').onclick = closeGm;
  document.getElementById('btn-grant-cancel').onclick = closeGm;
  document.getElementById('btn-grant-save').onclick = () => {
    if (!gm.roleCode || !gm.draft) return;
    S.grantsByRole[gm.roleCode] = H.cloneGrant(gm.draft);
    const cascaded = H.cascadePruneAllTenants();
    window.DIR_HELPERS.recordOpLog({
      biz: 'IAM_RBAC', action: 'ROLE_GRANT_UPDATE',
      summary: { roleCode: gm.roleCode, roleName: H.roleByCode(gm.roleCode)?.name, pageCount: Object.keys(gm.draft.pages).length, actionCount: Object.keys(gm.draft.actions).length, cascadedRoles: cascaded }
    });
    closeGm();
    window.render();
    window.showToast(cascaded.length ? `权限已保存，自动级联裁剪下级角色：${cascaded.join('、')}` : '角色权限已保存');
  };

  const openRoleModal = (editing) => {
    const visRoles = S.roles.filter(r => H.isRoleVisible(r) && (!editing || r.code !== editing.code));
    const editableGroups = S.roleGroups.filter(g => H.isSuperSession() ? true : g.tenantId === H.currentTenantCode() || g.tenantId === 0);
    const availApps = H.availableAppsForSession();
    window.openRichModal({
      title: editing ? `编辑角色 · ${editing.name}` : '新增角色',
      fields: [
        { key: 'name', label: '角色名称', required: true }, { key: 'code', label: '角色编码', required: true },
        { key: 'groupId', label: '所属角色组', type: 'selectObj', required: true, options: editableGroups.map(g => ({ value: g.id, label: g.name })) },
        { key: 'appCode', label: '主归属应用', type: 'selectObj', options: availApps.map(a => ({ value: a.appCode, label: a.appName })) },
        { key: 'status', label: '状态', type: 'select', options: ['已启用', '已停用'] },
        { key: 'parentCodes', label: '继承已有角色（选填）', type: 'checkboxes', options: visRoles.map(r => ({ value: r.code, label: r.name })) },
        { key: 'mutexCodes', label: '互斥角色（禁止同一职员同时兼任）', type: 'checkboxes', options: visRoles.map(r => ({ value: r.code, label: r.name })) },
        { key: 'note', label: '职责说明', type: 'textarea' }
      ],
      initialValues: editing ? { ...editing } : { groupId: editableGroups[editableGroups.length - 1]?.id || '', appCode: availApps[0]?.appCode || 'tianquan', status: '已启用', parentCodes: [], mutexCodes: [] },
      onSubmit: (v) => {
        if (S.roles.some(x => x.code.toLowerCase() === v.code.toLowerCase() && (!editing || x.id !== editing.id))) { window.showToast('角色编码已存在', true); return false; }
        for (const pc of (v.parentCodes || [])) if (editing && H.wouldCycle(editing.code, pc)) { window.showToast(`不能继承 ${pc}：会形成循环继承`, true); return false; }
        if (editing) { Object.assign(editing, v); window.DIR_HELPERS.recordOpLog({ biz: 'IAM_RBAC', action: 'ROLE_UPDATE', summary: { roleCode: editing.code, roleName: editing.name } }); window.showToast('角色已更新'); }
        else { const tid = H.isSuperSession() ? 0 : H.currentTenantCode(); const item = { id: `role-${Date.now()}`, tenantId: tid, ...v }; S.roles.push(item); window.DIR_HELPERS.recordOpLog({ biz: 'IAM_RBAC', action: 'ROLE_CREATE', summary: { roleCode: item.code, roleName: item.name, tenantId: tid } }); window.showToast('角色已创建'); }
        window.render();
      }
    });
  };

  document.getElementById('btn-rg-create')?.addEventListener('click', () => {
    const tid = H.isSuperSession() ? 0 : H.currentTenantCode();
    window.openRichModal({ title: '新增角色组', fields: [{ key: 'name', label: '角色组名称', required: true }, { key: 'code', label: '角色组编码', required: true }, { key: 'note', label: '说明', type: 'textarea' }], onSubmit: (v) => { S.roleGroups.push({ id: `rg-${Date.now()}`, tenantId: tid, ...v }); window.render(); window.showToast('角色组已创建'); } });
  });
  document.getElementById('btn-role-create')?.addEventListener('click', () => openRoleModal(null));
  const apply = () => { Object.assign(ui, { name: document.getElementById('rl-f-name').value.trim(), code: document.getElementById('rl-f-code').value.trim(), roleOrigin: document.getElementById('rl-f-origin').value, status: document.getElementById('rl-f-status').value }); window.render(); };
  document.getElementById('btn-rl-search')?.addEventListener('click', apply);
  ['rl-f-origin', 'rl-f-status'].forEach(id => document.getElementById(id)?.addEventListener('change', apply));
  document.getElementById('btn-rl-reset')?.addEventListener('click', () => { Object.assign(ui, { name: '', code: '', roleOrigin: '', status: '' }); window.render(); });
  document.getElementById('rl-tbody')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-rl-act]'); if (!btn) return;
    const act = btn.getAttribute('data-rl-act'), code = btn.getAttribute('data-code'), r = H.roleByCode(code); if (!r) return;
    if (act === 'grant') H.openGrantModal(code);
    else if (act === 'edit') openRoleModal(r);
    else if (act === 'delete') {
      if (window.DIR_STORE.staffs.some(st => (st.roles || []).includes(code))) { window.showToast('无法删除：仍有职员绑定此角色', true); return; }
      window.DIR_HELPERS.openConfirmWithReason({ title: `删除角色 · ${r.name}`, description: `确认删除自定义角色「${r.name}」？`, onConfirm: (reason) => { S.roles = S.roles.filter(x => x.code !== code); window.DIR_HELPERS.recordOpLog({ biz: 'IAM_RBAC', action: 'ROLE_DELETE', summary: { roleCode: code, roleName: r.name, reason } }); window.render(); window.showToast('角色已删除'); } });
    }
  });
};

// ============================================================================
// 2. 应用与资源目录 (/iam/catalog/apps)
// ============================================================================
window.selectCatalogApp = function (code) { window.RBAC_STORE.ui.catalog.appCode = code; window.render(); };

window.renderCatalogAppsPage = function () {
  const S = window.RBAC_STORE, ui = S.ui.catalog;
  const app = S.resourceApps.find(a => a.appCode === ui.appCode) || S.resourceApps[0];
  return `
    <div class="page-header-row"><h2 class="page-header-title">应用与资源目录</h2><button class="ant-btn ant-btn-primary" id="btn-cat-add-menu">+ 新增页面菜单</button></div>
    <div class="dir-split">
      <aside class="dir-tree-pane"><div class="dir-tree-title">全部注册应用 (${S.resourceApps.length})</div><div class="dir-tree-list">
        ${S.resourceApps.map(a => `<button type="button" class="dir-tree-node ${a.appCode === app.appCode ? 'active' : ''}" onclick="selectCatalogApp('${a.appCode}')"><span class="dir-tree-label">📦 ${a.appName}</span><span class="dir-tree-count">${a.menus.length}</span></button>`).join('')}
      </div></aside>
      <div class="dir-main-pane">
        ${app.menus.map(m => `
          <div class="ant-card">
            <div class="ant-card-head">
              <div><strong>${m.name}</strong> <span class="ant-tag" style="margin-left:6px;">${m.group}</span> <span class="mono" style="color:#64748B;margin-left:6px;">${m.code} · ${m.route}</span></div>
              <div style="display:flex;gap:8px;"><button class="ant-btn ant-btn-sm" data-cat-add-act="${m.id}">+ 新增按钮</button><button class="ant-btn ant-btn-sm" data-cat-add-fld="${m.id}">+ 新增字段</button></div>
            </div>
            <div class="ant-card-body" style="display:flex;flex-direction:column;gap:10px;">
              <div><div style="font-size:12px;font-weight:600;color:#64748B;margin-bottom:6px;">页面按钮动作</div><div class="att-chips">${m.actions.map(a => `<span class="att-chip"><strong>${a.name}</strong> <span class="mono">${a.code}</span></span>`).join('')}</div></div>
              <div><div style="font-size:12px;font-weight:600;color:#64748B;margin-bottom:6px;">受控列表 / 详情字段</div><div class="att-chips">${m.fields.length === 0 ? '<span style="font-size:12px;color:#94A3B8;">无敏感字段</span>' : m.fields.map(f => `<span class="att-chip"><strong>${f.name}</strong> <span class="mono">${f.key}</span> <span class="ant-tag">默认:${window.RBAC_HELPERS.accessLabel(f.defaultAccess)}</span></span>`).join('')}</div></div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
};

window.wireCatalogAppsHandlers = function () {
  const S = window.RBAC_STORE, ui = S.ui.catalog;
  const app = S.resourceApps.find(a => a.appCode === ui.appCode) || S.resourceApps[0];
  document.getElementById('btn-cat-add-menu')?.addEventListener('click', () => {
    window.openRichModal({ title: `新增页面 · ${app.appName}`, fields: [{ key: 'group', label: '所属分组', required: true, defaultValue: '业务模块' }, { key: 'name', label: '页面名称', required: true }, { key: 'code', label: '页面编码', required: true }, { key: 'route', label: '路由', required: true }], onSubmit: (v) => { app.menus.push({ id: `m-${Date.now()}`, ...v, actions: [{ id: `a-${Date.now()}`, code: `${v.code}:list`, name: `查询${v.name}`, followMenu: true }], fields: [] }); window.render(); window.showToast('页面已新增'); } });
  });
  document.querySelectorAll('[data-cat-add-act]').forEach(btn => btn.addEventListener('click', () => {
    const m = app.menus.find(x => x.id === btn.getAttribute('data-cat-add-act'));
    window.openRichModal({ title: `新增按钮 · ${m.name}`, fields: [{ key: 'name', label: '按钮名称', required: true }, { key: 'code', label: '权限编码', required: true }], onSubmit: (v) => { m.actions.push({ id: `a-${Date.now()}`, name: v.name, code: v.code, followMenu: false }); window.render(); window.showToast('按钮已新增'); } });
  }));
  document.querySelectorAll('[data-cat-add-fld]').forEach(btn => btn.addEventListener('click', () => {
    const m = app.menus.find(x => x.id === btn.getAttribute('data-cat-add-fld'));
    window.openRichModal({ title: `新增字段 · ${m.name}`, fields: [{ key: 'name', label: '字段名称', required: true }, { key: 'key', label: '字段 Key', required: true }, { key: 'defaultAccess', label: '默认权限', type: 'selectObj', options: S.fieldAccessOptions }], onSubmit: (v) => { m.fields.push({ id: `f-${Date.now()}`, name: v.name, key: v.key, sensitive: true, defaultAccess: v.defaultAccess }); window.render(); window.showToast('字段已新增'); } });
  }));
};
