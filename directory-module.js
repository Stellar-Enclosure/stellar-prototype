// ============================================================================
// 剑身 IAM 目录与操作日志模块
// - 实体拆分：监管区划(Region) / 组织(Org) / 部门(Dept) / 岗位(Position) / 职员(Staff) / 用户(User)
// - 严格单字段独立筛选（无混合模糊框，1:1 映射后端查询字段）
// - 兼职部门 + 兼职岗位多选、工号规则、二次确认弹窗 -> 实时写入操作日志 (id, type, staffId, timestamp...)
// ============================================================================

window.DIR_STORE = {
  empNoRule: { prefixRule: 'XY{YYYY}', sequenceDigits: 4, nextSeq: 5, timezone: 'Asia/Shanghai', version: 2 },

  // 1. 监管区划 (Region)
  regions: [
    { id: 'reg-1', parentId: null, code: '310000', name: '上海市', level: '省级', sortOrder: 1, status: '已启用', note: '华东核心监管区' },
    { id: 'reg-2', parentId: 'reg-1', code: '310115', name: '浦东新区', level: '区县级', sortOrder: 1, status: '已启用', note: '张江科学城片区' },
    { id: 'reg-3', parentId: 'reg-2', code: '310115-ZJ01', name: '张江高科技网格', level: '自定义网格', sortOrder: 1, status: '已启用', note: '园区网格' },
    { id: 'reg-4', parentId: null, code: '110000', name: '北京市', level: '省级', sortOrder: 2, status: '已启用', note: '华北监管区' },
    { id: 'reg-5', parentId: 'reg-4', code: '110108', name: '海淀区', level: '区县级', sortOrder: 1, status: '已启用', note: '中关村软件园片区' },
    { id: 'reg-6', parentId: null, code: '440300', name: '深圳市', level: '市级', sortOrder: 3, status: '已启用', note: '华南监管区' }
  ],

  // 2. 组织 (Organization / 企业法人实体，关联管辖区划)
  orgs: [
    {
      id: 'org-1', parentId: null, code: 'ORG-XY-HQ', name: '星垣科技有限公司',
      orgType: '集团总部', regionId: 'reg-2', legalRep: '张明远', creditCode: '91310000MA1FL8XY01',
      phone: '021-68881000', address: '上海市浦东新区张江高科技园区星垣大厦 18F',
      sortOrder: 1, validFrom: '2024-01-01', validTo: '长期有效', status: '已启用', version: 3, note: '集团主体法人单位'
    },
    {
      id: 'org-2', parentId: 'org-1', code: 'ORG-XY-BJ', name: '星垣（北京）数据技术有限公司',
      orgType: '子公司', regionId: 'reg-5', legalRep: '林致远', creditCode: '91110108MA01XYBJ88',
      phone: '010-82882000', address: '北京市海淀区中关村软件园二期 9 号楼',
      sortOrder: 2, validFrom: '2024-06-01', validTo: '长期有效', status: '已启用', version: 2, note: '华北区研发与交付主体'
    },
    {
      id: 'org-3', parentId: 'org-1', code: 'ORG-XY-SZ', name: '星垣科技深圳分公司',
      orgType: '分公司', regionId: 'reg-6', legalRep: '陈思远', creditCode: '91440300MA5FXYSZ66',
      phone: '0755-86663000', address: '深圳市南山区粤海街道科技园南区 R3-B',
      sortOrder: 3, validFrom: '2025-01-15', validTo: '长期有效', status: '已启用', version: 1, note: '华南区业务与运维分支'
    }
  ],

  // 3. 部门 (Department)
  depts: [
    { id: 'dept-1', orgId: 'org-1', parentId: null, code: 'DEPT-TECH', name: '技术研发中心', leader: '马里奥', phone: '021-68881010', costCenter: 'CC-SH-100', sortOrder: 1, validFrom: '2024-01-01', status: '已启用', version: 2, note: '基础架构与平台研发' },
    { id: 'dept-2', orgId: 'org-1', parentId: 'dept-1', code: 'DEPT-ARCH', name: '平台架构部', leader: '马里奥', phone: '021-68881011', costCenter: 'CC-SH-101', sortOrder: 1, validFrom: '2024-01-01', status: '已启用', version: 2, note: '天权、天枢、玉衡核心底座' },
    { id: 'dept-3', orgId: 'org-1', parentId: 'dept-1', code: 'DEPT-SEC', name: '安全治理部', leader: '周安宁', phone: '021-68881012', costCenter: 'CC-SH-102', sortOrder: 2, validFrom: '2024-02-01', status: '已启用', version: 1, note: 'IAM 合规与安全治理' },
    { id: 'dept-4', orgId: 'org-2', parentId: null, code: 'DEPT-BJ-DATA', name: '数据智能部', leader: '王磊', phone: '010-82882010', costCenter: 'CC-BJ-201', sortOrder: 1, validFrom: '2024-06-01', status: '已启用', version: 1, note: '瑶光知识库与 AI 平台' },
    { id: 'dept-5', orgId: 'org-3', parentId: null, code: 'DEPT-SZ-OPS', name: '云运维保障部', leader: '陈晓雪', phone: '0755-86663010', costCenter: 'CC-SZ-301', sortOrder: 1, validFrom: '2025-01-15', status: '已启用', version: 1, note: 'K8s 集群与稳定性保障' }
  ],

  // 4. 岗位 (Position)
  positions: [
    { id: 'pos-1', orgId: 'org-1', deptId: 'dept-2', code: 'POS-ARCH-01', name: '首席架构师', series: '技术序列', levelRange: 'P9-P10', sortOrder: 1, validFrom: '2024-01-01', status: '已启用', version: 2, note: '统筹多租户与分布式平台架构' },
    { id: 'pos-2', orgId: 'org-1', deptId: 'dept-2', code: 'POS-DEV-02', name: '高级平台工程师', series: '技术序列', levelRange: 'P6-P7', sortOrder: 2, validFrom: '2024-01-01', status: '已启用', version: 1, note: '核心中间件与控制台研发' },
    { id: 'pos-3', orgId: 'org-1', deptId: 'dept-3', code: 'POS-SEC-01', name: '安全审计专家', series: '安全序列', levelRange: 'P7-P8', sortOrder: 1, validFrom: '2024-02-01', status: '已启用', version: 1, note: 'RBAC 约束与安全审计' },
    { id: 'pos-4', orgId: 'org-2', deptId: 'dept-4', code: 'POS-MGR-01', name: '租户管理员', series: '管理序列', levelRange: 'M1-M2', sortOrder: 1, validFrom: '2024-06-01', status: '已启用', version: 1, note: '租户内成员与业务权限维护' },
    { id: 'pos-5', orgId: 'org-3', deptId: 'dept-5', code: 'POS-SRE-01', name: 'SRE 稳定性工程师', series: '技术序列', levelRange: 'P6-P8', sortOrder: 1, validFrom: '2025-01-15', status: '已启用', version: 1, note: '集群发布与运行治理' }
  ],

  // 5. 全局用户账号表 (User — 统一身份主体，跨租户)
  users: [
    { id: 'usr-1001', username: 'stellar-tester', displayName: 'stellar-tester', avatarUrl: '', gender: 'MALE', mobile: '+8613800000001', email: 'stellar-tester@egon.top', accountStatus: '正常', boundTenants: ['control', 'test1'], createdAt: '2024-01-05 09:00:00', lastLoginAt: '2026-12-11 16:08:22' },
    { id: 'usr-1002', username: 'tenant-admin', displayName: '王磊', avatarUrl: '', gender: 'MALE', mobile: '+8613800000002', email: 'wang.lei@egon.top', accountStatus: '正常', boundTenants: ['control', 'test1'], createdAt: '2024-06-10 10:15:00', lastLoginAt: '2026-12-11 15:42:10' },
    { id: 'usr-1003', username: 'sec-auditor', displayName: '周安宁', avatarUrl: '', gender: 'FEMALE', mobile: '+8613800000003', email: 'zhou.anning@egon.top', accountStatus: '正常', boundTenants: ['control'], createdAt: '2024-03-18 14:20:00', lastLoginAt: '2026-11-28 09:12:00' },
    { id: 'usr-1004', username: 'chen.xiaoxue', displayName: '陈晓雪', avatarUrl: '', gender: 'FEMALE', mobile: '+8613800000004', email: 'chen.xiaoxue@egon.top', accountStatus: '正常', boundTenants: ['control'], createdAt: '2025-02-01 08:30:00', lastLoginAt: '2026-12-11 14:25:33' },
    { id: 'usr-1005', username: 'li.ming', displayName: '李明（待入职）', avatarUrl: '', gender: 'MALE', mobile: '+8613800000005', email: 'li.ming@egon.top', accountStatus: '正常', boundTenants: [], createdAt: '2026-12-10 11:00:00', lastLoginAt: '—' }
  ],

  // 6. 租户职员表 (Staff — 归属具体租户，外键关联 userId)
  staffs: [
    {
      id: 'staff-1001', tenantId: 'control', userId: 'usr-1001', empNo: 'XY20260001', realName: '马里奥',
      orgId: 'org-1', deptId: 'dept-2', extraDeptIds: ['dept-1'], positionId: 'pos-1', extraPositionIds: ['pos-2'],
      roles: ['SYSTEM_SUPER_ADMIN'], joinDate: '2024-01-05', status: '在职', note: '系统超级管理员职员记录'
    },
    {
      id: 'staff-1002', tenantId: 'control', userId: 'usr-1002', empNo: 'XY20260002', realName: '王磊',
      orgId: 'org-2', deptId: 'dept-4', extraDeptIds: [], positionId: 'pos-4', extraPositionIds: [],
      roles: ['TENANT_ADMIN'], joinDate: '2024-06-10', status: '在职', note: '华北区数据负责人'
    },
    {
      id: 'staff-1003', tenantId: 'control', userId: 'usr-1003', empNo: 'XY20260003', realName: '周安宁',
      orgId: 'org-1', deptId: 'dept-3', extraDeptIds: [], positionId: 'pos-3', extraPositionIds: [],
      roles: ['AUDIT_READONLY'], joinDate: '2024-03-18', status: '已停用', note: '外派期间暂时停用'
    },
    {
      id: 'staff-1004', tenantId: 'control', userId: 'usr-1004', empNo: 'XY20260004', realName: '陈晓雪',
      orgId: 'org-3', deptId: 'dept-5', extraDeptIds: ['dept-2'], positionId: 'pos-5', extraPositionIds: ['pos-2'],
      roles: ['TIANXUAN_ADMIN', 'TIANSHU_READER'], joinDate: '2025-02-01', status: '在职', note: '兼任平台架构部工程师'
    }
  ],

  // 7. 操作日志表 (OperationLog: id, type, staffId, timestamp, ...)
  operationLogs: [
    { id: 'op-20261211-0001', type: 'STAFF_STATUS_CHANGE', action: '停用职员', staffId: 'staff-1001', staffName: '马里奥', targetType: 'STAFF', targetId: 'staff-1003', reason: '外派项目期间临时冻结租户访问', result: 'SUCCESS', timestamp: '2026-12-11T14:20:15+09:00' },
    { id: 'op-20261211-0002', type: 'ORG_UPDATE', action: '更新组织信息', staffId: 'staff-1001', staffName: '马里奥', targetType: 'ORG', targetId: 'org-1', reason: '补充管辖监管区划与统一社会信用代码', result: 'SUCCESS', timestamp: '2026-12-11T15:05:42+09:00' },
    { id: 'op-20261211-0003', type: 'EMP_RULE_UPDATE', action: '更新工号规则', staffId: 'staff-1001', staffName: '马里奥', targetType: 'RULE', targetId: 'emp-no-rule', reason: '启用年度前缀 XY{YYYY} + 4位流水号', result: 'SUCCESS', timestamp: '2026-12-11T15:30:00+09:00' }
  ],

  // 严格按字段拆分的独立筛选状态
  ui: {
    regions: { name: '', code: '', level: '', status: '', collapsed: new Set() },
    orgs: { name: '', code: '', legalRep: '', creditCode: '', orgType: '', regionId: '', status: '', collapsed: new Set() },
    depts: { selectedOrgId: '', name: '', code: '', leader: '', status: '', collapsed: new Set() },
    positions: { treeKey: 'all', name: '', code: '', series: '', status: '' },
    users: { username: '', displayName: '', mobile: '', email: '', accountStatus: '' },
    staffs: { treeKey: 'all', empNo: '', realName: '', mobile: '', positionId: '', role: '', status: '' },
    opLogs: { type: '', staffId: '', targetType: '', targetId: '', result: '' }
  }
};

