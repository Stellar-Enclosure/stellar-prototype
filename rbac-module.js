// ============================================================================
// 天权 (Tianquan) RBAC3 授权、字段级 DataScope 与收口后的资源目录模块
// - 标准 RBAC3：角色组 + 角色继承（DAG 防环）+ 继承权限只读展示 + SSD/DSD 互斥约束
// - 对齐 test：双栏 GrantEditor（菜单 -> 动作 -> 8 种 DataScope）+ 双树 ScopeDialog（组织部门树 + 监管区划树）
// - 字段级权限与字段级 DataScope（HIDDEN / MASKED / READONLY / WRITABLE + 每字段独立 DataScope）
// - 收口资源目录为 2 页：应用与资源目录 + Manifest 版本与发布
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

  // 角色组 (Role Groups)
  roleGroups: [
    { id: 'rg-1', code: 'PLATFORM_GOV', name: '平台治理角色组', note: '平台级与应用级超级管理员角色' },
    { id: 'rg-2', code: 'TENANT_MGMT', name: '租户管理角色组', note: '租户内组织、职员与业务管理角色' },
    { id: 'rg-3', code: 'AUDIT_COMP', name: '安全合规角色组', note: '只读审计与合规监督角色' }
  ],

  // 角色表（支持角色组 + RBAC3 继承 parentCodes）
  roles: [
    {
      id: 'role-1', code: 'SYSTEM_SUPER_ADMIN', name: '系统超级管理员', groupId: 'rg-1',
      appScope: '全平台', roleType: '系统级', risk: 'HIGH', status: '已启用',
      parentCodes: ['TIANQUAN_ADMIN', 'TIANXUAN_ADMIN', 'TIANSHU_READER'],
      note: '按 RBAC3 角色继承，自动继承全部应用管理员权限'
    },
    {
      id: 'role-2', code: 'TIANQUAN_ADMIN', name: '天权身份管理员', groupId: 'rg-1',
      appScope: '天权', roleType: '应用级', risk: 'HIGH', status: '已启用',
      parentCodes: [], note: '管理天权租户、组织、职员、用户与角色授权'
    },
    {
      id: 'role-3', code: 'TENANT_ADMIN', name: '租户管理员', groupId: 'rg-2',
      appScope: '天权', roleType: '租户级', risk: 'MEDIUM', status: '已启用',
      parentCodes: [], note: '仅管理本租户内目录、职员与业务系统权限，无紫微平台治理权限'
    },
    {
      id: 'role-4', code: 'TIANXUAN_ADMIN', name: '天璇应用管理员', groupId: 'rg-1',
      appScope: '天璇', roleType: '应用级', risk: 'MEDIUM', status: '已启用',
      parentCodes: [], note: '管理天璇动态线程池与告警规则'
    },
    {
      id: 'role-5', code: 'TIANSHU_READER', name: '天枢配置只读', groupId: 'rg-1',
      appScope: '天枢', roleType: '应用级', risk: 'LOW', status: '已启用',
      parentCodes: [], note: '只读查看天枢服务注册中心与配置项'
    },
    {
      id: 'role-6', code: 'AUDIT_READONLY', name: '安全审计只读', groupId: 'rg-3',
      appScope: '天权', roleType: '租户级', risk: 'LOW', status: '已启用',
      parentCodes: [], note: '仅查看授权审计与操作日志，不可变更业务数据'
    }
  ],

  // 统一资源目录：业务线 -> 应用 -> 菜单 -> 动作(scoped/followMenu) + 字段(sensitive/defaultAccess)
  resourceApps: [
    {
      appCode: 'tianquan', appName: '天权 · 身份与权限', bizCode: 'xingyuan',
      menus: [
        {
          id: 'm-tq-staffs', group: '目录', code: 'tianquan.menu.staffs', name: '职员管理', route: '/iam/staffs',
          actions: [
            { id: 'a-stf-list', code: 'staff:list', name: '查询职员列表', scoped: true, followMenu: true },
            { id: 'a-stf-create', code: 'staff:create', name: '新增职员', scoped: true, followMenu: false },
            { id: 'a-stf-edit', code: 'staff:edit', name: '编辑职员档案', scoped: true, followMenu: false },
            { id: 'a-stf-bind', code: 'staff:role:assign', name: '职员角色绑定', scoped: true, followMenu: false },
            { id: 'a-stf-archive', code: 'staff:archive', name: '停用 / 离职归档', scoped: true, followMenu: false }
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
            { id: 'a-usr-list', code: 'user:list', name: '查询用户列表', scoped: true, followMenu: true },
            { id: 'a-usr-edit', code: 'user:edit', name: '编辑用户基础信息', scoped: true, followMenu: false }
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
            { id: 'a-org-list', code: 'org:list', name: '查询组织架构', scoped: true, followMenu: true },
            { id: 'a-org-write', code: 'org:write', name: '维护组织 / 部门 / 岗位', scoped: true, followMenu: false },
            { id: 'a-reg-write', code: 'region:write', name: '维护监管区划与层级', scoped: false, followMenu: false }
          ],
          fields: [
            { id: 'f-org-credit', key: 'org.creditCode', name: '统一社会信用代码', sensitive: false, defaultAccess: 'READONLY' },
            { id: 'f-org-legal', key: 'org.legalRep', name: '法定代表人', sensitive: false, defaultAccess: 'READONLY' }
          ]
        },
        {
          id: 'm-tq-roles', group: '授权', code: 'tianquan.menu.roles', name: '角色与权限配置', route: '/iam/roles',
          actions: [
            { id: 'a-role-list', code: 'role:list', name: '查看角色列表', scoped: false, followMenu: true },
            { id: 'a-role-grant', code: 'role:grant', name: '配置角色权限与数据范围', scoped: false, followMenu: false }
          ],
          fields: []
        },
        {
          id: 'm-tq-oplogs', group: '诊断', code: 'tianquan.menu.oplogs', name: '操作日志与授权审计', route: '/iam/diagnostics/operation-logs',
          actions: [
            { id: 'a-oplog-read', code: 'oplog:read', name: '查看操作日志', scoped: true, followMenu: true },
            { id: 'a-audit-read', code: 'audit:read', name: '查看授权审计', scoped: true, followMenu: true }
          ],
          fields: []
        }
      ]
    },
    {
      appCode: 'tianshu', appName: '天枢 · 配置中心', bizCode: 'xingyuan',
      menus: [
        {
          id: 'm-ts-reg', group: '运行态', code: 'tianshu.menu.registry', name: '服务注册中心', route: '/registry',
          actions: [
            { id: 'a-ts-reg-read', code: 'tianshu:registry:read', name: '查看服务与实例', scoped: false, followMenu: true }
          ],
          fields: []
        },
        {
          id: 'm-ts-cfg', group: '配置管理', code: 'tianshu.menu.configs', name: '配置项管理', route: '/configs',
          actions: [
            { id: 'a-ts-cfg-read', code: 'tianshu:config:read', name: '查询配置项', scoped: true, followMenu: true },
            { id: 'a-ts-cfg-pub', code: 'tianshu:config:publish', name: '发布配置项', scoped: true, followMenu: false }
          ],
          fields: [
            { id: 'f-ts-val', key: 'config.secretValue', name: '加密配置值', sensitive: true, defaultAccess: 'MASKED' }
          ]
        }
      ]
    },
    {
      appCode: 'tianxuan', appName: '天璇 · 运行治理', bizCode: 'xingyuan',
      menus: [
        {
          id: 'm-tx-dtp', group: '运行治理', code: 'tianxuan.menu.dtp', name: '动态线程池工作台', route: '/dtp',
          actions: [
            { id: 'a-tx-read', code: 'tianxuan:dtp:read', name: '查看运行指标', scoped: false, followMenu: true },
            { id: 'a-tx-tune', code: 'tianxuan:dtp:tune', name: '动态调参与告警配置', scoped: false, followMenu: false }
          ],
          fields: []
        }
      ]
    }
  ],

  // 角色直接授权表（不含继承；继承在运行时按 RBAC3 展开）
  // grantsByRole[roleCode] = { menus: Set<menuId>, actions: { [actionId]: { scope, targets: [{type:'DEPT'|'REGION', id, includeSub}] } }, fields: { [fieldId]: { access, scope, targets } } }
  grantsByRole: {
    TIANQUAN_ADMIN: {
      menus: ['m-tq-staffs', 'm-tq-users', 'm-tq-orgs', 'm-tq-roles', 'm-tq-oplogs'],
      actions: {
        'a-stf-list': { scope: 'ALL', targets: [] }, 'a-stf-create': { scope: 'ALL', targets: [] },
        'a-stf-edit': { scope: 'ALL', targets: [] }, 'a-stf-bind': { scope: 'ALL', targets: [] },
        'a-stf-archive': { scope: 'ALL', targets: [] },
        'a-usr-list': { scope: 'ALL', targets: [] }, 'a-usr-edit': { scope: 'ALL', targets: [] },
        'a-org-list': { scope: 'ALL', targets: [] }, 'a-org-write': { scope: 'ALL', targets: [] },
        'a-reg-write': { scope: 'NONE', targets: [] },
        'a-role-list': { scope: 'NONE', targets: [] }, 'a-role-grant': { scope: 'NONE', targets: [] },
        'a-oplog-read': { scope: 'ALL', targets: [] }, 'a-audit-read': { scope: 'ALL', targets: [] }
      },
      fields: {
        'f-usr-mobile': { access: 'WRITABLE', scope: 'ALL', targets: [] },
        'f-usr-idcard': { access: 'WRITABLE', scope: 'ALL', targets: [] },
        'f-usr-bank': { access: 'READONLY', scope: 'ORG_AND_SUB', targets: [] },
        'f-stf-resume': { access: 'WRITABLE', scope: 'ALL', targets: [] }
      }
    },
    TENANT_ADMIN: {
      menus: ['m-tq-staffs', 'm-tq-users', 'm-tq-orgs', 'm-tq-roles'],
      actions: {
        'a-stf-list': { scope: 'ORG_AND_SUB', targets: [] },
        'a-stf-create': { scope: 'ORG_AND_SUB', targets: [] },
        'a-stf-edit': { scope: 'ORG_AND_SUB', targets: [] },
        'a-stf-bind': { scope: 'ORG_AND_SUB', targets: [] },
        'a-usr-list': { scope: 'ORG_AND_SUB', targets: [] },
        'a-org-list': { scope: 'ORG_AND_SUB', targets: [] },
        'a-org-write': { scope: 'ORG_AND_SUB', targets: [] },
        'a-role-list': { scope: 'NONE', targets: [] }
      },
      fields: {
        'f-usr-mobile': { access: 'READONLY', scope: 'ORG_AND_SUB', targets: [] },
        'f-usr-idcard': { access: 'MASKED', scope: 'ORG_AND_SUB', targets: [] },
        'f-usr-bank': { access: 'READONLY', scope: 'DEPT_AND_SUB', targets: [] },
        'f-stf-work': { access: 'WRITABLE', scope: 'ORG_AND_SUB', targets: [] },
        'f-stf-resume': { access: 'READONLY', scope: 'ORG_AND_SUB', targets: [] }
      }
    },
    TIANXUAN_ADMIN: {
      menus: ['m-tx-dtp'],
      actions: { 'a-tx-read': { scope: 'NONE', targets: [] }, 'a-tx-tune': { scope: 'NONE', targets: [] } },
      fields: {}
    },
    TIANSHU_READER: {
      menus: ['m-ts-reg', 'm-ts-cfg'],
      actions: { 'a-ts-reg-read': { scope: 'NONE', targets: [] }, 'a-ts-cfg-read': { scope: 'REGION', targets: [{ type: 'REGION', id: 'reg-1', includeSub: true }] } },
      fields: { 'f-ts-val': { access: 'MASKED', scope: 'ALL', targets: [] } }
    },
    AUDIT_READONLY: {
      menus: ['m-tq-oplogs'],
      actions: { 'a-oplog-read': { scope: 'ALL', targets: [] }, 'a-audit-read': { scope: 'ALL', targets: [] } },
      fields: {}
    },
    SYSTEM_SUPER_ADMIN: { menus: [], actions: {}, fields: {} }
  },

  // Manifest 版本与差异（收口原候选激活 + 差异对比）
  manifests: [
    {
      id: 'mf-15', rev: 'rev-15', version: 'v15', status: 'CANDIDATE', createdAt: '2026-12-11 17:15:00', opId: 'op-20261211-015',
      diffs: [
        { change: 'ADDED', obj: 'MENU', key: 'tianquan.menu.regions', desc: '新增监管区划及层级设置资源', expanded: '是' },
        { change: 'ADDED', obj: 'FIELD_SCOPE', key: 'user.idCards / user.bankCards', desc: '启用字段级 DataScope 脱敏与范围控制', expanded: '否' },
        { change: 'REMOVED', obj: 'PAGE', key: 'tianquan.page.overview', desc: '下线无效治理概览页', expanded: '否' }
      ]
    },
    {
      id: 'mf-14', rev: 'rev-14', version: 'v14', status: 'ACTIVE', createdAt: '2026-12-10 11:20:00', opId: 'op-20261210-008',
      diffs: [
        { change: 'ADDED', obj: 'APP', key: 'portal.menu.tianxuan', desc: '接入天璇运行治理应用', expanded: '是' }
      ]
    }
  ],

  ui: {
    roles: { selectedGroupId: '', name: '', code: '', roleType: '', status: '', editingGrantRoleCode: null },
    grant: { appCode: 'tianquan', activeMenuId: 'm-tq-staffs', activeTab: 'actions' },
    catalog: { appCode: 'tianquan', q: '' },
    manifests: { selectedId: 'mf-15' }
  }
};

