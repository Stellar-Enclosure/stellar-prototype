// ============================================================================
// 天权 (Tianquan) 角色与权限配置模块
// - 所有租户（含 control）统一通过 tenants[].subscribedApps 驱动应用与角色可见性
// - 页面权限 = 页面访问 + 查询按钮权限，查询范围由「页面查询范围 (Page DataScope)」统一控制
// - 编辑/变更按钮数据范围严格受限于页面查询范围 (ButtonScope <= PageQueryScope)：
//     1) 配置按钮范围时，禁用任何宽于当前页面查询范围的选项
//     2) 若先配了按钮范围、后收窄页面查询范围，超界按钮自动收窄为「跟随页面查询范围」并提示
// - 资源目录支持 页面 / 按钮 / 全部业务字段 的完整新增、编辑与删除
// ============================================================================

window.RBAC_STORE = {
  scopeOptions: [
    { value: 'ALL', label: '不限制（本租户全部）' },
    { value: 'ORG_AND_SUB', label: '本组织及下级' },
    { value: 'ORG', label: '本组织' },
    { value: 'DEPT_AND_SUB', label: '本部门及下级' },
    { value: 'DEPT', label: '本部门' },
    { value: 'REGION', label: '按监管区划（关联组织）' },
    { value: 'CUSTOM', label: '自定义（指定部门 / 区划）' },
    { value: 'SELF', label: '仅本人' }
  ],
  buttonScopeOptions: [
    { value: 'FOLLOW_PAGE', label: '跟随页面查询范围' },
    { value: 'ALL', label: '不限制（本租户全部）' },
    { value: 'ORG_AND_SUB', label: '本组织及下级' },
    { value: 'ORG', label: '本组织' },
    { value: 'DEPT_AND_SUB', label: '本部门及下级' },
    { value: 'DEPT', label: '本部门' },
    { value: 'REGION', label: '按监管区划（关联组织）' },
    { value: 'CUSTOM', label: '自定义（指定部门 / 区划）' },
    { value: 'SELF', label: '仅本人' }
  ],
  // 偏序包含关系：ALLOWED_CHILD_SCOPES[pageScope] 表示页面查询范围为 pageScope 时，编辑/变更按钮合法的可选子范围集合
  allowedChildScopes: {
    ALL: ['ALL', 'ORG_AND_SUB', 'ORG', 'DEPT_AND_SUB', 'DEPT', 'REGION', 'CUSTOM', 'SELF'],
    ORG_AND_SUB: ['ORG_AND_SUB', 'ORG', 'DEPT_AND_SUB', 'DEPT', 'SELF'],
    ORG: ['ORG', 'DEPT_AND_SUB', 'DEPT', 'SELF'],
    DEPT_AND_SUB: ['DEPT_AND_SUB', 'DEPT', 'SELF'],
    DEPT: ['DEPT', 'SELF'],
    REGION: ['REGION', 'SELF'],
    CUSTOM: ['CUSTOM', 'SELF'],
    SELF: ['SELF']
  },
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
    { id: 'role-tenant-adm', tenantId: 0, code: 'TENANT_ADMIN', name: '租户管理员', groupId: 'rg-builtin', appCode: 'tianquan', status: '已启用', parentCodes: [], mutexCodes: [], note: '管理本企业组织架构、职员、用户、角色与本租户 OAuth/会话，在 control 修改对全企业生效' },
    { id: 'role-tq-adm', tenantId: 0, code: 'TIANQUAN_ADMIN', name: '天权应用管理员', groupId: 'rg-sys', appCode: 'tianquan', isPlatformAdmin: true, status: '已启用', parentCodes: [], mutexCodes: [], note: '天权全量治理模板（含租户、资源目录、资源服务器与签名密钥）' },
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

  // 完整对齐 9 大应用：移除独立「查询」按钮（拥有页面权限即默认拥有查询权限，范围同页面 DataScope），列出全部业务字段
  resourceApps: [
    {
      appCode: 'tianquan', appName: '天权 · 组织与身份',
      menus: [
        {
          id: 'm-tq-tenants', group: '目录', code: 'tianquan.page.tenants', name: '租户管理', route: '/iam/tenants', superOnly: true,
          actions: [
            { id: 'a-ten-create', code: 'tenant:create', name: '新增租户' },
            { id: 'a-ten-edit', code: 'tenant:edit', name: '编辑 / 启停租户' },
            { id: 'a-ten-apps', code: 'tenant:apps', name: '开通应用配置' }
          ],
          fields: [
            { id: 'f-ten-name', key: 'tenant.name', name: '租户名称', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-ten-code', key: 'tenant.code', name: '租户编码', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-ten-domain', key: 'tenant.domain', name: '访问域名', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-ten-apps', key: 'tenant.subscribedApps', name: '已开通应用', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-ten-contact', key: 'tenant.contactName', name: '联系人', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-ten-phone', key: 'tenant.contactPhone', name: '联系电话', sensitive: true, defaultAccess: 'MASKED' },
            { id: 'f-ten-status', key: 'tenant.status', name: '租户状态', sensitive: false, defaultAccess: 'READONLY' }
          ]
        },
        {
          id: 'm-tq-regions', group: '目录', code: 'tianquan.page.regions', name: '监管区划', route: '/iam/regions',
          actions: [
            { id: 'a-reg-create', code: 'region:create', name: '新增区划' },
            { id: 'a-reg-edit', code: 'region:edit', name: '编辑区划' },
            { id: 'a-reg-del', code: 'region:delete', name: '删除区划' },
            { id: 'a-reg-lvl', code: 'region:level', name: '层级设置' }
          ],
          fields: [
            { id: 'f-reg-name', key: 'region.name', name: '区划名称', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-reg-code', key: 'region.code', name: '区划编码', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-reg-level', key: 'region.level', name: '监管层级', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-reg-parent', key: 'region.parentId', name: '上级区划', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-reg-status', key: 'region.status', name: '状态', sensitive: false, defaultAccess: 'READONLY' }
          ]
        },
        {
          id: 'm-tq-orgs', group: '目录', code: 'tianquan.page.orgs', name: '组织管理', route: '/iam/organizations',
          actions: [
            { id: 'a-org-create', code: 'org:create', name: '新增组织' },
            { id: 'a-org-edit', code: 'org:edit', name: '编辑 / 启停组织' },
            { id: 'a-org-del', code: 'org:delete', name: '删除组织' }
          ],
          fields: [
            { id: 'f-org-name', key: 'org.name', name: '组织名称', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-org-code', key: 'org.code', name: '组织编码', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-org-region', key: 'org.regionId', name: '所属监管区划', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-org-legal', key: 'org.legalRep', name: '法定代表人', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-org-credit', key: 'org.creditCode', name: '统一社会信用代码', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-org-contact', key: 'org.contactName', name: '联系人', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-org-phone', key: 'org.contactPhone', name: '联系电话', sensitive: true, defaultAccess: 'MASKED' },
            { id: 'f-org-addr', key: 'org.address', name: '注册地址', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-org-status', key: 'org.status', name: '组织状态', sensitive: false, defaultAccess: 'READONLY' }
          ]
        },
        {
          id: 'm-tq-depts', group: '目录', code: 'tianquan.page.depts', name: '部门管理', route: '/iam/departments',
          actions: [
            { id: 'a-dept-create', code: 'dept:create', name: '新增部门' },
            { id: 'a-dept-edit', code: 'dept:edit', name: '编辑部门' },
            { id: 'a-dept-del', code: 'dept:delete', name: '删除部门' }
          ],
          fields: [
            { id: 'f-dept-name', key: 'dept.name', name: '部门名称', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-dept-code', key: 'dept.code', name: '部门编码', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-dept-org', key: 'dept.orgId', name: '归属组织', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-dept-parent', key: 'dept.parentId', name: '上级部门', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-dept-mgr', key: 'dept.managerStaffId', name: '部门负责人', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-dept-status', key: 'dept.status', name: '部门状态', sensitive: false, defaultAccess: 'READONLY' }
          ]
        },
        {
          id: 'm-tq-positions', group: '目录', code: 'tianquan.page.positions', name: '岗位管理', route: '/iam/positions',
          actions: [
            { id: 'a-pos-create', code: 'position:create', name: '新增岗位' },
            { id: 'a-pos-edit', code: 'position:edit', name: '编辑岗位' },
            { id: 'a-pos-del', code: 'position:delete', name: '停用 / 删除岗位' }
          ],
          fields: [
            { id: 'f-pos-name', key: 'position.name', name: '岗位名称', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-pos-code', key: 'position.code', name: '岗位编码', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-pos-seq', key: 'position.sequence', name: '岗位序列（基本/管理）', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-pos-level', key: 'position.grade', name: '标准职级（P1-P9/M1-M9）', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-pos-dept', key: 'position.deptId', name: '所属部门', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-pos-status', key: 'position.status', name: '岗位状态', sensitive: false, defaultAccess: 'READONLY' }
          ]
        },
        {
          id: 'm-tq-staffs', group: '目录', code: 'tianquan.page.staffs', name: '职员管理', route: '/iam/staffs',
          actions: [
            { id: 'a-stf-create', code: 'staff:create', name: '新增职员' },
            { id: 'a-stf-edit', code: 'staff:edit', name: '编辑职员档案' },
            { id: 'a-stf-bind', code: 'staff:role:assign', name: '角色绑定' },
            { id: 'a-stf-archive', code: 'staff:archive', name: '停用 / 离职归档' },
            { id: 'a-stf-rule', code: 'staff:empno:rule', name: '工号规则设置' }
          ],
          fields: [
            { id: 'f-stf-empno', key: 'staff.empNo', name: '工号', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-stf-name', key: 'staff.name', name: '职员姓名', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-stf-org', key: 'staff.orgId', name: '主组织', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-stf-dept', key: 'staff.deptId', name: '主部门 / 兼职部门', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-stf-pos', key: 'staff.positionId', name: '主岗位 / 兼职岗位', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-stf-hire', key: 'staff.hireDate', name: '入职日期', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-stf-leave', key: 'staff.leaveDate', name: '离职日期', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-stf-roles', key: 'staff.roles', name: '已绑定角色', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-stf-bio', key: 'staff.bio', name: '个人介绍', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-stf-work', key: 'staff.workExperiences', name: '就业经历与附件', sensitive: true, defaultAccess: 'MASKED' },
            { id: 'f-stf-edu', key: 'staff.educationExperiences', name: '学习经历与附件', sensitive: true, defaultAccess: 'MASKED' },
            { id: 'f-stf-resume', key: 'staff.resumes', name: '个人简历附件', sensitive: true, defaultAccess: 'HIDDEN' }
          ]
        },
        {
          id: 'm-tq-users', group: '目录', code: 'tianquan.page.users', name: '用户管理', route: '/iam/users',
          actions: [
            { id: 'a-usr-create', code: 'user:create', name: '新增用户' },
            { id: 'a-usr-edit', code: 'user:edit', name: '编辑用户与证件' },
            { id: 'a-usr-status', code: 'user:status', name: '停用 / 启用用户' }
          ],
          fields: [
            { id: 'f-usr-username', key: 'user.username', name: '登录账号', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-usr-name', key: 'user.realName', name: '真实姓名', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-usr-avatar', key: 'user.avatarUrl', name: '用户头像', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-usr-gender', key: 'user.gender', name: '性别', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-usr-ethnicity', key: 'user.ethnicity', name: '民族 / 种族', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-usr-email', key: 'user.email', name: '邮箱', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-usr-mobile', key: 'user.mobile', name: '手机号', sensitive: true, defaultAccess: 'MASKED' },
            { id: 'f-usr-docs', key: 'user.identityDocs', name: '国籍与法定证件（身份证/护照/驾照/照片）', sensitive: true, defaultAccess: 'HIDDEN' },
            { id: 'f-usr-bank', key: 'user.bankCards', name: '银行卡号及照片', sensitive: true, defaultAccess: 'HIDDEN' },
            { id: 'f-usr-status', key: 'user.status', name: '账号状态', sensitive: false, defaultAccess: 'READONLY' }
          ]
        },
        {
          id: 'm-tq-roles', group: '授权', code: 'tianquan.page.roles', name: '角色与权限', route: '/iam/roles',
          actions: [
            { id: 'a-role-write', code: 'role:write', name: '新增 / 编辑 / 删除角色' },
            { id: 'a-role-grant', code: 'role:grant', name: '配置权限与数据范围' }
          ],
          fields: [
            { id: 'f-role-name', key: 'role.name', name: '角色名称', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-role-code', key: 'role.code', name: '角色编码', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-role-origin', key: 'role.tenantId', name: '角色来源', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-role-note', key: 'role.note', name: '职责说明', sensitive: false, defaultAccess: 'WRITABLE' }
          ]
        },
        {
          id: 'm-tq-catalog', group: '授权', code: 'tianquan.page.catalog', name: '资源目录', route: '/iam/catalog/apps', superOnly: true,
          actions: [
            { id: 'a-cat-write', code: 'catalog:write', name: '维护应用页面、按钮与字段' }
          ],
          fields: [
            { id: 'f-cat-app', key: 'catalog.appCode', name: '应用编码', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-cat-route', key: 'catalog.route', name: '页面路由', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-cat-fields', key: 'catalog.fields', name: '字段定义', sensitive: false, defaultAccess: 'WRITABLE' }
          ]
        },
        {
          id: 'm-tq-oauth-cli', group: '身份与安全', code: 'tianquan.page.oauth.clients', name: 'OAuth 客户端', route: '/iam/oauth/clients',
          actions: [
            { id: 'a-oac-create', code: 'oauth:client:create', name: '注册 / 编辑客户端' },
            { id: 'a-oac-grant', code: 'oauth:client:grant', name: '配置资源服务器授权' },
            { id: 'a-oac-rotate', code: 'oauth:client:rotate', name: '轮转客户端密钥' },
            { id: 'a-oac-status', code: 'oauth:client:status', name: '启停客户端' }
          ],
          fields: [
            { id: 'f-oac-cid', key: 'oauthClient.clientId', name: 'Client ID', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-oac-name', key: 'oauthClient.name', name: '客户端名称', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-oac-type', key: 'oauthClient.clientType', name: '客户端类型', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-oac-redir', key: 'oauthClient.redirectUris', name: 'Redirect URIs', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-oac-scopes', key: 'oauthClient.scopes', name: '允许 Scopes', sensitive: false, defaultAccess: 'WRITABLE' }
          ]
        },
        {
          id: 'm-tq-oauth-rs', group: '身份与安全', code: 'tianquan.page.oauth.servers', name: '资源服务器', route: '/iam/oauth/resource-servers', superOnly: true,
          actions: [
            { id: 'a-rs-write', code: 'oauth:rs:write', name: '注册 / 编辑 / 删除资源服务器' }
          ],
          fields: [
            { id: 'f-rs-code', key: 'resourceServer.code', name: '服务编码', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-rs-aud', key: 'resourceServer.audience', name: 'Audience (aud)', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-rs-scopes', key: 'resourceServer.scopes', name: '声明 Scopes', sensitive: false, defaultAccess: 'WRITABLE' }
          ]
        },
        {
          id: 'm-tq-sessions', group: '身份与安全', code: 'tianquan.page.security.sessions', name: '登录设备与会话', route: '/iam/security/sessions',
          actions: [
            { id: 'a-sess-kick', code: 'security:session:revoke', name: '强制下线 / 吊销会话' }
          ],
          fields: [
            { id: 'f-ss-user', key: 'session.username', name: '登录账号', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-ss-dev', key: 'session.device', name: '设备 / 浏览器', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-ss-ip', key: 'session.ip', name: '客户端 IP', sensitive: true, defaultAccess: 'READONLY' },
            { id: 'f-ss-time', key: 'session.lastActiveAt', name: '最近活跃时间', sensitive: false, defaultAccess: 'READONLY' }
          ]
        },
        {
          id: 'm-tq-keys', group: '身份与安全', code: 'tianquan.page.security.keys', name: '签名密钥', route: '/iam/security/keys', superOnly: true,
          actions: [
            { id: 'a-key-rotate', code: 'security:jwks:rotate', name: '轮转主签名密钥' },
            { id: 'a-key-revoke', code: 'security:jwks:revoke', name: '吊销历史密钥' }
          ],
          fields: [
            { id: 'f-key-kid', key: 'jwks.kid', name: 'Key ID (kid)', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-key-alg', key: 'jwks.algorithm', name: '签名算法', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-key-status', key: 'jwks.status', name: '密钥状态', sensitive: false, defaultAccess: 'READONLY' }
          ]
        },
        {
          id: 'm-tq-oplogs', group: '日志', code: 'tianquan.page.oplogs', name: '操作日志', route: '/iam/operation-logs',
          actions: [
            { id: 'a-oplog-export', code: 'oplog:export', name: '导出操作日志' }
          ],
          fields: [
            { id: 'f-log-ts', key: 'opLog.timestamp', name: '操作时间', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-log-biz', key: 'opLog.biz', name: '业务域', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-log-staff', key: 'opLog.staffId', name: '操作职员', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-log-org', key: 'opLog.orgId', name: '所属组织', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-log-action', key: 'opLog.action', name: '动作类型', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-log-summary', key: 'opLog.summary', name: 'JSONB 摘要详情', sensitive: true, defaultAccess: 'READONLY' }
          ]
        }
      ]
    },
    {
      appCode: 'hr', appName: 'HR · 人力资源系统',
      menus: [
        {
          id: 'm-hr-onboard', group: '人事业务', code: 'hr.page.onboarding', name: '入转调离管理', route: '/hr/onboarding',
          actions: [
            { id: 'a-hr-ob-create', code: 'hr:onboard:create', name: '发起入转调离' },
            { id: 'a-hr-ob-edit', code: 'hr:onboard:edit', name: '编辑单据' },
            { id: 'a-hr-ob-approve', code: 'hr:onboard:approve', name: '审批通过 / 驳回' }
          ],
          fields: [
            { id: 'f-hr-staff', key: 'hr.staffName', name: '职员姓名', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-hr-type', key: 'hr.changeType', name: '异动类型', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-hr-dept', key: 'hr.targetDeptId', name: '目标部门', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-hr-eff', key: 'hr.effectiveDate', name: '生效日期', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-hr-salary', key: 'hr.offerSalary', name: '定薪金额', sensitive: true, defaultAccess: 'HIDDEN' }
          ]
        },
        {
          id: 'm-hr-contract', group: '人事业务', code: 'hr.page.contracts', name: '劳动合同档案', route: '/hr/contracts',
          actions: [
            { id: 'a-hr-ct-sign', code: 'hr:contract:sign', name: '发起续签 / 变更' },
            { id: 'a-hr-ct-term', code: 'hr:contract:terminate', name: '终止合同' }
          ],
          fields: [
            { id: 'f-ct-no', key: 'contract.no', name: '合同编号', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-ct-entity', key: 'contract.signEntity', name: '签约法人主体', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-ct-term', key: 'contract.endDate', name: '到期日期', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-ct-file', key: 'contract.attachment', name: '合同扫描件', sensitive: true, defaultAccess: 'MASKED' }
          ]
        }
      ]
    },
    {
      appCode: 'expense', appName: '费控 · 报销管理系统',
      menus: [
        {
          id: 'm-exp-claims', group: '费用报销', code: 'expense.page.claims', name: '报销单管理', route: '/expenses',
          actions: [
            { id: 'a-exp-submit', code: 'expense:submit', name: '新建 / 提交报销单' },
            { id: 'a-exp-edit', code: 'expense:edit', name: '修改报销单' },
            { id: 'a-exp-approve', code: 'expense:approve', name: '审批报销单' },
            { id: 'a-exp-pay', code: 'expense:pay', name: '财务打款' }
          ],
          fields: [
            { id: 'f-exp-no', key: 'expense.claimNo', name: '报销单号', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-exp-applicant', key: 'expense.applicant', name: '报销人', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-exp-amount', key: 'expense.amount', name: '报销金额', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-exp-cost', key: 'expense.costDept', name: '费用归属部门', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-exp-account', key: 'expense.payBankCard', name: '收款银行卡号', sensitive: true, defaultAccess: 'MASKED' }
          ]
        }
      ]
    },
    {
      appCode: 'crm', appName: 'CRM · 客户管理系统',
      menus: [
        {
          id: 'm-crm-cust', group: '客户经营', code: 'crm.page.customers', name: '客户公海与线索', route: '/crm/customers',
          actions: [
            { id: 'a-crm-create', code: 'crm:customer:create', name: '新建客户线索' },
            { id: 'a-crm-edit', code: 'crm:customer:edit', name: '编辑客户资料' },
            { id: 'a-crm-assign', code: 'crm:customer:assign', name: '分配跟进人' }
          ],
          fields: [
            { id: 'f-crm-name', key: 'crm.customerName', name: '客户名称', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-crm-owner', key: 'crm.ownerStaffId', name: '跟进销售', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-crm-stage', key: 'crm.stage', name: '商机阶段', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-crm-phone', key: 'crm.contactPhone', name: '客户决策人电话', sensitive: true, defaultAccess: 'MASKED' }
          ]
        }
      ]
    },
    {
      appCode: 'tianshu', appName: '天枢 · 配置中心',
      menus: [
        {
          id: 'm-ts-reg', group: '运行态', code: 'tianshu.page.registry', name: '服务注册中心', route: '/registry',
          actions: [{ id: 'a-ts-reg-sync', code: 'tianshu:registry:sync', name: '手动同步 K8s 实例' }],
          fields: [
            { id: 'f-ts-svc', key: 'registry.serviceName', name: '服务名', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-ts-ns', key: 'registry.namespace', name: '命名空间', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-ts-ep', key: 'registry.endpoints', name: 'Pod 端点地址', sensitive: false, defaultAccess: 'READONLY' }
          ]
        },
        {
          id: 'm-ts-cfg', group: '配置管理', code: 'tianshu.page.configs', name: '配置项管理', route: '/configs',
          actions: [
            { id: 'a-ts-cfg-edit', code: 'tianshu:config:edit', name: '新增 / 编辑配置项' },
            { id: 'a-ts-cfg-pub', code: 'tianshu:config:publish', name: '发布配置项' }
          ],
          fields: [
            { id: 'f-ts-key', key: 'config.key', name: '配置 Key', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-ts-env', key: 'config.env', name: '目标环境', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-ts-val', key: 'config.secretValue', name: '加密配置值', sensitive: true, defaultAccess: 'MASKED' }
          ]
        }
      ]
    },
    {
      appCode: 'yuheng', appName: '玉衡 · API 网关',
      menus: [
        {
          id: 'm-yh-dash', group: '网关治理', code: 'yuheng.page.dashboard', name: '网关总览与接口目录', route: '/dashboard',
          actions: [{ id: 'a-yh-write', code: 'yuheng:api:write', name: '编辑网关路由与限流策略' }],
          fields: [
            { id: 'f-yh-route', key: 'gateway.routePath', name: '路由路径', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-yh-qps', key: 'gateway.rateLimit', name: 'QPS 限流阈值', sensitive: false, defaultAccess: 'WRITABLE' }
          ]
        }
      ]
    },
    {
      appCode: 'yaoguang', appName: '瑶光 · 知识库与 Wiki',
      menus: [
        {
          id: 'm-yg-kb', group: '企业知识', code: 'yaoguang.page.knowledge', name: '知识库文档', route: '/knowledge',
          actions: [
            { id: 'a-yg-write', code: 'yaoguang:kb:write', name: '新建 / 编辑文档' },
            { id: 'a-yg-index', code: 'yaoguang:kb:index', name: '重建向量索引' }
          ],
          fields: [
            { id: 'f-yg-title', key: 'kb.title', name: '文档标题', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-yg-space', key: 'kb.space', name: '所属知识空间', sensitive: false, defaultAccess: 'WRITABLE' }
          ]
        }
      ]
    },
    {
      appCode: 'tianji', appName: '天机 · 流程编排',
      menus: [
        {
          id: 'm-tj-def', group: '编排设计', code: 'tianji.page.defs', name: '流程设计与实例', route: '/process-definitions',
          actions: [
            { id: 'a-tj-edit', code: 'tianji:proc:edit', name: '编辑流程定义' },
            { id: 'a-tj-pub', code: 'tianji:proc:publish', name: '发布流程版本' }
          ],
          fields: [
            { id: 'f-tj-key', key: 'process.defKey', name: '流程定义 Key', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-tj-ver', key: 'process.version', name: '当前版本', sensitive: false, defaultAccess: 'READONLY' }
          ]
        }
      ]
    },
    {
      appCode: 'tianxuan', appName: '天璇 · 运行治理',
      menus: [
        {
          id: 'm-tx-dtp', group: '运行治理', code: 'tianxuan.page.dtp', name: '动态线程池工作台', route: '/dtp',
          actions: [
            { id: 'a-tx-tune', code: 'tianxuan:dtp:tune', name: '动态调参' },
            { id: 'a-tx-alert', code: 'tianxuan:dtp:alert', name: '告警规则管理' }
          ],
          fields: [
            { id: 'f-tx-core', key: 'dtp.corePoolSize', name: '核心线程数', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-tx-max', key: 'dtp.maxPoolSize', name: '最大线程数', sensitive: false, defaultAccess: 'WRITABLE' },
            { id: 'f-tx-q', key: 'dtp.queueCapacity', name: '队列容量', sensitive: false, defaultAccess: 'WRITABLE' }
          ]
        }
      ]
    }
  ],

  // 角色权限结构：pages[menuId] = 页面访问 + 查询范围；actions[actionId] = 变更按钮权限（<= 页面查询范围）；fields[fieldId] = 字段权限
  grantsByRole: {
    TIANQUAN_ADMIN: {
      pages: {
        'm-tq-tenants': { scope: 'ALL', targets: [] }, 'm-tq-regions': { scope: 'ALL', targets: [] },
        'm-tq-orgs': { scope: 'ALL', targets: [] }, 'm-tq-depts': { scope: 'ALL', targets: [] },
        'm-tq-positions': { scope: 'ALL', targets: [] }, 'm-tq-staffs': { scope: 'ALL', targets: [] },
        'm-tq-users': { scope: 'ALL', targets: [] }, 'm-tq-roles': { scope: 'ALL', targets: [] },
        'm-tq-catalog': { scope: 'ALL', targets: [] }, 'm-tq-oauth-cli': { scope: 'ALL', targets: [] },
        'm-tq-oauth-rs': { scope: 'ALL', targets: [] }, 'm-tq-sessions': { scope: 'ALL', targets: [] },
        'm-tq-keys': { scope: 'ALL', targets: [] }, 'm-tq-oplogs': { scope: 'ALL', targets: [] }
      },
      actions: {
        'a-ten-create': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-ten-edit': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-ten-apps': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-reg-create': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-reg-edit': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-reg-del': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-reg-lvl': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-org-create': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-org-edit': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-org-del': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-dept-create': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-dept-edit': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-dept-del': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-pos-create': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-pos-edit': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-pos-del': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-stf-create': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-stf-edit': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-stf-bind': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-stf-archive': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-stf-rule': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-usr-create': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-usr-edit': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-usr-status': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-role-write': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-role-grant': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-cat-write': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-oac-create': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-oac-grant': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-oac-rotate': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-oac-status': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-rs-write': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-sess-kick': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-key-rotate': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-key-revoke': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-oplog-export': { scope: 'FOLLOW_PAGE', targets: [] }
      },
      fields: {
        'f-ten-name': 'WRITABLE', 'f-ten-code': 'READONLY', 'f-ten-domain': 'WRITABLE', 'f-ten-apps': 'READONLY', 'f-ten-contact': 'WRITABLE', 'f-ten-phone': 'WRITABLE', 'f-ten-status': 'READONLY',
        'f-org-name': 'WRITABLE', 'f-org-code': 'WRITABLE', 'f-org-region': 'WRITABLE', 'f-org-legal': 'WRITABLE', 'f-org-credit': 'WRITABLE', 'f-org-contact': 'WRITABLE', 'f-org-phone': 'WRITABLE', 'f-org-addr': 'WRITABLE', 'f-org-status': 'READONLY',
        'f-stf-empno': 'READONLY', 'f-stf-name': 'WRITABLE', 'f-stf-org': 'WRITABLE', 'f-stf-dept': 'WRITABLE', 'f-stf-pos': 'WRITABLE', 'f-stf-hire': 'WRITABLE', 'f-stf-leave': 'WRITABLE', 'f-stf-roles': 'READONLY', 'f-stf-bio': 'WRITABLE', 'f-stf-work': 'WRITABLE', 'f-stf-edu': 'WRITABLE', 'f-stf-resume': 'WRITABLE',
        'f-usr-username': 'READONLY', 'f-usr-name': 'WRITABLE', 'f-usr-avatar': 'WRITABLE', 'f-usr-gender': 'WRITABLE', 'f-usr-ethnicity': 'WRITABLE', 'f-usr-email': 'WRITABLE', 'f-usr-mobile': 'WRITABLE', 'f-usr-docs': 'WRITABLE', 'f-usr-bank': 'WRITABLE', 'f-usr-status': 'READONLY'
      }
    },
    TENANT_ADMIN: {
      pages: {
        'm-tq-regions': { scope: 'ALL', targets: [] }, 'm-tq-orgs': { scope: 'ALL', targets: [] },
        'm-tq-depts': { scope: 'ALL', targets: [] }, 'm-tq-positions': { scope: 'ALL', targets: [] },
        'm-tq-staffs': { scope: 'ALL', targets: [] }, 'm-tq-users': { scope: 'ALL', targets: [] },
        'm-tq-roles': { scope: 'ALL', targets: [] }, 'm-tq-oauth-cli': { scope: 'ALL', targets: [] },
        'm-tq-sessions': { scope: 'ALL', targets: [] }, 'm-tq-oplogs': { scope: 'ALL', targets: [] }
      },
      actions: {
        'a-reg-create': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-reg-edit': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-reg-del': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-reg-lvl': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-org-create': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-org-edit': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-org-del': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-dept-create': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-dept-edit': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-dept-del': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-pos-create': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-pos-edit': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-pos-del': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-stf-create': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-stf-edit': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-stf-bind': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-stf-archive': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-stf-rule': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-usr-create': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-usr-edit': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-usr-status': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-role-write': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-role-grant': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-oac-create': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-oac-grant': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-oac-status': { scope: 'FOLLOW_PAGE', targets: [] },
        'a-sess-kick': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-oplog-export': { scope: 'FOLLOW_PAGE', targets: [] }
      },
      fields: {
        'f-org-name': 'WRITABLE', 'f-org-code': 'WRITABLE', 'f-org-region': 'WRITABLE', 'f-org-legal': 'READONLY', 'f-org-credit': 'READONLY', 'f-org-contact': 'WRITABLE', 'f-org-phone': 'READONLY', 'f-org-addr': 'WRITABLE', 'f-org-status': 'READONLY',
        'f-stf-empno': 'READONLY', 'f-stf-name': 'WRITABLE', 'f-stf-org': 'WRITABLE', 'f-stf-dept': 'WRITABLE', 'f-stf-pos': 'WRITABLE', 'f-stf-hire': 'WRITABLE', 'f-stf-leave': 'WRITABLE', 'f-stf-roles': 'READONLY', 'f-stf-bio': 'WRITABLE', 'f-stf-work': 'WRITABLE', 'f-stf-edu': 'WRITABLE', 'f-stf-resume': 'WRITABLE',
        'f-usr-username': 'READONLY', 'f-usr-name': 'WRITABLE', 'f-usr-avatar': 'WRITABLE', 'f-usr-gender': 'WRITABLE', 'f-usr-ethnicity': 'READONLY', 'f-usr-email': 'WRITABLE', 'f-usr-mobile': 'READONLY', 'f-usr-docs': 'MASKED', 'f-usr-bank': 'READONLY', 'f-usr-status': 'READONLY'
      }
    },
    HR_APP_ADMIN: {
      pages: { 'm-hr-onboard': { scope: 'ALL', targets: [] }, 'm-hr-contract': { scope: 'ALL', targets: [] } },
      actions: { 'a-hr-ob-create': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-hr-ob-edit': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-hr-ob-approve': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-hr-ct-sign': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-hr-ct-term': { scope: 'FOLLOW_PAGE', targets: [] } },
      fields: { 'f-hr-staff': 'READONLY', 'f-hr-type': 'WRITABLE', 'f-hr-dept': 'WRITABLE', 'f-hr-eff': 'WRITABLE', 'f-hr-salary': 'WRITABLE', 'f-ct-no': 'READONLY', 'f-ct-entity': 'READONLY', 'f-ct-term': 'WRITABLE', 'f-ct-file': 'WRITABLE' }
    },
    EXPENSE_APP_ADMIN: {
      pages: { 'm-exp-claims': { scope: 'ALL', targets: [] } },
      actions: { 'a-exp-submit': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-exp-edit': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-exp-approve': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-exp-pay': { scope: 'FOLLOW_PAGE', targets: [] } },
      fields: { 'f-exp-no': 'READONLY', 'f-exp-applicant': 'READONLY', 'f-exp-amount': 'WRITABLE', 'f-exp-cost': 'WRITABLE', 'f-exp-account': 'READONLY' }
    },
    CRM_APP_ADMIN: {
      pages: { 'm-crm-cust': { scope: 'ALL', targets: [] } },
      actions: { 'a-crm-create': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-crm-edit': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-crm-assign': { scope: 'FOLLOW_PAGE', targets: [] } },
      fields: { 'f-crm-name': 'WRITABLE', 'f-crm-owner': 'WRITABLE', 'f-crm-stage': 'WRITABLE', 'f-crm-phone': 'WRITABLE' }
    },
    TIANSHU_ADMIN: { pages: { 'm-ts-reg': { scope: 'ALL', targets: [] }, 'm-ts-cfg': { scope: 'ALL', targets: [] } }, actions: { 'a-ts-reg-sync': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-ts-cfg-edit': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-ts-cfg-pub': { scope: 'FOLLOW_PAGE', targets: [] } }, fields: { 'f-ts-val': 'WRITABLE' } },
    YUHENG_ADMIN: { pages: { 'm-yh-dash': { scope: 'ALL', targets: [] } }, actions: { 'a-yh-write': { scope: 'FOLLOW_PAGE', targets: [] } }, fields: {} },
    YAOGUANG_ADMIN: { pages: { 'm-yg-kb': { scope: 'ALL', targets: [] } }, actions: { 'a-yg-write': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-yg-index': { scope: 'FOLLOW_PAGE', targets: [] } }, fields: {} },
    TIANJI_ADMIN: { pages: { 'm-tj-def': { scope: 'ALL', targets: [] } }, actions: { 'a-tj-edit': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-tj-pub': { scope: 'FOLLOW_PAGE', targets: [] } }, fields: {} },
    TIANXUAN_ADMIN: { pages: { 'm-tx-dtp': { scope: 'ALL', targets: [] } }, actions: { 'a-tx-tune': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-tx-alert': { scope: 'FOLLOW_PAGE', targets: [] } }, fields: {} },
    AUDIT_READONLY: { pages: { 'm-tq-oplogs': { scope: 'ALL', targets: [] } }, actions: {}, fields: { 'f-log-summary': 'READONLY' } },
    T1_EAST_HR: {
      pages: { 'm-tq-staffs': { scope: 'REGION', targets: [{ type: 'REGION', id: 'reg-1', includeSub: true }] }, 'm-hr-onboard': { scope: 'REGION', targets: [{ type: 'REGION', id: 'reg-1', includeSub: true }] } },
      actions: { 'a-stf-edit': { scope: 'FOLLOW_PAGE', targets: [] }, 'a-hr-ob-create': { scope: 'FOLLOW_PAGE', targets: [] } },
      fields: { 'f-stf-work': 'WRITABLE', 'f-stf-resume': 'READONLY', 'f-hr-salary': 'MASKED' }
    },
    T1_DEPT_APPROVER: {
      pages: { 'm-exp-claims': { scope: 'DEPT_AND_SUB', targets: [] } },
      actions: { 'a-exp-approve': { scope: 'DEPT', targets: [] } },
      fields: { 'f-exp-account': 'MASKED' }
    },
    T2_EXP_CLERK: {
      pages: { 'm-exp-claims': { scope: 'SELF', targets: [] } },
      actions: { 'a-exp-submit': { scope: 'FOLLOW_PAGE', targets: [] } },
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

  // 判断按钮的数据范围是否严格小于等于（被包含于）页面查询范围
  isScopeWithin(btnScope, pageScope) {
    if (btnScope === 'FOLLOW_PAGE') return true;
    const allowed = window.RBAC_STORE.allowedChildScopes[pageScope] || ['SELF'];
    return allowed.includes(btnScope);
  },

  // 当页面查询范围收窄时，自动缩小超界的按钮编辑范围，返回被收窄的按钮名列表
  shrinkExceedingButtonScopes(menu, draft, newPageScope, newPageTargets) {
    const shrunk = [];
    for (const act of (menu.actions || [])) {
      const cfg = draft.actions?.[act.id];
      if (!cfg || cfg.scope === 'FOLLOW_PAGE') continue;
      if (!this.isScopeWithin(cfg.scope, newPageScope)) {
        draft.actions[act.id] = { scope: 'FOLLOW_PAGE', targets: [] };
        shrunk.push(act.name);
      } else if ((newPageScope === 'REGION' || newPageScope === 'CUSTOM') && cfg.scope === newPageScope && (newPageTargets || []).length > 0 && (cfg.targets || []).length > 0) {
        const parentKeys = new Set(newPageTargets.map(t => `${t.type}:${t.id}`));
        const kept = cfg.targets.filter(t => parentKeys.has(`${t.type}:${t.id}`));
        if (kept.length !== cfg.targets.length) {
          draft.actions[act.id] = kept.length > 0 ? { scope: cfg.scope, targets: kept } : { scope: 'FOLLOW_PAGE', targets: [] };
          shrunk.push(act.name);
        }
      }
    }
    return shrunk;
  },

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
  openScopeDialog({ title, scope, targets, parentTargets, onConfirm }) {
    const isCustom = scope === 'CUSTOM';
    let selected = (targets || []).map(t => ({ ...t }));
    const hasParentLimit = Array.isArray(parentTargets) && parentTargets.length > 0;
    const allowedParentKeys = hasParentLimit ? new Set(parentTargets.map(t => `${t.type}:${t.id}`)) : null;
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
        const selectableIds = ownDepts.map(x => x.record.id).filter(id => !allowedParentKeys || allowedParentKeys.has(`DEPT:${id}`));
        const allChecked = selectableIds.length > 0 && selectableIds.every(id => deptSel.has(id));
        return `<div style="padding-left:${depth * 14}px;margin:4px 0;"><label class="checkbox-item" style="font-weight:600;"><input type="checkbox" data-sc2-org="${on.record.id}" ${allChecked ? 'checked' : ''} ${selectableIds.length === 0 ? 'disabled' : ''} /><span>🏢 ${on.record.name}</span></label></div>` +
          ownDepts.map(dn => {
            const blocked = allowedParentKeys && !allowedParentKeys.has(`DEPT:${dn.record.id}`);
            return `<div style="padding-left:${(depth + 1 + dn.depth) * 16}px;margin:3px 0;"><label class="checkbox-item" style="${blocked ? 'opacity:0.45;' : ''}"><input type="checkbox" data-sc2-dept="${dn.record.id}" ${deptSel.has(dn.record.id) ? 'checked' : ''} ${blocked ? 'disabled' : ''} /><span>📁 ${dn.record.name} <span class="mono" style="color:#64748B;">${dn.record.code}</span></span></label></div>`;
          }).join('') +
          renderDeptTree(on.children, depth + 1);
      }).join('');

      bodyEl.innerHTML = `
        ${hasParentLimit ? `<div class="ant-alert ant-alert-info" style="font-size:12px;">按钮编辑范围受限于页面查询范围，仅允许在页面已选目标（${RH.formatTargets(parentTargets)}）内勾选子集。</div>` : ''}
        <div style="display:grid;grid-template-columns:${isCustom ? '1fr 1fr' : '1fr'};gap:12px;">
          ${isCustom ? `<div class="list-editor"><div style="font-weight:600;font-size:13px;">组织 / 部门树（已选 ${deptSel.size}）</div><div style="max-height:240px;overflow-y:auto;">${renderDeptTree(orgTree)}</div></div>` : ''}
          <div class="list-editor"><div style="font-weight:600;font-size:13px;">监管区划树（已选 ${regSel.size}）</div><div style="max-height:240px;overflow-y:auto;">
            ${regTree.map(rn => {
              const blocked = allowedParentKeys && !allowedParentKeys.has(`REGION:${rn.record.id}`);
              return `<div style="padding-left:${rn.depth * 16}px;margin:3px 0;"><label class="checkbox-item" style="${blocked ? 'opacity:0.45;' : ''}"><input type="checkbox" data-sc2-reg="${rn.record.id}" ${regSel.has(rn.record.id) ? 'checked' : ''} ${blocked ? 'disabled' : ''} /><span>📍 ${rn.record.name} <span class="mono" style="color:#64748B;">${rn.record.code}</span></span></label></div>`;
            }).join('')}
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
      bodyEl.querySelectorAll('[data-sc2-org]').forEach(cb => cb.addEventListener('change', () => {
        const ids = S.depts.filter(d => d.orgId === cb.getAttribute('data-sc2-org')).map(d => d.id).filter(id => !allowedParentKeys || allowedParentKeys.has(`DEPT:${id}`));
        if (cb.checked) ids.forEach(id => { if (!selected.some(t => t.type === 'DEPT' && t.id === id)) selected.push({ type: 'DEPT', id, includeSub: true }); });
        else selected = selected.filter(t => !(t.type === 'DEPT' && ids.includes(t.id)));
        renderInner();
      }));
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

  // 一级配置权限弹窗 #grant-modal（常规舒适尺寸，不放大占屏）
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
      const visibleActions = (activeMenu.actions || []).filter(a => !ceiling || Boolean(ceiling.actions?.[a.id]));
      rightHtml = `
        <!-- ① Page 页面与查询权限 -->
        <div class="ant-card">
          <div class="ant-card-head">
            <div><strong>① 页面与查询权限 (Page)</strong> · ${activeMenu.name} <span class="mono" style="color:#64748B;margin-left:4px;">${activeMenu.route}</span></div>
            <label class="checkbox-item" style="font-weight:600;">
              <input type="checkbox" id="gm-page-enable" ${pageOn ? 'checked' : ''} ${readonly ? 'disabled' : ''} />
              <span>允许访问并查询该页面</span>
            </label>
          </div>
          <div class="ant-card-body" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <span style="font-size:13px;color:#475569;">页面查询数据范围 (Query DataScope)：</span>
              <select class="ant-select ant-select-sm" id="gm-page-scope" style="width:210px;" ${readonly ? 'disabled' : ''}>
                ${S.scopeOptions.map(o => `<option value="${o.value}" ${o.value === pageScope ? 'selected' : ''}>${o.label}</option>`).join('')}
              </select>
              ${pageOn && pageNeedPicker ? `
                <span style="font-size:12px;color:#334155;">${H.formatTargets(pageTargets)}</span>
                ${!readonly ? `<button type="button" class="ant-btn ant-btn-sm ant-btn-primary" id="btn-gm-page-pick">配置范围</button>` : ''}
              ` : ''}
            </div>
            ${pageInhList.length ? `<span class="ant-tag ant-tag-processing">继承自：${pageInhList.map(x => x.roleName).join('、')}</span>` : `<span style="font-size:12px;color:#64748B;">拥有页面权限即默认拥有查询权限</span>`}
          </div>
        </div>

        <!-- ② 编辑 / 操作按钮权限（严格 <= 页面查询范围） -->
        <div class="ant-card">
          <div class="ant-card-head">
            <strong>② 操作 / 编辑按钮权限 (${visibleActions.length})</strong>
            <span style="font-size:12px;color:#64748B;">按钮范围严格 ≤ 页面查询范围；收窄页面范围时自动缩容</span>
          </div>
          <div class="ant-card-body" style="padding:0;">
            ${visibleActions.length === 0 ? `<div style="padding:14px;color:#64748B;font-size:13px;text-align:center;">该页面仅包含查询能力，无额外写操作按钮</div>` : `
              <table class="ant-table">
                <thead><tr><th style="width:52px;">授权</th><th>按钮名称</th><th>权限编码</th><th>操作数据范围（≤ 页面范围）</th><th>自定义 / 区划范围</th></tr></thead>
                <tbody id="gm-actions-tbody">
                  ${visibleActions.map(act => {
                    const directCfg = gm.draft.actions?.[act.id];
                    const inhList = inh.actions.get(act.id) || [];
                    const checked = Boolean(directCfg) || inhList.length > 0;
                    const curScope = directCfg?.scope || inhList[0]?.scope || 'FOLLOW_PAGE';
                    const curTargets = directCfg?.targets || inhList[0]?.targets || [];
                    const needPicker = curScope === 'REGION' || curScope === 'CUSTOM';
                    return `<tr>
                      <td><input type="checkbox" data-gm-act-cb="${act.id}" ${checked ? 'checked' : ''} ${readonly ? 'disabled' : ''} /></td>
                      <td><strong>${act.name}</strong>${inhList.length ? ` <span class="ant-tag ant-tag-processing">继承:${inhList.map(x => x.roleName).join(',')}</span>` : ''}</td>
                      <td class="mono">${act.code}</td>
                      <td>${checked ? `<select class="ant-select ant-select-sm" data-gm-act-scope="${act.id}" ${readonly ? 'disabled' : ''}>${S.buttonScopeOptions.map(o => {
                        const allowed = H.isScopeWithin(o.value, pageScope);
                        return `<option value="${o.value}" ${o.value === curScope ? 'selected' : ''} ${!allowed ? 'disabled' : ''}>${o.label}${!allowed ? '（超出页面范围）' : ''}</option>`;
                      }).join('')}</select>` : '<span style="color:#94A3B8;font-size:12px;">勾选左侧即可授权</span>'}</td>
                      <td>${checked && needPicker ? `<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;"><span style="font-size:12px;">${H.formatTargets(curTargets)}</span>${!readonly ? `<button type="button" class="ant-btn ant-btn-sm ant-btn-primary" data-gm-act-pick="${act.id}">配置范围</button>` : ''}</div>` : '<span style="color:#94A3B8;font-size:12px;">—</span>'}</td>
                    </tr>`;
                  }).join('')}
                </tbody>
              </table>
            `}
          </div>
        </div>

        <!-- ③ 全部列表 / 详情字段权限 -->
        <div class="ant-card">
          <div class="ant-card-head">
            <strong>③ 列表 / 详情全部字段权限 (${(activeMenu.fields || []).length})</strong>
            <span style="font-size:12px;color:#64748B;">所有业务字段均支持单独配置可见性与读写策略</span>
          </div>
          <div class="ant-card-body" style="padding:0;">
            ${(activeMenu.fields || []).length === 0 ? `<div style="padding:14px;color:#64748B;font-size:13px;text-align:center;">暂未在资源目录登记字段</div>` : `
              <table class="ant-table">
                <thead><tr><th>字段名称</th><th>字段 Key</th><th>默认策略</th><th>当前角色字段权限</th></tr></thead>
                <tbody id="gm-fields-tbody">
                  ${activeMenu.fields.map(fld => {
                    const maxAcc = ceiling ? (ceiling.fields?.[fld.id] || fld.defaultAccess || 'WRITABLE') : 'WRITABLE';
                    const inhList = inh.fields.get(fld.id) || [];
                    const curAcc = gm.draft.fields?.[fld.id] || inhList[0]?.access || (rank[fld.defaultAccess] <= rank[maxAcc] ? fld.defaultAccess : maxAcc);
                    return `<tr>
                      <td><strong>${fld.name}</strong> ${fld.sensitive ? '<span class="ant-tag ant-tag-warning">敏感</span>' : ''}</td>
                      <td class="mono">${fld.key}</td>
                      <td>${H.accessLabel(fld.defaultAccess)}</td>
                      <td><select class="ant-select ant-select-sm" data-gm-fld-acc="${fld.id}" ${readonly ? 'disabled' : ''}>${S.fieldAccessOptions.map(o => `<option value="${o.value}" ${o.value === curAcc ? 'selected' : ''} ${rank[o.value] > rank[maxAcc] ? 'disabled' : ''}>${o.label}</option>`).join('')}</select></td>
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
                          <input type="checkbox" data-gm-menu-cb="${m.id}" ${(on || inhM) ? 'checked' : ''} ${readonly ? 'disabled' : ''} />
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

    // 勾选/取消页面
    const togglePage = (m, checked) => {
      if (checked) {
        if (!gm.draft.pages[m.id]) gm.draft.pages[m.id] = { scope: 'ALL', targets: [] };
      } else {
        if (inh.pages.has(m.id) && !gm.draft.pages[m.id]) {
          window.showToast('该页面来自继承角色，如需回收请调整角色继承关系', true);
          return;
        }
        delete gm.draft.pages[m.id];
        (m.actions || []).forEach(a => delete gm.draft.actions[a.id]);
      }
    };

    const ensurePageEnabled = (m) => {
      if (!gm.draft.pages[m.id] && !inh.pages.has(m.id)) {
        gm.draft.pages[m.id] = { scope: 'ALL', targets: [] };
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
      const prevTargets = gm.draft.pages[activeMenu.id]?.targets || [];
      const nextTargets = (val === 'REGION' || val === 'CUSTOM') ? prevTargets : [];
      gm.draft.pages[activeMenu.id] = { scope: val, targets: nextTargets };
      const shrunk = H.shrinkExceedingButtonScopes(activeMenu, gm.draft, val, nextTargets);
      H.renderGrantModalInner();
      if (shrunk.length > 0) window.showToast(`查询范围已收窄，以下操作按钮已自动缩小为「跟随页面查询范围」：${shrunk.join('、')}`);
      if ((val === 'REGION' || val === 'CUSTOM') && nextTargets.length === 0) {
        H.openScopeDialog({
          title: `配置页面查询范围 · ${activeMenu.name}`, scope: val, targets: [],
          onConfirm: (targets) => {
            gm.draft.pages[activeMenu.id].targets = targets;
            const s2 = H.shrinkExceedingButtonScopes(activeMenu, gm.draft, val, targets);
            H.renderGrantModalInner();
            if (s2.length > 0) window.showToast(`以下按钮范围已随页面目标自动收窄：${s2.join('、')}`);
          }
        });
      }
    });
    document.getElementById('btn-gm-page-pick')?.addEventListener('click', () => {
      if (!gm.draft.pages[activeMenu.id]) gm.draft.pages[activeMenu.id] = { scope: pageScope, targets: [...pageTargets] };
      const cfg = gm.draft.pages[activeMenu.id];
      H.openScopeDialog({
        title: `配置页面查询范围 · ${activeMenu.name}`, scope: cfg.scope, targets: cfg.targets,
        onConfirm: (targets) => {
          gm.draft.pages[activeMenu.id].targets = targets;
          const s2 = H.shrinkExceedingButtonScopes(activeMenu, gm.draft, cfg.scope, targets);
          H.renderGrantModalInner();
          if (s2.length > 0) window.showToast(`以下按钮范围已随页面目标自动收窄：${s2.join('、')}`);
        }
      });
    });

    document.getElementById('gm-actions-tbody')?.addEventListener('change', (e) => {
      const cb = e.target.closest('[data-gm-act-cb]');
      if (cb) {
        const aid = cb.getAttribute('data-gm-act-cb');
        if (cb.checked) {
          ensurePageEnabled(activeMenu);
          gm.draft.actions[aid] = { scope: 'FOLLOW_PAGE', targets: [] };
        } else {
          if (inh.actions.has(aid) && !gm.draft.actions[aid]) {
            window.showToast('该按钮来自继承角色，如需回收请调整角色继承关系', true);
            H.renderGrantModalInner();
            return;
          }
          delete gm.draft.actions[aid];
        }
        H.renderGrantModalInner();
        return;
      }
      const sel = e.target.closest('[data-gm-act-scope]');
      if (sel) {
        const aid = sel.getAttribute('data-gm-act-scope'), val = sel.value;
        if (!H.isScopeWithin(val, pageScope)) {
          window.showToast('操作按钮范围不能大于页面查询范围', true);
          H.renderGrantModalInner();
          return;
        }
        const prev = gm.draft.actions[aid]?.targets || [];
        gm.draft.actions[aid] = { scope: val, targets: (val === 'REGION' || val === 'CUSTOM') ? prev : [] };
        H.renderGrantModalInner();
        if ((val === 'REGION' || val === 'CUSTOM') && gm.draft.actions[aid].targets.length === 0) {
          const act = activeMenu.actions.find(a => a.id === aid);
          const parentTargets = (pageScope === val) ? pageTargets : null;
          H.openScopeDialog({ title: `配置按钮范围 · ${activeMenu.name} / ${act.name}`, scope: val, targets: [], parentTargets, onConfirm: (targets) => { gm.draft.actions[aid].targets = targets; H.renderGrantModalInner(); } });
        }
      }
    });
    document.getElementById('gm-actions-tbody')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-gm-act-pick]'); if (!btn) return;
      const aid = btn.getAttribute('data-gm-act-pick'), act = activeMenu.actions.find(a => a.id === aid);
      if (!gm.draft.actions[aid]) gm.draft.actions[aid] = { scope: 'CUSTOM', targets: [] };
      const cfg = gm.draft.actions[aid];
      const parentTargets = (pageScope === cfg.scope) ? pageTargets : null;
      H.openScopeDialog({ title: `配置按钮范围 · ${activeMenu.name} / ${act.name}`, scope: cfg.scope, targets: cfg.targets, parentTargets, onConfirm: (targets) => { gm.draft.actions[aid].targets = targets; H.renderGrantModalInner(); } });
    });
    document.getElementById('gm-fields-tbody')?.addEventListener('change', (e) => {
      const sel = e.target.closest('[data-gm-fld-acc]'); if (!sel) return;
      ensurePageEnabled(activeMenu);
      gm.draft.fields[sel.getAttribute('data-gm-fld-acc')] = sel.value;
      H.renderGrantModalInner();
    });
  }
};

// ============================================================================
// 1. 角色管理页 (/iam/roles)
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
                  <td style="font-size:12px;">${pageTotal} 页面 · ${actTotal} 操作</td>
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
          <div class="table-footer"><span>共 ${filtered.length} 个角色</span><span>职员授权请在「目录 -> 职员 -> 角色绑定」中操作</span></div>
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
// 2. 资源目录 (/iam/catalog/apps) — 完整支持 页面 / 操作按钮 / 全部字段 的增删改
// ============================================================================
window.selectCatalogApp = function (code) { window.RBAC_STORE.ui.catalog.appCode = code; window.render(); };

window.renderCatalogAppsPage = function () {
  const S = window.RBAC_STORE, H = window.RBAC_HELPERS, ui = S.ui.catalog;
  const app = S.resourceApps.find(a => a.appCode === ui.appCode) || S.resourceApps[0];
  return `
    <div class="page-header-row"><h2 class="page-header-title">资源目录</h2><button class="ant-btn ant-btn-primary" id="btn-cat-add-menu">+ 新增页面菜单</button></div>
    <div class="dir-split">
      <aside class="dir-tree-pane"><div class="dir-tree-title">全部注册应用 (${S.resourceApps.length})</div><div class="dir-tree-list">
        ${S.resourceApps.map(a => `<button type="button" class="dir-tree-node ${a.appCode === app.appCode ? 'active' : ''}" onclick="selectCatalogApp('${a.appCode}')"><span class="dir-tree-label">📦 ${a.appName}</span><span class="dir-tree-count">${a.menus.length}</span></button>`).join('')}
      </div></aside>
      <div class="dir-main-pane" id="cat-menus-host">
        ${app.menus.length === 0 ? `<div class="ant-card"><div class="ant-card-body" style="text-align:center;color:#64748B;">暂无已登记页面</div></div>` : app.menus.map(m => `
          <div class="ant-card">
            <div class="ant-card-head">
              <div><strong>${m.name}</strong> <span class="ant-tag" style="margin-left:6px;">${m.group}</span> <span class="mono" style="color:#64748B;margin-left:6px;">${m.code} · ${m.route}</span></div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button class="ant-btn ant-btn-sm" data-cat-add-act="${m.id}">+ 按钮</button>
                <button class="ant-btn ant-btn-sm" data-cat-add-fld="${m.id}">+ 字段</button>
                <button class="ant-btn ant-btn-sm" data-cat-edit-menu="${m.id}">编辑页面</button>
                <button class="ant-btn ant-btn-sm ant-btn-danger" data-cat-del-menu="${m.id}">删除</button>
              </div>
            </div>
            <div class="ant-card-body" style="display:flex;flex-direction:column;gap:12px;">
              <div>
                <div style="font-size:12px;font-weight:600;color:#64748B;margin-bottom:6px;">操作 / 编辑按钮 (${m.actions.length}) <span style="font-weight:400;color:#94A3B8;">（查询权限随页面自动授予，无需单独登记）</span></div>
                <div class="att-chips">
                  ${m.actions.length === 0 ? '<span style="font-size:12px;color:#94A3B8;">仅查询页面（无额外写操作按钮）</span>' : m.actions.map(a => `
                    <span class="att-chip">
                      <strong>${a.name}</strong> <span class="mono">${a.code}</span>
                      <button type="button" style="border:0;background:transparent;cursor:pointer;color:#315ACB;font-size:12px;padding:0 2px;" title="编辑按钮" data-cat-edit-act="${m.id}:${a.id}">✎</button>
                      <button type="button" style="border:0;background:transparent;cursor:pointer;color:#CF1322;font-weight:700;padding:0 2px;" title="删除按钮" data-cat-del-act="${m.id}:${a.id}">×</button>
                    </span>
                  `).join('')}
                </div>
              </div>
              <div>
                <div style="font-size:12px;font-weight:600;color:#64748B;margin-bottom:6px;">全部业务字段 (${m.fields.length})</div>
                <div class="att-chips">
                  ${m.fields.length === 0 ? '<span style="font-size:12px;color:#94A3B8;">暂无字段，点击右上角「+ 字段」登记</span>' : m.fields.map(f => `
                    <span class="att-chip">
                      <strong>${f.name}</strong> ${f.sensitive ? '<span class="ant-tag ant-tag-warning" style="padding:0 4px;line-height:16px;">敏感</span>' : ''}
                      <span class="mono">${f.key}</span>
                      <span class="ant-tag" style="padding:0 5px;line-height:16px;">默认:${H.accessLabel(f.defaultAccess)}</span>
                      <button type="button" style="border:0;background:transparent;cursor:pointer;color:#315ACB;font-size:12px;padding:0 2px;" title="编辑字段" data-cat-edit-fld="${m.id}:${f.id}">✎</button>
                      <button type="button" style="border:0;background:transparent;cursor:pointer;color:#CF1322;font-weight:700;padding:0 2px;" title="删除字段" data-cat-del-fld="${m.id}:${f.id}">×</button>
                    </span>
                  `).join('')}
                </div>
              </div>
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

  const openMenuModal = (editing) => window.openRichModal({
    title: editing ? `编辑页面 · ${editing.name}` : `新增页面 · ${app.appName}`,
    fields: [
      { key: 'group', label: '所属分组', required: true },
      { key: 'name', label: '页面名称', required: true },
      { key: 'code', label: '页面编码', required: true },
      { key: 'route', label: '路由', required: true }
    ],
    initialValues: editing ? { group: editing.group, name: editing.name, code: editing.code, route: editing.route } : { group: '业务模块' },
    onSubmit: (v) => {
      if (editing) {
        Object.assign(editing, v);
        window.DIR_HELPERS.recordOpLog({ biz: 'IAM_CATALOG', action: 'CATALOG_MENU_UPDATE', summary: { appCode: app.appCode, menuCode: v.code, name: v.name } });
        window.showToast('页面已更新');
      } else {
        app.menus.push({ id: `m-${Date.now()}`, ...v, actions: [], fields: [] });
        window.DIR_HELPERS.recordOpLog({ biz: 'IAM_CATALOG', action: 'CATALOG_MENU_CREATE', summary: { appCode: app.appCode, menuCode: v.code, name: v.name } });
        window.showToast('页面已新增');
      }
      window.render();
    }
  });

  const openActionModal = (m, editing) => window.openRichModal({
    title: editing ? `编辑按钮 · ${m.name}` : `新增按钮 · ${m.name}`,
    fields: [
      { key: 'name', label: '按钮名称', required: true },
      { key: 'code', label: '权限编码', required: true }
    ],
    initialValues: editing ? { name: editing.name, code: editing.code } : {},
    onSubmit: (v) => {
      if (editing) { Object.assign(editing, v); window.showToast('按钮已更新'); }
      else { m.actions.push({ id: `a-${Date.now()}`, name: v.name, code: v.code }); window.showToast('按钮已新增'); }
      window.DIR_HELPERS.recordOpLog({ biz: 'IAM_CATALOG', action: editing ? 'CATALOG_ACTION_UPDATE' : 'CATALOG_ACTION_CREATE', summary: { appCode: app.appCode, menuCode: m.code, actionCode: v.code } });
      window.render();
    }
  });

  const openFieldModal = (m, editing) => window.openRichModal({
    title: editing ? `编辑字段 · ${m.name}` : `新增字段 · ${m.name}`,
    fields: [
      { key: 'name', label: '字段名称', required: true },
      { key: 'key', label: '字段 Key', required: true },
      { key: 'sensitiveFlag', label: '敏感级别', type: 'selectObj', options: [{ value: 'false', label: '普通业务字段' }, { value: 'true', label: '敏感字段（建议默认脱敏/隐藏）' }] },
      { key: 'defaultAccess', label: '默认权限策略', type: 'selectObj', options: S.fieldAccessOptions }
    ],
    initialValues: editing
      ? { name: editing.name, key: editing.key, sensitiveFlag: String(Boolean(editing.sensitive)), defaultAccess: editing.defaultAccess }
      : { sensitiveFlag: 'false', defaultAccess: 'WRITABLE' },
    onSubmit: (v) => {
      const payload = { name: v.name, key: v.key, sensitive: v.sensitiveFlag === 'true', defaultAccess: v.defaultAccess };
      if (editing) { Object.assign(editing, payload); window.showToast('字段已更新'); }
      else { m.fields.push({ id: `f-${Date.now()}`, ...payload }); window.showToast('字段已新增'); }
      window.DIR_HELPERS.recordOpLog({ biz: 'IAM_CATALOG', action: editing ? 'CATALOG_FIELD_UPDATE' : 'CATALOG_FIELD_CREATE', summary: { appCode: app.appCode, menuCode: m.code, fieldKey: v.key } });
      window.render();
    }
  });

  document.getElementById('btn-cat-add-menu')?.addEventListener('click', () => openMenuModal(null));

  document.getElementById('cat-menus-host')?.addEventListener('click', (e) => {
    const addAct = e.target.closest('[data-cat-add-act]');
    if (addAct) { const m = app.menus.find(x => x.id === addAct.getAttribute('data-cat-add-act')); if (m) openActionModal(m, null); return; }

    const addFld = e.target.closest('[data-cat-add-fld]');
    if (addFld) { const m = app.menus.find(x => x.id === addFld.getAttribute('data-cat-add-fld')); if (m) openFieldModal(m, null); return; }

    const editMenu = e.target.closest('[data-cat-edit-menu]');
    if (editMenu) { const m = app.menus.find(x => x.id === editMenu.getAttribute('data-cat-edit-menu')); if (m) openMenuModal(m); return; }

    const delMenu = e.target.closest('[data-cat-del-menu]');
    if (delMenu) {
      const mid = delMenu.getAttribute('data-cat-del-menu'), m = app.menus.find(x => x.id === mid); if (!m) return;
      window.DIR_HELPERS.openConfirmWithReason({
        title: `删除页面 · ${m.name}`,
        description: `确认从资源目录删除页面「${m.name}」及其所有按钮和字段？已授予该页面的角色配置也将同步清理。`,
        onConfirm: (reason) => {
          app.menus = app.menus.filter(x => x.id !== mid);
          Object.values(S.grantsByRole).forEach(g => {
            delete g.pages[mid];
            m.actions.forEach(a => delete g.actions[a.id]);
            m.fields.forEach(f => delete g.fields[f.id]);
          });
          window.DIR_HELPERS.recordOpLog({ biz: 'IAM_CATALOG', action: 'CATALOG_MENU_DELETE', summary: { appCode: app.appCode, menuCode: m.code, reason } });
          window.render(); window.showToast('页面已删除');
        }
      });
      return;
    }

    const editAct = e.target.closest('[data-cat-edit-act]');
    if (editAct) {
      const [mid, aid] = editAct.getAttribute('data-cat-edit-act').split(':');
      const m = app.menus.find(x => x.id === mid), a = m?.actions.find(x => x.id === aid);
      if (m && a) openActionModal(m, a);
      return;
    }

    const delAct = e.target.closest('[data-cat-del-act]');
    if (delAct) {
      const [mid, aid] = delAct.getAttribute('data-cat-del-act').split(':');
      const m = app.menus.find(x => x.id === mid), a = m?.actions.find(x => x.id === aid);
      if (!m || !a) return;
      m.actions = m.actions.filter(x => x.id !== aid);
      Object.values(S.grantsByRole).forEach(g => delete g.actions[aid]);
      window.DIR_HELPERS.recordOpLog({ biz: 'IAM_CATALOG', action: 'CATALOG_ACTION_DELETE', summary: { appCode: app.appCode, menuCode: m.code, actionCode: a.code } });
      window.render(); window.showToast(`按钮「${a.name}」已删除`);
      return;
    }

    const editFld = e.target.closest('[data-cat-edit-fld]');
    if (editFld) {
      const [mid, fid] = editFld.getAttribute('data-cat-edit-fld').split(':');
      const m = app.menus.find(x => x.id === mid), f = m?.fields.find(x => x.id === fid);
      if (m && f) openFieldModal(m, f);
      return;
    }

    const delFld = e.target.closest('[data-cat-del-fld]');
    if (delFld) {
      const [mid, fid] = delFld.getAttribute('data-cat-del-fld').split(':');
      const m = app.menus.find(x => x.id === mid), f = m?.fields.find(x => x.id === fid);
      if (!m || !f) return;
      m.fields = m.fields.filter(x => x.id !== fid);
      Object.values(S.grantsByRole).forEach(g => delete g.fields[fid]);
      window.DIR_HELPERS.recordOpLog({ biz: 'IAM_CATALOG', action: 'CATALOG_FIELD_DELETE', summary: { appCode: app.appCode, menuCode: m.code, fieldKey: f.key } });
      window.render(); window.showToast(`字段「${f.name}」已删除`);
    }
  });
};