window.DIR_HELPERS = {
  genderText(g) { return g === 'MALE' ? '男' : g === 'FEMALE' ? '女' : '保密'; },
  nowIso() { return new Date().toISOString().replace(/\.\d{3}Z$/, 'Z'); },
  recordOpLog({ type, action, targetType, targetId, reason = '', result = 'SUCCESS' }) {
    const seq = String(window.DIR_STORE.operationLogs.length + 1).padStart(4, '0');
    const actorStaff = window.DIR_STORE.staffs[0]; // 当前登录操作职员
    window.DIR_STORE.operationLogs.unshift({
      id: `op-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${seq}`,
      type, action,
      staffId: actorStaff?.id || 'staff-1001',
      staffName: actorStaff?.realName || '马里奥',
      targetType, targetId, reason, result,
      timestamp: this.nowIso()
    });
  },
  openConfirmWithReason({ title, description, confirmText = '确认执行', onConfirm }) {
    window.openRichModal({
      title,
      fields: [
        { key: '_tip', label: '操作确认', type: 'readonly', defaultValue: description },
        { key: 'reason', label: '操作原因（将记录至操作日志）', type: 'textarea', required: true, placeholder: '请输入本次二次确认的操作原因...' }
      ],
      initialValues: { _tip: description, reason: '' },
      onSubmit: (v) => onConfirm(v.reason)
    });
  },
  previewEmpNo(rule = window.DIR_STORE.empNoRule) {
    const now = new Date();
    const yyyy = String(now.getFullYear()), yy = yyyy.slice(-2), mm = String(now.getMonth() + 1).padStart(2, '0'), dd = String(now.getDate()).padStart(2, '0');
    const prefix = (rule.prefixRule || '').replace(/\{YYYY\}/g, yyyy).replace(/\{YY\}/g, yy).replace(/\{MM\}/g, mm).replace(/\{DD\}/g, dd);
    return prefix + String(rule.nextSeq).padStart(Math.max(1, Number(rule.sequenceDigits) || 4), '0');
  },
  regionName(id) { return window.DIR_STORE.regions.find(r => r.id === id)?.name || '—'; },
  orgName(id) { return window.DIR_STORE.orgs.find(o => o.id === id)?.name || '—'; },
  deptName(id) { return window.DIR_STORE.depts.find(d => d.id === id)?.name || '—'; },
  posName(id) { return window.DIR_STORE.positions.find(p => p.id === id)?.name || '—'; },
  userById(id) { return window.DIR_STORE.users.find(u => u.id === id) || null; },
  buildTree(items) {
    const byParent = new Map();
    for (const it of items) {
      const pid = it.parentId && items.some(x => x.id === it.parentId) ? it.parentId : null;
      if (!byParent.has(pid)) byParent.set(pid, []);
      byParent.get(pid).push(it);
    }
    const build = (pid, depth = 0) => (byParent.get(pid) || [])
      .slice().sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
      .map(record => ({ record, depth, children: build(record.id, depth + 1) }));
    return build(null, 0);
  },
  flattenTree(nodes, collapsed) {
    const out = [];
    const walk = (list) => {
      for (const n of list) {
        out.push({ record: n.record, depth: n.depth, hasChildren: n.children.length > 0 });
        if (!collapsed.has(n.record.id)) walk(n.children);
      }
    };
    walk(nodes);
    return out;
  },
  descendantOrgIds(orgId) {
    const set = new Set([orgId]);
    let added = true;
    while (added) {
      added = false;
      for (const o of window.DIR_STORE.orgs) if (o.parentId && set.has(o.parentId) && !set.has(o.id)) { set.add(o.id); added = true; }
    }
    return set;
  },
  descendantDeptIds(deptId) {
    const set = new Set([deptId]);
    let added = true;
    while (added) {
      added = false;
      for (const d of window.DIR_STORE.depts) if (d.parentId && set.has(d.parentId) && !set.has(d.id)) { set.add(d.id); added = true; }
    }
    return set;
  },
  renderOrgDeptSidebar({ treeKey, allLabel, countFn, onSelectName }) {
    const orgTree = this.buildTree(window.DIR_STORE.orgs);
    const renderDeptNodes = (depts, depth) => depts.map(dn => `
      <button type="button" class="dir-tree-node ${treeKey === `dept:${dn.record.id}` ? 'active' : ''}" style="padding-left:${14 + depth * 16}px;" onclick="${onSelectName}('dept:${dn.record.id}')">
        <span class="dir-tree-label">📁 ${dn.record.name}</span>
        <span class="dir-tree-count">${countFn('dept', dn.record.id)}</span>
      </button>
      ${renderDeptNodes(dn.children, depth + 1)}
    `).join('');
    const renderOrgNodes = (nodes, depth) => nodes.map(on => {
      const ownDepts = this.buildTree(window.DIR_STORE.depts.filter(d => d.orgId === on.record.id));
      return `
        <button type="button" class="dir-tree-node ${treeKey === `org:${on.record.id}` ? 'active' : ''}" style="padding-left:${10 + depth * 14}px;" onclick="${onSelectName}('org:${on.record.id}')">
          <span class="dir-tree-label">🏢 ${on.record.name}</span>
          <span class="dir-tree-count">${countFn('org', on.record.id)}</span>
        </button>
        ${renderDeptNodes(ownDepts, depth + 1)}
        ${renderOrgNodes(on.children, depth + 1)}
      `;
    }).join('');
    return `
      <aside class="dir-tree-pane">
        <div class="dir-tree-title">组织与部门</div>
        <div class="dir-tree-list">
          <button type="button" class="dir-tree-node ${treeKey === 'all' ? 'active' : ''}" onclick="${onSelectName}('all')">
            <span class="dir-tree-label">👥 ${allLabel}</span>
            <span class="dir-tree-count">${countFn('all')}</span>
          </button>
          ${renderOrgNodes(orgTree, 0)}
        </div>
      </aside>
    `;
  }
};