window.RBAC_HELPERS = {
  scopeLabel(v) { return window.RBAC_STORE.scopeOptions.find(s => s.value === v)?.label || v || '—'; },
  accessLabel(v) { return window.RBAC_STORE.fieldAccessOptions.find(a => a.value === v)?.label || v || '—'; },
  groupName(id) { return window.RBAC_STORE.roleGroups.find(g => g.id === id)?.name || '—'; },
  roleByCode(code) { return window.RBAC_STORE.roles.find(r => r.code === code) || null; },

  // RBAC3 递归展开所有祖先角色（DAG 防环）
  ancestorRoles(roleCode, visited = new Set()) {
    const r = this.roleByCode(roleCode);
    if (!r) return [];
    const out = [];
    for (const pCode of (r.parentCodes || [])) {
      if (visited.has(pCode) || pCode === roleCode) continue;
      visited.add(pCode);
      const pr = this.roleByCode(pCode);
      if (pr) {
        out.push(pr);
        out.push(...this.ancestorRoles(pCode, visited));
      }
    }
    return out;
  },

  // 检查是否会形成继承环
  wouldCycle(roleCode, candidateParentCode) {
    if (roleCode === candidateParentCode) return true;
    return this.ancestorRoles(candidateParentCode).some(r => r.code === roleCode);
  },

  // 获取某角色继承来源（menuId / actionId / fieldId -> 来源角色名列表）
  inheritedSources(roleCode) {
    const ancestors = this.ancestorRoles(roleCode);
    const menus = new Map(), actions = new Map(), fields = new Map();
    for (const anc of ancestors) {
      const g = window.RBAC_STORE.grantsByRole[anc.code];
      if (!g) continue;
      for (const m of (g.menus || [])) {
        if (!menus.has(m)) menus.set(m, []);
        menus.get(m).push(anc.name);
      }
      for (const [aid, cfg] of Object.entries(g.actions || {})) {
        if (!actions.has(aid)) actions.set(aid, []);
        actions.get(aid).push({ roleName: anc.name, ...cfg });
      }
      for (const [fid, cfg] of Object.entries(g.fields || {})) {
        if (!fields.has(fid)) fields.set(fid, []);
        fields.get(fid).push({ roleName: anc.name, ...cfg });
      }
    }
    return { menus, actions, fields };
  },

  ensureGrant(roleCode) {
    if (!window.RBAC_STORE.grantsByRole[roleCode]) {
      window.RBAC_STORE.grantsByRole[roleCode] = { menus: [], actions: {}, fields: {} };
    }
    return window.RBAC_STORE.grantsByRole[roleCode];
  },

  formatTargets(targets) {
    if (!targets || targets.length === 0) return '未选择范围';
    return targets.map(t => {
      const name = t.type === 'DEPT' ? window.DIR_HELPERS.deptName(t.id) : window.DIR_HELPERS.regionName(t.id);
      return `${t.type === 'DEPT' ? '部门' : '区划'}:${name}${t.includeSub ? '(含下级)' : ''}`;
    }).join('；');
  },

  // 双树 ScopeDialog（左：组织-部门树，右：监管区划树）
  openScopeDialog({ title, scope, targets, onConfirm }) {
    const isCustom = scope === 'CUSTOM';
    let selected = (targets || []).map(t => ({ ...t }));
    const S = window.DIR_STORE, H = window.DIR_HELPERS;

    const renderBody = () => {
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
              <input type="checkbox" data-sc-org="${on.record.id}" ${allChecked ? 'checked' : ''} ${allIds.length === 0 ? 'disabled' : ''} />
              <span>🏢 ${on.record.name}</span>
            </label>
          </div>
          ${ownDepts.map(dn => `
            <div style="padding-left:${(depth + 1 + dn.depth) * 16}px;margin:3px 0;">
              <label class="checkbox-item">
                <input type="checkbox" data-sc-dept="${dn.record.id}" ${deptSel.has(dn.record.id) ? 'checked' : ''} />
                <span>📁 ${dn.record.name} <span class="mono" style="color:#64748B;">${dn.record.code}</span></span>
              </label>
            </div>
          `).join('')}
          ${renderDeptTree(on.children, depth + 1)}
        `;
      }).join('');

      const html = `
        <div style="display:grid;grid-template-columns:${isCustom ? '1fr 1fr' : '1fr'};gap:12px;">
          ${isCustom ? `
            <div class="list-editor">
              <div style="font-weight:600;font-size:13px;">组织 / 部门树（已选 ${deptSel.size} 项）</div>
              <div style="max-height:220px;overflow-y:auto;">${renderDeptTree(orgTree)}</div>
            </div>
          ` : ''}
          <div class="list-editor">
            <div style="font-weight:600;font-size:13px;">监管区划树（已选 ${regSel.size} 项）</div>
            <div style="max-height:220px;overflow-y:auto;">
              ${regTree.map(rn => `
                <div style="padding-left:${rn.depth * 16}px;margin:3px 0;">
                  <label class="checkbox-item">
                    <input type="checkbox" data-sc-reg="${rn.record.id}" ${regSel.has(rn.record.id) ? 'checked' : ''} />
                    <span>📍 ${rn.record.name} <span class="mono" style="color:#64748B;">${rn.record.code}</span></span>
                  </label>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
        <div class="list-editor" style="margin-top:4px;">
          <div style="font-weight:600;font-size:12px;color:#64748B;">已选数据范围（点击标签可切换「含下级」）：</div>
          <div class="att-chips">
            ${selected.length === 0 ? '<span style="font-size:12px;color:#94A3B8;">暂未选择任何部门或区划</span>' : selected.map((t, i) => `
              <span class="att-chip">
                <button type="button" style="border:0;background:transparent;cursor:pointer;color:#18253C;font-size:12px;" data-sc-sub="${i}">
                  ${t.type === 'DEPT' ? '部门' : '区划'}：${t.type === 'DEPT' ? H.deptName(t.id) : H.regionName(t.id)} ${t.includeSub ? '（含下级✓）' : '（仅本级）'}
                </button>
                <button type="button" style="border:0;background:transparent;cursor:pointer;color:#64748B;" data-sc-rem="${i}">×</button>
              </span>
            `).join('')}
          </div>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:8px;">
          <button type="button" class="ant-btn" id="btn-sc-cancel">取消</button>
          <button type="button" class="ant-btn ant-btn-primary" id="btn-sc-ok">确认范围</button>
        </div>
      `;

      window.openCustomModal({
        title, bodyHtml: html, onReady: () => {
          const body = document.getElementById('crud-modal-body');
          body.querySelectorAll('[data-sc-org]').forEach(cb => cb.addEventListener('change', () => {
            const orgId = cb.getAttribute('data-sc-org');
            const ids = S.depts.filter(d => d.orgId === orgId).map(d => d.id);
            if (cb.checked) {
              ids.forEach(id => { if (!selected.some(t => t.type === 'DEPT' && t.id === id)) selected.push({ type: 'DEPT', id, includeSub: false }); });
            } else {
              selected = selected.filter(t => !(t.type === 'DEPT' && ids.includes(t.id)));
            }
            renderBody();
          }));
          body.querySelectorAll('[data-sc-dept]').forEach(cb => cb.addEventListener('change', () => {
            const id = cb.getAttribute('data-sc-dept');
            if (cb.checked) selected.push({ type: 'DEPT', id, includeSub: false });
            else selected = selected.filter(t => !(t.type === 'DEPT' && t.id === id));
            renderBody();
          }));
          body.querySelectorAll('[data-sc-reg]').forEach(cb => cb.addEventListener('change', () => {
            const id = cb.getAttribute('data-sc-reg');
            if (cb.checked) selected.push({ type: 'REGION', id, includeSub: true });
            else selected = selected.filter(t => !(t.type === 'REGION' && t.id === id));
            renderBody();
          }));
          body.querySelectorAll('[data-sc-sub]').forEach(b => b.addEventListener('click', () => {
            const i = Number(b.getAttribute('data-sc-sub'));
            selected[i].includeSub = !selected[i].includeSub;
            renderBody();
          }));
          body.querySelectorAll('[data-sc-rem]').forEach(b => b.addEventListener('click', () => {
            selected.splice(Number(b.getAttribute('data-sc-rem')), 1);
            renderBody();
          }));
          document.getElementById('btn-sc-cancel')?.addEventListener('click', () => window.closeCrudModal());
          document.getElementById('btn-sc-ok')?.addEventListener('click', () => {
            if (selected.length === 0) { window.showToast('请至少选择一个目标部门或监管区划', true); return; }
            window.closeCrudModal();
            onConfirm(selected);
          });
        }
      });
    };
    renderBody();
  }
};

// ============================================================================
// 1. 角色与权限配置 (/iam/roles) — 左角色组树 + RBAC3 继承 + 双栏 GrantEditor
// ============================================================================
window.selectRoleGroup = function (id) { window.RBAC_STORE.ui.roles.selectedGroupId = id; window.render(); };

window.renderRolesAndGrantsPage = function () {
  const ui = window.RBAC_STORE.ui.roles;
  if (ui.editingGrantRoleCode) return window.renderGrantEditorView(ui.editingGrantRoleCode);

  const S = window.RBAC_STORE, H = window.RBAC_HELPERS;
  const filtered = S.roles.filter(r =>
    (!ui.selectedGroupId || r.groupId === ui.selectedGroupId) &&
    (!ui.name || r.name.toLowerCase().includes(ui.name.toLowerCase())) &&
    (!ui.code || r.code.toLowerCase().includes(ui.code.toLowerCase())) &&
    (!ui.roleType || r.roleType === ui.roleType) &&
    (!ui.status || r.status === ui.status)
  );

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
        <div class="dir-tree-title">角色组 (RBAC3)</div>
        <div class="dir-tree-list">
          <button type="button" class="dir-tree-node ${!ui.selectedGroupId ? 'active' : ''}" onclick="selectRoleGroup('')">
            <span class="dir-tree-label">🛡️ 全部角色</span><span class="dir-tree-count">${S.roles.length}</span>
          </button>
          ${S.roleGroups.map(g => `
            <button type="button" class="dir-tree-node ${ui.selectedGroupId === g.id ? 'active' : ''}" onclick="selectRoleGroup('${g.id}')">
              <span class="dir-tree-label">📂 ${g.name}</span>
              <span class="dir-tree-count">${S.roles.filter(r => r.groupId === g.id).length}</span>
            </button>
          `).join('')}
        </div>
      </aside>
      <div class="dir-main-pane">
        <div class="filter-bar"><div class="filter-group">
          <input class="ant-input" id="rl-f-name" style="width:140px;" placeholder="角色名称" value="${ui.name.replace(/"/g, '&quot;')}" />
          <input class="ant-input" id="rl-f-code" style="width:150px;" placeholder="角色编码" value="${ui.code.replace(/"/g, '&quot;')}" />
          <select class="ant-select" id="rl-f-type"><option value="">全部层级</option>${['系统级', '租户级', '应用级'].map(t => `<option value="${t}" ${ui.roleType === t ? 'selected' : ''}>${t}</option>`).join('')}</select>
          <select class="ant-select" id="rl-f-status"><option value="">全部状态</option><option value="已启用" ${ui.status === '已启用' ? 'selected' : ''}>已启用</option><option value="已停用" ${ui.status === '已停用' ? 'selected' : ''}>已停用</option></select>
          <button class="ant-btn ant-btn-primary" id="btn-rl-search">查询</button>
          <button class="ant-btn" id="btn-rl-reset">重置</button>
        </div></div>
        <div class="ant-table-wrap">
          <table class="ant-table">
            <thead><tr>
              <th>角色名称</th><th>角色编码</th><th>角色组</th><th>继承父角色 (RBAC3)</th>
              <th>授权统计</th><th>职员数</th><th>状态</th><th>操作</th>
            </tr></thead>
            <tbody id="rl-tbody">
              ${filtered.length === 0 ? `<tr><td colspan="8" style="text-align:center;color:#64748B;padding:28px;">暂无匹配角色</td></tr>` : filtered.map(r => {
                const g = H.ensureGrant(r.code);
                const inh = H.inheritedSources(r.code);
                const menuTotal = new Set([...(g.menus || []), ...inh.menus.keys()]).size;
                const actTotal = new Set([...Object.keys(g.actions || {}), ...inh.actions.keys()]).size;
                const staffCnt = window.DIR_STORE.staffs.filter(st => (st.roles || []).includes(r.code)).length;
                return `<tr>
                  <td><strong>${r.name}</strong> <span class="ant-tag" style="margin-left:4px;">${r.roleType}</span></td>
                  <td class="mono">${r.code}</td>
                  <td>${H.groupName(r.groupId)}</td>
                  <td>${(r.parentCodes || []).map(pc => `<span class="ant-tag ant-tag-processing" style="margin:1px;">↑ ${H.roleByCode(pc)?.name || pc}</span>`).join('') || '<span style="color:#94A3B8;">无继承</span>'}</td>
                  <td style="font-size:12px;">${menuTotal} 菜单 · ${actTotal} 动作</td>
                  <td>${staffCnt} 人</td>
                  <td>${window.STATUS_TAG(r.status)}</td>
                  <td><div class="table-actions">
                    <button class="ant-btn ant-btn-link" data-rl-act="grant" data-code="${r.code}">配置权限</button>
                    <button class="ant-btn ant-btn-link" data-rl-act="edit" data-code="${r.code}">编辑</button>
                    <button class="ant-btn ant-btn-link" data-rl-act="status" data-code="${r.code}">${r.status === '已启用' ? '停用' : '启用'}</button>
                    <button class="ant-btn ant-btn-link danger" data-rl-act="delete" data-code="${r.code}">删除</button>
                  </div></td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
          <div class="table-footer"><span>共 ${filtered.length} 个角色</span><span>支持 RBAC3 角色组、DAG 无环继承与字段级 DataScope</span></div>
        </div>
      </div>
    </div>
  `;
};

// 双栏 GrantEditor（左：分组菜单树；右：Tab1 动作+8种DataScope / Tab2 字段权限+字段级DataScope）
window.renderGrantEditorView = function (roleCode) {
  const S = window.RBAC_STORE, H = window.RBAC_HELPERS, gui = S.ui.grant;
  const role = H.roleByCode(roleCode);
  const direct = H.ensureGrant(roleCode);
  const inh = H.inheritedSources(roleCode);
  const curApp = S.resourceApps.find(a => a.appCode === gui.appCode) || S.resourceApps[0];
  let activeMenu = curApp.menus.find(m => m.id === gui.activeMenuId) || curApp.menus[0];
  gui.activeMenuId = activeMenu?.id;

  const groups = new Map();
  curApp.menus.forEach(m => { if (!groups.has(m.group)) groups.set(m.group, []); groups.get(m.group).push(m); });

  const directMenuSet = new Set(direct.menus || []);
  const menuDirectOn = activeMenu && directMenuSet.has(activeMenu.id);
  const menuInhFrom = activeMenu ? (inh.menus.get(activeMenu.id) || []) : [];
  const menuEffectiveOn = menuDirectOn || menuInhFrom.length > 0;

  let rightPanel = '';
  if (activeMenu && gui.activeTab === 'actions') {
    rightPanel = `
      <div class="ant-table-wrap">
        <table class="ant-table">
          <thead><tr><th style="width:42px;">启用</th><th>动作名称</th><th>权限标识</th><th>数据权限范围 (DataScope)</th><th>范围明细</th></tr></thead>
          <tbody id="ge-actions-tbody">
            ${activeMenu.actions.map(act => {
              const directCfg = direct.actions?.[act.id];
              const inhList = inh.actions.get(act.id) || [];
              const checked = Boolean(directCfg) || inhList.length > 0;
              const effectiveScope = directCfg?.scope || inhList[0]?.scope || (act.scoped ? 'SELF' : 'NONE');
              const effectiveTargets = directCfg?.targets || inhList[0]?.targets || [];
              const needPicker = effectiveScope === 'REGION' || effectiveScope === 'CUSTOM';
              return `<tr>
                <td><input type="checkbox" data-ge-act-cb="${act.id}" ${checked ? 'checked' : ''} ${!menuEffectiveOn || (inhList.length > 0 && !directCfg) ? 'disabled' : ''} /></td>
                <td>
                  <strong>${act.name}</strong>
                  ${act.followMenu ? '<span class="ant-tag" style="margin-left:4px;">默认随菜单</span>' : ''}
                  ${inhList.length ? `<div style="margin-top:2px;"><span class="ant-tag ant-tag-processing">继承自：${inhList.map(x => x.roleName).join('、')}</span></div>` : ''}
                </td>
                <td class="mono">${act.code}</td>
                <td>
                  ${act.scoped ? (checked ? `
                    <select class="ant-select ant-select-sm" data-ge-act-scope="${act.id}">
                      ${S.scopeOptions.map(o => `<option value="${o.value}" ${o.value === effectiveScope ? 'selected' : ''}>${o.label}</option>`).join('')}
                    </select>
                  ` : '<span style="color:#94A3B8;font-size:12px;">未勾选</span>') : '<span style="color:#94A3B8;font-size:12px;">无需数据范围</span>'}
                </td>
                <td>
                  ${act.scoped && checked && needPicker ? `
                    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                      <span style="font-size:12px;color:#334155;">${H.formatTargets(effectiveTargets)}</span>
                      <button type="button" class="ant-btn ant-btn-sm" data-ge-act-pick="${act.id}">配置范围</button>
                    </div>
                  ` : '<span style="color:#94A3B8;font-size:12px;">—</span>'}
                </td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  } else if (activeMenu && gui.activeTab === 'fields') {
    rightPanel = activeMenu.fields.length === 0
      ? `<div class="ant-card"><div class="ant-card-body" style="color:#64748B;text-align:center;">该菜单下暂无受控敏感字段</div></div>`
      : `
      <div class="ant-table-wrap">
        <table class="ant-table">
          <thead><tr><th>字段名称</th><th>字段 Key</th><th>访问级别</th><th>字段级 DataScope（生效范围）</th><th>范围明细</th></tr></thead>
          <tbody id="ge-fields-tbody">
            ${activeMenu.fields.map(fld => {
              const directCfg = direct.fields?.[fld.id];
              const inhList = inh.fields.get(fld.id) || [];
              const access = directCfg?.access || inhList[0]?.access || fld.defaultAccess;
              const scope = directCfg?.scope || inhList[0]?.scope || 'ALL';
              const targets = directCfg?.targets || inhList[0]?.targets || [];
              const needPicker = access !== 'HIDDEN' && (scope === 'REGION' || scope === 'CUSTOM');
              return `<tr>
                <td>
                  <strong>${fld.name}</strong>
                  ${fld.sensitive ? '<span class="ant-tag ant-tag-warning" style="margin-left:4px;">敏感</span>' : ''}
                  ${inhList.length ? `<div style="margin-top:2px;"><span class="ant-tag ant-tag-processing">继承自：${inhList.map(x => `${x.roleName}(${H.accessLabel(x.access)})`).join('、')}</span></div>` : ''}
                </td>
                <td class="mono">${fld.key}</td>
                <td>
                  <select class="ant-select ant-select-sm" data-ge-fld-access="${fld.id}">
                    ${S.fieldAccessOptions.map(o => `<option value="${o.value}" ${o.value === access ? 'selected' : ''}>${o.label}</option>`).join('')}
                  </select>
                </td>
                <td>
                  ${access === 'HIDDEN' ? '<span style="color:#94A3B8;font-size:12px;">全部隐藏</span>' : `
                    <select class="ant-select ant-select-sm" data-ge-fld-scope="${fld.id}">
                      ${S.scopeOptions.map(o => `<option value="${o.value}" ${o.value === scope ? 'selected' : ''}>${o.label}</option>`).join('')}
                    </select>
                  `}
                </td>
                <td>
                  ${needPicker ? `
                    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                      <span style="font-size:12px;color:#334155;">${H.formatTargets(targets)}</span>
                      <button type="button" class="ant-btn ant-btn-sm" data-ge-fld-pick="${fld.id}">配置范围</button>
                    </div>
                  ` : '<span style="color:#94A3B8;font-size:12px;">—</span>'}
                </td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  return `
    <div class="page-header-row">
      <div style="display:flex;align-items:center;gap:10px;">
        <button class="ant-btn" id="btn-ge-back">← 返回角色列表</button>
        <h2 class="page-header-title">配置权限 · ${role.name}</h2>
        <span class="mono" style="color:#64748B;">${role.code}</span>
        ${(role.parentCodes || []).length ? `<span class="ant-tag ant-tag-processing">继承：${role.parentCodes.map(c => H.roleByCode(c)?.name || c).join('、')}</span>` : ''}
      </div>
      <div style="display:flex;gap:8px;align-items:center;">
        <select class="ant-select" id="ge-app-sel">
          ${S.resourceApps.map(a => `<option value="${a.appCode}" ${a.appCode === curApp.appCode ? 'selected' : ''}>${a.appName}</option>`).join('')}
        </select>
        <button class="ant-btn ant-btn-primary" id="btn-ge-save">保存权限配置</button>
      </div>
    </div>
    <div class="dir-split">
      <aside class="dir-tree-pane">
        <div class="dir-tree-title">${curApp.appName} · 菜单目录</div>
        <div class="dir-tree-list">
          ${[...groups.entries()].map(([gName, mList]) => `
            <div style="font-size:11px;font-weight:600;color:#64748B;padding:6px 8px 2px;">${gName}</div>
            ${mList.map(m => {
              const on = directMenuSet.has(m.id);
              const inhM = inh.menus.get(m.id) || [];
              const active = m.id === activeMenu?.id;
              return `
                <div class="dir-tree-node ${active ? 'active' : ''}" style="padding:6px 8px;">
                  <label style="display:inline-flex;align-items:center;gap:6px;flex:1;min-width:0;cursor:pointer;">
                    <input type="checkbox" data-ge-menu-cb="${m.id}" ${(on || inhM.length > 0) ? 'checked' : ''} ${inhM.length > 0 && !on ? 'disabled' : ''} />
                    <span class="dir-tree-label" data-ge-menu-sel="${m.id}">${m.name}</span>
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
          <button class="ant-tab-btn ${gui.activeTab === 'actions' ? 'active' : ''}" data-ge-tab="actions">动作与行级数据权限 (${activeMenu?.actions.length || 0})</button>
          <button class="ant-tab-btn ${gui.activeTab === 'fields' ? 'active' : ''}" data-ge-tab="fields">字段权限与字段级 DataScope (${activeMenu?.fields.length || 0})</button>
        </div>
        ${rightPanel}
      </div>
    </div>
  `;
};

window.wireRolesAndGrantsHandlers = function () {
  const S = window.RBAC_STORE, H = window.RBAC_HELPERS, ui = S.ui.roles, gui = S.ui.grant;

  // 如果处于 GrantEditor 视图
  if (ui.editingGrantRoleCode) {
    const roleCode = ui.editingGrantRoleCode;
    const direct = H.ensureGrant(roleCode);
    const curApp = S.resourceApps.find(a => a.appCode === gui.appCode) || S.resourceApps[0];
    const activeMenu = curApp.menus.find(m => m.id === gui.activeMenuId) || curApp.menus[0];

    document.getElementById('btn-ge-back')?.addEventListener('click', () => { ui.editingGrantRoleCode = null; window.render(); });
    document.getElementById('ge-app-sel')?.addEventListener('change', (e) => { gui.appCode = e.target.value; gui.activeMenuId = null; window.render(); });
    document.querySelectorAll('[data-ge-tab]').forEach(b => b.addEventListener('click', () => { gui.activeTab = b.getAttribute('data-ge-tab'); window.render(); }));
    document.querySelectorAll('[data-ge-menu-sel]').forEach(el => el.addEventListener('click', (e) => { e.preventDefault(); gui.activeMenuId = el.getAttribute('data-ge-menu-sel'); window.render(); }));
    document.querySelectorAll('[data-ge-menu-cb]').forEach(cb => cb.addEventListener('change', () => {
      const mid = cb.getAttribute('data-ge-menu-cb');
      const m = curApp.menus.find(x => x.id === mid);
      if (cb.checked) {
        if (!direct.menus.includes(mid)) direct.menus.push(mid);
        (m?.actions || []).filter(a => a.followMenu).forEach(a => {
          if (!direct.actions[a.id]) direct.actions[a.id] = { scope: a.scoped ? 'SELF' : 'NONE', targets: [] };
        });
        gui.activeMenuId = mid;
      } else {
        direct.menus = direct.menus.filter(x => x !== mid);
        (m?.actions || []).forEach(a => { delete direct.actions[a.id]; });
      }
      window.render();
    }));

    document.getElementById('ge-actions-tbody')?.addEventListener('change', (e) => {
      const cb = e.target.closest('[data-ge-act-cb]');
      if (cb) {
        const aid = cb.getAttribute('data-ge-act-cb');
        const act = activeMenu.actions.find(a => a.id === aid);
        if (cb.checked) direct.actions[aid] = { scope: act.scoped ? 'SELF' : 'NONE', targets: [] };
        else delete direct.actions[aid];
        window.render(); return;
      }
      const sel = e.target.closest('[data-ge-act-scope]');
      if (sel) {
        const aid = sel.getAttribute('data-ge-act-scope');
        if (!direct.actions[aid]) direct.actions[aid] = { scope: sel.value, targets: [] };
        else direct.actions[aid].scope = sel.value;
        if (sel.value !== 'REGION' && sel.value !== 'CUSTOM') direct.actions[aid].targets = [];
        window.render();
      }
    });
    document.getElementById('ge-actions-tbody')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-ge-act-pick]'); if (!btn) return;
      const aid = btn.getAttribute('data-ge-act-pick');
      const act = activeMenu.actions.find(a => a.id === aid);
      const cfg = direct.actions[aid] || { scope: 'CUSTOM', targets: [] };
      H.openScopeDialog({
        title: `配置行级数据范围 · ${activeMenu.name} / ${act.name}`,
        scope: cfg.scope, targets: cfg.targets,
        onConfirm: (targets) => { direct.actions[aid] = { scope: cfg.scope, targets }; window.render(); }
      });
    });

    document.getElementById('ge-fields-tbody')?.addEventListener('change', (e) => {
      const acc = e.target.closest('[data-ge-fld-access]');
      if (acc) {
        const fid = acc.getAttribute('data-ge-fld-access');
        const prev = direct.fields[fid] || { scope: 'ALL', targets: [] };
        direct.fields[fid] = { ...prev, access: acc.value };
        window.render(); return;
      }
      const sc = e.target.closest('[data-ge-fld-scope]');
      if (sc) {
        const fid = sc.getAttribute('data-ge-fld-scope');
        const fld = activeMenu.fields.find(f => f.id === fid);
        const prev = direct.fields[fid] || { access: fld.defaultAccess, targets: [] };
        direct.fields[fid] = { ...prev, scope: sc.value, targets: (sc.value === 'REGION' || sc.value === 'CUSTOM') ? prev.targets : [] };
        window.render();
      }
    });
    document.getElementById('ge-fields-tbody')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-ge-fld-pick]'); if (!btn) return;
      const fid = btn.getAttribute('data-ge-fld-pick');
      const fld = activeMenu.fields.find(f => f.id === fid);
      const cfg = direct.fields[fid] || { access: fld.defaultAccess, scope: 'CUSTOM', targets: [] };
      H.openScopeDialog({
        title: `配置字段级 DataScope · ${fld.name} (${fld.key})`,
        scope: cfg.scope, targets: cfg.targets,
        onConfirm: (targets) => { direct.fields[fid] = { ...cfg, targets }; window.render(); }
      });
    });

    document.getElementById('btn-ge-save')?.addEventListener('click', () => {
      window.DIR_HELPERS.recordOpLog({ type: 'ROLE_GRANT_UPDATE', action: '保存角色权限与数据范围', targetType: 'ROLE', targetId: roleCode, reason: `更新 ${H.roleByCode(roleCode)?.name} 的菜单、动作与字段级 DataScope` });
      window.showToast('角色权限与字段级 DataScope 已保存并写入操作日志');
    });
    return;
  }

  // 角色列表视图事件
  const openRoleModal = (editing) => {
    const parentOpts = S.roles.filter(r => !editing || r.code !== editing.code).map(r => ({ value: r.code, label: `${r.name} (${r.code})` }));
    window.openRichModal({
      title: editing ? `编辑角色 · ${editing.name}` : '新增角色',
      fields: [
        { key: 'name', label: '角色名称', required: true },
        { key: 'code', label: '角色编码', required: true },
        { key: 'groupId', label: '所属角色组', type: 'selectObj', required: true, options: S.roleGroups.map(g => ({ value: g.id, label: g.name })) },
        { key: 'roleType', label: '角色层级', type: 'select', options: ['系统级', '租户级', '应用级'] },
        { key: 'risk', label: '风险等级', type: 'select', options: ['LOW', 'MEDIUM', 'HIGH'] },
        { key: 'status', label: '状态', type: 'select', options: ['已启用', '已停用'] },
        { key: 'parentCodes', label: '继承父角色（RBAC3 多继承，自动防环）', type: 'checkboxes', options: parentOpts },
        { key: 'note', label: '职责说明', type: 'textarea' }
      ],
      initialValues: editing ? { ...editing } : { groupId: ui.selectedGroupId || S.roleGroups[0].id, roleType: '租户级', risk: 'LOW', status: '已启用', parentCodes: [] },
      onSubmit: (v) => {
        if (S.roles.some(x => x.code.toLowerCase() === v.code.toLowerCase() && (!editing || x.id !== editing.id))) { window.showToast(`角色编码 ${v.code} 已存在`, true); return false; }
        for (const pc of (v.parentCodes || [])) {
          if (editing && H.wouldCycle(editing.code, pc)) { window.showToast(`继承冲突：不能继承 ${pc}（会形成循环继承）`, true); return false; }
        }
        if (editing) {
          Object.assign(editing, v);
          window.DIR_HELPERS.recordOpLog({ type: 'ROLE_UPDATE', action: '编辑角色', targetType: 'ROLE', targetId: editing.code, reason: `更新角色 ${editing.name}` });
          window.showToast('角色已更新');
        } else {
          const item = { id: `role-${Date.now()}`, appScope: '天权', ...v };
          S.roles.push(item);
          window.DIR_STORE.roleCatalog.push({ code: item.code, name: item.name, app: item.appScope, risk: item.risk });
          window.DIR_HELPERS.recordOpLog({ type: 'ROLE_CREATE', action: '新增角色', targetType: 'ROLE', targetId: item.code, reason: `新增角色 ${item.name}` });
          window.showToast('角色创建成功');
        }
        window.render();
      }
    });
  };

  document.getElementById('btn-rg-create')?.addEventListener('click', () => {
    window.openRichModal({
      title: '新增角色组',
      fields: [{ key: 'name', label: '角色组名称', required: true }, { key: 'code', label: '角色组编码', required: true }, { key: 'note', label: '说明', type: 'textarea' }],
      onSubmit: (v) => { S.roleGroups.push({ id: `rg-${Date.now()}`, ...v }); window.render(); window.showToast('角色组已创建'); }
    });
  });
  document.getElementById('btn-role-create')?.addEventListener('click', () => openRoleModal(null));
  const apply = () => { Object.assign(ui, { name: document.getElementById('rl-f-name').value.trim(), code: document.getElementById('rl-f-code').value.trim(), roleType: document.getElementById('rl-f-type').value, status: document.getElementById('rl-f-status').value }); window.render(); };
  document.getElementById('btn-rl-search')?.addEventListener('click', apply);
  ['rl-f-type', 'rl-f-status'].forEach(id => document.getElementById(id)?.addEventListener('change', apply));
  document.getElementById('btn-rl-reset')?.addEventListener('click', () => { Object.assign(ui, { name: '', code: '', roleType: '', status: '' }); window.render(); });
  document.getElementById('rl-tbody')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-rl-act]'); if (!btn) return;
    const act = btn.getAttribute('data-rl-act'), code = btn.getAttribute('data-code'), r = H.roleByCode(code); if (!r) return;
    if (act === 'grant') { ui.editingGrantRoleCode = code; window.render(); }
    else if (act === 'edit') openRoleModal(r);
    else if (act === 'status') {
      const next = r.status === '已启用' ? '已停用' : '已启用';
      window.DIR_HELPERS.openConfirmWithReason({ title: `${next === '已停用' ? '停用' : '启用'}角色 · ${r.name}`, description: `二次确认：将角色「${r.name}」变更为「${next}」？`, onConfirm: (reason) => { r.status = next; window.DIR_HELPERS.recordOpLog({ type: 'ROLE_STATUS_CHANGE', action: `${next === '已停用' ? '停用' : '启用'}角色`, targetType: 'ROLE', targetId: r.code, reason }); window.render(); window.showToast(`角色已${next}`); } });
    } else if (act === 'delete') {
      if (window.DIR_STORE.staffs.some(st => (st.roles || []).includes(code))) { window.showToast('无法删除：仍有职员绑定此角色', true); return; }
      window.DIR_HELPERS.openConfirmWithReason({ title: `删除角色 · ${r.name}`, description: `二次确认：删除角色「${r.name}」？`, onConfirm: (reason) => { S.roles = S.roles.filter(x => x.code !== code); window.DIR_HELPERS.recordOpLog({ type: 'ROLE_DELETE', action: '删除角色', targetType: 'ROLE', targetId: code, reason }); window.render(); window.showToast('角色已删除'); } });
    }
  });
};

