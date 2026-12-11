// ============================================================================
// 天权 (Tianquan) 角色管理、权限配置弹窗、租户应用开通联动与资源目录模块
// 核心业务规则：
// 1. 业务表无 region_id：DataScope 选「监管区划」或「自定义(含区划)」时，先展开有权限的区划(含下级)，
//    再反查绑定这些区划的组织 (org.regionId)，最终对业务表统一编译为 org_id / dept_id 条件！
// 2. 租户购买/开通应用联动：租户买了某业务应用，才可见对应的预置「XXX应用管理员」角色，
//    且在自定义角色「配置权限」弹窗中才可划分该应用的菜单/动作/字段权限；退订应用自动级联清理。
// 3. 底层数据库角色/角色组采用 tenant_id (-1 平台系统级 / 0 系统预置模板 / >0 租户自定义)，
//    前端界面统一呈现清晰产品语义（「平台系统」「系统预置」「自定义」），去除反直觉的会话手动激活列。
// ============================================================================

window.RBAC_STORE = {
  scopeOptions: [
    { value: 'ALL', label: '不限制（本租户全部）' },
    { value: 'ORG', label: '本组织' },
    { value: 'ORG_AND_SUB', label: '本组织及下级' },
    { value: 'DEPT', label: '本部门' },
    { value: 'DEPT_AND_SUB', label: '本部门及下级' },
    { value: 'SELF', label: '仅本人' },
    { value: 'REGION', label: '按监管区划（自动关联组织）' },
    { value: 'CUSTOM', label: '自定义（指定部门 / 区划）' }
  ],
  fieldAccessOptions: [
    { value: 'HIDDEN', label: '不可见' },
    { value: 'MASKED', label: '脱敏可见' },
    { value: 'READONLY', label: '明文只读' },
    { value: 'WRITABLE', label: '明文可写' }
  ],
  fieldAccessRank: { HIDDEN: 0, MASKED: 1, READONLY: 2, WRITABLE: 3 },

  // 角色组 (底层 tenantId: -1 | 0 | 'test1' | 'test2')
  roleGroups: [
    { id: 'rg-sys', tenantId: -1, code: 'SYS_CORE', name: '平台系统组', note: '仅平台控制面可见' },
    { id: 'rg-builtin', tenantId: 0, code: 'BUILTIN_PRESET', name: '系统预置组', note: '随已开通应用自动提供的预置角色' },
    { id: 'rg-t1-biz', tenantId: 'test1', code: 'T1_BIZ', name: '人事与财务组', note: 'test1 企业自定义角色组' },
    { id: 'rg-t2-biz', tenantId: 'test2', code: 'T2_BIZ', name: '业务运营组', note: 'test2 企业自定义角色组' }
  ],

  // 角色表：appCode 关联所属应用；tenantId = 0 的应用管理员仅在租户已购买该 appCode 时对该租户可见！
  roles: [
    {
      id: 'role-sys', tenantId: -1, code: 'SYSTEM_SUPER_ADMIN', name: '系统超级管理员', groupId: 'rg-sys',
      appCode: 'ALL', status: '已启用',
      parentCodes: ['TIANQUAN_ADMIN', 'TIANXUAN_ADMIN', 'TIANSHU_ADMIN', 'HR_APP_ADMIN', 'EXPENSE_APP_ADMIN', 'CRM_APP_ADMIN'],
      mutexCodes: ['AUDIT_READONLY'],
      note: '拥有全平台所有应用最高治理权限（对普通企业租户完全不可见）'
    },
    {
      id: 'role-tenant-adm', tenantId: 0, code: 'TENANT_ADMIN', name: '租户管理员', groupId: 'rg-builtin',
      appCode: 'tianquan', isTenantRootAdmin: true, status: '已启用',
      parentCodes: [], mutexCodes: [],
      note: '企业租户基础管理角色（管理本企业组织架构、职员、用户与角色分配），在 control 修改对全体租户生效'
    },
    {
      id: 'role-hr-adm', tenantId: 0, code: 'HR_APP_ADMIN', name: 'HR 应用管理员', groupId: 'rg-builtin',
      appCode: 'hr', isAppAdmin: true, status: '已启用',
      parentCodes: [], mutexCodes: [],
      note: '购买「HR 人力资源」应用后自动开放，拥有 HR 应用全部模块权限'
    },
    {
      id: 'role-exp-adm', tenantId: 0, code: 'EXPENSE_APP_ADMIN', name: '费控报销应用管理员', groupId: 'rg-builtin',
      appCode: 'expense', isAppAdmin: true, status: '已启用',
      parentCodes: [], mutexCodes: [],
      note: '购买「费控报销」应用后自动开放，拥有报销单据与预算控制全部权限'
    },
    {
      id: 'role-crm-adm', tenantId: 0, code: 'CRM_APP_ADMIN', name: 'CRM 应用管理员', groupId: 'rg-builtin',
      appCode: 'crm', isAppAdmin: true, status: '已启用',
      parentCodes: [], mutexCodes: [],
      note: '购买「CRM 客户管理」应用后自动开放（未购买租户不可见）'
    },
    {
      id: 'role-tq-adm', tenantId: 0, code: 'TIANQUAN_ADMIN', name: '天权平台管理员', groupId: 'rg-sys',
      appCode: 'tianquan', isPlatformAdmin: true, status: '已启用',
      parentCodes: [], mutexCodes: [], note: '平台级天权全量治理（含租户管理与应用目录）'
    },
    {
      id: 'role-tx-adm', tenantId: 0, code: 'TIANXUAN_ADMIN', name: '天璇应用管理员', groupId: 'rg-sys',
      appCode: 'tianxuan', isPlatformAdmin: true, status: '已启用',
      parentCodes: [], mutexCodes: [], note: '紫微平台运行治理管理员'
    },
    {
      id: 'role-ts-adm', tenantId: 0, code: 'TIANSHU_ADMIN', name: '天枢应用管理员', groupId: 'rg-sys',
      appCode: 'tianshu', isPlatformAdmin: true, status: '已启用',
      parentCodes: [], mutexCodes: [], note: '紫微平台配置中心管理员'
    },
    {
      id: 'role-audit', tenantId: 0, code: 'AUDIT_READONLY', name: '合规审计员', groupId: 'rg-builtin',
      appCode: 'tianquan', status: '已启用',
      parentCodes: [], mutexCodes: ['SYSTEM_SUPER_ADMIN'],
      note: '预置只读审计角色，仅可查看操作日志'
    },
    {
      id: 'role-t1-hr', tenantId: 'test1', code: 'T1_EAST_HR', name: '华东人事专员', groupId: 'rg-t1-biz',
      appCode: 'hr', status: '已启用',
      parentCodes: [], mutexCodes: [],
      note: '管理华东区（上海市区划关联组织）的职员档案与入离职办理'
    },
    {
      id: 'role-t1-exp', tenantId: 'test1', code: 'T1_DEPT_APPROVER', name: '部门报销审核员', groupId: 'rg-t1-biz',
      appCode: 'expense', status: '已启用',
      parentCodes: [], mutexCodes: [],
      note: '审核本部门及下级部门提交的费用报销单'
    },
    {
      id: 'role-t2-exp', tenantId: 'test2', code: 'T2_EXP_CLERK', name: 'test2 费用专员', groupId: 'rg-t2-biz',
      appCode: 'expense', status: '已启用',
      parentCodes: [], mutexCodes: [],
      note: 'test2 企业自定义角色（在 test1 下完全隔离不可见）'
    }
  ],

  // 应用与资源目录：
  // category: 'TENANT_BASE'（租户默认具备的基础IAM） | 'TENANT_PAID'（需在租户管理中开通购买的业务应用） | 'PLATFORM_ONLY'（紫微平台治理应用，仅 control 可用）
  resourceApps: [
    {
      appCode: 'tianquan', appName: '天权 · 组织与身份', category: 'TENANT_BASE',
      menus: [
        {
          id: 'm-tq-staffs', group: '目录', code: 'tianquan.menu.staffs', name: '职员管理', route: '/iam/staffs',
          actions: [
            { id: 'a-stf-list', code: 'staff:list', name: '查询职员列表', followMenu: true },
            { id: 'a-stf-create', code: 'staff:create', name: '新增职员', followMenu: false },
            { id: 'a-stf-edit', code: 'staff:edit', name: '编辑职员档案', followMenu: false },
            { id: 'a-stf-bind', code: 'staff:role:assign', name: '分配职员角色', followMenu: false },
            { id: 'a-stf-archive', code: 'staff:archive', name: '停用 / 离职归档', followMenu: false }
          ],
          fields: [
            { id: 'f-stf-empno', key: 'staff.empNo', name: '工号', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-stf-work', key: 'staff.workExperiences', name: '就业经历与附件', sensitive: true, defaultAccess: 'MASKED' },
            { id: 'f-stf-edu', key: 'staff.educationExperiences', name: '学习经历与附件', sensitive: true, defaultAccess: 'MASKED' },
            { id: 'f-stf-resume', key: 'staff.resumes', name: '个人简历附件', sensitive: true, defaultAccess: 'HIDDEN' }
          ]
        },
        {
          id: 'm-tq-users', group: '目录', code: 'tianquan.menu.users', name: '用户基础信息', route: '/iam/users',
          actions: [
            { id: 'a-usr-list', code: 'user:list', name: '查询用户', followMenu: true },
            { id: 'a-usr-edit', code: 'user:edit', name: '维护用户与证件', followMenu: false }
          ],
          fields: [
            { id: 'f-usr-mobile', key: 'user.mobile', name: '手机号', sensitive: true, defaultAccess: 'MASKED' },
            { id: 'f-usr-idcard', key: 'user.idCards', name: '身份证号及照片', sensitive: true, defaultAccess: 'HIDDEN' },
            { id: 'f-usr-passport', key: 'user.passports', name: '护照号及照片', sensitive: true, defaultAccess: 'HIDDEN' },
            { id: 'f-usr-license', key: 'user.driverLicenses', name: '驾照及照片', sensitive: true, defaultAccess: 'HIDDEN' },
            { id: 'f-usr-bank', key: 'user.bankCards', name: '银行卡号及照片', sensitive: true, defaultAccess: 'HIDDEN' }
          ]
        },
        {
          id: 'm-tq-orgs', group: '目录', code: 'tianquan.menu.orgs', name: '组织 / 部门 / 岗位 / 区划', route: '/iam/organizations',
          actions: [
            { id: 'a-org-list', code: 'org:list', name: '查询组织架构', followMenu: true },
            { id: 'a-org-write', code: 'org:write', name: '维护组织 / 部门 / 岗位', followMenu: false },
            { id: 'a-reg-write', code: 'region:write', name: '维护监管区划与层级', followMenu: false }
          ],
          fields: []
        },
        {
          id: 'm-tq-roles', group: '授权', code: 'tianquan.menu.roles', name: '角色与权限管理', route: '/iam/roles',
          actions: [
            { id: 'a-role-list', code: 'role:list', name: '查看角色列表', followMenu: true },
            { id: 'a-role-grant', code: 'role:grant', name: '新建角色与划分权限', followMenu: false }
          ],
          fields: []
        },
        {
          id: 'm-tq-oplogs', group: '诊断', code: 'tianquan.menu.oplogs', name: '操作日志', route: '/iam/diagnostics/operation-logs',
          actions: [{ id: 'a-oplog-read', code: 'oplog:read', name: '查询操作日志', followMenu: true }],
          fields: []
        }
      ]
    },
    {
      appCode: 'hr', appName: 'HR · 人力资源系统', category: 'TENANT_PAID',
      menus: [
        {
          id: 'm-hr-onboard', group: '人事业务', code: 'hr.menu.onboarding', name: '入转调离管理', route: '/hr/onboarding',
          actions: [
            { id: 'a-hr-ob-list', code: 'hr:onboard:list', name: '查看入离职单据', followMenu: true },
            { id: 'a-hr-ob-approve', code: 'hr:onboard:approve', name: '审批入转调离', followMenu: false }
          ],
          fields: [{ id: 'f-hr-salary', key: 'hr.offerSalary', name: '定薪金额', sensitive: true, defaultAccess: 'HIDDEN' }]
        },
        {
          id: 'm-hr-contract', group: '人事业务', code: 'hr.menu.contracts', name: '劳动合同档案', route: '/hr/contracts',
          actions: [
            { id: 'a-hr-ct-list', code: 'hr:contract:list', name: '查看劳动合同', followMenu: true },
            { id: 'a-hr-ct-sign', code: 'hr:contract:sign', name: '发起续签 / 变更', followMenu: false }
          ],
          fields: []
        }
      ]
    },
    {
      appCode: 'expense', appName: '费控 · 报销管理系统', category: 'TENANT_PAID',
      menus: [
        {
          id: 'm-exp-claims', group: '费用报销', code: 'expense.menu.claims', name: '报销单管理', route: '/expenses',
          actions: [
            { id: 'a-exp-list', code: 'expense:list', name: '查询报销单', followMenu: true },
            { id: 'a-exp-submit', code: 'expense:submit', name: '提交报销单', followMenu: false },
            { id: 'a-exp-approve', code: 'expense:approve', name: '审批报销单', followMenu: false }
          ],
          fields: [{ id: 'f-exp-account', key: 'expense.payBankCard', name: '收款银行卡号', sensitive: true, defaultAccess: 'MASKED' }]
        }
      ]
    },
    {
      appCode: 'crm', appName: 'CRM · 客户管理系统', category: 'TENANT_PAID',
      menus: [
        {
          id: 'm-crm-cust', group: '客户经营', code: 'crm.menu.customers', name: '客户公海与线索', route: '/crm/customers',
          actions: [
            { id: 'a-crm-list', code: 'crm:customer:list', name: '查询客户线索', followMenu: true },
            { id: 'a-crm-assign', code: 'crm:customer:assign', name: '分配跟进人', followMenu: false }
          ],
          fields: [{ id: 'f-crm-phone', key: 'crm.contactPhone', name: '客户决策人电话', sensitive: true, defaultAccess: 'MASKED' }]
        }
      ]
    },
    {
      appCode: 'tianshu', appName: '天枢 · 配置中心', category: 'PLATFORM_ONLY',
      menus: [
        {
          id: 'm-ts-reg', group: '运行态', code: 'tianshu.menu.registry', name: '服务注册中心', route: '/registry',
          actions: [{ id: 'a-ts-reg-read', code: 'tianshu:registry:read', name: '查看服务与实例', followMenu: true }],
          fields: []
        },
        {
          id: 'm-ts-cfg', group: '配置管理', code: 'tianshu.menu.configs', name: '配置项管理', route: '/configs',
          actions: [
            { id: 'a-ts-cfg-read', code: 'tianshu:config:read', name: '查询配置项', followMenu: true },
            { id: 'a-ts-cfg-pub', code: 'tianshu:config:publish', name: '发布配置项', followMenu: false }
          ],
          fields: [{ id: 'f-ts-val', key: 'config.secretValue', name: '加密配置值', sensitive: true, defaultAccess: 'MASKED' }]
        }
      ]
    },
    {
      appCode: 'tianxuan', appName: '天璇 · 运行治理', category: 'PLATFORM_ONLY',
      menus: [
        {
          id: 'm-tx-dtp', group: '运行治理', code: 'tianxuan.menu.dtp', name: '动态线程池工作台', route: '/dtp',
          actions: [
            { id: 'a-tx-read', code: 'tianxuan:dtp:read', name: '查看运行指标', followMenu: true },
            { id: 'a-tx-tune', code: 'tianxuan:dtp:tune', name: '动态调参与告警配置', followMenu: false }
          ],
          fields: []
        }
      ]
    }
  ],

  grantsByRole: {
    TIANQUAN_ADMIN: {
      menus: ['m-tq-staffs', 'm-tq-users', 'm-tq-orgs', 'm-tq-roles', 'm-tq-oplogs'],
      actions: {
        'a-stf-list': { scope: 'ALL', targets: [] }, 'a-stf-create': { scope: 'ALL', targets: [] },
        'a-stf-edit': { scope: 'ALL', targets: [] }, 'a-stf-bind': { scope: 'ALL', targets: [] },
        'a-stf-archive': { scope: 'ALL', targets: [] },
        'a-usr-list': { scope: 'ALL', targets: [] }, 'a-usr-edit': { scope: 'ALL', targets: [] },
        'a-org-list': { scope: 'ALL', targets: [] }, 'a-org-write': { scope: 'ALL', targets: [] }, 'a-reg-write': { scope: 'ALL', targets: [] },
        'a-role-list': { scope: 'ALL', targets: [] }, 'a-role-grant': { scope: 'ALL', targets: [] },
        'a-oplog-read': { scope: 'ALL', targets: [] }
      },
      fields: { 'f-stf-empno': 'READONLY', 'f-stf-work': 'WRITABLE', 'f-stf-edu': 'WRITABLE', 'f-stf-resume': 'WRITABLE', 'f-usr-mobile': 'WRITABLE', 'f-usr-idcard': 'WRITABLE', 'f-usr-passport': 'WRITABLE', 'f-usr-license': 'WRITABLE', 'f-usr-bank': 'WRITABLE' }
    },
    TENANT_ADMIN: {
      menus: ['m-tq-staffs', 'm-tq-users', 'm-tq-orgs', 'm-tq-roles', 'm-tq-oplogs'],
      actions: {
        'a-stf-list': { scope: 'ALL', targets: [] }, 'a-stf-create': { scope: 'ALL', targets: [] },
        'a-stf-edit': { scope: 'ALL', targets: [] }, 'a-stf-bind': { scope: 'ALL', targets: [] },
        'a-stf-archive': { scope: 'ALL', targets: [] },
        'a-usr-list': { scope: 'ALL', targets: [] }, 'a-usr-edit': { scope: 'ALL', targets: [] },
        'a-org-list': { scope: 'ALL', targets: [] }, 'a-org-write': { scope: 'ALL', targets: [] }, 'a-reg-write': { scope: 'ALL', targets: [] },
        'a-role-list': { scope: 'ALL', targets: [] }, 'a-role-grant': { scope: 'ALL', targets: [] },
        'a-oplog-read': { scope: 'ALL', targets: [] }
      },
      fields: { 'f-stf-empno': 'READONLY', 'f-stf-work': 'WRITABLE', 'f-stf-edu': 'WRITABLE', 'f-stf-resume': 'WRITABLE', 'f-usr-mobile': 'READONLY', 'f-usr-idcard': 'MASKED', 'f-usr-bank': 'READONLY' }
    },
    HR_APP_ADMIN: {
      menus: ['m-hr-onboard', 'm-hr-contract'],
      actions: {
        'a-hr-ob-list': { scope: 'ALL', targets: [] }, 'a-hr-ob-approve': { scope: 'ALL', targets: [] },
        'a-hr-ct-list': { scope: 'ALL', targets: [] }, 'a-hr-ct-sign': { scope: 'ALL', targets: [] }
      },
      fields: { 'f-hr-salary': 'WRITABLE' }
    },
    EXPENSE_APP_ADMIN: {
      menus: ['m-exp-claims'],
      actions: { 'a-exp-list': { scope: 'ALL', targets: [] }, 'a-exp-submit': { scope: 'ALL', targets: [] }, 'a-exp-approve': { scope: 'ALL', targets: [] } },
      fields: { 'f-exp-account': 'READONLY' }
    },
    CRM_APP_ADMIN: {
      menus: ['m-crm-cust'],
      actions: { 'a-crm-list': { scope: 'ALL', targets: [] }, 'a-crm-assign': { scope: 'ALL', targets: [] } },
      fields: { 'f-crm-phone': 'WRITABLE' }
    },
    T1_EAST_HR: {
      menus: ['m-tq-staffs', 'm-hr-onboard'],
      actions: {
        'a-stf-list': { scope: 'REGION', targets: [{ type: 'REGION', id: 'reg-1', includeSub: true }] },
        'a-stf-edit': { scope: 'REGION', targets: [{ type: 'REGION', id: 'reg-1', includeSub: true }] },
        'a-hr-ob-list': { scope: 'REGION', targets: [{ type: 'REGION', id: 'reg-1', includeSub: true }] }
      },
      fields: { 'f-stf-work': 'WRITABLE', 'f-stf-resume': 'READONLY', 'f-hr-salary': 'MASKED' }
    },
    T1_DEPT_APPROVER: {
      menus: ['m-exp-claims'],
      actions: {
        'a-exp-list': { scope: 'DEPT_AND_SUB', targets: [] },
        'a-exp-approve': { scope: 'DEPT_AND_SUB', targets: [] }
      },
      fields: { 'f-exp-account': 'MASKED' }
    },
    T2_EXP_CLERK: {
      menus: ['m-exp-claims'],
      actions: { 'a-exp-list': { scope: 'SELF', targets: [] }, 'a-exp-submit': { scope: 'SELF', targets: [] } },
      fields: {}
    },
    TIANXUAN_ADMIN: { menus: ['m-tx-dtp'], actions: { 'a-tx-read': { scope: 'ALL', targets: [] }, 'a-tx-tune': { scope: 'ALL', targets: [] } }, fields: {} },
    TIANSHU_ADMIN: { menus: ['m-ts-reg', 'm-ts-cfg'], actions: { 'a-ts-reg-read': { scope: 'ALL', targets: [] }, 'a-ts-cfg-read': { scope: 'ALL', targets: [] }, 'a-ts-cfg-pub': { scope: 'ALL', targets: [] } }, fields: { 'f-ts-val': 'WRITABLE' } },
    AUDIT_READONLY: { menus: ['m-tq-oplogs'], actions: { 'a-oplog-read': { scope: 'ALL', targets: [] } }, fields: {} },
    SYSTEM_SUPER_ADMIN: { menus: [], actions: {}, fields: {} }
  },

  ui: {
    roles: { selectedGroupId: '', name: '', code: '', roleOrigin: '', status: '' },
    grantModal: { open: false, roleCode: null, appCode: 'tianquan', activeMenuId: null, activeTab: 'actions', draft: null },
    catalog: { appCode: 'tianquan' }
  }
};

window.RBAC_HELPERS = {
  sessionMode() { return window.getProtoRole?.() || 'super'; }, // 'super' | 'test1' | 'test2'
  isSuperSession() { return this.sessionMode() === 'super'; },
  currentTenantCode() { const m = this.sessionMode(); return m === 'super' ? 'control' : m; },

  // 查询某租户已开通/购买的应用编码集合（tianquan 基础目录默认包含）
  subscribedAppCodes(tenantCode = this.currentTenantCode()) {
    if (tenantCode === 'control') return new Set(window.RBAC_STORE.resourceApps.map(a => a.appCode));
    const t = window.DIR_STORE.tenants.find(x => x.code === tenantCode);
    return new Set(['tianquan', ...(t?.subscribedApps || [])]);
  },

  // 当前会话在「配置权限」弹窗中可看到/划分权限的应用列表
  availableAppsForSession() {
    if (this.isSuperSession()) return window.RBAC_STORE.resourceApps;
    const sub = this.subscribedAppCodes();
    return window.RBAC_STORE.resourceApps.filter(a => a.category !== 'PLATFORM_ONLY' && sub.has(a.appCode));
  },

  // 角色组可见性
  isGroupVisible(g) {
    if (this.isSuperSession()) return g.tenantId === -1 || g.tenantId === 0 || g.tenantId === 'test1';
    return g.tenantId === 0 || g.tenantId === this.currentTenantCode();
  },

  // 角色可见性（与租户已购买应用严格联动！）
  isRoleVisible(r) {
    if (this.isSuperSession()) return true;
    if (r.tenantId === -1 || r.isPlatformAdmin) return false;
    const sub = this.subscribedAppCodes();
    if (r.tenantId === 0) {
      // 系统预置角色：仅当租户已购买该角色所属应用时才可见！（没买 HR 就看不到 HR 应用管理员）
      return sub.has(r.appCode);
    }
    return r.tenantId === this.currentTenantCode();
  },

  canEditRole(r) {
    if (this.isSuperSession()) return true;
    return r.tenantId === this.currentTenantCode();
  },

  // 产品化友好标签（不暴露 -1 / 0 等内部数据库数值）
  roleOriginTag(r) {
    if (r.tenantId === -1 || r.isPlatformAdmin) return '<span class="ant-tag ant-tag-error">平台治理</span>';
    if (r.tenantId === 0) return '<span class="ant-tag ant-tag-processing">系统预置</span>';
    return `<span class="ant-tag ant-tag-success">企业自定义 (${r.tenantId})</span>`;
  },

  appName(appCode) {
    if (appCode === 'ALL') return '全平台';
    return window.RBAC_STORE.resourceApps.find(a => a.appCode === appCode)?.appName.split(' · ')[0] || appCode;
  },
  scopeLabel(v) { return window.RBAC_STORE.scopeOptions.find(s => s.value === v)?.label || v || '不限制（本租户全部）'; },
  accessLabel(v) { return window.RBAC_STORE.fieldAccessOptions.find(a => a.value === v)?.label || v || '不可见'; },
  groupName(id) { return window.RBAC_STORE.roleGroups.find(g => g.id === id)?.name || '—'; },
  roleByCode(code) { return window.RBAC_STORE.roles.find(r => r.code === code) || null; },

  // 展开区划 ID（含下级区划） -> 查找关联这些区划的组织 (org.regionId)，实现业务表零 region_id！
  descendantRegionIds(regId, includeSub = true) {
    const set = new Set([regId]);
    if (!includeSub) return set;
    let added = true;
    while (added) {
      added = false;
      for (const r of window.DIR_STORE.regions) {
        if (r.parentId && set.has(r.parentId) && !set.has(r.id)) { set.add(r.id); added = true; }
      }
    }
    return set;
  },
  orgsMatchedByRegionTargets(regionTargets) {
    const allRegIds = new Set();
    (regionTargets || []).filter(t => t.type === 'REGION').forEach(t => {
      this.descendantRegionIds(t.id, t.includeSub !== false).forEach(id => allRegIds.add(id));
    });
    return window.DIR_STORE.orgs.filter(o => o.regionId && allRegIds.has(o.regionId));
  },

  ancestorRoles(roleCode, visited = new Set()) {
    const r = this.roleByCode(roleCode);
    if (!r) return [];
    const out = [];
    for (const pCode of (r.parentCodes || [])) {
      if (visited.has(pCode) || pCode === roleCode) continue;
      visited.add(pCode);
      const pr = this.roleByCode(pCode);
      if (pr) { out.push(pr); out.push(...this.ancestorRoles(pCode, visited)); }
    }
    return out;
  },
  wouldCycle(roleCode, candidateParentCode) {
    if (roleCode === candidateParentCode) return true;
    return this.ancestorRoles(candidateParentCode).some(r => r.code === roleCode);
  },
  inheritedSources(roleCode) {
    const ancestors = this.ancestorRoles(roleCode);
    const menus = new Map(), actions = new Map(), fields = new Map();
    for (const anc of ancestors) {
      const g = window.RBAC_STORE.grantsByRole[anc.code];
      if (!g) continue;
      for (const m of (g.menus || [])) { if (!menus.has(m)) menus.set(m, []); menus.get(m).push(anc.name); }
      for (const [aid, cfg] of Object.entries(g.actions || {})) { if (!actions.has(aid)) actions.set(aid, []); actions.get(aid).push({ roleName: anc.name, ...cfg }); }
      for (const [fid, acc] of Object.entries(g.fields || {})) { if (!fields.has(fid)) fields.set(fid, []); fields.get(fid).push({ roleName: anc.name, access: acc }); }
    }
    return { menus, actions, fields };
  },
  ensureGrant(roleCode) {
    if (!window.RBAC_STORE.grantsByRole[roleCode]) window.RBAC_STORE.grantsByRole[roleCode] = { menus: [], actions: {}, fields: {} };
    return window.RBAC_STORE.grantsByRole[roleCode];
  },
  cloneGrant(g) {
    return {
      menus: [...(g.menus || [])],
      actions: Object.fromEntries(Object.entries(g.actions || {}).map(([k, v]) => [k, { scope: v.scope || 'ALL', targets: (v.targets || []).map(t => ({ ...t })) }])),
      fields: { ...(g.fields || {}) }
    };
  },

  // 计算租户或自定义角色的「合并权限天花板」：
  // 某租户的天花板 = TENANT_ADMIN（天权基础权限） ∪ 该租户已购买应用的各 APP_ADMIN 模板权限！
  ceilingForTenant(tenantCode) {
    const sub = this.subscribedAppCodes(tenantCode);
    const rank = window.RBAC_STORE.fieldAccessRank;
    const merged = { menus: new Set(), actions: {}, fields: {} };
    const templateRoles = window.RBAC_STORE.roles.filter(r => r.tenantId === 0 && !r.isPlatformAdmin && sub.has(r.appCode));
    for (const tr of templateRoles) {
      const g = this.ensureGrant(tr.code);
      (g.menus || []).forEach(m => merged.menus.add(m));
      for (const [aid, cfg] of Object.entries(g.actions || {})) merged.actions[aid] = cfg;
      for (const [fid, acc] of Object.entries(g.fields || {})) {
        if (!merged.fields[fid] || (rank[acc] ?? 0) > (rank[merged.fields[fid]] ?? 0)) merged.fields[fid] = acc;
      }
    }
    return { menus: [...merged.menus], actions: merged.actions, fields: merged.fields };
  },
  ceilingForRole(role) {
    if (!role) return null;
    if (typeof role.tenantId === 'string') return this.ceilingForTenant(role.tenantId);
    if (role.code === 'TENANT_ADMIN') return this.ensureGrant('TIANQUAN_ADMIN');
    return null;
  },

  // 级联裁剪（修改预置角色模板 或 变更租户开通应用后调用）
  cascadePruneAllTenants() {
    const rank = window.RBAC_STORE.fieldAccessRank;
    const affected = [];
    // 1. 先保证 TENANT_ADMIN 不超过 TIANQUAN_ADMIN
    const tqCeil = this.ensureGrant('TIANQUAN_ADMIN');
    const taGrant = this.ensureGrant('TENANT_ADMIN');
    taGrant.menus = taGrant.menus.filter(m => tqCeil.menus.includes(m));
    Object.keys(taGrant.actions).forEach(aid => { if (!tqCeil.actions[aid]) delete taGrant.actions[aid]; });

    // 2. 裁剪每个租户下的自定义角色 + 清理职员身上已退订应用的预置管理员角色
    window.DIR_STORE.tenants.filter(t => t.code !== 'control').forEach(t => {
      const ceil = this.ceilingForTenant(t.code);
      const ceilMenus = new Set(ceil.menus);
      const sub = this.subscribedAppCodes(t.code);
      window.RBAC_STORE.roles.filter(r => r.tenantId === t.code).forEach(r => {
        const g = this.ensureGrant(r.code);
        let touched = false;
        const nextM = g.menus.filter(m => ceilMenus.has(m));
        if (nextM.length !== g.menus.length) { g.menus = nextM; touched = true; }
        for (const aid of Object.keys(g.actions)) if (!ceil.actions[aid]) { delete g.actions[aid]; touched = true; }
        for (const [fid, acc] of Object.entries(g.fields)) {
          const maxAcc = ceil.fields[fid] || 'HIDDEN';
          if ((rank[acc] ?? 0) > (rank[maxAcc] ?? 0)) {
            if (maxAcc === 'HIDDEN') delete g.fields[fid]; else g.fields[fid] = maxAcc;
            touched = true;
          }
        }
        if (touched) affected.push(r.name);
      });
      // 若退订了某应用，移除该租户职员绑定的该应用预置角色
      window.DIR_STORE.staffs.filter(st => st.tenantId === t.code || t.code === 'test1').forEach(st => {
        st.roles = (st.roles || []).filter(rc => {
          const roleObj = this.roleByCode(rc);
          if (!roleObj || roleObj.tenantId !== 0 || roleObj.isPlatformAdmin) return true;
          return sub.has(roleObj.appCode);
        });
      });
    });
    return affected;
  },

  formatTargets(targets) {
    if (!targets || targets.length === 0) return '未选择范围';
    return targets.map(t => {
      const name = t.type === 'DEPT' ? window.DIR_HELPERS.deptName(t.id) : window.DIR_HELPERS.regionName(t.id);
      return `${t.type === 'DEPT' ? '部门' : '区划'}:${name}${t.includeSub ? '(含下级)' : ''}`;
    }).join('；');
  },

  // 二层弹窗 #scope-modal（实时展示「所选区划 → 关联组织 org_id」解析预览！）
  openScopeDialog({ title, scope, targets, onConfirm }) {
    const isCustom = scope === 'CUSTOM';
    let selected = (targets || []).map(t => ({ ...t }));
    const S = window.DIR_STORE, H = window.DIR_HELPERS, RH = this;
    const modal = document.getElementById('scope-modal');
    const titleEl = document.getElementById('scope-modal-title');
    const bodyEl = document.getElementById('scope-modal-body');
    if (!modal || !bodyEl) return;
    titleEl.textContent = title;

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
        return `
          <div style="padding-left:${depth * 14}px;margin:4px 0;">
            <label class="checkbox-item" style="font-weight:600;">
              <input type="checkbox" data-sc2-org="${on.record.id}" ${allChecked ? 'checked' : ''} ${allIds.length === 0 ? 'disabled' : ''} />
              <span>🏢 ${on.record.name}（全选部门）</span>
            </label>
          </div>
          ${ownDepts.map(dn => `
            <div style="padding-left:${(depth + 1 + dn.depth) * 16}px;margin:3px 0;">
              <label class="checkbox-item">
                <input type="checkbox" data-sc2-dept="${dn.record.id}" ${deptSel.has(dn.record.id) ? 'checked' : ''} />
                <span>📁 ${dn.record.name} <span class="mono" style="color:#64748B;">${dn.record.code}</span></span>
              </label>
            </div>
          `).join('')}
          ${renderDeptTree(on.children, depth + 1)}
        `;
      }).join('');

      bodyEl.innerHTML = `
        <div style="display:grid;grid-template-columns:${isCustom ? '1fr 1fr' : '1fr'};gap:12px;">
          ${isCustom ? `
            <div class="list-editor">
              <div style="font-weight:600;font-size:13px;">组织 / 部门树（已选 ${deptSel.size} 项）</div>
              <div style="max-height:220px;overflow-y:auto;">${renderDeptTree(orgTree)}</div>
            </div>
          ` : ''}
          <div class="list-editor">
            <div style="font-weight:600;font-size:13px;">监管区划树（已选 ${regSel.size} 项 → 自动查找关联组织）</div>
            <div style="max-height:220px;overflow-y:auto;">
              ${regTree.map(rn => `
                <div style="padding-left:${rn.depth * 16}px;margin:3px 0;">
                  <label class="checkbox-item">
                    <input type="checkbox" data-sc2-reg="${rn.record.id}" ${regSel.has(rn.record.id) ? 'checked' : ''} />
                    <span>📍 ${rn.record.name} <span class="mono" style="color:#64748B;">${rn.record.code}</span></span>
                  </label>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
        <div class="list-editor" style="margin-top:6px;">
          <div style="font-weight:600;font-size:12px;color:#64748B;">已选目标（点击切换「含下级 / 仅本级」，点击 × 移除）：</div>
          <div class="att-chips">
            ${selected.length === 0 ? '<span style="font-size:12px;color:#94A3B8;">暂未选择</span>' : selected.map((t, i) => `
              <span class="att-chip">
                <button type="button" style="border:0;background:transparent;cursor:pointer;color:#18253C;font-size:12px;" data-sc2-sub="${i}">
                  ${t.type === 'DEPT' ? '部门' : '区划'}：${t.type === 'DEPT' ? H.deptName(t.id) : H.regionName(t.id)} <strong>${t.includeSub ? '[含下级✓]' : '[仅本级]'}</strong>
                </button>
                <button type="button" style="border:0;background:transparent;cursor:pointer;color:#CF1322;font-weight:700;" data-sc2-rem="${i}">×</button>
              </span>
            `).join('')}
          </div>
          ${regSel.size > 0 ? `
            <div style="margin-top:4px;font-size:12px;color:#003EB3;background:#E6F4FF;padding:6px 10px;border-radius:6px;">
              区划 → 关联组织解析（业务表无需 region_id）：<strong>${matchedOrgs.length ? matchedOrgs.map(o => `${o.name} (${o.id})`).join('、') : '当前所选区划下暂无绑定组织'}</strong>
            </div>
          ` : ''}
        </div>
      `;

      bodyEl.querySelectorAll('[data-sc2-org]').forEach(cb => cb.addEventListener('change', () => {
        const ids = S.depts.filter(d => d.orgId === cb.getAttribute('data-sc2-org')).map(d => d.id);
        if (cb.checked) ids.forEach(id => { if (!selected.some(t => t.type === 'DEPT' && t.id === id)) selected.push({ type: 'DEPT', id, includeSub: true }); });
        else selected = selected.filter(t => !(t.type === 'DEPT' && ids.includes(t.id)));
        renderInner();
      }));
      bodyEl.querySelectorAll('[data-sc2-dept]').forEach(cb => cb.addEventListener('change', () => {
        const id = cb.getAttribute('data-sc2-dept');
        if (cb.checked) selected.push({ type: 'DEPT', id, includeSub: true });
        else selected = selected.filter(t => !(t.type === 'DEPT' && t.id === id));
        renderInner();
      }));
      bodyEl.querySelectorAll('[data-sc2-reg]').forEach(cb => cb.addEventListener('change', () => {
        const id = cb.getAttribute('data-sc2-reg');
        if (cb.checked) selected.push({ type: 'REGION', id, includeSub: true });
        else selected = selected.filter(t => !(t.type === 'REGION' && t.id === id));
        renderInner();
      }));
      bodyEl.querySelectorAll('[data-sc2-sub]').forEach(b => b.addEventListener('click', () => {
        const i = Number(b.getAttribute('data-sc2-sub'));
        selected[i].includeSub = !selected[i].includeSub;
        renderInner();
      }));
      bodyEl.querySelectorAll('[data-sc2-rem]').forEach(b => b.addEventListener('click', () => {
        selected.splice(Number(b.getAttribute('data-sc2-rem')), 1);
        renderInner();
      }));
    };

    renderInner();
    modal.classList.add('open');
    document.getElementById('btn-scope-close').onclick = () => modal.classList.remove('open');
    document.getElementById('btn-scope-cancel').onclick = () => modal.classList.remove('open');
    document.getElementById('btn-scope-ok').onclick = () => {
      if (selected.length === 0) { window.showToast('请至少选择一个部门或监管区划', true); return; }
      modal.classList.remove('open');
      onConfirm(selected);
    };
  },

  // 一级大弹窗 #grant-modal：配置权限
  openGrantModal(roleCode) {
    const S = window.RBAC_STORE, gm = S.ui.grantModal;
    const role = this.roleByCode(roleCode);
    if (!role) return;
    const availApps = this.availableAppsForSession();
    gm.open = true;
    gm.roleCode = roleCode;
    gm.appCode = availApps.some(a => a.appCode === role.appCode) ? role.appCode : availApps[0].appCode;
    gm.activeMenuId = null;
    gm.activeTab = 'actions';
    gm.draft = this.cloneGrant(this.ensureGrant(roleCode));
    this.renderGrantModalInner();
    document.getElementById('grant-modal')?.classList.add('open');
  },

  renderGrantModalInner() {
    const S = window.RBAC_STORE, H = this, gm = S.ui.grantModal;
    const role = H.roleByCode(gm.roleCode);
    if (!role || !gm.draft) return;
    const readonly = !H.canEditRole(role);
    const ceiling = H.ceilingForRole(role);
    const rank = S.fieldAccessRank;
    const inh = H.inheritedSources(role.code);
    const availApps = H.availableAppsForSession();
    const curApp = availApps.find(a => a.appCode === gm.appCode) || availApps[0];

    const visibleMenus = curApp.menus.filter(m => !ceiling || (ceiling.menus || []).includes(m.id));
    let activeMenu = visibleMenus.find(m => m.id === gm.activeMenuId) || visibleMenus[0];
    gm.activeMenuId = activeMenu?.id || null;

    document.getElementById('grant-modal-title').innerHTML =
      `${readonly ? '查看权限' : '配置权限'} · ${role.name} ${H.roleOriginTag(role)}`;

    const groups = new Map();
    visibleMenus.forEach(m => { if (!groups.has(m.group)) groups.set(m.group, []); groups.get(m.group).push(m); });

    const draftMenuSet = new Set(gm.draft.menus || []);
    const menuDirectOn = activeMenu && draftMenuSet.has(activeMenu.id);
    const menuInhFrom = activeMenu ? (inh.menus.get(activeMenu.id) || []) : [];
    const menuEffectiveOn = menuDirectOn || menuInhFrom.length > 0;

    let rightHtml = '';
    if (!activeMenu) {
      rightHtml = `<div class="ant-card"><div class="ant-card-body" style="color:#64748B;text-align:center;">该应用下暂无可用菜单</div></div>`;
    } else if (gm.activeTab === 'actions') {
      const visibleActions = activeMenu.actions.filter(a => !ceiling || Boolean(ceiling.actions?.[a.id]));
      rightHtml = `
        <div class="ant-table-wrap">
          <table class="ant-table">
            <thead><tr><th style="width:46px;">勾选</th><th>功能动作</th><th>数据范围 (DataScope)</th><th>指定范围明细</th></tr></thead>
            <tbody id="gm-actions-tbody">
              ${visibleActions.map(act => {
                const directCfg = gm.draft.actions?.[act.id];
                const inhList = inh.actions.get(act.id) || [];
                const checked = Boolean(directCfg) || inhList.length > 0;
                const curScope = directCfg?.scope || inhList[0]?.scope || 'ALL';
                const curTargets = directCfg?.targets || inhList[0]?.targets || [];
                const needPicker = curScope === 'REGION' || curScope === 'CUSTOM';
                const lockByInh = inhList.length > 0 && !directCfg;
                return `<tr>
                  <td><input type="checkbox" data-gm-act-cb="${act.id}" ${checked ? 'checked' : ''} ${readonly || !menuEffectiveOn || lockByInh ? 'disabled' : ''} /></td>
                  <td>
                    <strong>${act.name}</strong> <span class="mono" style="color:#64748B;margin-left:4px;">${act.code}</span>
                    ${inhList.length ? `<div style="margin-top:2px;"><span class="ant-tag ant-tag-processing">继承自：${inhList.map(x => x.roleName).join('、')}</span></div>` : ''}
                  </td>
                  <td>
                    ${checked ? `
                      <select class="ant-select ant-select-sm" data-gm-act-scope="${act.id}" ${readonly ? 'disabled' : ''}>
                        ${S.scopeOptions.map(o => `<option value="${o.value}" ${o.value === curScope ? 'selected' : ''}>${o.label}</option>`).join('')}
                      </select>
                    ` : '<span style="color:#94A3B8;font-size:12px;">未授权</span>'}
                  </td>
                  <td>
                    ${checked && needPicker ? `
                      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                        <span style="font-size:12px;color:#334155;">${H.formatTargets(curTargets)}</span>
                        ${!readonly ? `<button type="button" class="ant-btn ant-btn-sm ant-btn-primary" data-gm-act-pick="${act.id}">配置范围</button>` : ''}
                      </div>
                    ` : '<span style="color:#94A3B8;font-size:12px;">—</span>'}
                  </td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;
    } else {
      rightHtml = activeMenu.fields.length === 0
        ? `<div class="ant-card"><div class="ant-card-body" style="color:#64748B;text-align:center;">该页面无敏感受控字段</div></div>`
        : `
        <div class="ant-table-wrap">
          <table class="ant-table">
            <thead><tr><th>字段名称</th><th>字段标识</th><th>默认策略</th><th>本角色字段权限</th></tr></thead>
            <tbody id="gm-fields-tbody">
              ${activeMenu.fields.map(fld => {
                const maxAcc = ceiling ? (ceiling.fields?.[fld.id] || 'HIDDEN') : 'WRITABLE';
                const inhList = inh.fields.get(fld.id) || [];
                const curAcc = gm.draft.fields?.[fld.id] || inhList[0]?.access || (rank[fld.defaultAccess] <= rank[maxAcc] ? fld.defaultAccess : maxAcc);
                return `<tr>
                  <td><strong>${fld.name}</strong> ${fld.sensitive ? '<span class="ant-tag ant-tag-warning">敏感</span>' : ''}</td>
                  <td class="mono">${fld.key}</td>
                  <td>${H.accessLabel(fld.defaultAccess)}</td>
                  <td>
                    <select class="ant-select ant-select-sm" data-gm-fld-acc="${fld.id}" ${readonly ? 'disabled' : ''}>
                      ${S.fieldAccessOptions.map(o => `<option value="${o.value}" ${o.value === curAcc ? 'selected' : ''} ${(rank[o.value] > rank[maxAcc]) ? 'disabled' : ''}>${o.label}</option>`).join('')}
                    </select>
                  </td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    const bodyEl = document.getElementById('grant-modal-body');
    bodyEl.innerHTML = `
      ${readonly ? `<div class="ant-alert ant-alert-info" style="font-size:12px;"><span>系统预置角色由平台统一定义，您可直接将其分配给企业职员；如需定制权限范围，请新建企业自定义角色。</span></div>` : ''}
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <span style="font-size:13px;font-weight:600;margin-right:4px;">已开通应用：</span>
          ${availApps.map(a => `
            <button type="button" class="ant-btn ant-btn-sm ${a.appCode === curApp.appCode ? 'ant-btn-primary' : ''}" data-gm-app-btn="${a.appCode}">${a.appName}</button>
          `).join('')}
        </div>
        <span style="font-size:12px;color:#64748B;">已选菜单 ${gm.draft.menus.length} · 动作 ${Object.keys(gm.draft.actions).length}</span>
      </div>
      <div class="dir-split" style="grid-template-columns:220px minmax(0,1fr);">
        <aside class="dir-tree-pane" style="max-height:380px;">
          <div class="dir-tree-title">${curApp.appName.split(' · ')[0]} · 页面菜单</div>
          <div class="dir-tree-list">
            ${[...groups.entries()].map(([gName, mList]) => `
              <div style="font-size:11px;font-weight:600;color:#64748B;padding:6px 8px 2px;">${gName}</div>
              ${mList.map(m => {
                const on = draftMenuSet.has(m.id);
                const inhM = inh.menus.get(m.id) || [];
                return `
                  <div class="dir-tree-node ${m.id === activeMenu?.id ? 'active' : ''}" style="padding:6px 8px;">
                    <label style="display:inline-flex;align-items:center;gap:6px;flex:1;min-width:0;cursor:pointer;">
                      <input type="checkbox" data-gm-menu-cb="${m.id}" ${(on || inhM.length > 0) ? 'checked' : ''} ${(readonly || (inhM.length > 0 && !on)) ? 'disabled' : ''} />
                      <span class="dir-tree-label" data-gm-menu-sel="${m.id}">${m.name}</span>
                    </label>
                    ${inhM.length ? '<span class="ant-tag ant-tag-processing" style="font-size:10px;padding:0 4px;">继承</span>' : ''}
                  </div>
                `;
              }).join('')}
            `).join('')}
          </div>
        </aside>
        <div class="dir-main-pane">
          <div class="ant-tabs">
            <button type="button" class="ant-tab-btn ${gm.activeTab === 'actions' ? 'active' : ''}" data-gm-tab="actions">功能动作与数据范围</button>
            <button type="button" class="ant-tab-btn ${gm.activeTab === 'fields' ? 'active' : ''}" data-gm-tab="fields">敏感字段权限 (${activeMenu?.fields.length || 0})</button>
          </div>
          ${rightHtml}
        </div>
      </div>
    `;

    document.getElementById('btn-grant-save').style.display = readonly ? 'none' : 'inline-flex';

    bodyEl.querySelectorAll('[data-gm-app-btn]').forEach(b => b.addEventListener('click', () => { gm.appCode = b.getAttribute('data-gm-app-btn'); gm.activeMenuId = null; H.renderGrantModalInner(); }));
    bodyEl.querySelectorAll('[data-gm-tab]').forEach(b => b.addEventListener('click', () => { gm.activeTab = b.getAttribute('data-gm-tab'); H.renderGrantModalInner(); }));
    bodyEl.querySelectorAll('[data-gm-menu-sel]').forEach(el => el.addEventListener('click', (e) => { e.preventDefault(); gm.activeMenuId = el.getAttribute('data-gm-menu-sel'); H.renderGrantModalInner(); }));
    bodyEl.querySelectorAll('[data-gm-menu-cb]').forEach(cb => cb.addEventListener('change', () => {
      const mid = cb.getAttribute('data-gm-menu-cb');
      const m = curApp.menus.find(x => x.id === mid);
      if (cb.checked) {
        if (!gm.draft.menus.includes(mid)) gm.draft.menus.push(mid);
        (m?.actions || []).filter(a => a.followMenu && (!ceiling || ceiling.actions?.[a.id])).forEach(a => {
          if (!gm.draft.actions[a.id]) gm.draft.actions[a.id] = { scope: 'ALL', targets: [] };
        });
        gm.activeMenuId = mid;
      } else {
        gm.draft.menus = gm.draft.menus.filter(x => x !== mid);
        (m?.actions || []).forEach(a => { delete gm.draft.actions[a.id]; });
      }
      H.renderGrantModalInner();
    }));

    document.getElementById('gm-actions-tbody')?.addEventListener('change', (e) => {
      const cb = e.target.closest('[data-gm-act-cb]');
      if (cb) {
        const aid = cb.getAttribute('data-gm-act-cb');
        if (cb.checked) gm.draft.actions[aid] = { scope: 'ALL', targets: [] };
        else delete gm.draft.actions[aid];
        H.renderGrantModalInner(); return;
      }
      const sel = e.target.closest('[data-gm-act-scope]');
      if (sel) {
        const aid = sel.getAttribute('data-gm-act-scope');
        const prevTargets = gm.draft.actions[aid]?.targets || [];
        gm.draft.actions[aid] = { scope: sel.value, targets: (sel.value === 'REGION' || sel.value === 'CUSTOM') ? prevTargets : [] };
        H.renderGrantModalInner();
        if ((sel.value === 'REGION' || sel.value === 'CUSTOM') && gm.draft.actions[aid].targets.length === 0) {
          const act = activeMenu.actions.find(a => a.id === aid);
          H.openScopeDialog({
            title: `配置范围 · ${activeMenu.name} / ${act.name}`,
            scope: sel.value, targets: [],
            onConfirm: (targets) => { gm.draft.actions[aid].targets = targets; H.renderGrantModalInner(); }
          });
        }
      }
    });

    document.getElementById('gm-actions-tbody')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-gm-act-pick]'); if (!btn) return;
      const aid = btn.getAttribute('data-gm-act-pick');
      const act = activeMenu.actions.find(a => a.id === aid);
      if (!gm.draft.actions[aid]) gm.draft.actions[aid] = { scope: 'CUSTOM', targets: [] };
      const cfg = gm.draft.actions[aid];
      H.openScopeDialog({
        title: `配置范围 · ${activeMenu.name} / ${act.name}`,
        scope: cfg.scope, targets: cfg.targets,
        onConfirm: (targets) => { gm.draft.actions[aid].targets = targets; H.renderGrantModalInner(); }
      });
    });

    document.getElementById('gm-fields-tbody')?.addEventListener('change', (e) => {
      const sel = e.target.closest('[data-gm-fld-acc]'); if (!sel) return;
      gm.draft.fields[sel.getAttribute('data-gm-fld-acc')] = sel.value;
      H.renderGrantModalInner();
    });
  }
};

// ============================================================================
// 1. 角色管理页 (/iam/roles) — 简洁清晰的产品界面 + 分配职员 + 弹窗配置权限
// ============================================================================
window.selectRoleGroup = function (id) { window.RBAC_STORE.ui.roles.selectedGroupId = id; window.render(); };

window.renderRolesAndGrantsPage = function () {
  const S = window.RBAC_STORE, H = window.RBAC_HELPERS, ui = S.ui.roles;
  const visGroups = S.roleGroups.filter(g => H.isGroupVisible(g));
  const visRoles = S.roles.filter(r => H.isRoleVisible(r));
  const subApps = [...H.subscribedAppCodes()].map(c => H.appName(c)).join('、');

  const filtered = visRoles.filter(r => {
    if (ui.selectedGroupId && r.groupId !== ui.selectedGroupId) return false;
    if (ui.name && !r.name.toLowerCase().includes(ui.name.toLowerCase())) return false;
    if (ui.code && !r.code.toLowerCase().includes(ui.code.toLowerCase())) return false;
    if (ui.roleOrigin) {
      if (ui.roleOrigin === 'PRESET' && r.tenantId !== 0) return false;
      if (ui.roleOrigin === 'CUSTOM' && typeof r.tenantId !== 'string') return false;
    }
    if (ui.status && r.status !== ui.status) return false;
    return true;
  });

  return `
    <div class="page-header-row">
      <div>
        <h2 class="page-header-title">角色与权限</h2>
        <p class="page-header-sub">${H.isSuperSession() ? '平台控制面：管理全局预置角色模板（修改即对全部企业生效）与平台治理角色' : `当前企业（${H.currentTenantCode()}）已开通应用：${subApps} · 仅展示已开通应用的预置角色与本企业自定义角色`}</p>
      </div>
      <div style="display:flex;gap:8px;">
        <button class="ant-btn" id="btn-rg-create">+ 新增角色组</button>
        <button class="ant-btn ant-btn-primary" id="btn-role-create">+ 新增角色</button>
      </div>
    </div>
    <div class="dir-split">
      <aside class="dir-tree-pane">
        <div class="dir-tree-title">角色分组</div>
        <div class="dir-tree-list">
          <button type="button" class="dir-tree-node ${!ui.selectedGroupId ? 'active' : ''}" onclick="selectRoleGroup('')">
            <span class="dir-tree-label">🛡️ 全部角色</span><span class="dir-tree-count">${visRoles.length}</span>
          </button>
          ${visGroups.map(g => `
            <button type="button" class="dir-tree-node ${ui.selectedGroupId === g.id ? 'active' : ''}" onclick="selectRoleGroup('${g.id}')">
              <span class="dir-tree-label">📂 ${g.name}</span>
              <span class="dir-tree-count">${visRoles.filter(r => r.groupId === g.id).length}</span>
            </button>
          `).join('')}
        </div>
      </aside>
      <div class="dir-main-pane">
        <div class="filter-bar"><div class="filter-group">
          <input class="ant-input" id="rl-f-name" style="width:140px;" placeholder="角色名称" value="${ui.name.replace(/"/g, '&quot;')}" />
          <input class="ant-input" id="rl-f-code" style="width:150px;" placeholder="角色编码" value="${ui.code.replace(/"/g, '&quot;')}" />
          <select class="ant-select" id="rl-f-origin">
            <option value="">全部来源</option>
            <option value="PRESET" ${ui.roleOrigin === 'PRESET' ? 'selected' : ''}>系统预置</option>
            <option value="CUSTOM" ${ui.roleOrigin === 'CUSTOM' ? 'selected' : ''}>企业自定义</option>
          </select>
          <select class="ant-select" id="rl-f-status"><option value="">全部状态</option><option value="已启用" ${ui.status === '已启用' ? 'selected' : ''}>已启用</option><option value="已停用" ${ui.status === '已停用' ? 'selected' : ''}>已停用</option></select>
          <button class="ant-btn ant-btn-primary" id="btn-rl-search">查询</button>
          <button class="ant-btn" id="btn-rl-reset">重置</button>
        </div></div>
        <div class="ant-table-wrap">
          <table class="ant-table">
            <thead><tr>
              <th>角色名称</th><th>角色编码</th><th>来源</th><th>所属应用</th><th>职责说明</th>
              <th>已授权功能</th><th>已绑职员</th><th>状态</th><th>操作</th>
            </tr></thead>
            <tbody id="rl-tbody">
              ${filtered.length === 0 ? `<tr><td colspan="9" style="text-align:center;color:#64748B;padding:28px;">暂无匹配角色</td></tr>` : filtered.map(r => {
                const g = H.ensureGrant(r.code);
                const inh = H.inheritedSources(r.code);
                const menuTotal = new Set([...(g.menus || []), ...inh.menus.keys()]).size;
                const actTotal = new Set([...Object.keys(g.actions || {}), ...inh.actions.keys()]).size;
                const editable = H.canEditRole(r);
                const staffCnt = window.DIR_STORE.staffs.filter(st => (st.roles || []).includes(r.code)).length;
                return `<tr>
                  <td>
                    <strong>${r.name}</strong>
                    ${(r.parentCodes || []).length ? `<div style="font-size:11px;color:#315ACB;">继承 ${r.parentCodes.length} 个角色</div>` : ''}
                  </td>
                  <td class="mono">${r.code}</td>
                  <td>${H.roleOriginTag(r)}</td>
                  <td>${H.appName(r.appCode)}</td>
                  <td style="max-width:220px;color:#475569;font-size:12px;">${r.note || '—'}</td>
                  <td style="font-size:12px;">${menuTotal} 页面 · ${actTotal} 动作</td>
                  <td><button class="ant-btn ant-btn-link" data-rl-act="members" data-code="${r.code}">${staffCnt} 人</button></td>
                  <td>${window.STATUS_TAG(r.status)}</td>
                  <td><div class="table-actions">
                    <button class="ant-btn ant-btn-link" data-rl-act="grant" data-code="${r.code}">${editable ? '配置权限' : '查看权限'}</button>
                    <button class="ant-btn ant-btn-link" data-rl-act="members" data-code="${r.code}">分配职员</button>
                    ${editable ? `
                      <button class="ant-btn ant-btn-link" data-rl-act="edit" data-code="${r.code}">编辑</button>
                      ${typeof r.tenantId === 'string' ? `<button class="ant-btn ant-btn-link danger" data-rl-act="delete" data-code="${r.code}">删除</button>` : ''}
                    ` : ''}
                  </div></td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
          <div class="table-footer"><span>共 ${filtered.length} 个角色</span><span>步骤：1. 新建自定义角色 → 2. 点击「配置权限」勾选页面与数据范围 → 3. 点击「分配职员」完成授权</span></div>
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
      type: 'ROLE_GRANT_UPDATE', action: '保存角色权限', targetType: 'ROLE', targetId: gm.roleCode,
      reason: `更新 ${H.roleByCode(gm.roleCode)?.name}${cascaded.length ? `（自动级联裁剪：${cascaded.join('、')}）` : ''}`
    });
    closeGm();
    window.render();
    window.showToast(cascaded.length ? `已保存，并自动同步裁剪下级角色：${cascaded.join('、')}` : '角色权限已保存');
  };

  // 从角色侧一键分配职员弹窗
  const openMembersModal = (role) => {
    const staffs = window.DIR_STORE.staffs.filter(st => st.status !== '已离职归档');
    const currentIds = staffs.filter(st => (st.roles || []).includes(role.code)).map(st => st.id);
    window.openRichModal({
      title: `分配职员 · ${role.name}`,
      fields: [
        { key: 'staffIds', label: '勾选拥有该角色的在职职员', type: 'checkboxes', options: staffs.map(st => ({ value: st.id, label: `${st.realName} (${st.empNo}) · ${window.DIR_HELPERS.deptName(st.deptId)}` })) },
        { key: 'reason', label: '分配原因（写入操作日志）', type: 'textarea', required: true, defaultValue: '按岗位职责分配角色' }
      ],
      initialValues: { staffIds: currentIds, reason: '按岗位职责分配角色' },
      onSubmit: (v) => {
        const chosen = new Set(v.staffIds || []);
        for (const st of staffs) {
          const has = (st.roles || []).includes(role.code);
          if (chosen.has(st.id) && !has) {
            const conflict = (role.mutexCodes || []).find(mc => (st.roles || []).includes(mc));
            if (conflict) { window.showToast(`职员 ${st.realName} 已绑定互斥角色 ${H.roleByCode(conflict)?.name || conflict}`, true); return false; }
            st.roles = [...(st.roles || []), role.code];
          } else if (!chosen.has(st.id) && has) {
            st.roles = (st.roles || []).filter(c => c !== role.code);
          }
        }
        window.DIR_HELPERS.recordOpLog({ type: 'ROLE_MEMBER_ASSIGN', action: '按角色分配职员', targetType: 'ROLE', targetId: role.code, reason: `${v.reason}（共 ${chosen.size} 人）` });
        window.render(); window.showToast('职员角色分配已保存');
      }
    });
  };

  const openRoleModal = (editing) => {
    const visRoles = S.roles.filter(r => H.isRoleVisible(r) && (!editing || r.code !== editing.code));
    const editableGroups = S.roleGroups.filter(g => H.isSuperSession() ? true : g.tenantId === H.currentTenantCode() || g.tenantId === 0);
    const availApps = H.availableAppsForSession();
    window.openRichModal({
      title: editing ? `编辑角色 · ${editing.name}` : '新增自定义角色',
      fields: [
        { key: 'name', label: '角色名称', required: true, placeholder: '如 华东人事专员' },
        { key: 'code', label: '角色编码', required: true, placeholder: '如 EAST_HR_SPEC' },
        { key: 'groupId', label: '所属角色组', type: 'selectObj', required: true, options: editableGroups.map(g => ({ value: g.id, label: g.name })) },
        { key: 'appCode', label: '主归属应用', type: 'selectObj', options: availApps.map(a => ({ value: a.appCode, label: a.appName })) },
        { key: 'status', label: '状态', type: 'select', options: ['已启用', '已停用'] },
        { key: 'parentCodes', label: '继承已有角色（选填，自动拥有父角色权限）', type: 'checkboxes', options: visRoles.map(r => ({ value: r.code, label: r.name })) },
        { key: 'mutexCodes', label: '互斥角色（选填，禁止同一职员同时兼任）', type: 'checkboxes', options: visRoles.map(r => ({ value: r.code, label: r.name })) },
        { key: 'note', label: '职责说明', type: 'textarea' }
      ],
      initialValues: editing ? { ...editing } : { groupId: editableGroups[editableGroups.length - 1]?.id || '', appCode: availApps[0]?.appCode || 'tianquan', status: '已启用', parentCodes: [], mutexCodes: [] },
      onSubmit: (v) => {
        if (S.roles.some(x => x.code.toLowerCase() === v.code.toLowerCase() && (!editing || x.id !== editing.id))) { window.showToast(`角色编码 ${v.code} 已存在`, true); return false; }
        for (const pc of (v.parentCodes || [])) if (editing && H.wouldCycle(editing.code, pc)) { window.showToast(`不能继承 ${pc}：会形成循环继承`, true); return false; }
        if (editing) {
          Object.assign(editing, v);
          window.DIR_HELPERS.recordOpLog({ type: 'ROLE_UPDATE', action: '编辑角色', targetType: 'ROLE', targetId: editing.code, reason: editing.name });
          window.showToast('角色已更新');
        } else {
          const tid = H.isSuperSession() ? 0 : H.currentTenantCode();
          const item = { id: `role-${Date.now()}`, tenantId: tid, ...v };
          S.roles.push(item);
          window.DIR_STORE.roleCatalog.push({ code: item.code, name: item.name, app: H.appName(item.appCode), risk: 'LOW' });
          window.DIR_HELPERS.recordOpLog({ type: 'ROLE_CREATE', action: '新增角色', targetType: 'ROLE', targetId: item.code, reason: item.name });
          window.showToast('角色已创建，请点击「配置权限」设置功能与数据范围');
        }
        window.render();
      }
    });
  };

  document.getElementById('btn-rg-create')?.addEventListener('click', () => {
    const tid = H.isSuperSession() ? 0 : H.currentTenantCode();
    window.openRichModal({
      title: '新增角色组',
      fields: [{ key: 'name', label: '角色组名称', required: true }, { key: 'code', label: '角色组编码', required: true }, { key: 'note', label: '说明', type: 'textarea' }],
      onSubmit: (v) => { S.roleGroups.push({ id: `rg-${Date.now()}`, tenantId: tid, ...v }); window.render(); window.showToast('角色组已创建'); }
    });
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
    else if (act === 'members') openMembersModal(r);
    else if (act === 'edit') openRoleModal(r);
    else if (act === 'delete') {
      if (window.DIR_STORE.staffs.some(st => (st.roles || []).includes(code))) { window.showToast('无法删除：仍有职员绑定此角色', true); return; }
      window.DIR_HELPERS.openConfirmWithReason({ title: `删除角色 · ${r.name}`, description: `确认删除自定义角色「${r.name}」？`, onConfirm: (reason) => { S.roles = S.roles.filter(x => x.code !== code); window.DIR_HELPERS.recordOpLog({ type: 'ROLE_DELETE', action: '删除角色', targetType: 'ROLE', targetId: code, reason }); window.render(); window.showToast('角色已删除'); } });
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
  const catLabel = app.category === 'TENANT_BASE' ? '租户基础必备应用' : app.category === 'TENANT_PAID' ? '企业可选购业务应用（需在租户管理开通）' : '平台内部治理应用（仅 control 可用）';
  return `
    <div class="page-header-row">
      <h2 class="page-header-title">应用与资源目录</h2>
      <button class="ant-btn ant-btn-primary" id="btn-cat-add-menu">+ 新增页面菜单</button>
    </div>
    <div class="dir-split">
      <aside class="dir-tree-pane">
        <div class="dir-tree-title">全部注册应用</div>
        <div class="dir-tree-list">
          ${S.resourceApps.map(a => `
            <button type="button" class="dir-tree-node ${a.appCode === app.appCode ? 'active' : ''}" onclick="selectCatalogApp('${a.appCode}')">
              <span class="dir-tree-label">📦 ${a.appName}</span><span class="dir-tree-count">${a.menus.length}</span>
            </button>
          `).join('')}
        </div>
      </aside>
      <div class="dir-main-pane">
        <div class="filter-bar">
          <div class="filter-group">
            <strong>${app.appName}</strong>
            <span class="ant-tag ${app.category === 'PLATFORM_ONLY' ? 'ant-tag-warning' : 'ant-tag-success'}">${catLabel}</span>
          </div>
        </div>
        ${app.menus.map(m => `
          <div class="ant-card">
            <div class="ant-card-head">
              <div><strong>${m.name}</strong> <span class="ant-tag" style="margin-left:6px;">${m.group}</span> <span class="mono" style="color:#64748B;margin-left:6px;">${m.code} · ${m.route}</span></div>
              <div style="display:flex;gap:8px;">
                <button class="ant-btn ant-btn-sm" data-cat-add-act="${m.id}">+ 新增动作</button>
                <button class="ant-btn ant-btn-sm" data-cat-add-fld="${m.id}">+ 新增敏感字段</button>
              </div>
            </div>
            <div class="ant-card-body" style="display:flex;flex-direction:column;gap:10px;">
              <div>
                <div style="font-size:12px;font-weight:600;color:#64748B;margin-bottom:6px;">功能动作</div>
                <div class="att-chips">
                  ${m.actions.map(a => `<span class="att-chip"><strong>${a.name}</strong> <span class="mono">${a.code}</span> ${a.followMenu ? '<span class="ant-tag">随菜单默认勾选</span>' : ''}</span>`).join('')}
                </div>
              </div>
              <div>
                <div style="font-size:12px;font-weight:600;color:#64748B;margin-bottom:6px;">敏感/受控字段</div>
                <div class="att-chips">
                  ${m.fields.length === 0 ? '<span style="font-size:12px;color:#94A3B8;">无敏感字段</span>' : m.fields.map(f => `<span class="att-chip"><strong>${f.name}</strong> <span class="mono">${f.key}</span> <span class="ant-tag">默认:${window.RBAC_HELPERS.accessLabel(f.defaultAccess)}</span></span>`).join('')}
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
  document.getElementById('btn-cat-add-menu')?.addEventListener('click', () => {
    window.openRichModal({
      title: `新增菜单 · ${app.appName}`,
      fields: [
        { key: 'group', label: '所属分组', required: true, defaultValue: '业务模块' },
        { key: 'name', label: '菜单名称', required: true },
        { key: 'code', label: '资源编码', required: true, placeholder: `${app.appCode}.menu.xxx` },
        { key: 'route', label: '前端路由', required: true, placeholder: '/xxx' }
      ],
      onSubmit: (v) => {
        app.menus.push({ id: `m-${Date.now()}`, ...v, actions: [{ id: `a-${Date.now()}`, code: `${v.code}:list`, name: `查询${v.name}`, followMenu: true }], fields: [] });
        window.render(); window.showToast('菜单资源已新增');
      }
    });
  });
  document.querySelectorAll('[data-cat-add-act]').forEach(btn => btn.addEventListener('click', () => {
    const m = app.menus.find(x => x.id === btn.getAttribute('data-cat-add-act'));
    window.openRichModal({
      title: `新增动作 · ${m.name}`,
      fields: [
        { key: 'name', label: '动作名称', required: true },
        { key: 'code', label: '权限标识', required: true },
        { key: 'followMenu', label: '随菜单默认勾选', type: 'selectObj', options: [{ value: 'false', label: '否' }, { value: 'true', label: '是' }] }
      ],
      onSubmit: (v) => { m.actions.push({ id: `a-${Date.now()}`, name: v.name, code: v.code, followMenu: v.followMenu === 'true' }); window.render(); window.showToast('动作已新增'); }
    });
  }));
  document.querySelectorAll('[data-cat-add-fld]').forEach(btn => btn.addEventListener('click', () => {
    const m = app.menus.find(x => x.id === btn.getAttribute('data-cat-add-fld'));
    window.openRichModal({
      title: `新增敏感字段 · ${m.name}`,
      fields: [
        { key: 'name', label: '字段名称', required: true },
        { key: 'key', label: '字段 Key', required: true },
        { key: 'defaultAccess', label: '默认访问级别', type: 'selectObj', options: S.fieldAccessOptions }
      ],
      onSubmit: (v) => { m.fields.push({ id: `f-${Date.now()}`, name: v.name, key: v.key, sensitive: true, defaultAccess: v.defaultAccess }); window.render(); window.showToast('敏感字段已新增'); }
    });
  }));
};