// ============================================================================
// 1. 监管区划 (/iam/regions) — 5级树形 + 独立单字段筛选
// ============================================================================
window.renderRegionsPage = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.regions;
  const filtered = S.regions.filter(r =>
    (!ui.name || r.name.toLowerCase().includes(ui.name.toLowerCase())) &&
    (!ui.code || r.code.toLowerCase().includes(ui.code.toLowerCase())) &&
    (!ui.level || r.level === ui.level) &&
    (!ui.status || r.status === ui.status)
  );
  const rows = H.flattenTree(H.buildTree(filtered), ui.collapsed);

  return `
    <div class="page-header-row">
      <h2 class="page-header-title">监管区划</h2>
      <button class="ant-btn ant-btn-primary" id="btn-reg-create">+ 新增顶级区划</button>
    </div>
    <div class="filter-bar">
      <div class="filter-group">
        <input class="ant-input" id="reg-f-name" style="width:150px;" placeholder="区划名称" value="${ui.name.replace(/"/g, '&quot;')}" />
        <input class="ant-input" id="reg-f-code" style="width:140px;" placeholder="区划编码" value="${ui.code.replace(/"/g, '&quot;')}" />
        <select class="ant-select" id="reg-f-level"><option value="">全部层级</option>${['省级', '市级', '区县级', '街道', '自定义网格'].map(l => `<option value="${l}" ${ui.level === l ? 'selected' : ''}>${l}</option>`).join('')}</select>
        <select class="ant-select" id="reg-f-status"><option value="">全部状态</option><option value="已启用" ${ui.status === '已启用' ? 'selected' : ''}>已启用</option><option value="已停用" ${ui.status === '已停用' ? 'selected' : ''}>已停用</option></select>
        <button class="ant-btn ant-btn-primary" id="btn-reg-search">查询</button>
        <button class="ant-btn" id="btn-reg-reset">重置</button>
      </div>
    </div>
    <div class="ant-table-wrap">
      <table class="ant-table">
        <thead><tr><th>区划名称</th><th>区划编码</th><th>层级</th><th>关联组织数</th><th>排序</th><th>状态</th><th>操作</th></tr></thead>
        <tbody id="reg-tbody">
          ${rows.length === 0 ? `<tr><td colspan="7" style="text-align:center;color:#64748B;padding:28px;">暂无匹配区划</td></tr>` : rows.map(({ record: r, depth, hasChildren }) => {
            const orgCnt = S.orgs.filter(o => o.regionId === r.id).length;
            return `<tr>
              <td><div style="display:flex;align-items:center;gap:6px;padding-left:${depth * 20}px;">
                ${hasChildren ? `<button type="button" class="ant-btn ant-btn-text ant-btn-sm" style="width:20px;height:20px;padding:0;" data-reg-toggle="${r.id}">${ui.collapsed.has(r.id) ? '▸' : '▾'}</button>` : `<span style="display:inline-block;width:20px;"></span>`}
                <strong>${r.name}</strong>
              </div></td>
              <td class="mono">${r.code}</td><td>${r.level}</td><td>${orgCnt}</td><td>${r.sortOrder}</td>
              <td>${window.STATUS_TAG(r.status)}</td>
              <td><div class="table-actions">
                <button class="ant-btn ant-btn-link" data-reg-act="child" data-id="${r.id}">新增下级</button>
                <button class="ant-btn ant-btn-link" data-reg-act="detail" data-id="${r.id}">详情</button>
                <button class="ant-btn ant-btn-link" data-reg-act="edit" data-id="${r.id}">编辑</button>
                <button class="ant-btn ant-btn-link" data-reg-act="status" data-id="${r.id}">${r.status === '已启用' ? '停用' : '启用'}</button>
                <button class="ant-btn ant-btn-link danger" data-reg-act="delete" data-id="${r.id}">删除</button>
              </div></td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
      <div class="table-footer"><span>共 ${rows.length} 个区划</span><span></span></div>
    </div>
  `;
};

window.wireRegionsHandlers = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.regions;
  const openModal = (editing, parent) => {
    const parentOpts = [{ value: '', label: '无（顶级区划）' }, ...S.regions.filter(x => !editing || x.id !== editing.id).map(x => ({ value: x.id, label: `${x.name} (${x.code})` }))];
    window.openRichModal({
      title: editing ? `编辑区划 · ${editing.name}` : parent ? `新增下级区划（上级：${parent.name}）` : '新增顶级区划',
      fields: [
        { key: 'name', label: '区划名称', required: true },
        { key: 'code', label: '区划编码', required: true },
        { key: 'level', label: '层级', type: 'select', options: ['省级', '市级', '区县级', '街道', '自定义网格'] },
        { key: 'parentId', label: '上级区划', type: 'selectObj', options: parentOpts },
        { key: 'sortOrder', label: '排序号', defaultValue: '10' },
        { key: 'status', label: '状态', type: 'select', options: ['已启用', '已停用'] },
        { key: 'note', label: '备注', type: 'textarea' }
      ],
      initialValues: editing ? { ...editing, parentId: editing.parentId || '' } : { parentId: parent?.id || '', level: parent ? '区县级' : '省级', status: '已启用' },
      onSubmit: (v) => {
        if (S.regions.some(x => x.code.toLowerCase() === v.code.toLowerCase() && (!editing || x.id !== editing.id))) { window.showToast(`区划编码 ${v.code} 已存在`, true); return false; }
        if (editing) {
          Object.assign(editing, v, { parentId: v.parentId || null, sortOrder: Number(v.sortOrder) || 0 });
          H.recordOpLog({ type: 'REGION_UPDATE', action: '编辑区划', targetType: 'REGION', targetId: editing.id, reason: `更新区划 ${editing.name}` });
          window.showToast('区划已更新');
        } else {
          const item = { id: `reg-${Date.now()}`, ...v, parentId: v.parentId || null, sortOrder: Number(v.sortOrder) || 0 };
          S.regions.push(item);
          H.recordOpLog({ type: 'REGION_CREATE', action: '新增区划', targetType: 'REGION', targetId: item.id, reason: `新增区划 ${item.name}` });
          window.showToast('区划已创建');
        }
        window.render();
      }
    });
  };
  const apply = () => {
    ui.name = document.getElementById('reg-f-name').value.trim();
    ui.code = document.getElementById('reg-f-code').value.trim();
    ui.level = document.getElementById('reg-f-level').value;
    ui.status = document.getElementById('reg-f-status').value;
    window.render();
  };
  document.getElementById('btn-reg-search')?.addEventListener('click', apply);
  document.getElementById('reg-f-level')?.addEventListener('change', apply);
  document.getElementById('reg-f-status')?.addEventListener('change', apply);
  document.getElementById('btn-reg-reset')?.addEventListener('click', () => { ui.name = ''; ui.code = ''; ui.level = ''; ui.status = ''; window.render(); });
  document.getElementById('btn-reg-create')?.addEventListener('click', () => openModal(null, null));
  document.getElementById('reg-tbody')?.addEventListener('click', (e) => {
    const tog = e.target.closest('[data-reg-toggle]')?.getAttribute('data-reg-toggle');
    if (tog) { if (ui.collapsed.has(tog)) ui.collapsed.delete(tog); else ui.collapsed.add(tog); window.render(); return; }
    const btn = e.target.closest('[data-reg-act]'); if (!btn) return;
    const act = btn.getAttribute('data-reg-act'), id = btn.getAttribute('data-id'), r = S.regions.find(x => x.id === id);
    if (!r) return;
    if (act === 'child') openModal(null, r);
    else if (act === 'edit') openModal(r, null);
    else if (act === 'detail') window.openDetailDrawer(`区划详情 · ${r.name}`, [['区划名称', r.name], ['区划编码', r.code], ['层级', r.level], ['上级区划', r.parentId ? H.regionName(r.parentId) : '顶级区划'], ['状态', r.status], ['备注', r.note]]);
    else if (act === 'status') {
      const next = r.status === '已启用' ? '已停用' : '已启用';
      H.openConfirmWithReason({
        title: `${next === '已停用' ? '停用' : '启用'}区划 · ${r.name}`,
        description: `确认将区划「${r.name} (${r.code})」状态变更为「${next}」？`,
        onConfirm: (reason) => { r.status = next; H.recordOpLog({ type: 'REGION_STATUS_CHANGE', action: `${next === '已停用' ? '停用' : '启用'}区划`, targetType: 'REGION', targetId: r.id, reason }); window.render(); window.showToast(`区划已${next}`); }
      });
    } else if (act === 'delete') {
      if (S.regions.some(x => x.parentId === id)) { window.showToast('无法删除：存在下级区划', true); return; }
      if (S.orgs.some(o => o.regionId === id)) { window.showToast('无法删除：仍有组织绑定此区划', true); return; }
      H.openConfirmWithReason({
        title: `删除区划 · ${r.name}`,
        description: `确认删除区划「${r.name} (${r.code})」？`,
        onConfirm: (reason) => { S.regions = S.regions.filter(x => x.id !== id); H.recordOpLog({ type: 'REGION_DELETE', action: '删除区划', targetType: 'REGION', targetId: id, reason }); window.render(); window.showToast('区划已删除'); }
      });
    }
  });
};

// ============================================================================
// 2. 组织管理 (/iam/organizations) — 独立单字段筛选 + 管辖区划 + 法人/信用代码
// ============================================================================
window.renderOrganizationsPage = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.orgs;
  const filtered = S.orgs.filter(o =>
    (!ui.name || o.name.toLowerCase().includes(ui.name.toLowerCase())) &&
    (!ui.code || o.code.toLowerCase().includes(ui.code.toLowerCase())) &&
    (!ui.legalRep || (o.legalRep || '').toLowerCase().includes(ui.legalRep.toLowerCase())) &&
    (!ui.creditCode || (o.creditCode || '').toLowerCase().includes(ui.creditCode.toLowerCase())) &&
    (!ui.orgType || o.orgType === ui.orgType) &&
    (!ui.regionId || o.regionId === ui.regionId) &&
    (!ui.status || o.status === ui.status)
  );
  const rows = H.flattenTree(H.buildTree(filtered), ui.collapsed);

  return `
    <div class="page-header-row">
      <h2 class="page-header-title">组织管理</h2>
      <button class="ant-btn ant-btn-primary" id="btn-org-create">+ 新增顶级组织</button>
    </div>
    <div class="filter-bar">
      <div class="filter-group">
        <input class="ant-input" id="org-f-name" style="width:140px;" placeholder="组织名称" value="${ui.name.replace(/"/g, '&quot;')}" />
        <input class="ant-input" id="org-f-code" style="width:130px;" placeholder="组织编码" value="${ui.code.replace(/"/g, '&quot;')}" />
        <input class="ant-input" id="org-f-legal" style="width:110px;" placeholder="法定代表人" value="${ui.legalRep.replace(/"/g, '&quot;')}" />
        <input class="ant-input" id="org-f-credit" style="width:165px;" placeholder="统一社会信用代码" value="${ui.creditCode.replace(/"/g, '&quot;')}" />
        <select class="ant-select" id="org-f-type"><option value="">全部类型</option>${['集团总部', '子公司', '分公司', '控股企业'].map(t => `<option value="${t}" ${ui.orgType === t ? 'selected' : ''}>${t}</option>`).join('')}</select>
        <select class="ant-select" id="org-f-region"><option value="">全部区划</option>${S.regions.map(r => `<option value="${r.id}" ${ui.regionId === r.id ? 'selected' : ''}>${r.name}</option>`).join('')}</select>
        <select class="ant-select" id="org-f-status"><option value="">全部状态</option><option value="已启用" ${ui.status === '已启用' ? 'selected' : ''}>已启用</option><option value="已停用" ${ui.status === '已停用' ? 'selected' : ''}>已停用</option></select>
        <button class="ant-btn ant-btn-primary" id="btn-org-search">查询</button>
        <button class="ant-btn" id="btn-org-reset">重置</button>
      </div>
    </div>
    <div class="ant-table-wrap">
      <table class="ant-table">
        <thead><tr>
          <th>组织名称</th><th>组织编码</th><th>类型</th><th>管辖区划</th><th>法定代表人</th><th>统一社会信用代码</th>
          <th>部门 / 职员</th><th>状态</th><th>操作</th>
        </tr></thead>
        <tbody id="org-tbody">
          ${rows.length === 0 ? `<tr><td colspan="9" style="text-align:center;color:#64748B;padding:28px;">暂无匹配组织</td></tr>` : rows.map(({ record: o, depth, hasChildren }) => {
            const deptCnt = S.depts.filter(d => d.orgId === o.id).length;
            const staffCnt = S.staffs.filter(st => st.orgId === o.id && st.status !== '已离职归档').length;
            return `<tr>
              <td><div style="display:flex;align-items:center;gap:6px;padding-left:${depth * 20}px;">
                ${hasChildren ? `<button type="button" class="ant-btn ant-btn-text ant-btn-sm" style="width:20px;height:20px;padding:0;" data-org-toggle="${o.id}">${ui.collapsed.has(o.id) ? '▸' : '▾'}</button>` : `<span style="display:inline-block;width:20px;"></span>`}
                <strong>${o.name}</strong>
              </div></td>
              <td class="mono">${o.code}</td><td>${o.orgType}</td><td>${H.regionName(o.regionId)}</td>
              <td>${o.legalRep || '—'}</td><td class="mono">${o.creditCode || '—'}</td>
              <td>${deptCnt} 部门 · ${staffCnt} 人</td>
              <td>${window.STATUS_TAG(o.status)}</td>
              <td><div class="table-actions">
                <button class="ant-btn ant-btn-link" data-org-act="child" data-id="${o.id}">新增下级</button>
                <button class="ant-btn ant-btn-link" data-org-act="detail" data-id="${o.id}">详情</button>
                <button class="ant-btn ant-btn-link" data-org-act="edit" data-id="${o.id}">编辑</button>
                <button class="ant-btn ant-btn-link" data-org-act="status" data-id="${o.id}">${o.status === '已启用' ? '停用' : '启用'}</button>
                <button class="ant-btn ant-btn-link danger" data-org-act="delete" data-id="${o.id}">删除</button>
              </div></td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
      <div class="table-footer"><span>共 ${rows.length} 个组织</span><span></span></div>
    </div>
  `;
};

window.wireOrganizationsHandlers = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.orgs;
  const openOrgModal = (editing, parentOrg) => {
    const parentOpts = [{ value: '', label: '无（顶级组织）' }, ...S.orgs.filter(x => !editing || x.id !== editing.id).map(x => ({ value: x.id, label: `${x.name} (${x.code})` }))];
    const regionOpts = [{ value: '', label: '暂不绑定区划' }, ...S.regions.map(r => ({ value: r.id, label: `${r.name} (${r.code})` }))];
    window.openRichModal({
      title: editing ? `编辑组织 · ${editing.name}` : parentOrg ? `新增下级组织（上级：${parentOrg.name}）` : '新增顶级组织',
      fields: [
        { key: 'name', label: '组织名称', required: true },
        { key: 'code', label: '组织编码', required: true },
        { key: 'orgType', label: '组织类型', type: 'select', options: ['集团总部', '子公司', '分公司', '控股企业'] },
        { key: 'parentId', label: '上级组织', type: 'selectObj', options: parentOpts },
        { key: 'regionId', label: '管辖区划', type: 'selectObj', options: regionOpts },
        { key: 'legalRep', label: '法定代表人', required: true },
        { key: 'creditCode', label: '统一社会信用代码', required: true, placeholder: '18 位统一社会信用代码' },
        { key: 'phone', label: '联系电话' },
        { key: 'address', label: '注册地址' },
        { key: 'sortOrder', label: '排序号', defaultValue: '10' },
        { key: 'validFrom', label: '生效日期', defaultValue: '2026-12-11' },
        { key: 'validTo', label: '失效日期', defaultValue: '长期有效' },
        { key: 'status', label: '状态', type: 'select', options: ['已启用', '已停用'] },
        { key: 'note', label: '备注', type: 'textarea' }
      ],
      initialValues: editing ? { ...editing, parentId: editing.parentId || '', regionId: editing.regionId || '' } : { parentId: parentOrg?.id || '', regionId: '', orgType: parentOrg ? '子公司' : '集团总部', status: '已启用' },
      onSubmit: (v) => {
        if (v.creditCode && !/^[0-9A-Z]{18}$/.test(v.creditCode)) { window.showToast('统一社会信用代码需为 18 位大写字母或数字', true); return false; }
        if (S.orgs.some(x => x.code.toLowerCase() === v.code.toLowerCase() && (!editing || x.id !== editing.id))) { window.showToast(`组织编码 ${v.code} 已存在`, true); return false; }
        if (editing) {
          Object.assign(editing, v, { parentId: v.parentId || null, regionId: v.regionId || null, sortOrder: Number(v.sortOrder) || 0, version: editing.version + 1 });
          H.recordOpLog({ type: 'ORG_UPDATE', action: '编辑组织', targetType: 'ORG', targetId: editing.id, reason: `更新组织 ${editing.name}` });
          window.showToast('组织信息已更新');
        } else {
          const item = { id: `org-${Date.now()}`, ...v, parentId: v.parentId || null, regionId: v.regionId || null, sortOrder: Number(v.sortOrder) || 0, version: 1 };
          S.orgs.push(item);
          H.recordOpLog({ type: 'ORG_CREATE', action: '新增组织', targetType: 'ORG', targetId: item.id, reason: `新增组织 ${item.name}` });
          window.showToast('组织创建成功');
        }
        window.render();
      }
    });
  };
  const apply = () => {
    ui.name = document.getElementById('org-f-name').value.trim();
    ui.code = document.getElementById('org-f-code').value.trim();
    ui.legalRep = document.getElementById('org-f-legal').value.trim();
    ui.creditCode = document.getElementById('org-f-credit').value.trim();
    ui.orgType = document.getElementById('org-f-type').value;
    ui.regionId = document.getElementById('org-f-region').value;
    ui.status = document.getElementById('org-f-status').value;
    window.render();
  };
  document.getElementById('btn-org-search')?.addEventListener('click', apply);
  ['org-f-type', 'org-f-region', 'org-f-status'].forEach(id => document.getElementById(id)?.addEventListener('change', apply));
  document.getElementById('btn-org-reset')?.addEventListener('click', () => { Object.assign(ui, { name: '', code: '', legalRep: '', creditCode: '', orgType: '', regionId: '', status: '' }); window.render(); });
  document.getElementById('btn-org-create')?.addEventListener('click', () => openOrgModal(null, null));
  document.getElementById('org-tbody')?.addEventListener('click', (e) => {
    const tog = e.target.closest('[data-org-toggle]')?.getAttribute('data-org-toggle');
    if (tog) { if (ui.collapsed.has(tog)) ui.collapsed.delete(tog); else ui.collapsed.add(tog); window.render(); return; }
    const btn = e.target.closest('[data-org-act]'); if (!btn) return;
    const act = btn.getAttribute('data-org-act'), id = btn.getAttribute('data-id'), org = S.orgs.find(x => x.id === id);
    if (!org) return;
    if (act === 'child') openOrgModal(null, org);
    else if (act === 'edit') openOrgModal(org, null);
    else if (act === 'detail') window.openDetailDrawer(`组织详情 · ${org.name}`, [['组织名称', org.name], ['组织编码', org.code], ['组织类型', org.orgType], ['上级组织', org.parentId ? H.orgName(org.parentId) : '顶级组织'], ['管辖区划', H.regionName(org.regionId)], ['法定代表人', org.legalRep], ['统一社会信用代码', org.creditCode], ['联系电话', org.phone], ['注册地址', org.address], ['生效 / 失效', `${org.validFrom} ~ ${org.validTo}`], ['状态 / 版本', `${org.status} · v${org.version}`], ['备注', org.note]]);
    else if (act === 'status') {
      const next = org.status === '已启用' ? '已停用' : '已启用';
      H.openConfirmWithReason({
        title: `${next === '已停用' ? '停用' : '启用'}组织 · ${org.name}`,
        description: `确认将组织「${org.name}」变更为「${next}」？`,
        onConfirm: (reason) => { org.status = next; org.version += 1; H.recordOpLog({ type: 'ORG_STATUS_CHANGE', action: `${next === '已停用' ? '停用' : '启用'}组织`, targetType: 'ORG', targetId: org.id, reason }); window.render(); window.showToast(`组织已${next}`); }
      });
    } else if (act === 'delete') {
      if (S.orgs.some(x => x.parentId === id) || S.depts.some(d => d.orgId === id) || S.staffs.some(st => st.orgId === id)) { window.showToast('无法删除：该组织仍存在下级组织、部门或职员', true); return; }
      H.openConfirmWithReason({
        title: `删除组织 · ${org.name}`,
        description: `确认删除组织「${org.name} (${org.code})」？`,
        onConfirm: (reason) => { S.orgs = S.orgs.filter(x => x.id !== id); H.recordOpLog({ type: 'ORG_DELETE', action: '删除组织', targetType: 'ORG', targetId: id, reason }); window.render(); window.showToast('组织已删除'); }
      });
    }
  });
};

// ============================================================================
// 3. 部门管理 (/iam/departments) — 左组织树 + 单字段筛选
// ============================================================================
window.selectDeptOrg = function (orgId) { window.DIR_STORE.ui.depts.selectedOrgId = orgId; window.render(); };

window.renderDepartmentsPage = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.depts;
  const orgTree = H.buildTree(S.orgs);
  const renderOrgNodes = (nodes, depth) => nodes.map(n => `
    <button type="button" class="dir-tree-node ${ui.selectedOrgId === n.record.id ? 'active' : ''}" style="padding-left:${10 + depth * 14}px;" onclick="selectDeptOrg('${n.record.id}')">
      <span class="dir-tree-label">🏢 ${n.record.name}</span>
      <span class="dir-tree-count">${S.depts.filter(d => d.orgId === n.record.id).length}</span>
    </button>
    ${renderOrgNodes(n.children, depth + 1)}
  `).join('');

  const filtered = S.depts.filter(d =>
    (!ui.selectedOrgId || d.orgId === ui.selectedOrgId) &&
    (!ui.name || d.name.toLowerCase().includes(ui.name.toLowerCase())) &&
    (!ui.code || d.code.toLowerCase().includes(ui.code.toLowerCase())) &&
    (!ui.leader || (d.leader || '').toLowerCase().includes(ui.leader.toLowerCase())) &&
    (!ui.status || d.status === ui.status)
  );
  const rows = H.flattenTree(H.buildTree(filtered), ui.collapsed);

  return `
    <div class="page-header-row"><h2 class="page-header-title">部门管理</h2><button class="ant-btn ant-btn-primary" id="btn-dept-create">+ 新增部门</button></div>
    <div class="dir-split">
      <aside class="dir-tree-pane">
        <div class="dir-tree-title">组织树</div>
        <div class="dir-tree-list">
          <button type="button" class="dir-tree-node ${!ui.selectedOrgId ? 'active' : ''}" onclick="selectDeptOrg('')"><span class="dir-tree-label">🌐 全部组织</span><span class="dir-tree-count">${S.depts.length}</span></button>
          ${renderOrgNodes(orgTree, 0)}
        </div>
      </aside>
      <div class="dir-main-pane">
        <div class="filter-bar"><div class="filter-group">
          <input class="ant-input" id="dept-f-name" style="width:140px;" placeholder="部门名称" value="${ui.name.replace(/"/g, '&quot;')}" />
          <input class="ant-input" id="dept-f-code" style="width:130px;" placeholder="部门编码" value="${ui.code.replace(/"/g, '&quot;')}" />
          <input class="ant-input" id="dept-f-leader" style="width:120px;" placeholder="部门负责人" value="${ui.leader.replace(/"/g, '&quot;')}" />
          <select class="ant-select" id="dept-f-status"><option value="">全部状态</option><option value="已启用" ${ui.status === '已启用' ? 'selected' : ''}>已启用</option><option value="已停用" ${ui.status === '已停用' ? 'selected' : ''}>已停用</option></select>
          <button class="ant-btn ant-btn-primary" id="btn-dept-search">查询</button>
          <button class="ant-btn" id="btn-dept-reset">重置</button>
        </div></div>
        <div class="ant-table-wrap">
          <table class="ant-table">
            <thead><tr><th>部门名称</th><th>部门编码</th><th>所属组织</th><th>负责人</th><th>成本中心</th><th>职员数</th><th>状态</th><th>操作</th></tr></thead>
            <tbody id="dept-tbody">
              ${rows.length === 0 ? `<tr><td colspan="8" style="text-align:center;color:#64748B;padding:28px;">暂无匹配部门</td></tr>` : rows.map(({ record: d, depth, hasChildren }) => {
                const cnt = S.staffs.filter(st => (st.deptId === d.id || (st.extraDeptIds || []).includes(d.id)) && st.status !== '已离职归档').length;
                return `<tr>
                  <td><div style="display:flex;align-items:center;gap:6px;padding-left:${depth * 20}px;">
                    ${hasChildren ? `<button type="button" class="ant-btn ant-btn-text ant-btn-sm" style="width:20px;height:20px;padding:0;" data-dept-toggle="${d.id}">${ui.collapsed.has(d.id) ? '▸' : '▾'}</button>` : `<span style="display:inline-block;width:20px;"></span>`}
                    <strong>${d.name}</strong>
                  </div></td>
                  <td class="mono">${d.code}</td><td>${H.orgName(d.orgId)}</td><td>${d.leader || '—'}</td><td class="mono">${d.costCenter || '—'}</td>
                  <td>${cnt} 人</td><td>${window.STATUS_TAG(d.status)}</td>
                  <td><div class="table-actions">
                    <button class="ant-btn ant-btn-link" data-dept-act="child" data-id="${d.id}">新增子部门</button>
                    <button class="ant-btn ant-btn-link" data-dept-act="detail" data-id="${d.id}">详情</button>
                    <button class="ant-btn ant-btn-link" data-dept-act="edit" data-id="${d.id}">编辑</button>
                    <button class="ant-btn ant-btn-link" data-dept-act="status" data-id="${d.id}">${d.status === '已启用' ? '停用' : '启用'}</button>
                    <button class="ant-btn ant-btn-link danger" data-dept-act="delete" data-id="${d.id}">删除</button>
                  </div></td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
          <div class="table-footer"><span>共 ${rows.length} 个部门</span><span></span></div>
        </div>
      </div>
    </div>
  `;
};

window.wireDepartmentsHandlers = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.depts;
  const openDeptModal = (editing, parentDept) => {
    const defaultOrgId = editing?.orgId || parentDept?.orgId || ui.selectedOrgId || S.orgs[0]?.id || '';
    const orgOpts = S.orgs.map(o => ({ value: o.id, label: `${o.name} (${o.code})` }));
    const parentDeptOpts = (orgId) => [{ value: '', label: '无（一级部门）' }, ...S.depts.filter(d => d.orgId === orgId && (!editing || d.id !== editing.id)).map(d => ({ value: d.id, label: `${d.name} (${d.code})` }))];
    window.openRichModal({
      title: editing ? `编辑部门 · ${editing.name}` : parentDept ? `新增子部门（上级：${parentDept.name}）` : '新增部门',
      fields: [
        { key: 'orgId', label: '所属组织', type: 'selectObj', required: true, options: orgOpts },
        { key: 'parentId', label: '上级部门', type: 'selectObj', options: parentDeptOpts(defaultOrgId) },
        { key: 'name', label: '部门名称', required: true },
        { key: 'code', label: '部门编码', required: true },
        { key: 'leader', label: '部门负责人' },
        { key: 'phone', label: '部门电话' },
        { key: 'costCenter', label: '成本中心编码' },
        { key: 'sortOrder', label: '排序号', defaultValue: '10' },
        { key: 'validFrom', label: '生效日期', defaultValue: '2026-12-11' },
        { key: 'status', label: '状态', type: 'select', options: ['已启用', '已停用'] },
        { key: 'note', label: '备注', type: 'textarea' }
      ],
      initialValues: editing ? { ...editing, parentId: editing.parentId || '' } : { orgId: defaultOrgId, parentId: parentDept?.id || '', status: '已启用' },
      onFieldChange: (k, val) => { if (k === 'orgId') { const s = document.getElementById('crud-f-parentId'); if (s) s.innerHTML = parentDeptOpts(val).map(o => `<option value="${o.value}">${o.label}</option>`).join(''); } },
      onSubmit: (v) => {
        if (S.depts.some(x => x.code.toLowerCase() === v.code.toLowerCase() && (!editing || x.id !== editing.id))) { window.showToast(`部门编码 ${v.code} 已存在`, true); return false; }
        if (editing) {
          Object.assign(editing, v, { parentId: v.parentId || null, sortOrder: Number(v.sortOrder) || 0, version: editing.version + 1 });
          H.recordOpLog({ type: 'DEPT_UPDATE', action: '编辑部门', targetType: 'DEPT', targetId: editing.id, reason: `更新部门 ${editing.name}` });
          window.showToast('部门已更新');
        } else {
          const item = { id: `dept-${Date.now()}`, ...v, parentId: v.parentId || null, sortOrder: Number(v.sortOrder) || 0, version: 1 };
          S.depts.push(item);
          H.recordOpLog({ type: 'DEPT_CREATE', action: '新增部门', targetType: 'DEPT', targetId: item.id, reason: `新增部门 ${item.name}` });
          window.showToast('部门创建成功');
        }
        window.render();
      }
    });
  };
  const apply = () => { ui.name = document.getElementById('dept-f-name').value.trim(); ui.code = document.getElementById('dept-f-code').value.trim(); ui.leader = document.getElementById('dept-f-leader').value.trim(); ui.status = document.getElementById('dept-f-status').value; window.render(); };
  document.getElementById('btn-dept-search')?.addEventListener('click', apply);
  document.getElementById('dept-f-status')?.addEventListener('change', apply);
  document.getElementById('btn-dept-reset')?.addEventListener('click', () => { Object.assign(ui, { name: '', code: '', leader: '', status: '' }); window.render(); });
  document.getElementById('btn-dept-create')?.addEventListener('click', () => openDeptModal(null, null));
  document.getElementById('dept-tbody')?.addEventListener('click', (e) => {
    const tog = e.target.closest('[data-dept-toggle]')?.getAttribute('data-dept-toggle');
    if (tog) { if (ui.collapsed.has(tog)) ui.collapsed.delete(tog); else ui.collapsed.add(tog); window.render(); return; }
    const btn = e.target.closest('[data-dept-act]'); if (!btn) return;
    const act = btn.getAttribute('data-dept-act'), id = btn.getAttribute('data-id'), d = S.depts.find(x => x.id === id);
    if (!d) return;
    if (act === 'child') openDeptModal(null, d);
    else if (act === 'edit') openDeptModal(d, null);
    else if (act === 'detail') window.openDetailDrawer(`部门详情 · ${d.name}`, [['部门名称', d.name], ['部门编码', d.code], ['所属组织', H.orgName(d.orgId)], ['上级部门', d.parentId ? H.deptName(d.parentId) : '一级部门'], ['部门负责人', d.leader], ['电话', d.phone], ['成本中心', d.costCenter], ['状态 / 版本', `${d.status} · v${d.version}`], ['备注', d.note]]);
    else if (act === 'status') {
      const next = d.status === '已启用' ? '已停用' : '已启用';
      H.openConfirmWithReason({
        title: `${next === '已停用' ? '停用' : '启用'}部门 · ${d.name}`,
        description: `确认将部门「${d.name}」变更为「${next}」？`,
        onConfirm: (reason) => { d.status = next; d.version += 1; H.recordOpLog({ type: 'DEPT_STATUS_CHANGE', action: `${next === '已停用' ? '停用' : '启用'}部门`, targetType: 'DEPT', targetId: d.id, reason }); window.render(); window.showToast(`部门已${next}`); }
      });
    } else if (act === 'delete') {
      if (S.depts.some(x => x.parentId === id) || S.positions.some(p => p.deptId === id) || S.staffs.some(st => st.deptId === id || (st.extraDeptIds || []).includes(id))) { window.showToast('无法删除：存在子部门、岗位或关联职员', true); return; }
      H.openConfirmWithReason({
        title: `删除部门 · ${d.name}`,
        description: `确认删除部门「${d.name} (${d.code})」？`,
        onConfirm: (reason) => { S.depts = S.depts.filter(x => x.id !== id); H.recordOpLog({ type: 'DEPT_DELETE', action: '删除部门', targetType: 'DEPT', targetId: id, reason }); window.render(); window.showToast('部门已删除'); }
      });
    }
  });
};

// ============================================================================
// 4. 岗位管理 (/iam/positions) — 左组织部门树 + 单字段筛选
// ============================================================================
window.selectPosTree = function (key) { window.DIR_STORE.ui.positions.treeKey = key; window.render(); };

window.renderPositionsPage = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.positions;
  const orgSet = ui.treeKey.startsWith('org:') ? H.descendantOrgIds(ui.treeKey.slice(4)) : null;
  const deptSet = ui.treeKey.startsWith('dept:') ? H.descendantDeptIds(ui.treeKey.slice(5)) : null;
  const filtered = S.positions.filter(p =>
    (!orgSet || orgSet.has(p.orgId)) && (!deptSet || deptSet.has(p.deptId)) &&
    (!ui.name || p.name.toLowerCase().includes(ui.name.toLowerCase())) &&
    (!ui.code || p.code.toLowerCase().includes(ui.code.toLowerCase())) &&
    (!ui.series || p.series === ui.series) && (!ui.status || p.status === ui.status)
  );
  const treeHtml = H.renderOrgDeptSidebar({
    treeKey: ui.treeKey, allLabel: '全部岗位', onSelectName: 'selectPosTree',
    countFn: (kind, id) => kind === 'all' ? S.positions.length : kind === 'org' ? S.positions.filter(p => H.descendantOrgIds(id).has(p.orgId)).length : S.positions.filter(p => H.descendantDeptIds(id).has(p.deptId)).length
  });

  return `
    <div class="page-header-row"><h2 class="page-header-title">岗位管理</h2><button class="ant-btn ant-btn-primary" id="btn-pos-create">+ 新增岗位</button></div>
    <div class="dir-split">
      ${treeHtml}
      <div class="dir-main-pane">
        <div class="filter-bar"><div class="filter-group">
          <input class="ant-input" id="pos-f-name" style="width:140px;" placeholder="岗位名称" value="${ui.name.replace(/"/g, '&quot;')}" />
          <input class="ant-input" id="pos-f-code" style="width:130px;" placeholder="岗位编码" value="${ui.code.replace(/"/g, '&quot;')}" />
          <select class="ant-select" id="pos-f-series"><option value="">全部序列</option>${['技术序列', '安全序列', '产品序列', '管理序列', '职能序列'].map(s => `<option value="${s}" ${ui.series === s ? 'selected' : ''}>${s}</option>`).join('')}</select>
          <select class="ant-select" id="pos-f-status"><option value="">全部状态</option><option value="已启用" ${ui.status === '已启用' ? 'selected' : ''}>已启用</option><option value="已停用" ${ui.status === '已停用' ? 'selected' : ''}>已停用</option></select>
          <button class="ant-btn ant-btn-primary" id="btn-pos-search">查询</button>
          <button class="ant-btn" id="btn-pos-reset">重置</button>
        </div></div>
        <div class="ant-table-wrap">
          <table class="ant-table">
            <thead><tr><th>岗位名称</th><th>岗位编码</th><th>所属组织</th><th>所属部门</th><th>岗位序列</th><th>职级范围</th><th>在岗职员</th><th>状态</th><th>操作</th></tr></thead>
            <tbody id="pos-tbody">
              ${filtered.length === 0 ? `<tr><td colspan="9" style="text-align:center;color:#64748B;padding:28px;">暂无匹配岗位</td></tr>` : filtered.map(p => {
                const cnt = S.staffs.filter(st => (st.positionId === p.id || (st.extraPositionIds || []).includes(p.id)) && st.status !== '已离职归档').length;
                return `<tr>
                  <td><strong>${p.name}</strong></td><td class="mono">${p.code}</td><td>${H.orgName(p.orgId)}</td><td>${H.deptName(p.deptId)}</td>
                  <td>${p.series}</td><td class="mono">${p.levelRange || '—'}</td><td>${cnt} 人</td><td>${window.STATUS_TAG(p.status)}</td>
                  <td><div class="table-actions">
                    <button class="ant-btn ant-btn-link" data-pos-act="detail" data-id="${p.id}">详情</button>
                    <button class="ant-btn ant-btn-link" data-pos-act="edit" data-id="${p.id}">编辑</button>
                    <button class="ant-btn ant-btn-link" data-pos-act="status" data-id="${p.id}">${p.status === '已启用' ? '停用' : '启用'}</button>
                    <button class="ant-btn ant-btn-link danger" data-pos-act="delete" data-id="${p.id}">删除</button>
                  </div></td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
          <div class="table-footer"><span>共 ${filtered.length} 个岗位</span><span></span></div>
        </div>
      </div>
    </div>
  `;
};

window.wirePositionsHandlers = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.positions;
  const openPosModal = (editing) => {
    const selDept = ui.treeKey.startsWith('dept:') ? S.depts.find(d => d.id === ui.treeKey.slice(5)) : null;
    const defaultOrgId = editing?.orgId || selDept?.orgId || (ui.treeKey.startsWith('org:') ? ui.treeKey.slice(4) : S.orgs[0]?.id || '');
    const orgOpts = S.orgs.map(o => ({ value: o.id, label: `${o.name} (${o.code})` }));
    const deptOpts = (orgId) => S.depts.filter(d => d.orgId === orgId).map(d => ({ value: d.id, label: `${d.name} (${d.code})` }));
    window.openRichModal({
      title: editing ? `编辑岗位 · ${editing.name}` : '新增岗位',
      fields: [
        { key: 'orgId', label: '所属组织', type: 'selectObj', required: true, options: orgOpts },
        { key: 'deptId', label: '所属部门', type: 'selectObj', required: true, options: deptOpts(defaultOrgId) },
        { key: 'name', label: '岗位名称', required: true },
        { key: 'code', label: '岗位编码', required: true },
        { key: 'series', label: '岗位序列', type: 'select', options: ['技术序列', '安全序列', '产品序列', '管理序列', '职能序列'] },
        { key: 'levelRange', label: '职级范围', placeholder: '如 P6-P8' },
        { key: 'sortOrder', label: '排序号', defaultValue: '10' },
        { key: 'validFrom', label: '生效日期', defaultValue: '2026-12-11' },
        { key: 'status', label: '状态', type: 'select', options: ['已启用', '已停用'] },
        { key: 'note', label: '岗位说明', type: 'textarea' }
      ],
      initialValues: editing ? { ...editing } : { orgId: defaultOrgId, deptId: selDept?.id || deptOpts(defaultOrgId)[0]?.value || '', series: '技术序列', status: '已启用' },
      onFieldChange: (k, val) => { if (k === 'orgId') { const s = document.getElementById('crud-f-deptId'); if (s) s.innerHTML = deptOpts(val).map(o => `<option value="${o.value}">${o.label}</option>`).join(''); } },
      onSubmit: (v) => {
        if (S.positions.some(x => x.code.toLowerCase() === v.code.toLowerCase() && (!editing || x.id !== editing.id))) { window.showToast(`岗位编码 ${v.code} 已存在`, true); return false; }
        if (editing) {
          Object.assign(editing, v, { sortOrder: Number(v.sortOrder) || 0, version: editing.version + 1 });
          H.recordOpLog({ type: 'POSITION_UPDATE', action: '编辑岗位', targetType: 'POSITION', targetId: editing.id, reason: `更新岗位 ${editing.name}` });
          window.showToast('岗位已更新');
        } else {
          const item = { id: `pos-${Date.now()}`, ...v, sortOrder: Number(v.sortOrder) || 0, version: 1 };
          S.positions.push(item);
          H.recordOpLog({ type: 'POSITION_CREATE', action: '新增岗位', targetType: 'POSITION', targetId: item.id, reason: `新增岗位 ${item.name}` });
          window.showToast('岗位创建成功');
        }
        window.render();
      }
    });
  };
  const apply = () => { ui.name = document.getElementById('pos-f-name').value.trim(); ui.code = document.getElementById('pos-f-code').value.trim(); ui.series = document.getElementById('pos-f-series').value; ui.status = document.getElementById('pos-f-status').value; window.render(); };
  document.getElementById('btn-pos-search')?.addEventListener('click', apply);
  ['pos-f-series', 'pos-f-status'].forEach(id => document.getElementById(id)?.addEventListener('change', apply));
  document.getElementById('btn-pos-reset')?.addEventListener('click', () => { Object.assign(ui, { name: '', code: '', series: '', status: '' }); window.render(); });
  document.getElementById('btn-pos-create')?.addEventListener('click', () => openPosModal(null));
  document.getElementById('pos-tbody')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pos-act]'); if (!btn) return;
    const act = btn.getAttribute('data-pos-act'), id = btn.getAttribute('data-id'), p = S.positions.find(x => x.id === id);
    if (!p) return;
    if (act === 'edit') openPosModal(p);
    else if (act === 'detail') window.openDetailDrawer(`岗位详情 · ${p.name}`, [['岗位名称', p.name], ['岗位编码', p.code], ['所属组织', H.orgName(p.orgId)], ['所属部门', H.deptName(p.deptId)], ['岗位序列', p.series], ['职级范围', p.levelRange], ['状态 / 版本', `${p.status} · v${p.version}`], ['说明', p.note]]);
    else if (act === 'status') {
      const next = p.status === '已启用' ? '已停用' : '已启用';
      H.openConfirmWithReason({
        title: `${next === '已停用' ? '停用' : '启用'}岗位 · ${p.name}`,
        description: `确认将岗位「${p.name}」变更为「${next}」？`,
        onConfirm: (reason) => { p.status = next; p.version += 1; H.recordOpLog({ type: 'POSITION_STATUS_CHANGE', action: `${next === '已停用' ? '停用' : '启用'}岗位`, targetType: 'POSITION', targetId: p.id, reason }); window.render(); window.showToast(`岗位已${next}`); }
      });
    } else if (act === 'delete') {
      if (S.staffs.some(st => st.positionId === id || (st.extraPositionIds || []).includes(id))) { window.showToast('无法删除：该岗位仍有在岗职员', true); return; }
      H.openConfirmWithReason({
        title: `删除岗位 · ${p.name}`,
        description: `确认删除岗位「${p.name} (${p.code})」？`,
        onConfirm: (reason) => { S.positions = S.positions.filter(x => x.id !== id); H.recordOpLog({ type: 'POSITION_DELETE', action: '删除岗位', targetType: 'POSITION', targetId: id, reason }); window.render(); window.showToast('岗位已删除'); }
      });
    }
  });
};