// ============================================================================
// 2. 收口后的资源目录 页1：应用与资源目录 (/iam/catalog/apps)
// ============================================================================
window.selectCatalogApp = function (code) { window.RBAC_STORE.ui.catalog.appCode = code; window.render(); };

window.renderCatalogAppsPage = function () {
  const S = window.RBAC_STORE, ui = S.ui.catalog;
  const app = S.resourceApps.find(a => a.appCode === ui.appCode) || S.resourceApps[0];
  return `
    <div class="page-header-row"><h2 class="page-header-title">应用与资源目录</h2><button class="ant-btn ant-btn-primary" id="btn-cat-add-menu">+ 新增菜单资源</button></div>
    <div class="dir-split">
      <aside class="dir-tree-pane">
        <div class="dir-tree-title">已接入应用</div>
        <div class="dir-tree-list">
          ${S.resourceApps.map(a => `
            <button type="button" class="dir-tree-node ${a.appCode === app.appCode ? 'active' : ''}" onclick="selectCatalogApp('${a.appCode}')">
              <span class="dir-tree-label">📦 ${a.appName}</span><span class="dir-tree-count">${a.menus.length}</span>
            </button>
          `).join('')}
        </div>
      </aside>
      <div class="dir-main-pane">
        ${app.menus.map(m => `
          <div class="ant-card">
            <div class="ant-card-head">
              <div><strong>${m.name}</strong> <span class="ant-tag" style="margin-left:6px;">${m.group}</span> <span class="mono" style="color:#64748B;margin-left:6px;">${m.code} · ${m.route}</span></div>
              <span style="font-size:12px;color:#64748B;">${m.actions.length} 动作 · ${m.fields.length} 字段</span>
            </div>
            <div class="ant-card-body" style="display:flex;flex-direction:column;gap:10px;">
              <div>
                <div style="font-size:12px;font-weight:600;color:#64748B;margin-bottom:6px;">动作资源 (Actions)</div>
                <div class="att-chips">
                  ${m.actions.map(a => `<span class="att-chip"><strong>${a.name}</strong> <span class="mono">${a.code}</span> ${a.scoped ? '<span class="ant-tag ant-tag-processing">支持 DataScope</span>' : ''} ${a.followMenu ? '<span class="ant-tag">随菜单</span>' : ''}</span>`).join('')}
                </div>
              </div>
              ${m.fields.length ? `
                <div>
                  <div style="font-size:12px;font-weight:600;color:#64748B;margin-bottom:6px;">受控字段 (Field DataScope)</div>
                  <div class="att-chips">
                    ${m.fields.map(f => `<span class="att-chip"><strong>${f.name}</strong> <span class="mono">${f.key}</span> ${f.sensitive ? '<span class="ant-tag ant-tag-warning">敏感</span>' : ''} <span class="ant-tag">默认:${window.RBAC_HELPERS.accessLabel(f.defaultAccess)}</span></span>`).join('')}
                  </div>
                </div>
              ` : ''}
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
};

