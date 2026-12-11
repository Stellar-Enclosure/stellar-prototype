// ============================================================================
// 天权 (Tianquan) RBAC3 角色、权限弹窗、数据范围与资源目录模块
// - tenantId 三层可见性模型（角色组 & 角色同构）：
//     -1 : 平台系统级（仅 control 系统超管可见，租户管理员完全不可见）
//      0 : 系统预置模板级（control 可编辑并全局生效 + 级联裁剪下级自定义角色；普通租户只读可绑定）
//   'test1'/'test2' : 租户自定义级（跨租户严格隔离，权限受租户天花板 Ceiling 约束）
// - 所有动作统一具有 DataScope（默认 ALL 不限制，消除「无需数据范围」特殊兼容）
// - 字段级仅控制访问级别（HIDDEN / MASKED / READONLY / WRITABLE），去掉字段级 DataScope
// - 「配置权限」改为一级大弹窗 (#grant-modal)，「配置范围」为独立二层弹窗 (#scope-modal)
// - 「激活角色」与「互斥角色」合入角色列表；移除「Manifest 版本与发布」
// ============================================================================

window.RBAC_STORE = {
  scopeOptions: [
    { value: 'ALL', label: '不限制（全部）' },
    { value: 'ORG', label: '本组织' },
    { value: 'ORG_AND_SUB', label: '本组织及下级' },
    { value: 'DEPT', label: '本部门' },
    { value: 'DEPT_AND_SUB', label: '本部门及下级' },
    { value: 'SELF', label: '本人' },
    { value: 'REGION', label: '监管区划' },
    { value: 'CUSTOM', label: '自定义' }
  ],
  fieldAccessOptions: [
    { value: 'HIDDEN', label: '不可见' },
    { value: 'MASKED', label: '脱敏可见' },
    { value: 'READONLY', label: '明文只读' },
    { value: 'WRITABLE', label: '明文可写' }
  ],
  fieldAccessRank: { HIDDEN: 0, MASKED: 1, READONLY: 2, WRITABLE: 3 },

  // 角色组 (tenantId: -1 系统级 | 0 系统预置 | 'test1'/'test2' 租户自定义)
  roleGroups: [
    { id: 'rg-sys', tenantId: -1, code: 'SYS_CORE', name: '平台系统角色组', note: '仅 control 系统管理员可见 (tenant_id = -1)' },
    { id: 'rg-builtin', tenantId: 0, code: 'BUILTIN_PRESET', name: '系统预置角色组', note: '全局预置角色模板 (tenant_id = 0)' },
    { id: 'rg-t1-biz', tenantId: 'test1', code: 'T1_HR_FIN', name: 'test1 职能管理组', note: 'test1 租户自定义角色组' },
    { id: 'rg-t2-biz', tenantId: 'test2', code: 'T2_OPS', name: 'test2 业务运营组', note: 'test2 租户自定义角色组（跨租户不可见）' }
  ],

  // 角色表 (tenantId: -1 | 0 | 'test1' | 'test2')
  roles: [
    {
      id: 'role-sys', tenantId: -1, code: 'SYSTEM_SUPER_ADMIN', name: '系统超级管理员', groupId: 'rg-sys',
      appCode: 'ALL', risk: 'HIGH', needActivation: true, activated: true, status: '已启用',
      parentCodes: ['TIANQUAN_ADMIN', 'TIANXUAN_ADMIN', 'TIANSHU_ADMIN'], mutexCodes: ['AUDIT_READONLY'],
      note: 'tenant_id = -1，仅 control 可见，按 RBAC3 自动继承全部应用管理员角色'
    },
    {
      id: 'role-tq-adm', tenantId: 0, code: 'TIANQUAN_ADMIN', name: '天权应用管理员', groupId: 'rg-builtin',
      appCode: 'tianquan', risk: 'HIGH', needActivation: false, activated: false, status: '已启用',
      parentCodes: [], mutexCodes: [],
      note: 'tenant_id = 0，天权应用权限天花板模板'
    },
    {
      id: 'role-tx-adm', tenantId: 0, code: 'TIANXUAN_ADMIN', name: '天璇应用管理员', groupId: 'rg-builtin',
      appCode: 'tianxuan', risk: 'MEDIUM', needActivation: false, activated: false, status: '已启用',
      parentCodes: [], mutexCodes: [],
      note: 'tenant_id = 0，紫微运行治理应用管理员（仅平台租户可用）'
    },
    {
      id: 'role-ts-adm', tenantId: 0, code: 'TIANSHU_ADMIN', name: '天枢应用管理员', groupId: 'rg-builtin',
      appCode: 'tianshu', risk: 'HIGH', needActivation: true, activated: false, status: '已启用',
      parentCodes: [], mutexCodes: [],
      note: 'tenant_id = 0，紫微配置中心应用管理员（仅平台租户可用）'
    },
    {
      id: 'role-tenant-adm', tenantId: 0, code: 'TENANT_ADMIN', name: '租户管理员', groupId: 'rg-builtin',
      appCode: 'tianquan', risk: 'MEDIUM', needActivation: false, activated: false, status: '已启用',
      parentCodes: [], mutexCodes: [],
      note: 'tenant_id = 0，在 control 修改权限后对全部业务租户生效，并作为业务租户自定义角色的权限天花板'
    },
    {
      id: 'role-audit', tenantId: 0, code: 'AUDIT_READONLY', name: '安全审计只读', groupId: 'rg-builtin',
      appCode: 'tianquan', risk: 'LOW', needActivation: false, activated: false, status: '已启用',
      parentCodes: [], mutexCodes: ['SYSTEM_SUPER_ADMIN'],
      note: 'tenant_id = 0，预置合规审计只读角色'
    },
    {
      id: 'role-t1-hr', tenantId: 'test1', code: 'T1_HR_MANAGER', name: 'test1 人事主管', groupId: 'rg-t1-biz',
      appCode: 'tianquan', risk: 'LOW', needActivation: false, activated: false, status: '已启用',
      parentCodes: [], mutexCodes: [],
      note: 'tenant_id = test1，本租户自定义角色，权限受 TENANT_ADMIN 天花板约束'
    },
    {
      id: 'role-t2-fin', tenantId: 'test2', code: 'T2_FIN_AUDITOR', name: 'test2 财务专员', groupId: 'rg-t2-biz',
      appCode: 'tianquan', risk: 'LOW', needActivation: false, activated: false, status: '已启用',
      parentCodes: [], mutexCodes: [],
      note: 'tenant_id = test2，其他租户自定义角色，在 test1 下完全不可见'
    }
  ],

  // 应用与资源目录（所有动作统一带 DataScope，默认 ALL；区分 tenantAvailable 是否对普通业务租户开放）
  resourceApps: [
    {
      appCode: 'tianquan', appName: '天权 · 身份与权限', scopeType: '租户通用应用', tenantAvailable: true,
      menus: [
        {
          id: 'm-tq-staffs', group: '目录', code: 'tianquan.menu.staffs', name: '职员管理', route: '/iam/staffs',
          actions: [
            { id: 'a-stf-list', code: 'staff:list', name: '查询职员列表', followMenu: true },
            { id: 'a-stf-create', code: 'staff:create', name: '新增职员', followMenu: false },
            { id: 'a-stf-edit', code: 'staff:edit', name: '编辑职员档案', followMenu: false },
            { id: 'a-stf-bind', code: 'staff:role:assign', name: '职员角色绑定', followMenu: false },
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
          id: 'm-tq-users', group: '目录', code: 'tianquan.menu.users', name: '用户管理', route: '/iam/users',
          actions: [
            { id: 'a-usr-list', code: 'user:list', name: '查询用户列表', followMenu: true },
            { id: 'a-usr-edit', code: 'user:edit', name: '编辑用户基础信息', followMenu: false }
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
          fields: [
            { id: 'f-org-credit', key: 'org.creditCode', name: '统一社会信用代码', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-org-legal', key: 'org.legalRep', name: '法定代表人', sensitive: false, defaultAccess: 'READONLY' }
          ]
        },
        {
          id: 'm-tq-roles', group: '授权', code: 'tianquan.menu.roles', name: '角色与权限配置', route: '/iam/roles',
          actions: [
            { id: 'a-role-list', code: 'role:list', name: '查看角色列表', followMenu: true },
            { id: 'a-role-grant', code: 'role:grant', name: '配置角色权限与数据范围', followMenu: false }
          ],
          fields: []
        },
        {
          id: 'm-tq-oplogs', group: '诊断', code: 'tianquan.menu.oplogs', name: '操作日志与授权审计', route: '/iam/diagnostics/operation-logs',
          actions: [
            { id: 'a-oplog-read', code: 'oplog:read', name: '查看操作日志', followMenu: true },
            { id: 'a-audit-read', code: 'audit:read', name: '查看授权审计', followMenu: true }
          ],
          fields: []
        }
      ]
    },
    {
      appCode: 'tianshu', appName: '天枢 · 配置中心', scopeType: '紫微平台治理应用', tenantAvailable: false,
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
      appCode: 'tianxuan', appName: '天璇 · 运行治理', scopeType: '紫微平台治理应用', tenantAvailable: false,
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

  // 角色授权存储：actions[actionId] = { scope: 'ALL'|..., targets: [...] }; fields[fieldId] = 'HIDDEN'|'MASKED'|'READONLY'|'WRITABLE'
  grantsByRole: {
    TIANQUAN_ADMIN: {
      menus: ['m-tq-staffs', 'm-tq-users', 'm-tq-orgs', 'm-tq-roles', 'm-tq-oplogs'],
      actions: {
        'a-stf-list': { scope: 'ALL', targets: [] }, 'a-stf-create': { scope: 'ALL', targets: [] },
        'a-stf-edit': { scope: 'ALL', targets: [] }, 'a-stf-bind': { scope: 'ALL', targets: [] },
        'a-stf-archive': { scope: 'ALL', targets: [] },
        'a-usr-list': { scope: 'ALL', targets: [] }, 'a-usr-edit': { scope: 'ALL', targets: [] },
        'a-org-list': { scope: 'ALL', targets: [] }, 'a-org-write': { scope: 'ALL', targets: [] },
        'a-reg-write': { scope: 'ALL', targets: [] },
        'a-role-list': { scope: 'ALL', targets: [] }, 'a-role-grant': { scope: 'ALL', targets: [] },
        'a-oplog-read': { scope: 'ALL', targets: [] }, 'a-audit-read': { scope: 'ALL', targets: [] }
      },
      fields: {
        'f-stf-empno': 'READONLY', 'f-stf-work': 'WRITABLE', 'f-stf-edu': 'WRITABLE', 'f-stf-resume': 'WRITABLE',
        'f-usr-mobile': 'WRITABLE', 'f-usr-idcard': 'WRITABLE', 'f-usr-passport': 'WRITABLE', 'f-usr-license': 'WRITABLE', 'f-usr-bank': 'WRITABLE',
        'f-org-credit': 'WRITABLE', 'f-org-legal': 'WRITABLE'
      }
    },
    TENANT_ADMIN: {
      menus: ['m-tq-staffs', 'm-tq-users', 'm-tq-orgs', 'm-tq-roles', 'm-tq-oplogs'],
      actions: {
        'a-stf-list': { scope: 'ALL', targets: [] }, 'a-stf-create': { scope: 'ALL', targets: [] },
        'a-stf-edit': { scope: 'ALL', targets: [] }, 'a-stf-bind': { scope: 'ALL', targets: [] },
        'a-stf-archive': { scope: 'ALL', targets: [] },
        'a-usr-list': { scope: 'ALL', targets: [] },
        'a-org-list': { scope: 'ALL', targets: [] }, 'a-org-write': { scope: 'ALL', targets: [] },
        'a-reg-write': { scope: 'ALL', targets: [] },
        'a-role-list': { scope: 'ALL', targets: [] }, 'a-role-grant': { scope: 'ALL', targets: [] },
        'a-oplog-read': { scope: 'ALL', targets: [] }
      },
      fields: {
        'f-stf-empno': 'READONLY', 'f-stf-work': 'WRITABLE', 'f-stf-edu': 'WRITABLE', 'f-stf-resume': 'WRITABLE',
        'f-usr-mobile': 'READONLY', 'f-usr-idcard': 'MASKED', 'f-usr-bank': 'READONLY',
        'f-org-credit': 'READONLY', 'f-org-legal': 'READONLY'
      }
    },
    T1_HR_MANAGER: {
      menus: ['m-tq-staffs', 'm-tq-orgs'],
      actions: {
        'a-stf-list': { scope: 'CUSTOM', targets: [{ type: 'DEPT', id: 'dept-2', includeSub: true }, { type: 'REGION', id: 'reg-1', includeSub: true }] },
        'a-stf-create': { scope: 'ORG_AND_SUB', targets: [] },
        'a-stf-edit': { scope: 'ORG_AND_SUB', targets: [] },
        'a-stf-archive': { scope: 'DEPT_AND_SUB', targets: [] },
        'a-org-list': { scope: 'ALL', targets: [] }
      },
      fields: { 'f-stf-empno': 'READONLY', 'f-stf-work': 'WRITABLE', 'f-stf-edu': 'WRITABLE', 'f-stf-resume': 'READONLY' }
    },
    TIANXUAN_ADMIN: {
      menus: ['m-tx-dtp'],
      actions: { 'a-tx-read': { scope: 'ALL', targets: [] }, 'a-tx-tune': { scope: 'ALL', targets: [] } },
      fields: {}
    },
    TIANSHU_ADMIN: {
      menus: ['m-ts-reg', 'm-ts-cfg'],
      actions: { 'a-ts-reg-read': { scope: 'ALL', targets: [] }, 'a-ts-cfg-read': { scope: 'ALL', targets: [] }, 'a-ts-cfg-pub': { scope: 'ALL', targets: [] } },
      fields: { 'f-ts-val': 'WRITABLE' }
    },
    AUDIT_READONLY: {
      menus: ['m-tq-oplogs'],
      actions: { 'a-oplog-read': { scope: 'ALL', targets: [] }, 'a-audit-read': { scope: 'ALL', targets: [] } },
      fields: {}
    },
    SYSTEM_SUPER_ADMIN: { menus: [], actions: {}, fields: {} },
    T2_FIN_AUDITOR: { menus: ['m-tq-oplogs'], actions: { 'a-oplog-read': { scope: 'ORG', targets: [] } }, fields: {} }
  },

  ui: {
    roles: { selectedGroupId: '', name: '', code: '', scopeLayer: '', status: '' },
    grantModal: { open: false, roleCode: null, appCode: 'tianquan', activeMenuId: 'm-tq-staffs', activeTab: 'actions', draft: null },
    catalog: { appCode: 'tianquan' }
  }
};

window.RBAC_HELPERS = {
  isSuperSession() { return window.getProtoRole?.() === 'super'; },
  currentTenantId() { return this.isSuperSession() ? 'control' : 'test1'; },

  // 核心可见性规则：
  // - control 系统超管：可见 -1（系统级）、0（预置模板）以及 control 自身自定义（或通过租户筛选查看）
  // - test1 租户管理员：严禁看到 -1（系统超管）及其他租户（test2）；仅可见 0（且属于租户可用应用）+ 'test1' 自定义！
  isGroupVisible(g) {
    if (this.isSuperSession()) return g.tenantId === -1 || g.tenantId === 0 || g.tenantId === 'test1';
    return g.tenantId === 0 || g.tenantId === this.currentTenantId();
  },
  isRoleVisible(r) {
    if (this.isSuperSession()) return r.tenantId === -1 || r.tenantId === 0 || r.tenantId === 'test1';
    if (r.tenantId === -1) return false;
    if (r.tenantId === 0) {
      // 业务租户仅能看到租户级预置角色（如租户管理员、安全审计只读），看不到紫微平台应用管理员（天枢/天璇）
      const app = window.RBAC_STORE.resourceApps.find(a => a.appCode === r.appCode);
      return r.code === 'TENANT_ADMIN' || (app ? app.tenantAvailable && r.code !== 'TIANQUAN_ADMIN' : false);
    }
    return r.tenantId === this.currentTenantId();
  },
  canEditRole(r) {
    if (this.isSuperSession()) return true;
    // 租户管理员只能编辑/授权本租户自定义角色（tenantId === 'test1'），不能改系统预置角色（tenantId === 0）
    return r.tenantId === this.currentTenantId();
  },
  tenantTag(tid) {
    if (tid === -1) return '<span class="ant-tag ant-tag-error">系统级 (-1)</span>';
    if (tid === 0) return '<span class="ant-tag ant-tag-processing">系统预置 (0)</span>';
    return `<span class="ant-tag ant-tag-success">租户自定义 (${tid})</span>`;
  },

  scopeLabel(v) { return window.RBAC_STORE.scopeOptions.find(s => s.value === v)?.label || v || '不限制（全部）'; },
  accessLabel(v) { return window.RBAC_STORE.fieldAccessOptions.find(a => a.value === v)?.label || v || '不可见'; },
  groupName(id) { return window.RBAC_STORE.roleGroups.find(g => g.id === id)?.name || '—'; },
  roleByCode(code) { return window.RBAC_STORE.roles.find(r => r.code === code) || null; },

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

  // 获取角色的「权限天花板 (Ceiling)」：
  // - 租户自定义角色 (tenantId > 0) 受 TENANT_ADMIN 天花板约束
  // - TENANT_ADMIN 受对应应用管理员（如 TIANQUAN_ADMIN）天花板约束
  ceilingForRole(role) {
    if (!role) return null;
    if (typeof role.tenantId === 'string') return this.ensureGrant('TENANT_ADMIN');
    if (role.code === 'TENANT_ADMIN') return this.ensureGrant('TIANQUAN_ADMIN');
    return null;
  },

  // 级联裁剪：当修改了 TIANQUAN_ADMIN / TENANT_ADMIN 等模板角色权限时，自动裁剪下级角色超出的菜单、动作与字段级别！
  cascadePruneFromCeiling(changedCode) {
    const rank = window.RBAC_STORE.fieldAccessRank;
    let affectedRoles = [];
    const pruneOne = (targetRole, ceilingGrant) => {
      const g = this.ensureGrant(targetRole.code);
      let touched = false;
      const ceilMenus = new Set(ceilingGrant.menus || []);
      const nextMenus = g.menus.filter(m => ceilMenus.has(m));
      if (nextMenus.length !== g.menus.length) { g.menus = nextMenus; touched = true; }
      for (const aid of Object.keys(g.actions)) {
        if (!ceilingGrant.actions[aid]) { delete g.actions[aid]; touched = true; }
      }
      for (const [fid, acc] of Object.entries(g.fields)) {
        const maxAcc = ceilingGrant.fields[fid] || 'HIDDEN';
        if ((rank[acc] ?? 0) > (rank[maxAcc] ?? 0)) {
          if (maxAcc === 'HIDDEN') delete g.fields[fid]; else g.fields[fid] = maxAcc;
          touched = true;
        }
      }
      if (touched) affectedRoles.push(targetRole.name);
    };

    if (changedCode === 'TIANQUAN_ADMIN') {
      const tAdmin = this.roleByCode('TENANT_ADMIN');
      if (tAdmin) pruneOne(tAdmin, this.ensureGrant('TIANQUAN_ADMIN'));
    }
    if (changedCode === 'TIANQUAN_ADMIN' || changedCode === 'TENANT_ADMIN') {
      const tCeil = this.ensureGrant('TENANT_ADMIN');
      window.RBAC_STORE.roles.filter(r => typeof r.tenantId === 'string').forEach(r => pruneOne(r, tCeil));
    }
    return affectedRoles;
  },

  formatTargets(targets) {
    if (!targets || targets.length === 0) return '未配置（点击右侧按钮选择）';
    return targets.map(t => {
      const name = t.type === 'DEPT' ? window.DIR_HELPERS.deptName(t.id) : window.DIR_HELPERS.regionName(t.id);
      return `${t.type === 'DEPT' ? '部门' : '区划'}:${name}${t.includeSub ? '(含下级)' : ''}`;
    }).join('；');
  },

  // 独立二层弹窗 #scope-modal（不覆盖一级 #grant-modal！）
  openScopeDialog({ title, scope, targets, onConfirm }) {
    const isCustom = scope === 'CUSTOM';
    let selected = (targets || []).map(t => ({ ...t }));
    const S = window.DIR_STORE, H = window.DIR_HELPERS;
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

      const renderDeptTree = (orgNodes, depth = 0) => orgNodes.map(on => {
        const ownDepts = H.flattenTree(H.buildTree(S.depts.filter(d => d.orgId === on.record.id)), new Set());
        const allIds = ownDepts.map(x => x.record.id);
        const allChecked = allIds.length > 0 && allIds.every(id => deptSel.has(id));
        return `
          <div style="padding-left:${depth * 14}px;margin:4px 0;">
            <label class="checkbox-item" style="font-weight:600;">
              <input type="checkbox" data-sc2-org="${on.record.id}" ${allChecked ? 'checked' : ''} ${allIds.length === 0 ? 'disabled' : ''} />
              <span>🏢 ${on.record.name}（全选本组织部门）</span>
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
              <div style="max-height:240px;overflow-y:auto;">${renderDeptTree(orgTree)}</div>
            </div>
          ` : ''}
          <div class="list-editor">
            <div style="font-weight:600;font-size:13px;">监管区划树（已选 ${regSel.size} 项）</div>
            <div style="max-height:240px;overflow-y:auto;">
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
          <div style="font-weight:600;font-size:12px;color:#64748B;">已选目标（点击标签切换「含下级 / 仅本级」，点击 × 移除）：</div>
          <div class="att-chips">
            ${selected.length === 0 ? '<span style="font-size:12px;color:#94A3B8;">暂未选择任何部门或监管区划</span>' : selected.map((t, i) => `
              <span class="att-chip">
                <button type="button" style="border:0;background:transparent;cursor:pointer;color:#18253C;font-size:12px;" data-sc2-sub="${i}">
                  ${t.type === 'DEPT' ? '部门' : '区划'}：${t.type === 'DEPT' ? H.deptName(t.id) : H.regionName(t.id)} <strong>${t.includeSub ? '[含下级✓]' : '[仅本级]'}</strong>
                </button>
                <button type="button" style="border:0;background:transparent;cursor:pointer;color:#CF1322;font-weight:700;" data-sc2-rem="${i}">×</button>
              </span>
            `).join('')}
          </div>
        </div>
      `;

      bodyEl.querySelectorAll('[data-sc2-org]').forEach(cb => cb.addEventListener('change', () => {
        const orgId = cb.getAttribute('data-sc2-org');
        const ids = S.depts.filter(d => d.orgId === orgId).map(d => d.id);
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
      if (selected.length === 0) { window.showToast('请至少勾选一个部门或监管区划', true); return; }
      modal.classList.remove('open');
      onConfirm(selected);
    };
  },

  // 一级大弹窗 #grant-modal：配置权限
  openGrantModal(roleCode) {
    const S = window.RBAC_STORE, H = window.RBAC_HELPERS, gm = S.ui.grantModal;
    const role = H.roleByCode(roleCode);
    if (!role) return;
    const availApps = S.resourceApps.filter(a => H.isSuperSession() || a.tenantAvailable);
    gm.open = true;
    gm.roleCode = roleCode;
    gm.appCode = availApps.some(a => a.appCode === role.appCode) ? role.appCode : availApps[0].appCode;
    gm.activeMenuId = null;
    gm.activeTab = 'actions';
    gm.draft = H.cloneGrant(H.ensureGrant(roleCode));
    this.renderGrantModalInner();
    document.getElementById('grant-modal')?.classList.add('open');
  },

  renderGrantModalInner() {
    const S = window.RBAC_STORE, H = window.RBAC_HELPERS, gm = S.ui.grantModal;
    const role = H.roleByCode(gm.roleCode);
    if (!role || !gm.draft) return;
    const readonly = !H.canEditRole(role);
    const ceiling = H.ceilingForRole(role);
    const rank = S.fieldAccessRank;
    const inh = H.inheritedSources(role.code);
    const availApps = S.resourceApps.filter(a => H.isSuperSession() || a.tenantAvailable);
    const curApp = availApps.find(a => a.appCode === gm.appCode) || availApps[0];

    // 若受天花板约束，仅展示天花板已授权的菜单
    const visibleMenus = curApp.menus.filter(m => !ceiling || (ceiling.menus || []).includes(m.id));
    let activeMenu = visibleMenus.find(m => m.id === gm.activeMenuId) || visibleMenus[0];
    gm.activeMenuId = activeMenu?.id || null;

    document.getElementById('grant-modal-title').innerHTML =
      `配置权限 · ${role.name} <span class="mono" style="font-weight:400;color:#64748B;margin-left:6px;">${role.code}</span> ${H.tenantTag(role.tenantId)}`;

    const groups = new Map();
    visibleMenus.forEach(m => { if (!groups.has(m.group)) groups.set(m.group, []); groups.get(m.group).push(m); });

    const draftMenuSet = new Set(gm.draft.menus || []);
    const menuDirectOn = activeMenu && draftMenuSet.has(activeMenu.id);
    const menuInhFrom = activeMenu ? (inh.menus.get(activeMenu.id) || []) : [];
    const menuEffectiveOn = menuDirectOn || menuInhFrom.length > 0;

    let rightHtml = '';
    if (!activeMenu) {
      rightHtml = `<div class="ant-card"><div class="ant-card-body" style="color:#64748B;text-align:center;">上级权限天花板未开放该应用下的菜单</div></div>`;
    } else if (gm.activeTab === 'actions') {
      const visibleActions = activeMenu.actions.filter(a => !ceiling || Boolean(ceiling.actions?.[a.id]));
      rightHtml = `
        <div class="ant-table-wrap">
          <table class="ant-table">
            <thead><tr><th style="width:46px;">授权</th><th>动作名称</th><th>权限标识</th><th>数据权限范围 (DataScope)</th><th>自定义 / 区划范围</th></tr></thead>
            <tbody id="gm-actions-tbody">
              ${visibleActions.length === 0 ? `<tr><td colspan="5" style="text-align:center;color:#64748B;padding:24px;">受上级权限天花板限制，无可用动作</td></tr>` : visibleActions.map(act => {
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
                    <strong>${act.name}</strong>
                    ${act.followMenu ? '<span class="ant-tag" style="margin-left:4px;">随菜单</span>' : ''}
                    ${inhList.length ? `<div style="margin-top:2px;"><span class="ant-tag ant-tag-processing">继承自：${inhList.map(x => x.roleName).join('、')}</span></div>` : ''}
                  </td>
                  <td class="mono">${act.code}</td>
                  <td>
                    ${checked ? `
                      <select class="ant-select ant-select-sm" data-gm-act-scope="${act.id}" ${readonly ? 'disabled' : ''}>
                        ${S.scopeOptions.map(o => `<option value="${o.value}" ${o.value === curScope ? 'selected' : ''}>${o.label}</option>`).join('')}
                      </select>
                    ` : '<span style="color:#94A3B8;font-size:12px;">勾选后配置（默认全部）</span>'}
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
        ? `<div class="ant-card"><div class="ant-card-body" style="color:#64748B;text-align:center;">该页面无受控敏感字段</div></div>`
        : `
        <div class="ant-table-wrap">
          <table class="ant-table">
            <thead><tr><th>字段名称</th><th>字段 Key</th><th>默认策略</th><th>当前角色字段访问级别</th></tr></thead>
            <tbody id="gm-fields-tbody">
              ${activeMenu.fields.map(fld => {
                const maxAcc = ceiling ? (ceiling.fields?.[fld.id] || 'HIDDEN') : 'WRITABLE';
                const inhList = inh.fields.get(fld.id) || [];
                const curAcc = gm.draft.fields?.[fld.id] || inhList[0]?.access || (rank[fld.defaultAccess] <= rank[maxAcc] ? fld.defaultAccess : maxAcc);
                return `<tr>
                  <td>
                    <strong>${fld.name}</strong>
                    ${fld.sensitive ? '<span class="ant-tag ant-tag-warning" style="margin-left:4px;">敏感</span>' : ''}
                    ${inhList.length ? `<div style="margin-top:2px;"><span class="ant-tag ant-tag-processing">继承自：${inhList.map(x => `${x.roleName}(${H.accessLabel(x.access)})`).join('、')}</span></div>` : ''}
                  </td>
                  <td class="mono">${fld.key}</td>
                  <td>${H.accessLabel(fld.defaultAccess)}</td>
                  <td>
                    <select class="ant-select ant-select-sm" data-gm-fld-acc="${fld.id}" ${readonly ? 'disabled' : ''}>
                      ${S.fieldAccessOptions.map(o => `<option value="${o.value}" ${o.value === curAcc ? 'selected' : ''} ${(rank[o.value] > rank[maxAcc]) ? 'disabled' : ''}>${o.label}${rank[o.value] > rank[maxAcc] ? '（超出上限）' : ''}</option>`).join('')}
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
      ${readonly ? `<div class="ant-alert ant-alert-warning" style="font-size:12px;"><span>当前角色为系统预置模板 (tenant_id = 0)，在业务租户下仅供查看与绑定；如需修改全局模板，请切换至 control 系统超级管理员。</span></div>` : ''}
      ${ceiling ? `<div class="ant-alert ant-alert-info" style="font-size:12px;"><span>受上级权限天花板约束：仅可勾选上级模板已开放的菜单、动作与字段最高访问级别；若上级收回某权限，本角色将自动级联移除。</span></div>` : ''}
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
        <div style="display:flex;align-items:center;gap:8px;">
          <span style="font-size:13px;font-weight:600;">选择应用：</span>
          <select class="ant-select ant-select-sm" id="gm-app-sel" style="width:200px;">
            ${availApps.map(a => `<option value="${a.appCode}" ${a.appCode === curApp.appCode ? 'selected' : ''}>${a.appName}</option>`).join('')}
          </select>
        </div>
        <span style="font-size:12px;color:#64748B;">已选菜单 ${gm.draft.menus.length} 项 · 动作 ${Object.keys(gm.draft.actions).length} 项</span>
      </div>
      <div class="dir-split" style="grid-template-columns:230px minmax(0,1fr);">
        <aside class="dir-tree-pane" style="max-height:380px;">
          <div class="dir-tree-title">菜单列表</div>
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
            <button type="button" class="ant-tab-btn ${gm.activeTab === 'actions' ? 'active' : ''}" data-gm-tab="actions">页面动作与数据范围 DataScope</button>
            <button type="button" class="ant-tab-btn ${gm.activeTab === 'fields' ? 'active' : ''}" data-gm-tab="fields">页面字段访问权限 (${activeMenu?.fields.length || 0})</button>
          </div>
          ${rightHtml}
        </div>
      </div>
    `;

    document.getElementById('btn-grant-save').style.display = readonly ? 'none' : 'inline-flex';

    // Wire GrantModal internal events
    document.getElementById('gm-app-sel')?.addEventListener('change', (e) => { gm.appCode = e.target.value; gm.activeMenuId = null; H.renderGrantModalInner(); });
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
        gm.draft.actions[aid] = {
          scope: sel.value,
          targets: (sel.value === 'REGION' || sel.value === 'CUSTOM') ? prevTargets : []
        };
        H.renderGrantModalInner();
        // 切换到「监管区划」或「自定义」且尚未配置目标时，自动弹出范围选择框！
        if ((sel.value === 'REGION' || sel.value === 'CUSTOM') && gm.draft.actions[aid].targets.length === 0) {
          const act = activeMenu.actions.find(a => a.id === aid);
          H.openScopeDialog({
            title: `配置范围 · ${activeMenu.name} / ${act.name}（${H.scopeLabel(sel.value)}）`,
            scope: sel.value, targets: [],
            onConfirm: (targets) => { gm.draft.actions[aid].targets = targets; H.renderGrantModalInner(); }
          });
        }
      }
    });

    document.getElementById('gm-actions-tbody')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-gm-act-pick]');
      if (!btn) return;
      const aid = btn.getAttribute('data-gm-act-pick');
      const act = activeMenu.actions.find(a => a.id === aid);
      if (!gm.draft.actions[aid]) {
        const inhCfg = (inh.actions.get(aid) || [])[0];
        gm.draft.actions[aid] = { scope: inhCfg?.scope || 'CUSTOM', targets: [...(inhCfg?.targets || [])] };
      }
      const cfg = gm.draft.actions[aid];
      H.openScopeDialog({
        title: `配置范围 · ${activeMenu.name} / ${act.name}（${H.scopeLabel(cfg.scope)}）`,
        scope: cfg.scope, targets: cfg.targets,
        onConfirm: (targets) => { gm.draft.actions[aid].targets = targets; H.renderGrantModalInner(); }
      });
    });

    document.getElementById('gm-fields-tbody')?.addEventListener('change', (e) => {
      const sel = e.target.closest('[data-gm-fld-acc]');
      if (!sel) return;
      gm.draft.fields[sel.getAttribute('data-gm-fld-acc')] = sel.value;
      H.renderGrantModalInner();
    });
  }
};

// ============================================================================
// 1. 角色与权限 (/iam/roles) — 含角色组可见性、激活角色、互斥角色、弹窗配置权限
// ============================================================================
window.selectRoleGroup = function (id) { window.RBAC_STORE.ui.roles.selectedGroupId = id; window.render(); };

window.renderRolesAndGrantsPage = function () {
  const S = window.RBAC_STORE, H = window.RBAC_HELPERS, ui = S.ui.roles;
  const visGroups = S.roleGroups.filter(g => H.isGroupVisible(g));
  const visRoles = S.roles.filter(r => H.isRoleVisible(r));

  const filtered = visRoles.filter(r => {
    if (ui.selectedGroupId && r.groupId !== ui.selectedGroupId) return false;
    if (ui.name && !r.name.toLowerCase().includes(ui.name.toLowerCase())) return false;
    if (ui.code && !r.code.toLowerCase().includes(ui.code.toLowerCase())) return false;
    if (ui.scopeLayer) {
      if (ui.scopeLayer === 'SYS' && r.tenantId !== -1) return false;
      if (ui.scopeLayer === 'PRESET' && r.tenantId !== 0) return false;
      if (ui.scopeLayer === 'CUSTOM' && typeof r.tenantId !== 'string') return false;
    }
    if (ui.status && r.status !== ui.status) return false;
    return true;
  });

  return `
    <div class="page-header-row">
      <h2 class="page-header-title">角色与权限</h2>
      <div style="display:flex;gap:8px;">
        <button class="ant-btn" id="btn-rg-create">+ 新增角色组</button>
        <button class="ant-btn ant-btn-primary" id="btn-role-create">+ 新增角色</button>
      </div>
    </div>
    <div class="dir-split">
      <aside class="dir-tree-pane">
        <div class="dir-tree-title">角色组（当前视角可见）</div>
        <div class="dir-tree-list">
          <button type="button" class="dir-tree-node ${!ui.selectedGroupId ? 'active' : ''}" onclick="selectRoleGroup('')">
            <span class="dir-tree-label">🛡️ 全部可见角色</span><span class="dir-tree-count">${visRoles.length}</span>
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
          <input class="ant-input" id="rl-f-name" style="width:135px;" placeholder="角色名称" value="${ui.name.replace(/"/g, '&quot;')}" />
          <input class="ant-input" id="rl-f-code" style="width:145px;" placeholder="角色编码" value="${ui.code.replace(/"/g, '&quot;')}" />
          <select class="ant-select" id="rl-f-layer">
            <option value="">全部归属层级</option>
            ${H.isSuperSession() ? `<option value="SYS" ${ui.scopeLayer === 'SYS' ? 'selected' : ''}>系统级 (-1)</option>` : ''}
            <option value="PRESET" ${ui.scopeLayer === 'PRESET' ? 'selected' : ''}>系统预置 (0)</option>
            <option value="CUSTOM" ${ui.scopeLayer === 'CUSTOM' ? 'selected' : ''}>租户自定义</option>
          </select>
          <select class="ant-select" id="rl-f-status"><option value="">全部状态</option><option value="已启用" ${ui.status === '已启用' ? 'selected' : ''}>已启用</option><option value="已停用" ${ui.status === '已停用' ? 'selected' : ''}>已停用</option></select>
          <button class="ant-btn ant-btn-primary" id="btn-rl-search">查询</button>
          <button class="ant-btn" id="btn-rl-reset">重置</button>
        </div></div>
        <div class="ant-table-wrap">
          <table class="ant-table">
            <thead><tr>
              <th>角色名称</th><th>角色编码</th><th>归属 (tenant_id)</th><th>继承 / 互斥</th>
              <th>高危会话激活</th><th>授权统计</th><th>状态</th><th>操作</th>
            </tr></thead>
            <tbody id="rl-tbody">
              ${filtered.length === 0 ? `<tr><td colspan="8" style="text-align:center;color:#64748B;padding:28px;">暂无匹配角色</td></tr>` : filtered.map(r => {
                const g = H.ensureGrant(r.code);
                const inh = H.inheritedSources(r.code);
                const menuTotal = new Set([...(g.menus || []), ...inh.menus.keys()]).size;
                const actTotal = new Set([...Object.keys(g.actions || {}), ...inh.actions.keys()]).size;
                const editable = H.canEditRole(r);
                const inhTags = (r.parentCodes || []).map(pc => `<span class="ant-tag ant-tag-processing" style="margin:1px;">继承:${H.roleByCode(pc)?.name || pc}</span>`).join('');
                const mutTags = (r.mutexCodes || []).filter(mc => H.roleByCode(mc) && H.isRoleVisible(H.roleByCode(mc))).map(mc => `<span class="ant-tag ant-tag-warning" style="margin:1px;">互斥:${H.roleByCode(mc)?.name || mc}</span>`).join('');
                return `<tr>
                  <td><strong>${r.name}</strong><div style="font-size:12px;color:#64748B;">${H.groupName(r.groupId)}</div></td>
                  <td class="mono">${r.code}</td>
                  <td>${H.tenantTag(r.tenantId)}</td>
                  <td>${(inhTags + mutTags) || '<span style="color:#94A3B8;">—</span>'}</td>
                  <td>
                    ${r.needActivation
                      ? `${r.activated ? '<span class="ant-tag ant-tag-success">已激活 (50m)</span>' : '<span class="ant-tag">未激活</span>'}
                         <button class="ant-btn ant-btn-link" style="margin-left:4px;" data-rl-act="activate" data-code="${r.code}">${r.activated ? '释放' : '激活'}</button>`
                      : '<span style="color:#94A3B8;font-size:12px;">常驻生效</span>'}
                  </td>
                  <td style="font-size:12px;">${menuTotal} 菜单 · ${actTotal} 动作</td>
                  <td>${window.STATUS_TAG(r.status)}</td>
                  <td><div class="table-actions">
                    <button class="ant-btn ant-btn-link" data-rl-act="grant" data-code="${r.code}">${editable ? '配置权限' : '查看权限'}</button>
                    ${editable ? `
                      <button class="ant-btn ant-btn-link" data-rl-act="edit" data-code="${r.code}">编辑</button>
                      <button class="ant-btn ant-btn-link" data-rl-act="status" data-code="${r.code}">${r.status === '已启用' ? '停用' : '启用'}</button>
                      ${typeof r.tenantId === 'string' ? `<button class="ant-btn ant-btn-link danger" data-rl-act="delete" data-code="${r.code}">删除</button>` : ''}
                    ` : '<span style="font-size:12px;color:#94A3B8;">预置只读</span>'}
                  </div></td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
          <div class="table-footer"><span>共 ${filtered.length} 个可见角色</span><span>-1 系统级仅 control 可见 · 0 预置模板全局生效并级联裁剪 · 租户自定义跨租户隔离</span></div>
        </div>
      </div>
    </div>
  `;
};

window.wireRolesAndGrantsHandlers = function () {
  const S = window.RBAC_STORE, H = window.RBAC_HELPERS, ui = S.ui.roles, gm = S.ui.grantModal;

  // 绑定一级权限弹窗保存与关闭按钮
  const closeGm = () => { gm.open = false; document.getElementById('grant-modal')?.classList.remove('open'); };
  document.getElementById('btn-grant-close').onclick = closeGm;
  document.getElementById('btn-grant-cancel').onclick = closeGm;
  document.getElementById('btn-grant-save').onclick = () => {
    if (!gm.roleCode || !gm.draft) return;
    S.grantsByRole[gm.roleCode] = H.cloneGrant(gm.draft);
    const cascaded = H.cascadePruneFromCeiling(gm.roleCode);
    window.DIR_HELPERS.recordOpLog({
      type: 'ROLE_GRANT_UPDATE', action: '保存角色权限与数据范围', targetType: 'ROLE', targetId: gm.roleCode,
      reason: `更新 ${H.roleByCode(gm.roleCode)?.name}${cascaded.length ? `（级联裁剪下级角色：${cascaded.join('、')}）` : ''}`
    });
    closeGm();
    window.render();
    window.showToast(cascaded.length ? `权限已保存，并自动级联裁剪了「${cascaded.join('、')}」中超出上限的权限` : '角色权限配置已保存');
  };

  const openRoleModal = (editing) => {
    const visRoles = S.roles.filter(r => H.isRoleVisible(r) && (!editing || r.code !== editing.code));
    const editableGroups = S.roleGroups.filter(g => H.isSuperSession() ? H.isGroupVisible(g) : g.tenantId === H.currentTenantId() || g.tenantId === 0);
    const fields = [
      { key: 'name', label: '角色名称', required: true },
      { key: 'code', label: '角色编码', required: true },
      { key: 'groupId', label: '所属角色组', type: 'selectObj', required: true, options: editableGroups.map(g => ({ value: g.id, label: `${g.name}` })) },
      ...(H.isSuperSession() && !editing ? [{
        key: 'tenantLayer', label: '角色归属层级 (tenant_id)', type: 'selectObj',
        options: [{ value: '0', label: '系统预置模板 (0 · 全企业生效)' }, { value: 'test1', label: '租户自定义 (test1)' }, { value: '-1', label: '平台系统级 (-1 · 仅 control 可见)' }]
      }] : []),
      { key: 'risk', label: '风险等级', type: 'select', options: ['LOW', 'MEDIUM', 'HIGH'] },
      { key: 'needActivation', label: '高危会话手动激活', type: 'selectObj', options: [{ value: 'false', label: '否（常驻生效）' }, { value: 'true', label: '是（需在列表手动激活）' }] },
      { key: 'status', label: '状态', type: 'select', options: ['已启用', '已停用'] },
      { key: 'parentCodes', label: '继承父角色（RBAC3 多继承，防环）', type: 'checkboxes', options: visRoles.map(r => ({ value: r.code, label: `${r.name} (${r.code})` })) },
      { key: 'mutexCodes', label: '互斥角色（SSD 职责分离，不可同时绑定同一职员）', type: 'checkboxes', options: visRoles.map(r => ({ value: r.code, label: `${r.name} (${r.code})` })) },
      { key: 'note', label: '职责说明', type: 'textarea' }
    ];
    window.openRichModal({
      title: editing ? `编辑角色 · ${editing.name}` : '新增角色',
      fields,
      initialValues: editing
        ? { ...editing, needActivation: String(Boolean(editing.needActivation)) }
        : { groupId: editableGroups[0]?.id || '', tenantLayer: H.isSuperSession() ? '0' : 'test1', risk: 'LOW', needActivation: 'false', status: '已启用', parentCodes: [], mutexCodes: [] },
      onSubmit: (v) => {
        if (S.roles.some(x => x.code.toLowerCase() === v.code.toLowerCase() && (!editing || x.id !== editing.id))) { window.showToast(`角色编码 ${v.code} 已存在`, true); return false; }
        for (const pc of (v.parentCodes || [])) if (editing && H.wouldCycle(editing.code, pc)) { window.showToast(`不能继承 ${pc}：会形成循环继承`, true); return false; }
        const needAct = v.needActivation === 'true';
        if (editing) {
          Object.assign(editing, v, { needActivation: needAct });
          window.DIR_HELPERS.recordOpLog({ type: 'ROLE_UPDATE', action: '编辑角色', targetType: 'ROLE', targetId: editing.code, reason: `更新角色 ${editing.name}` });
          window.showToast('角色已更新');
        } else {
          const tid = H.isSuperSession() ? (v.tenantLayer === '-1' ? -1 : v.tenantLayer === '0' ? 0 : 'test1') : H.currentTenantId();
          const item = { id: `role-${Date.now()}`, tenantId: tid, appCode: 'tianquan', activated: false, ...v, needActivation: needAct };
          S.roles.push(item);
          window.DIR_STORE.roleCatalog.push({ code: item.code, name: item.name, app: '天权', risk: item.risk });
          window.DIR_HELPERS.recordOpLog({ type: 'ROLE_CREATE', action: '新增角色', targetType: 'ROLE', targetId: item.code, reason: `新增角色 ${item.name} (tenant_id=${tid})` });
          window.showToast('角色已创建，可点击「配置权限」弹窗授权');
        }
        window.render();
      }
    });
  };

  document.getElementById('btn-rg-create')?.addEventListener('click', () => {
    const tid = H.isSuperSession() ? 0 : H.currentTenantId();
    window.openRichModal({
      title: '新增角色组',
      fields: [
        { key: 'name', label: '角色组名称', required: true },
        { key: 'code', label: '角色组编码', required: true },
        ...(H.isSuperSession() ? [{ key: 'layer', label: '归属层级 (tenant_id)', type: 'selectObj', options: [{ value: '0', label: '系统预置 (0)' }, { value: '-1', label: '平台系统级 (-1)' }, { value: 'test1', label: '租户自定义 (test1)' }] }] : []),
        { key: 'note', label: '说明', type: 'textarea' }
      ],
      initialValues: { layer: String(tid) },
      onSubmit: (v) => {
        const finalTid = H.isSuperSession() ? (v.layer === '-1' ? -1 : v.layer === '0' ? 0 : 'test1') : tid;
        S.roleGroups.push({ id: `rg-${Date.now()}`, tenantId: finalTid, name: v.name, code: v.code, note: v.note });
        window.render(); window.showToast('角色组已创建');
      }
    });
  });
  document.getElementById('btn-role-create')?.addEventListener('click', () => openRoleModal(null));

  const apply = () => { Object.assign(ui, { name: document.getElementById('rl-f-name').value.trim(), code: document.getElementById('rl-f-code').value.trim(), scopeLayer: document.getElementById('rl-f-layer').value, status: document.getElementById('rl-f-status').value }); window.render(); };
  document.getElementById('btn-rl-search')?.addEventListener('click', apply);
  ['rl-f-layer', 'rl-f-status'].forEach(id => document.getElementById(id)?.addEventListener('change', apply));
  document.getElementById('btn-rl-reset')?.addEventListener('click', () => { Object.assign(ui, { name: '', code: '', scopeLayer: '', status: '' }); window.render(); });

  document.getElementById('rl-tbody')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-rl-act]'); if (!btn) return;
    const act = btn.getAttribute('data-rl-act'), code = btn.getAttribute('data-code'), r = H.roleByCode(code); if (!r) return;
    if (act === 'grant') H.openGrantModal(code);
    else if (act === 'activate') {
      r.activated = !r.activated;
      window.DIR_HELPERS.recordOpLog({ type: 'ROLE_ACTIVATION', action: r.activated ? '激活高危角色' : '释放高危角色', targetType: 'ROLE', targetId: r.code, reason: `${r.name}` });
      window.render(); window.showToast(r.activated ? `已临时激活角色「${r.name}」` : `已释放角色「${r.name}」`);
    } else if (act === 'edit') openRoleModal(r);
    else if (act === 'status') {
      const next = r.status === '已启用' ? '已停用' : '已启用';
      window.DIR_HELPERS.openConfirmWithReason({ title: `${next === '已停用' ? '停用' : '启用'}角色 · ${r.name}`, description: `二次确认：将角色「${r.name}」变更为「${next}」？`, onConfirm: (reason) => { r.status = next; window.DIR_HELPERS.recordOpLog({ type: 'ROLE_STATUS_CHANGE', action: `${next === '已停用' ? '停用' : '启用'}角色`, targetType: 'ROLE', targetId: r.code, reason }); window.render(); window.showToast(`角色已${next}`); } });
    } else if (act === 'delete') {
      if (window.DIR_STORE.staffs.some(st => (st.roles || []).includes(code))) { window.showToast('无法删除：仍有职员绑定此角色', true); return; }
      window.DIR_HELPERS.openConfirmWithReason({ title: `删除角色 · ${r.name}`, description: `二次确认：删除自定义角色「${r.name}」？`, onConfirm: (reason) => { S.roles = S.roles.filter(x => x.code !== code); window.DIR_HELPERS.recordOpLog({ type: 'ROLE_DELETE', action: '删除角色', targetType: 'ROLE', targetId: code, reason }); window.render(); window.showToast('角色已删除'); } });
    }
  });
};

// ============================================================================
// 2. 应用与资源目录 (/iam/catalog/apps) — 支持菜单/动作/受控字段完整维护
// ============================================================================
window.selectCatalogApp = function (code) { window.RBAC_STORE.ui.catalog.appCode = code; window.render(); };

window.renderCatalogAppsPage = function () {
  const S = window.RBAC_STORE, ui = S.ui.catalog;
  const app = S.resourceApps.find(a => a.appCode === ui.appCode) || S.resourceApps[0];
  return `
    <div class="page-header-row">
      <h2 class="page-header-title">应用与资源目录</h2>
      <button class="ant-btn ant-btn-primary" id="btn-cat-add-menu">+ 新增页面菜单资源</button>
    </div>
    <div class="dir-split">
      <aside class="dir-tree-pane">
        <div class="dir-tree-title">应用列表</div>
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
            <span class="ant-tag ${app.tenantAvailable ? 'ant-tag-success' : 'ant-tag-warning'}">${app.scopeType}（${app.tenantAvailable ? '对企业租户开放' : '仅 control 平台治理可用'}）</span>
          </div>
        </div>
        ${app.menus.map(m => `
          <div class="ant-card">
            <div class="ant-card-head">
              <div><strong>${m.name}</strong> <span class="ant-tag" style="margin-left:6px;">${m.group}</span> <span class="mono" style="color:#64748B;margin-left:6px;">${m.code} · ${m.route}</span></div>
              <div style="display:flex;gap:8px;">
                <button class="ant-btn ant-btn-sm" data-cat-add-act="${m.id}">+ 新增动作</button>
                <button class="ant-btn ant-btn-sm" data-cat-add-fld="${m.id}">+ 新增受控字段</button>
              </div>
            </div>
            <div class="ant-card-body" style="display:flex;flex-direction:column;gap:10px;">
              <div>
                <div style="font-size:12px;font-weight:600;color:#64748B;margin-bottom:6px;">页面动作（默认均支持 DataScope，初始为「全部」）</div>
                <div class="att-chips">
                  ${m.actions.map(a => `<span class="att-chip"><strong>${a.name}</strong> <span class="mono">${a.code}</span> ${a.followMenu ? '<span class="ant-tag">随菜单默认勾选</span>' : ''}</span>`).join('')}
                </div>
              </div>
              <div>
                <div style="font-size:12px;font-weight:600;color:#64748B;margin-bottom:6px;">页面受控字段</div>
                <div class="att-chips">
                  ${m.fields.length === 0 ? '<span style="font-size:12px;color:#94A3B8;">暂无受控字段</span>' : m.fields.map(f => `<span class="att-chip"><strong>${f.name}</strong> <span class="mono">${f.key}</span> ${f.sensitive ? '<span class="ant-tag ant-tag-warning">敏感</span>' : ''} <span class="ant-tag">默认:${window.RBAC_HELPERS.accessLabel(f.defaultAccess)}</span></span>`).join('')}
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
      title: `新增菜单资源 · ${app.appName}`,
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
        { key: 'name', label: '动作名称', required: true, placeholder: '如 导出列表' },
        { key: 'code', label: '权限标识', required: true, placeholder: '如 staff:export' },
        { key: 'followMenu', label: '随菜单默认勾选', type: 'selectObj', options: [{ value: 'false', label: '否' }, { value: 'true', label: '是' }] }
      ],
      onSubmit: (v) => { m.actions.push({ id: `a-${Date.now()}`, name: v.name, code: v.code, followMenu: v.followMenu === 'true' }); window.render(); window.showToast('动作已新增'); }
    });
  }));
  document.querySelectorAll('[data-cat-add-fld]').forEach(btn => btn.addEventListener('click', () => {
    const m = app.menus.find(x => x.id === btn.getAttribute('data-cat-add-fld'));
    window.openRichModal({
      title: `新增受控字段 · ${m.name}`,
      fields: [
        { key: 'name', label: '字段名称', required: true, placeholder: '如 薪资标准' },
        { key: 'key', label: '字段 Key', required: true, placeholder: '如 staff.salary' },
        { key: 'sensitive', label: '是否敏感字段', type: 'selectObj', options: [{ value: 'true', label: '是' }, { value: 'false', label: '否' }] },
        { key: 'defaultAccess', label: '默认访问级别', type: 'selectObj', options: S.fieldAccessOptions }
      ],
      onSubmit: (v) => { m.fields.push({ id: `f-${Date.now()}`, name: v.name, key: v.key, sensitive: v.sensitive === 'true', defaultAccess: v.defaultAccess }); window.render(); window.showToast('受控字段已新增'); }
    });
  }));
};