// ============================================================================
// 5. 职员管理 (/iam/staffs) — 租户内 Staff 表（关联 User + 兼职部门/岗位 + 二次确认）
// ============================================================================
window.selectStaffTree = function (key) { window.DIR_STORE.ui.staffs.treeKey = key; window.render(); };

window.renderStaffsPage = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.staffs;
  const orgSet = ui.treeKey.startsWith('org:') ? H.descendantOrgIds(ui.treeKey.slice(4)) : null;
  const deptSet = ui.treeKey.startsWith('dept:') ? H.descendantDeptIds(ui.treeKey.slice(5)) : null;

  const filtered = S.staffs.filter(st => {
    const u = H.userById(st.userId);
    if (orgSet && !orgSet.has(st.orgId)) return false;
    if (deptSet && !deptSet.has(st.deptId) && !(st.extraDeptIds || []).some(d => deptSet.has(d))) return false;
    if (ui.empNo && !st.empNo.toLowerCase().includes(ui.empNo.toLowerCase())) return false;
    if (ui.realName && !st.realName.toLowerCase().includes(ui.realName.toLowerCase())) return false;
    if (ui.mobile && !(u?.mobile || '').toLowerCase().includes(ui.mobile.toLowerCase())) return false;
    if (ui.positionId && st.positionId !== ui.positionId && !(st.extraPositionIds || []).includes(ui.positionId)) return false;
    if (ui.role && !(st.roles || []).includes(ui.role)) return false;
    if (ui.status && st.status !== ui.status) return false;
    return true;
  });

  const treeHtml = H.renderOrgDeptSidebar({
    treeKey: ui.treeKey, allLabel: '全部职员', onSelectName: 'selectStaffTree',
    countFn: (kind, id) => kind === 'all' ? S.staffs.length : kind === 'org' ? S.staffs.filter(st => H.descendantOrgIds(id).has(st.orgId)).length : S.staffs.filter(st => { const ds = H.descendantDeptIds(id); return ds.has(st.deptId) || (st.extraDeptIds || []).some(x => ds.has(x)); }).length
  });
  const allRoles = ['SYSTEM_SUPER_ADMIN', 'TENANT_ADMIN', 'TIANXUAN_ADMIN', 'TIANSHU_READER', 'AUDIT_READONLY'];

  return `
    <div class="page-header-row">
      <h2 class="page-header-title">职员管理（当前租户）</h2>
      <div style="display:flex;gap:8px;">
        <button class="ant-btn" id="btn-emp-rule">⚙ 工号规则（下个：${H.previewEmpNo()}）</button>
        <button class="ant-btn ant-btn-primary" id="btn-staff-create">+ 新增职员</button>
      </div>
    </div>
    <div class="dir-split">
      ${treeHtml}
      <div class="dir-main-pane">
        <div class="filter-bar"><div class="filter-group">
          <input class="ant-input" id="stf-f-empNo" style="width:125px;" placeholder="工号" value="${ui.empNo.replace(/"/g, '&quot;')}" />
          <input class="ant-input" id="stf-f-name" style="width:110px;" placeholder="职员姓名" value="${ui.realName.replace(/"/g, '&quot;')}" />
          <input class="ant-input" id="stf-f-mobile" style="width:135px;" placeholder="手机号" value="${ui.mobile.replace(/"/g, '&quot;')}" />
          <select class="ant-select" id="stf-f-pos"><option value="">全部岗位</option>${S.positions.map(p => `<option value="${p.id}" ${ui.positionId === p.id ? 'selected' : ''}>${p.name}</option>`).join('')}</select>
          <select class="ant-select" id="stf-f-role"><option value="">全部角色</option>${allRoles.map(r => `<option value="${r}" ${ui.role === r ? 'selected' : ''}>${r}</option>`).join('')}</select>
          <select class="ant-select" id="stf-f-status"><option value="">全部状态</option>${['在职', '已停用', '已离职归档'].map(s => `<option value="${s}" ${ui.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select>
          <button class="ant-btn ant-btn-primary" id="btn-stf-search">查询</button>
          <button class="ant-btn" id="btn-stf-reset">重置</button>
        </div></div>
        <div class="ant-table-wrap">
          <table class="ant-table">
            <thead><tr>
              <th>职员 / 关联用户</th><th>工号</th><th>性别</th><th>手机 / 邮箱</th>
              <th>组织 / 主与兼职部门</th><th>主与兼职岗位</th><th>角色</th><th>状态</th><th>操作</th>
            </tr></thead>
            <tbody id="stf-tbody">
              ${filtered.length === 0 ? `<tr><td colspan="9" style="text-align:center;color:#64748B;padding:28px;">暂无匹配职员</td></tr>` : filtered.map(st => {
                const u = H.userById(st.userId) || {};
                const av = u.avatarUrl
                  ? `<img src="${u.avatarUrl}" style="width:32px;height:32px;border-radius:50%;object-fit:cover;flex-shrink:0;" />`
                  : `<span style="width:32px;height:32px;border-radius:50%;background:#EAF0FD;color:#315ACB;display:inline-flex;align-items:center;justify-content:center;font-weight:600;font-size:13px;flex-shrink:0;">${st.realName.slice(0, 1)}</span>`;
                return `<tr>
                  <td><div style="display:flex;align-items:center;gap:10px;">${av}<div><div style="font-weight:600;">${st.realName}</div><div class="mono" style="color:#64748B;">${u.username || st.userId}</div></div></div></td>
                  <td class="mono">${st.empNo}</td>
                  <td>${H.genderText(u.gender)}</td>
                  <td><div class="mono">${u.mobile || '—'}</div><div class="mono" style="color:#64748B;">${u.email || '—'}</div></td>
                  <td><div>${H.orgName(st.orgId)}</div><div style="font-size:12px;color:#64748B;">主：${H.deptName(st.deptId)}${(st.extraDeptIds || []).length ? ` · 兼：${st.extraDeptIds.map(id => H.deptName(id)).join('、')}` : ''}</div></td>
                  <td><div>${H.posName(st.positionId)}</div>${(st.extraPositionIds || []).length ? `<div style="font-size:12px;color:#64748B;">兼：${st.extraPositionIds.map(id => H.posName(id)).join('、')}</div>` : ''}</td>
                  <td>${(st.roles || []).map(r => `<span class="ant-tag ant-tag-processing" style="margin:1px;">${r}</span>`).join('') || '—'}</td>
                  <td>${window.STATUS_TAG(st.status)}</td>
                  <td><div class="table-actions">
                    <button class="ant-btn ant-btn-link" data-stf-act="detail" data-id="${st.id}">详情</button>
                    <button class="ant-btn ant-btn-link" data-stf-act="edit" data-id="${st.id}">编辑</button>
                    ${st.status !== '已离职归档' ? `<button class="ant-btn ant-btn-link" data-stf-act="status" data-id="${st.id}">${st.status === '在职' ? '停用' : '启用'}</button><button class="ant-btn ant-btn-link danger" data-stf-act="archive" data-id="${st.id}">归档</button>` : ''}
                  </div></td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
          <div class="table-footer"><span>共 ${filtered.length} 名职员</span><span>关联全局用户表 User · 支持兼职部门与兼职岗位</span></div>
        </div>
      </div>
    </div>
  `;
};

window.wireStaffsHandlers = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.staffs;
  document.getElementById('btn-emp-rule')?.addEventListener('click', () => {
    const r = S.empNoRule;
    window.openRichModal({
      title: '工号规则设置',
      fields: [
        { key: 'prefixRule', label: '前缀规则（支持 {YYYY} {YY} {MM} {DD}）', required: true },
        { key: 'sequenceDigits', label: '流水号位数（1–16 位）', required: true },
        { key: 'nextSeq', label: '下一流水起始号', required: true }
      ],
      initialValues: { prefixRule: r.prefixRule, sequenceDigits: String(r.sequenceDigits), nextSeq: String(r.nextSeq) },
      onSubmit: (v) => {
        const digits = Number(v.sequenceDigits), seq = Number(v.nextSeq);
        if (!Number.isInteger(digits) || digits < 1 || digits > 16) { window.showToast('流水号位数须为 1–16 的整数', true); return false; }
        r.prefixRule = v.prefixRule; r.sequenceDigits = digits; r.nextSeq = Math.max(1, seq || 1); r.version += 1;
        H.recordOpLog({ type: 'EMP_RULE_UPDATE', action: '更新工号规则', targetType: 'RULE', targetId: 'emp-no-rule', reason: `前缀 ${r.prefixRule}，位数 ${r.sequenceDigits}` });
        window.render(); window.showToast(`工号规则已保存，下一个工号：${H.previewEmpNo()}`);
      }
    });
  });

  const openStaffModal = (editing) => {
    const selDept = ui.treeKey.startsWith('dept:') ? S.depts.find(d => d.id === ui.treeKey.slice(5)) : null;
    const defaultOrgId = editing?.orgId || selDept?.orgId || (ui.treeKey.startsWith('org:') ? ui.treeKey.slice(4) : S.orgs[0]?.id || '');
    const userOpts = S.users.map(u => ({ value: u.id, label: `${u.username} · ${u.displayName} (${u.mobile})` }));
    const orgOpts = S.orgs.map(o => ({ value: o.id, label: `${o.name} (${o.code})` }));
    const deptOpts = (orgId) => S.depts.filter(d => d.orgId === orgId).map(d => ({ value: d.id, label: `${d.name} (${d.code})` }));
    const allDeptCheckOpts = S.depts.map(d => ({ value: d.id, label: `${d.name} (${H.orgName(d.orgId)})` }));
    const allPosOpts = S.positions.map(p => ({ value: p.id, label: `${p.name} (${H.deptName(p.deptId)})` }));
    const defaultDeptId = editing?.deptId || selDept?.id || deptOpts(defaultOrgId)[0]?.value || '';

    window.openRichModal({
      title: editing ? `编辑职员 · ${editing.realName}` : '新增职员（关联已有用户）',
      fields: [
        { key: 'userId', label: '关联用户账号 (User)', type: 'selectObj', required: true, options: userOpts },
        { key: 'realName', label: '职员姓名', required: true },
        { key: 'empNo', label: '工号', required: true },
        { key: 'joinDate', label: '入职日期', defaultValue: '2026-12-11' },
        { key: 'orgId', label: '所属组织', type: 'selectObj', required: true, options: orgOpts },
        { key: 'deptId', label: '主部门', type: 'selectObj', required: true, options: deptOpts(defaultOrgId) },
        { key: 'positionId', label: '主岗位', type: 'selectObj', options: [{ value: '', label: '暂不分配' }, ...allPosOpts] },
        { key: 'status', label: '职员状态', type: 'select', options: ['在职', '已停用', '已离职归档'] },
        { key: 'extraDeptIds', label: '兼职部门（可多选）', type: 'checkboxes', options: allDeptCheckOpts },
        { key: 'extraPositionIds', label: '兼职岗位（可多选）', type: 'checkboxes', options: allPosOpts },
        { key: 'rolesText', label: '角色绑定（逗号分隔）', placeholder: '如 TENANT_ADMIN,TIANSHU_READER' },
        { key: 'note', label: '备注', type: 'textarea' }
      ],
      initialValues: editing
        ? { ...editing, rolesText: (editing.roles || []).join(',') }
        : { userId: S.users[S.users.length - 1]?.id || '', realName: '', empNo: H.previewEmpNo(), orgId: defaultOrgId, deptId: defaultDeptId, positionId: '', extraDeptIds: [], extraPositionIds: [], rolesText: 'TENANT_ADMIN', status: '在职' },
      onFieldChange: (k, val) => {
        if (k === 'orgId') {
          const s = document.getElementById('crud-f-deptId');
          if (s) s.innerHTML = deptOpts(val).map(o => `<option value="${o.value}">${o.label}</option>`).join('');
        }
      },
      onSubmit: (v) => {
        const roles = (v.rolesText || '').split(',').map(s => s.trim()).filter(Boolean);
        const extraDeptIds = (v.extraDeptIds || []).filter(id => id !== v.deptId);
        const extraPositionIds = (v.extraPositionIds || []).filter(id => id !== v.positionId);
        if (editing) {
          Object.assign(editing, v, { roles, extraDeptIds, extraPositionIds });
          H.recordOpLog({ type: 'STAFF_UPDATE', action: '编辑职员', targetType: 'STAFF', targetId: editing.id, reason: `更新职员 ${editing.realName} 组织岗位信息` });
          window.showToast('职员信息已更新');
        } else {
          const item = { id: `staff-${Date.now()}`, tenantId: 'control', ...v, roles, extraDeptIds, extraPositionIds };
          S.staffs.unshift(item);
          const u = H.userById(v.userId);
          if (u && !u.boundTenants.includes('control')) u.boundTenants.push('control');
          S.empNoRule.nextSeq += 1;
          H.recordOpLog({ type: 'STAFF_CREATE', action: '新增职员', targetType: 'STAFF', targetId: item.id, reason: `用户 ${v.userId} 入职为职员 ${item.realName} (${item.empNo})` });
          window.showToast(`职员 ${item.realName}（工号 ${item.empNo}）已创建`);
        }
        window.render();
      }
    });
  };

  const apply = () => {
    ui.empNo = document.getElementById('stf-f-empNo').value.trim();
    ui.realName = document.getElementById('stf-f-name').value.trim();
    ui.mobile = document.getElementById('stf-f-mobile').value.trim();
    ui.positionId = document.getElementById('stf-f-pos').value;
    ui.role = document.getElementById('stf-f-role').value;
    ui.status = document.getElementById('stf-f-status').value;
    window.render();
  };
  document.getElementById('btn-stf-search')?.addEventListener('click', apply);
  ['stf-f-pos', 'stf-f-role', 'stf-f-status'].forEach(id => document.getElementById(id)?.addEventListener('change', apply));
  document.getElementById('btn-stf-reset')?.addEventListener('click', () => { Object.assign(ui, { empNo: '', realName: '', mobile: '', positionId: '', role: '', status: '' }); window.render(); });
  document.getElementById('btn-staff-create')?.addEventListener('click', () => openStaffModal(null));
  document.getElementById('stf-tbody')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-stf-act]'); if (!btn) return;
    const act = btn.getAttribute('data-stf-act'), id = btn.getAttribute('data-id'), st = S.staffs.find(x => x.id === id);
    if (!st) return;
    const u = H.userById(st.userId) || {};
    if (act === 'edit') openStaffModal(st);
    else if (act === 'detail') {
      window.openDetailDrawer(`职员详情 · ${st.realName}`, [
        ['职员 ID (staffId)', st.id], ['所属租户', st.tenantId], ['关联用户 (userId)', `${st.userId} (${u.username || '—'})`],
        ['工号', st.empNo], ['职员姓名', st.realName], ['性别', H.genderText(u.gender)], ['手机号', u.mobile], ['邮箱', u.email],
        ['所属组织', H.orgName(st.orgId)], ['主部门', H.deptName(st.deptId)],
        ['兼职部门', (st.extraDeptIds || []).map(x => H.deptName(x)).join('、') || '—'],
        ['主岗位', H.posName(st.positionId)],
        ['兼职岗位', (st.extraPositionIds || []).map(x => H.posName(x)).join('、') || '—'],
        ['角色绑定', (st.roles || []).join('、') || '—'], ['入职日期', st.joinDate], ['职员状态', st.status], ['备注', st.note]
      ]);
    } else if (act === 'status') {
      const next = st.status === '在职' ? '已停用' : '在职';
      H.openConfirmWithReason({
        title: `${next === '已停用' ? '停用' : '启用'}职员 · ${st.realName}`,
        description: `二次确认：将职员「${st.realName} (${st.empNo})」状态变更为「${next}」，并记录操作日志。`,
        onConfirm: (reason) => { st.status = next; H.recordOpLog({ type: 'STAFF_STATUS_CHANGE', action: `${next === '已停用' ? '停用' : '启用'}职员`, targetType: 'STAFF', targetId: st.id, reason }); window.render(); window.showToast(`职员已${next}，已写入操作日志`); }
      });
    } else if (act === 'archive') {
      H.openConfirmWithReason({
        title: `离职归档职员 · ${st.realName}`,
        description: `二次确认：将职员「${st.realName} (${st.empNo})」设为「已离职归档」并回收租户权限？`,
        onConfirm: (reason) => { st.status = '已离职归档'; H.recordOpLog({ type: 'STAFF_ARCHIVE', action: '归档职员', targetType: 'STAFF', targetId: st.id, reason }); window.render(); window.showToast('职员已归档，已写入操作日志'); }
      });
    }
  });
};