window.wireCatalogAppsHandlers = function () {
  const S = window.RBAC_STORE, ui = S.ui.catalog;
  document.getElementById('btn-cat-add-menu')?.addEventListener('click', () => {
    const app = S.resourceApps.find(a => a.appCode === ui.appCode) || S.resourceApps[0];
    window.openRichModal({
      title: `新增菜单资源 · ${app.appName}`,
      fields: [
        { key: 'group', label: '所属分组', required: true, defaultValue: '业务模块' },
        { key: 'name', label: '菜单名称', required: true },
        { key: 'code', label: '资源编码', required: true, placeholder: `${app.appCode}.menu.xxx` },
        { key: 'route', label: '前端路由', required: true, placeholder: '/xxx' }
      ],
      onSubmit: (v) => {
        app.menus.push({ id: `m-${Date.now()}`, ...v, actions: [{ id: `a-${Date.now()}`, code: `${v.code}:read`, name: `查询${v.name}`, scoped: true, followMenu: true }], fields: [] });
        window.render(); window.showToast('菜单资源已登记');
      }
    });
  });
};

// ============================================================================
// 3. 收口后的资源目录 页2：Manifest 版本与发布 (/iam/catalog/manifests)
// ============================================================================
window.renderCatalogManifestsPage = function () {
  const S = window.RBAC_STORE, ui = S.ui.manifests;
  const sel = S.manifests.find(m => m.id === ui.selectedId) || S.manifests[0];
  return `
    <div class="page-header-row"><h2 class="page-header-title">Manifest 版本与发布</h2></div>
    <div class="ant-table-wrap">
      <table class="ant-table">
        <thead><tr><th>修订号</th><th>策略版本</th><th>操作 ID</th><th>提交时间</th><th>状态</th><th>操作</th></tr></thead>
        <tbody id="mf-tbody">
          ${S.manifests.map(m => `<tr>
            <td class="mono"><strong>${m.rev}</strong></td><td class="mono">${m.version}</td>
            <td class="mono">${m.opId}</td><td>${m.createdAt}</td><td>${window.STATUS_TAG(m.status)}</td>
            <td><div class="table-actions">
              <button class="ant-btn ant-btn-link" data-mf-diff="${m.id}">查看差异</button>
              ${m.status === 'CANDIDATE' ? `<button class="ant-btn ant-btn-link" data-mf-act="${m.id}">激活上线</button>` : ''}
            </div></td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
    <div class="ant-card">
      <div class="ant-card-head"><span class="ant-card-head-title">版本差异明细 · ${sel.rev} (${sel.version})</span>${window.STATUS_TAG(sel.status)}</div>
      <div class="ant-card-body" style="padding:0;">
        <table class="ant-table">
          <thead><tr><th>变化</th><th>对象类型</th><th>稳定 Key</th><th>影响说明</th><th>授权扩大</th></tr></thead>
          <tbody>
            ${sel.diffs.map(d => `<tr><td>${window.STATUS_TAG(d.change)}</td><td>${d.obj}</td><td class="mono">${d.key}</td><td>${d.desc}</td><td>${window.STATUS_TAG(d.expanded)}</td></tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
};

window.wireCatalogManifestsHandlers = function () {
  const S = window.RBAC_STORE, ui = S.ui.manifests;
  document.getElementById('mf-tbody')?.addEventListener('click', (e) => {
    const diffId = e.target.closest('[data-mf-diff]')?.getAttribute('data-mf-diff');
    if (diffId) { ui.selectedId = diffId; window.render(); return; }
    const actId = e.target.closest('[data-mf-act]')?.getAttribute('data-mf-act');
    if (actId) {
      const m = S.manifests.find(x => x.id === actId);
      window.DIR_HELPERS.openConfirmWithReason({
        title: `激活 Manifest · ${m.rev}`,
        description: `二次确认：激活候选版本 ${m.rev} (${m.version}) 并替换当前生效目录？`,
        onConfirm: (reason) => {
          S.manifests.forEach(x => { if (x.status === 'ACTIVE') x.status = 'ARCHIVED'; });
          m.status = 'ACTIVE';
          window.DIR_HELPERS.recordOpLog({ type: 'MANIFEST_ACTIVATE', action: '激活资源目录 Manifest', targetType: 'MANIFEST', targetId: m.rev, reason });
          window.render(); window.showToast(`Manifest ${m.rev} 已激活`);
        }
      });
    }
  });
};