// ============================================================================
// 6. 用户管理 (/iam/users) — 全局 User 表（头像/性别/手机/邮箱/租户绑定）
// ============================================================================
window.renderUsersPage = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.users;
  const filtered = S.users.filter(u =>
    (!ui.username || u.username.toLowerCase().includes(ui.username.toLowerCase())) &&
    (!ui.displayName || u.displayName.toLowerCase().includes(ui.displayName.toLowerCase())) &&
    (!ui.mobile || (u.mobile || '').toLowerCase().includes(ui.mobile.toLowerCase())) &&
    (!ui.email || (u.email || '').toLowerCase().includes(ui.email.toLowerCase())) &&
    (!ui.accountStatus || u.accountStatus === ui.accountStatus)
  );

  return `
    <div class="page-header-row">
      <h2 class="page-header-title">用户管理（全局身份账号）</h2>
      <button class="ant-btn ant-btn-primary" id="btn-user-create">+ 新增用户账号</button>
    </div>
    <div class="filter-bar"><div class="filter-group">
      <input class="ant-input" id="u-f-username" style="width:135px;" placeholder="登录账号" value="${ui.username.replace(/"/g, '&quot;')}" />
      <input class="ant-input" id="u-f-display" style="width:130px;" placeholder="显示名称" value="${ui.displayName.replace(/"/g, '&quot;')}" />
      <input class="ant-input" id="u-f-mobile" style="width:135px;" placeholder="手机号" value="${ui.mobile.replace(/"/g, '&quot;')}" />
      <input class="ant-input" id="u-f-email" style="width:150px;" placeholder="邮箱" value="${ui.email.replace(/"/g, '&quot;')}" />
      <select class="ant-select" id="u-f-status"><option value="">全部状态</option>${['正常', '已锁定', '已停用'].map(s => `<option value="${s}" ${ui.accountStatus === s ? 'selected' : ''}>${s}</option>`).join('')}</select>
      <button class="ant-btn ant-btn-primary" id="btn-u-search">查询</button>
      <button class="ant-btn" id="btn-u-reset">重置</button>
    </div></div>
    <div class="ant-table-wrap">
      <table class="ant-table">
        <thead><tr>
          <th>头像 / 显示名</th><th>登录账号</th><th>用户 ID</th><th>性别</th><th>手机号</th><th>邮箱</th><th>已加入租户</th><th>状态</th><th>操作</th>
        </tr></thead>
        <tbody id="u-tbody">
          ${filtered.length === 0 ? `<tr><td colspan="9" style="text-align:center;color:#64748B;padding:28px;">暂无匹配用户</td></tr>` : filtered.map(u => {
            const av = u.avatarUrl ? `<img src="${u.avatarUrl}" style="width:30px;height:30px;border-radius:50%;object-fit:cover;" />` : `<span style="width:30px;height:30px;border-radius:50%;background:#EAF0FD;color:#315ACB;display:inline-flex;align-items:center;justify-content:center;font-weight:600;font-size:12px;">${u.displayName.slice(0, 1)}</span>`;
            return `<tr>
              <td><div style="display:flex;align-items:center;gap:8px;">${av}<strong>${u.displayName}</strong></div></td>
              <td class="mono">${u.username}</td><td class="mono">${u.id}</td><td>${H.genderText(u.gender)}</td>
              <td class="mono">${u.mobile || '—'}</td><td class="mono">${u.email || '—'}</td>
              <td>${(u.boundTenants || []).map(t => `<span class="ant-tag ant-tag-processing" style="margin:1px;">${t}</span>`).join('') || '<span style="color:#64748B;">未入职任何租户</span>'}</td>
              <td>${window.STATUS_TAG(u.accountStatus)}</td>
              <td><div class="table-actions">
                <button class="ant-btn ant-btn-link" data-u-act="detail" data-id="${u.id}">详情</button>
                <button class="ant-btn ant-btn-link" data-u-act="edit" data-id="${u.id}">编辑</button>
                <button class="ant-btn ant-btn-link" data-u-act="status" data-id="${u.id}">${u.accountStatus === '正常' ? '停用' : '启用'}</button>
              </div></td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
      <div class="table-footer"><span>共 ${filtered.length} 个全局用户账号</span><span>与租户职员表 (Staff) 1:N 关联</span></div>
    </div>
  `;
};

window.wireUsersHandlers = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.users;
  const openUserModal = (editing) => {
    window.openRichModal({
      title: editing ? `编辑用户 · ${editing.username}` : '新增用户账号',
      fields: [
        { key: 'avatarUrl', label: '头像', type: 'avatar' },
        { key: 'username', label: '登录账号', required: true },
        { key: 'displayName', label: '显示名称', required: true },
        { key: 'gender', label: '性别', type: 'selectObj', options: [{ value: 'MALE', label: '男' }, { value: 'FEMALE', label: '女' }, { value: 'UNDISCLOSED', label: '保密' }] },
        { key: 'mobile', label: '手机号', required: true, placeholder: '+8613800000000' },
        { key: 'email', label: '邮箱', required: true, placeholder: 'name@egon.top' },
        { key: 'accountStatus', label: '账号状态', type: 'select', options: ['正常', '已锁定', '已停用'] }
      ],
      initialValues: editing ? { ...editing } : { avatarUrl: '', gender: 'MALE', accountStatus: '正常' },
      onSubmit: (v) => {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) { window.showToast('请输入有效邮箱', true); return false; }
        if (S.users.some(x => x.username.toLowerCase() === v.username.toLowerCase() && (!editing || x.id !== editing.id))) { window.showToast(`登录账号 ${v.username} 已存在`, true); return false; }
        if (editing) {
          Object.assign(editing, v);
          H.recordOpLog({ type: 'USER_UPDATE', action: '编辑用户账号', targetType: 'USER', targetId: editing.id, reason: `更新用户 ${editing.username}` });
          window.showToast('用户账号已更新');
        } else {
          const item = { id: `usr-${Date.now()}`, ...v, boundTenants: [], createdAt: H.nowIso(), lastLoginAt: '—' };
          S.users.unshift(item);
          H.recordOpLog({ type: 'USER_CREATE', action: '新增用户账号', targetType: 'USER', targetId: item.id, reason: `创建全局用户 ${item.username}` });
          window.showToast('用户账号已创建，可前往「职员管理」加入租户');
        }
        window.render();
      }
    });
  };
  const apply = () => {
    ui.username = document.getElementById('u-f-username').value.trim();
    ui.displayName = document.getElementById('u-f-display').value.trim();
    ui.mobile = document.getElementById('u-f-mobile').value.trim();
    ui.email = document.getElementById('u-f-email').value.trim();
    ui.accountStatus = document.getElementById('u-f-status').value;
    window.render();
  };
  document.getElementById('btn-u-search')?.addEventListener('click', apply);
  document.getElementById('u-f-status')?.addEventListener('change', apply);
  document.getElementById('btn-u-reset')?.addEventListener('click', () => { Object.assign(ui, { username: '', displayName: '', mobile: '', email: '', accountStatus: '' }); window.render(); });
  document.getElementById('btn-user-create')?.addEventListener('click', () => openUserModal(null));
  document.getElementById('u-tbody')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-u-act]'); if (!btn) return;
    const act = btn.getAttribute('data-u-act'), id = btn.getAttribute('data-id'), u = S.users.find(x => x.id === id);
    if (!u) return;
    if (act === 'edit') openUserModal(u);
    else if (act === 'detail') {
      const linkedStaffs = S.staffs.filter(st => st.userId === u.id).map(st => `${st.tenantId}: ${st.realName} (${st.empNo})`).join('；') || '暂未关联职员';
      window.openDetailDrawer(`用户详情 · ${u.username}`, [
        ['用户 ID (userId)', u.id], ['登录账号', u.username], ['显示名称', u.displayName],
        ['性别', H.genderText(u.gender)], ['手机号', u.mobile], ['邮箱', u.email],
        ['账号状态', u.accountStatus], ['已加入租户', (u.boundTenants || []).join('、') || '无'],
        ['关联职员记录', linkedStaffs], ['创建时间', u.createdAt], ['最近登录', u.lastLoginAt]
      ]);
    } else if (act === 'status') {
      const next = u.accountStatus === '正常' ? '已停用' : '正常';
      H.openConfirmWithReason({
        title: `${next === '已停用' ? '停用' : '启用'}用户账号 · ${u.username}`,
        description: `二次确认：将全局用户「${u.username}」状态变更为「${next}」？`,
        onConfirm: (reason) => { u.accountStatus = next; H.recordOpLog({ type: 'USER_STATUS_CHANGE', action: `${next === '已停用' ? '停用' : '启用'}用户账号`, targetType: 'USER', targetId: u.id, reason }); window.render(); window.showToast(`用户账号已${next}`); }
      });
    }
  });
};

// ============================================================================
// 7. 操作日志 (/iam/diagnostics/operation-logs) — id, type, staffId, timestamp...
// ============================================================================
window.renderOperationLogsPage = function () {
  const S = window.DIR_STORE, ui = S.ui.opLogs;
  const types = [...new Set(S.operationLogs.map(l => l.type))];
  const filtered = S.operationLogs.filter(l =>
    (!ui.type || l.type === ui.type) &&
    (!ui.staffId || l.staffId.toLowerCase().includes(ui.staffId.toLowerCase())) &&
    (!ui.targetType || l.targetType === ui.targetType) &&
    (!ui.targetId || l.targetId.toLowerCase().includes(ui.targetId.toLowerCase())) &&
    (!ui.result || l.result === ui.result)
  );

  return `
    <div class="page-header-row"><h2 class="page-header-title">操作日志</h2></div>
    <div class="filter-bar"><div class="filter-group">
      <select class="ant-select" id="oplog-f-type"><option value="">全部业务类型 (type)</option>${types.map(t => `<option value="${t}" ${ui.type === t ? 'selected' : ''}>${t}</option>`).join('')}</select>
      <input class="ant-input" id="oplog-f-staff" style="width:140px;" placeholder="操作职员 (staffId)" value="${ui.staffId.replace(/"/g, '&quot;')}" />
      <select class="ant-select" id="oplog-f-ttype"><option value="">全部目标类型</option>${['STAFF', 'USER', 'ORG', 'DEPT', 'POSITION', 'REGION', 'RULE'].map(t => `<option value="${t}" ${ui.targetType === t ? 'selected' : ''}>${t}</option>`).join('')}</select>
      <input class="ant-input" id="oplog-f-tid" style="width:140px;" placeholder="目标对象 ID" value="${ui.targetId.replace(/"/g, '&quot;')}" />
      <select class="ant-select" id="oplog-f-res"><option value="">全部结果</option><option value="SUCCESS" ${ui.result === 'SUCCESS' ? 'selected' : ''}>SUCCESS</option><option value="FAILED" ${ui.result === 'FAILED' ? 'selected' : ''}>FAILED</option></select>
      <button class="ant-btn ant-btn-primary" id="btn-oplog-search">查询</button>
      <button class="ant-btn" id="btn-oplog-reset">重置</button>
    </div></div>
    <div class="ant-table-wrap">
      <table class="ant-table">
        <thead><tr><th>日志 ID (id)</th><th>业务类型 (type)</th><th>动作</th><th>操作职员 (staffId)</th><th>目标对象</th><th>操作原因 / 摘要</th><th>结果</th><th>时间戳 (timestamp)</th><th>操作</th></tr></thead>
        <tbody id="oplog-tbody">
          ${filtered.length === 0 ? `<tr><td colspan="9" style="text-align:center;color:#64748B;padding:28px;">暂无操作日志</td></tr>` : filtered.map(l => `<tr>
            <td class="mono">${l.id}</td><td class="mono">${l.type}</td><td>${l.action}</td>
            <td><span class="mono">${l.staffId}</span> (${l.staffName})</td>
            <td class="mono">${l.targetType}:${l.targetId}</td>
            <td>${l.reason || '—'}</td>
            <td>${window.STATUS_TAG(l.result)}</td>
            <td class="mono">${l.timestamp}</td>
            <td><button class="ant-btn ant-btn-link" data-oplog-detail="${l.id}">详情</button></td>
          </tr>`).join('')}
        </tbody>
      </table>
      <div class="table-footer"><span>共 ${filtered.length} 条操作日志</span><span>所有写操作与二次确认均实时写入</span></div>
    </div>
  `;
};

window.wireOperationLogsHandlers = function () {
  const S = window.DIR_STORE, ui = S.ui.opLogs;
  const apply = () => {
    ui.type = document.getElementById('oplog-f-type').value;
    ui.staffId = document.getElementById('oplog-f-staff').value.trim();
    ui.targetType = document.getElementById('oplog-f-ttype').value;
    ui.targetId = document.getElementById('oplog-f-tid').value.trim();
    ui.result = document.getElementById('oplog-f-res').value;
    window.render();
  };
  document.getElementById('btn-oplog-search')?.addEventListener('click', apply);
  ['oplog-f-type', 'oplog-f-ttype', 'oplog-f-res'].forEach(id => document.getElementById(id)?.addEventListener('change', apply));
  document.getElementById('btn-oplog-reset')?.addEventListener('click', () => { Object.assign(ui, { type: '', staffId: '', targetType: '', targetId: '', result: '' }); window.render(); });
  document.getElementById('oplog-tbody')?.addEventListener('click', (e) => {
    const id = e.target.closest('[data-oplog-detail]')?.getAttribute('data-oplog-detail'); if (!id) return;
    const l = S.operationLogs.find(x => x.id === id); if (!l) return;
    window.openDetailDrawer(`操作日志详情 · ${l.id}`, [
      ['id', l.id], ['type（业务类型）', l.type], ['action', l.action],
      ['staffId', l.staffId], ['操作职员姓名', l.staffName],
      ['targetType', l.targetType], ['targetId', l.targetId],
      ['reason（操作原因）', l.reason], ['result', l.result], ['timestamp', l.timestamp]
    ]);
  });
};
