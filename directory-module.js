// ============================================================================
// 剑身 IAM 目录管理模块：组织（企业法人） / 部门 / 岗位 / 用户（成员）
// 融合 Rust 参考版（左树右表、组织/部门分离、引用保护）与 Java 基线（岗位、工号规则、完整字段）
// ============================================================================

window.DIR_STORE = {
  empNoRule: {
    prefixRule: 'XY{YYYY}',
    sequenceDigits: 4,
    nextSeq: 5,
    timezone: 'Asia/Shanghai',
    version: 2
  },
  orgs: [
    {
      id: 'org-1', parentId: null, code: 'ORG-XY-HQ', name: '星垣科技有限公司',
      orgType: '集团总部', legalRep: '张明远', creditCode: '91310000MA1FL8XY01',
      phone: '021-68881000', address: '上海市浦东新区张江高科技园区星垣大厦 18F',
      sortOrder: 1, validFrom: '2024-01-01', validTo: '长期有效', status: '已启用', version: 3,
      note: '集团主体法人单位'
    },
    {
      id: 'org-2', parentId: 'org-1', code: 'ORG-XY-BJ', name: '星垣（北京）数据技术有限公司',
      orgType: '子公司', legalRep: '林致远', creditCode: '91110108MA01XYBJ88',
      phone: '010-82882000', address: '北京市海淀区中关村软件园二期 9 号楼',
      sortOrder: 2, validFrom: '2024-06-01', validTo: '长期有效', status: '已启用', version: 2,
      note: '华北区研发与交付主体'
    },
    {
      id: 'org-3', parentId: 'org-1', code: 'ORG-XY-SZ', name: '星垣科技深圳分公司',
      orgType: '分公司', legalRep: '陈思远', creditCode: '91440300MA5FXYSZ66',
      phone: '0755-86663000', address: '深圳市南山区粤海街道科技园南区 R3-B',
      sortOrder: 3, validFrom: '2025-01-15', validTo: '长期有效', status: '已启用', version: 1,
      note: '华南区业务与运维分支'
    }
  ],
  depts: [
    {
      id: 'dept-1', orgId: 'org-1', parentId: null, code: 'DEPT-TECH', name: '技术研发中心',
      leader: 'stellar-tester', phone: '021-68881010', costCenter: 'CC-SH-100',
      sortOrder: 1, validFrom: '2024-01-01', status: '已启用', version: 2, note: '负责星垣基础架构与平台研发'
    },
    {
      id: 'dept-2', orgId: 'org-1', parentId: 'dept-1', code: 'DEPT-ARCH', name: '平台架构部',
      leader: 'stellar-tester', phone: '021-68881011', costCenter: 'CC-SH-101',
      sortOrder: 1, validFrom: '2024-01-01', status: '已启用', version: 2, note: '负责天权、天枢、玉衡核心底座'
    },
    {
      id: 'dept-3', orgId: 'org-1', parentId: 'dept-1', code: 'DEPT-SEC', name: '安全治理部',
      leader: '周安宁', phone: '021-68881012', costCenter: 'CC-SH-102',
      sortOrder: 2, validFrom: '2024-02-01', status: '已启用', version: 1, note: '负责 IAM 审计与合规安全'
    },
    {
      id: 'dept-4', orgId: 'org-2', parentId: null, code: 'DEPT-BJ-DATA', name: '数据智能部',
      leader: '王磊', phone: '010-82882010', costCenter: 'CC-BJ-201',
      sortOrder: 1, validFrom: '2024-06-01', status: '已启用', version: 1, note: '负责瑶光知识库与 AI 平台'
    },
    {
      id: 'dept-5', orgId: 'org-3', parentId: null, code: 'DEPT-SZ-OPS', name: '云运维保障部',
      leader: '李嘉诚', phone: '0755-86663010', costCenter: 'CC-SZ-301',
      sortOrder: 1, validFrom: '2025-01-15', status: '已启用', version: 1, note: '负责 K8s 集群与稳定性保障'
    }
  ],
  positions: [
    {
      id: 'pos-1', orgId: 'org-1', deptId: 'dept-2', code: 'POS-ARCH-01', name: '首席架构师',
      series: '技术序列', levelRange: 'P9-P10', sortOrder: 1, validFrom: '2024-01-01',
      status: '已启用', version: 2, note: '统筹多租户与分布式平台架构'
    },
    {
      id: 'pos-2', orgId: 'org-1', deptId: 'dept-2', code: 'POS-DEV-02', name: '高级平台工程师',
      series: '技术序列', levelRange: 'P6-P7', sortOrder: 2, validFrom: '2024-01-01',
      status: '已启用', version: 1, note: '负责核心中间件与控制台研发'
    },
    {
      id: 'pos-3', orgId: 'org-1', deptId: 'dept-3', code: 'POS-SEC-01', name: '安全审计专家',
      series: '安全序列', levelRange: 'P7-P8', sortOrder: 1, validFrom: '2024-02-01',
      status: '已启用', version: 1, note: '负责 RBAC 约束与审计合规'
    },
    {
      id: 'pos-4', orgId: 'org-2', deptId: 'dept-4', code: 'POS-AI-01', name: '租户管理员',
      series: '管理序列', levelRange: 'M1-M2', sortOrder: 1, validFrom: '2024-06-01',
      status: '已启用', version: 1, note: '负责租户内成员与业务权限维护'
    },
    {
      id: 'pos-5', orgId: 'org-3', deptId: 'dept-5', code: 'POS-SRE-01', name: 'SRE 稳定性工程师',
      series: '技术序列', levelRange: 'P6-P8', sortOrder: 1, validFrom: '2025-01-15',
      status: '已启用', version: 1, note: '负责集群发布与运行治理'
    }
  ],
  users: [
    {
      id: 'u-1', avatarUrl: '', realName: '马里奥', displayName: 'stellar-tester', username: 'stellar-tester',
      empNo: 'XY20260001', gender: 'MALE', mobile: '+8613800000001', email: 'stellar-tester@egon.top',
      orgId: 'org-1', deptId: 'dept-2', extraDeptIds: ['dept-1'], positionId: 'pos-1',
      roles: ['SYSTEM_SUPER_ADMIN'], joinDate: '2024-01-05', status: '在职',
      lastLoginAt: '2026-12-11 16:08:22', note: '系统超级管理员账号'
    },
    {
      id: 'u-2', avatarUrl: '', realName: '王磊', displayName: 'tenant-admin', username: 'tenant-admin',
      empNo: 'XY20260002', gender: 'MALE', mobile: '+8613800000002', email: 'wang.lei@egon.top',
      orgId: 'org-2', deptId: 'dept-4', extraDeptIds: [], positionId: 'pos-4',
      roles: ['TENANT_ADMIN'], joinDate: '2024-06-10', status: '在职',
      lastLoginAt: '2026-12-11 15:42:10', note: '租户管理员测试账号'
    },
    {
      id: 'u-3', avatarUrl: '', realName: '周安宁', displayName: 'sec-auditor', username: 'sec-auditor',
      empNo: 'XY20260003', gender: 'FEMALE', mobile: '+8613800000003', email: 'zhou.anning@egon.top',
      orgId: 'org-1', deptId: 'dept-3', extraDeptIds: [], positionId: 'pos-3',
      roles: ['AUDIT_READONLY'], joinDate: '2024-03-18', status: '已停用',
      lastLoginAt: '2026-11-28 09:12:00', note: '安全合规审计员'
    },
    {
      id: 'u-4', avatarUrl: '', realName: '陈晓雪', displayName: 'chen.xiaoxue', username: 'chen.xiaoxue',
      empNo: 'XY20260004', gender: 'FEMALE', mobile: '+8613800000004', email: 'chen.xiaoxue@egon.top',
      orgId: 'org-3', deptId: 'dept-5', extraDeptIds: ['dept-2'], positionId: 'pos-5',
      roles: ['TIANXUAN_ADMIN', 'TIANSHU_READER'], joinDate: '2025-02-01', status: '在职',
      lastLoginAt: '2026-12-11 14:25:33', note: '负责天璇运行治理与天枢配置只读'
    }
  ],
  ui: {
    orgs: { q: '', orgType: '', status: '', collapsed: new Set() },
    depts: { selectedOrgId: '', q: '', status: '', collapsed: new Set() },
    positions: { treeKey: 'all', q: '', series: '', status: '' },
    users: { treeKey: 'all', q: '', positionId: '', role: '', status: '' }
  }
};

window.DIR_HELPERS = {
  genderText(g) { return g === 'MALE' ? '男' : g === 'FEMALE' ? '女' : '保密'; },
  previewEmpNo(rule = window.DIR_STORE.empNoRule) {
    const now = new Date();
    const yyyy = String(now.getFullYear());
    const yy = yyyy.slice(-2);
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const prefix = (rule.prefixRule || '')
      .replace(/\{YYYY\}/g, yyyy).replace(/\{YY\}/g, yy).replace(/\{MM\}/g, mm).replace(/\{DD\}/g, dd);
    const seq = String(rule.nextSeq).padStart(Math.max(1, Number(rule.sequenceDigits) || 4), '0');
    return prefix + seq;
  },
  orgName(id) { return window.DIR_STORE.orgs.find(o => o.id === id)?.name || '—'; },
  deptName(id) { return window.DIR_STORE.depts.find(d => d.id === id)?.name || '—'; },
  posName(id) { return window.DIR_STORE.positions.find(p => p.id === id)?.name || '—'; },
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
      for (const o of window.DIR_STORE.orgs) {
        if (o.parentId && set.has(o.parentId) && !set.has(o.id)) { set.add(o.id); added = true; }
      }
    }
    return set;
  },
  descendantDeptIds(deptId) {
    const set = new Set([deptId]);
    let added = true;
    while (added) {
      added = false;
      for (const d of window.DIR_STORE.depts) {
        if (d.parentId && set.has(d.parentId) && !set.has(d.id)) { set.add(d.id); added = true; }
      }
    }
    return set;
  },
  renderOrgDeptSidebar({ treeKey, allLabel, countFn, onSelectName }) {
    const orgTree = this.buildTree(window.DIR_STORE.orgs);
    const renderDeptNodes = (depts, depth) => depts.map(dn => {
      const key = `dept:${dn.record.id}`;
      const active = treeKey === key;
      const cnt = countFn('dept', dn.record.id);
      return `
        <button type="button" class="dir-tree-node ${active ? 'active' : ''}" style="padding-left:${14 + depth * 16}px;" onclick="${onSelectName}('${key}')">
          <span class="dir-tree-label">📁 ${dn.record.name}</span>
          <span class="dir-tree-count">${cnt}</span>
        </button>
        ${renderDeptNodes(dn.children, depth + 1)}
      `;
    }).join('');

    const renderOrgNodes = (nodes, depth) => nodes.map(on => {
      const key = `org:${on.record.id}`;
      const active = treeKey === key;
      const cnt = countFn('org', on.record.id);
      const ownDepts = this.buildTree(window.DIR_STORE.depts.filter(d => d.orgId === on.record.id));
      return `
        <button type="button" class="dir-tree-node ${active ? 'active' : ''}" style="padding-left:${10 + depth * 14}px;" onclick="${onSelectName}('${key}')">
          <span class="dir-tree-label">🏢 ${on.record.name}</span>
          <span class="dir-tree-count">${cnt}</span>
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
// 1. 组织管理 (/iam/organizations) — 企业法人树形表格
// ============================================================================
window.renderOrganizationsPage = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.orgs;
  const kw = ui.q.trim().toLowerCase();
  const filtered = S.orgs.filter(o => {
    if (ui.orgType && o.orgType !== ui.orgType) return false;
    if (ui.status && o.status !== ui.status) return false;
    if (kw && ![o.name, o.code, o.legalRep, o.creditCode, o.phone].some(v => String(v || '').toLowerCase().includes(kw))) return false;
    return true;
  });
  const rows = H.flattenTree(H.buildTree(filtered), ui.collapsed);

  return `
    <div class="page-header-row">
      <h2 class="page-header-title">组织管理</h2>
      <button class="ant-btn ant-btn-primary" id="btn-org-create">+ 新增顶级组织</button>
    </div>
    <div class="filter-bar">
      <div class="filter-group">
        <input class="ant-input" id="org-f-q" style="width:260px;" placeholder="组织名称 / 编码 / 法人 / 统一社会信用代码" value="${ui.q.replace(/"/g, '&quot;')}" />
        <select class="ant-select" id="org-f-type">
          <option value="">全部类型</option>
          ${['集团总部', '子公司', '分公司', '控股企业'].map(t => `<option value="${t}" ${ui.orgType === t ? 'selected' : ''}>${t}</option>`).join('')}
        </select>
        <select class="ant-select" id="org-f-status">
          <option value="">全部状态</option>
          <option value="已启用" ${ui.status === '已启用' ? 'selected' : ''}>已启用</option>
          <option value="已停用" ${ui.status === '已停用' ? 'selected' : ''}>已停用</option>
        </select>
        <button class="ant-btn ant-btn-primary" id="btn-org-search">查询</button>
        <button class="ant-btn" id="btn-org-reset">重置</button>
      </div>
    </div>
    <div class="ant-table-wrap">
      <table class="ant-table">
        <thead><tr>
          <th>组织名称</th><th>组织编码</th><th>类型</th><th>法定代表人</th><th>统一社会信用代码</th>
          <th>部门 / 成员</th><th>状态</th><th>版本</th><th>操作</th>
        </tr></thead>
        <tbody id="org-tbody">
          ${rows.length === 0 ? `<tr><td colspan="9" style="text-align:center;color:#64748B;padding:28px;">暂无匹配组织</td></tr>` : rows.map(({ record: o, depth, hasChildren }) => {
            const deptCnt = S.depts.filter(d => d.orgId === o.id).length;
            const userCnt = S.users.filter(u => u.orgId === o.id && u.status !== '已归档').length;
            const isCollapsed = ui.collapsed.has(o.id);
            return `<tr>
              <td>
                <div style="display:flex;align-items:center;gap:6px;padding-left:${depth * 20}px;">
                  ${hasChildren
                    ? `<button type="button" class="ant-btn ant-btn-text ant-btn-sm" style="width:20px;height:20px;padding:0;" data-org-toggle="${o.id}">${isCollapsed ? '▸' : '▾'}</button>`
                    : `<span style="display:inline-block;width:20px;"></span>`}
                  <strong>${o.name}</strong>
                </div>
              </td>
              <td class="mono">${o.code}</td>
              <td>${o.orgType}</td>
              <td>${o.legalRep || '—'}</td>
              <td class="mono">${o.creditCode || '—'}</td>
              <td>${deptCnt} 部门 · ${userCnt} 人</td>
              <td>${window.STATUS_TAG(o.status)}</td>
              <td>v${o.version}</td>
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
      <div class="table-footer"><span>共 ${rows.length} 个组织</span><span>支持集团-子公司树形层级</span></div>
    </div>
  `;
};

window.wireOrganizationsHandlers = function () {
  const S = window.DIR_STORE, ui = S.ui.orgs;
  const openOrgModal = (editing, parentOrg) => {
    const parentOpts = [{ value: '', label: '无（顶级组织）' }, ...S.orgs.filter(x => !editing || x.id !== editing.id).map(x => ({ value: x.id, label: `${x.name} (${x.code})` }))];
    window.openRichModal({
      title: editing ? `编辑组织 · ${editing.name}` : parentOrg ? `新增下级组织（上级：${parentOrg.name}）` : '新增顶级组织',
      fields: [
        { key: 'name', label: '组织名称', required: true, placeholder: '如 星垣科技有限公司' },
        { key: 'code', label: '组织编码', required: true, placeholder: '如 ORG-XY-SH' },
        { key: 'orgType', label: '组织类型', type: 'select', options: ['集团总部', '子公司', '分公司', '控股企业'] },
        { key: 'parentId', label: '上级组织', type: 'selectObj', options: parentOpts },
        { key: 'legalRep', label: '法定代表人', required: true, placeholder: '如 张明远' },
        { key: 'creditCode', label: '统一社会信用代码', required: true, placeholder: '18 位统一社会信用代码' },
        { key: 'phone', label: '联系电话', placeholder: '如 021-68881000' },
        { key: 'address', label: '注册地址', placeholder: '详细注册地址' },
        { key: 'sortOrder', label: '排序号', defaultValue: '10' },
        { key: 'validFrom', label: '生效日期', defaultValue: '2026-12-11' },
        { key: 'validTo', label: '失效日期', defaultValue: '长期有效' },
        { key: 'status', label: '状态', type: 'select', options: ['已启用', '已停用'] },
        { key: 'note', label: '备注', type: 'textarea' }
      ],
      initialValues: editing ? { ...editing, parentId: editing.parentId || '' } : { parentId: parentOrg ? parentOrg.id : '', orgType: parentOrg ? '子公司' : '集团总部', status: '已启用' },
      onSubmit: (v) => {
        if (v.creditCode && !/^[0-9A-Z]{18}$/.test(v.creditCode)) {
          window.showToast('统一社会信用代码需为 18 位大写字母或数字', true);
          return false;
        }
        const dup = S.orgs.find(x => x.code.toLowerCase() === v.code.toLowerCase() && (!editing || x.id !== editing.id));
        if (dup) { window.showToast(`组织编码 ${v.code} 已存在`, true); return false; }
        if (editing) {
          Object.assign(editing, v, { parentId: v.parentId || null, sortOrder: Number(v.sortOrder) || 0, version: editing.version + 1 });
          window.showToast('组织信息已更新');
        } else {
          S.orgs.push({ id: `org-${Date.now()}`, ...v, parentId: v.parentId || null, sortOrder: Number(v.sortOrder) || 0, version: 1 });
          window.showToast('组织创建成功');
        }
        window.render();
      }
    });
  };

  const apply = () => {
    ui.q = document.getElementById('org-f-q').value;
    ui.orgType = document.getElementById('org-f-type').value;
    ui.status = document.getElementById('org-f-status').value;
    window.render();
  };
  document.getElementById('btn-org-search')?.addEventListener('click', apply);
  document.getElementById('org-f-type')?.addEventListener('change', apply);
  document.getElementById('org-f-status')?.addEventListener('change', apply);
  document.getElementById('org-f-q')?.addEventListener('keydown', e => { if (e.key === 'Enter') apply(); });
  document.getElementById('btn-org-reset')?.addEventListener('click', () => { ui.q = ''; ui.orgType = ''; ui.status = ''; window.render(); });
  document.getElementById('btn-org-create')?.addEventListener('click', () => openOrgModal(null, null));

  document.getElementById('org-tbody')?.addEventListener('click', (e) => {
    const tog = e.target.closest('[data-org-toggle]')?.getAttribute('data-org-toggle');
    if (tog) { if (ui.collapsed.has(tog)) ui.collapsed.delete(tog); else ui.collapsed.add(tog); window.render(); return; }
    const btn = e.target.closest('[data-org-act]');
    if (!btn) return;
    const act = btn.getAttribute('data-org-act'), id = btn.getAttribute('data-id');
    const org = S.orgs.find(x => x.id === id);
    if (!org) return;
    if (act === 'child') openOrgModal(null, org);
    else if (act === 'edit') openOrgModal(org, null);
    else if (act === 'status') { org.status = org.status === '已启用' ? '已停用' : '已启用'; org.version += 1; window.render(); window.showToast(`组织已${org.status}`); }
    else if (act === 'detail') {
      window.openDetailDrawer(`组织详情 · ${org.name}`, [
        ['组织名称', org.name], ['组织编码', org.code], ['组织类型', org.orgType],
        ['上级组织', org.parentId ? window.DIR_HELPERS.orgName(org.parentId) : '顶级组织'],
        ['法定代表人', org.legalRep], ['统一社会信用代码', org.creditCode],
        ['联系电话', org.phone], ['注册地址', org.address],
        ['生效 / 失效日期', `${org.validFrom} ~ ${org.validTo}`],
        ['状态 / 版本', `${org.status} · v${org.version}`], ['备注', org.note]
      ]);
    } else if (act === 'delete') {
      if (S.orgs.some(x => x.parentId === id)) { window.showToast('无法删除：该组织下仍存在下级组织', true); return; }
      if (S.depts.some(d => d.orgId === id)) { window.showToast('无法删除：该组织下仍存在部门', true); return; }
      if (S.users.some(u => u.orgId === id)) { window.showToast('无法删除：该组织下仍存在关联成员', true); return; }
      S.orgs = S.orgs.filter(x => x.id !== id);
      window.render();
      window.showToast('组织已删除');
    }
  });
};

// ============================================================================
// 2. 部门管理 (/iam/departments) — 左组织树 + 右多级部门树形表格
// ============================================================================
window.selectDeptOrg = function (orgId) { window.DIR_STORE.ui.depts.selectedOrgId = orgId; window.render(); };

window.renderDepartmentsPage = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.depts;
  const kw = ui.q.trim().toLowerCase();
  const orgTree = H.buildTree(S.orgs);

  const renderOrgFilterNodes = (nodes, depth) => nodes.map(n => {
    const cnt = S.depts.filter(d => d.orgId === n.record.id).length;
    const active = ui.selectedOrgId === n.record.id;
    return `
      <button type="button" class="dir-tree-node ${active ? 'active' : ''}" style="padding-left:${10 + depth * 14}px;" onclick="selectDeptOrg('${n.record.id}')">
        <span class="dir-tree-label">🏢 ${n.record.name}</span>
        <span class="dir-tree-count">${cnt}</span>
      </button>
      ${renderOrgFilterNodes(n.children, depth + 1)}
    `;
  }).join('');

  const filtered = S.depts.filter(d => {
    if (ui.selectedOrgId && d.orgId !== ui.selectedOrgId) return false;
    if (ui.status && d.status !== ui.status) return false;
    if (kw && ![d.name, d.code, d.leader, d.costCenter].some(v => String(v || '').toLowerCase().includes(kw))) return false;
    return true;
  });
  const rows = H.flattenTree(H.buildTree(filtered), ui.collapsed);

  return `
    <div class="page-header-row">
      <h2 class="page-header-title">部门管理</h2>
      <button class="ant-btn ant-btn-primary" id="btn-dept-create">+ 新增部门</button>
    </div>
    <div class="dir-split">
      <aside class="dir-tree-pane">
        <div class="dir-tree-title">组织树</div>
        <div class="dir-tree-list">
          <button type="button" class="dir-tree-node ${!ui.selectedOrgId ? 'active' : ''}" onclick="selectDeptOrg('')">
            <span class="dir-tree-label">🌐 全部组织</span>
            <span class="dir-tree-count">${S.depts.length}</span>
          </button>
          ${renderOrgFilterNodes(orgTree, 0)}
        </div>
      </aside>
      <div class="dir-main-pane">
        <div class="filter-bar">
          <div class="filter-group">
            <input class="ant-input" id="dept-f-q" style="width:240px;" placeholder="部门名称 / 部门编码 / 负责人 / 成本中心" value="${ui.q.replace(/"/g, '&quot;')}" />
            <select class="ant-select" id="dept-f-status">
              <option value="">全部状态</option>
              <option value="已启用" ${ui.status === '已启用' ? 'selected' : ''}>已启用</option>
              <option value="已停用" ${ui.status === '已停用' ? 'selected' : ''}>已停用</option>
            </select>
            <button class="ant-btn ant-btn-primary" id="btn-dept-search">查询</button>
            <button class="ant-btn" id="btn-dept-reset">重置</button>
          </div>
        </div>
        <div class="ant-table-wrap">
          <table class="ant-table">
            <thead><tr>
              <th>部门名称</th><th>部门编码</th><th>所属组织</th><th>负责人</th><th>成本中心</th><th>成员数</th><th>状态</th><th>操作</th>
            </tr></thead>
            <tbody id="dept-tbody">
              ${rows.length === 0 ? `<tr><td colspan="8" style="text-align:center;color:#64748B;padding:28px;">暂无匹配部门</td></tr>` : rows.map(({ record: d, depth, hasChildren }) => {
                const mCnt = S.users.filter(u => (u.deptId === d.id || (u.extraDeptIds || []).includes(d.id)) && u.status !== '已归档').length;
                const isCollapsed = ui.collapsed.has(d.id);
                return `<tr>
                  <td>
                    <div style="display:flex;align-items:center;gap:6px;padding-left:${depth * 20}px;">
                      ${hasChildren
                        ? `<button type="button" class="ant-btn ant-btn-text ant-btn-sm" style="width:20px;height:20px;padding:0;" data-dept-toggle="${d.id}">${isCollapsed ? '▸' : '▾'}</button>`
                        : `<span style="display:inline-block;width:20px;"></span>`}
                      <strong>${d.name}</strong>
                    </div>
                  </td>
                  <td class="mono">${d.code}</td>
                  <td>${H.orgName(d.orgId)}</td>
                  <td>${d.leader || '—'}</td>
                  <td class="mono">${d.costCenter || '—'}</td>
                  <td>${mCnt} 人</td>
                  <td>${window.STATUS_TAG(d.status)}</td>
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
          <div class="table-footer"><span>共 ${rows.length} 个部门</span><span>支持按组织隔离的多级部门树</span></div>
        </div>
      </div>
    </div>
  `;
};

window.wireDepartmentsHandlers = function () {
  const S = window.DIR_STORE, ui = S.ui.depts;
  const openDeptModal = (editing, parentDept) => {
    const defaultOrgId = editing?.orgId || parentDept?.orgId || ui.selectedOrgId || S.orgs[0]?.id || '';
    const orgOpts = S.orgs.map(o => ({ value: o.id, label: `${o.name} (${o.code})` }));
    const parentDeptOpts = (orgId) => [{ value: '', label: '无（一级部门）' }, ...S.depts.filter(d => d.orgId === orgId && (!editing || d.id !== editing.id)).map(d => ({ value: d.id, label: `${d.name} (${d.code})` }))];

    window.openRichModal({
      title: editing ? `编辑部门 · ${editing.name}` : parentDept ? `新增子部门（上级：${parentDept.name}）` : '新增部门',
      fields: [
        { key: 'orgId', label: '所属组织', type: 'selectObj', required: true, options: orgOpts },
        { key: 'parentId', label: '上级部门', type: 'selectObj', options: parentDeptOpts(defaultOrgId) },
        { key: 'name', label: '部门名称', required: true, placeholder: '如 平台架构部' },
        { key: 'code', label: '部门编码', required: true, placeholder: '如 DEPT-ARCH' },
        { key: 'leader', label: '部门负责人', placeholder: '负责人姓名或账号' },
        { key: 'phone', label: '部门电话', placeholder: '如 021-68881011' },
        { key: 'costCenter', label: '成本中心编码', placeholder: '如 CC-SH-101' },
        { key: 'sortOrder', label: '排序号', defaultValue: '10' },
        { key: 'validFrom', label: '生效日期', defaultValue: '2026-12-11' },
        { key: 'status', label: '状态', type: 'select', options: ['已启用', '已停用'] },
        { key: 'note', label: '备注', type: 'textarea' }
      ],
      initialValues: editing ? { ...editing, parentId: editing.parentId || '' } : { orgId: defaultOrgId, parentId: parentDept ? parentDept.id : '', status: '已启用' },
      onFieldChange: (key, val) => {
        if (key === 'orgId') {
          const sel = document.getElementById('crud-f-parentId');
          if (sel) sel.innerHTML = parentDeptOpts(val).map(o => `<option value="${o.value}">${o.label}</option>`).join('');
        }
      },
      onSubmit: (v) => {
        const dup = S.depts.find(x => x.code.toLowerCase() === v.code.toLowerCase() && (!editing || x.id !== editing.id));
        if (dup) { window.showToast(`部门编码 ${v.code} 已存在`, true); return false; }
        if (editing) {
          Object.assign(editing, v, { parentId: v.parentId || null, sortOrder: Number(v.sortOrder) || 0, version: editing.version + 1 });
          window.showToast('部门信息已更新');
        } else {
          S.depts.push({ id: `dept-${Date.now()}`, ...v, parentId: v.parentId || null, sortOrder: Number(v.sortOrder) || 0, version: 1 });
          window.showToast('部门创建成功');
        }
        window.render();
      }
    });
  };

  const apply = () => { ui.q = document.getElementById('dept-f-q').value; ui.status = document.getElementById('dept-f-status').value; window.render(); };
  document.getElementById('btn-dept-search')?.addEventListener('click', apply);
  document.getElementById('dept-f-status')?.addEventListener('change', apply);
  document.getElementById('dept-f-q')?.addEventListener('keydown', e => { if (e.key === 'Enter') apply(); });
  document.getElementById('btn-dept-reset')?.addEventListener('click', () => { ui.q = ''; ui.status = ''; window.render(); });
  document.getElementById('btn-dept-create')?.addEventListener('click', () => openDeptModal(null, null));

  document.getElementById('dept-tbody')?.addEventListener('click', (e) => {
    const tog = e.target.closest('[data-dept-toggle]')?.getAttribute('data-dept-toggle');
    if (tog) { if (ui.collapsed.has(tog)) ui.collapsed.delete(tog); else ui.collapsed.add(tog); window.render(); return; }
    const btn = e.target.closest('[data-dept-act]');
    if (!btn) return;
    const act = btn.getAttribute('data-dept-act'), id = btn.getAttribute('data-id');
    const dept = S.depts.find(x => x.id === id);
    if (!dept) return;
    if (act === 'child') openDeptModal(null, dept);
    else if (act === 'edit') openDeptModal(dept, null);
    else if (act === 'status') { dept.status = dept.status === '已启用' ? '已停用' : '已启用'; dept.version += 1; window.render(); window.showToast(`部门已${dept.status}`); }
    else if (act === 'detail') {
      window.openDetailDrawer(`部门详情 · ${dept.name}`, [
        ['部门名称', dept.name], ['部门编码', dept.code], ['所属组织', window.DIR_HELPERS.orgName(dept.orgId)],
        ['上级部门', dept.parentId ? window.DIR_HELPERS.deptName(dept.parentId) : '一级部门'],
        ['部门负责人', dept.leader], ['部门电话', dept.phone], ['成本中心编码', dept.costCenter],
        ['生效日期', dept.validFrom], ['状态 / 版本', `${dept.status} · v${dept.version}`], ['备注', dept.note]
      ]);
    } else if (act === 'delete') {
      if (S.depts.some(x => x.parentId === id)) { window.showToast('无法删除：存在下级子部门', true); return; }
      if (S.positions.some(p => p.deptId === id)) { window.showToast('无法删除：该部门下仍存在岗位', true); return; }
      if (S.users.some(u => u.deptId === id || (u.extraDeptIds || []).includes(id))) { window.showToast('无法删除：该部门下仍有关联成员', true); return; }
      S.depts = S.depts.filter(x => x.id !== id);
      window.render();
      window.showToast('部门已删除');
    }
  });
};

// ============================================================================
// 3. 岗位管理 (/iam/positions) — 左组织部门树 + 右岗位表（级联选择）
// ============================================================================
window.selectPosTree = function (key) { window.DIR_STORE.ui.positions.treeKey = key; window.render(); };

window.renderPositionsPage = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.positions;
  const kw = ui.q.trim().toLowerCase();
  const orgFilterSet = ui.treeKey.startsWith('org:') ? H.descendantOrgIds(ui.treeKey.slice(4)) : null;
  const deptFilterSet = ui.treeKey.startsWith('dept:') ? H.descendantDeptIds(ui.treeKey.slice(5)) : null;

  const filtered = S.positions.filter(p => {
    if (orgFilterSet && !orgFilterSet.has(p.orgId)) return false;
    if (deptFilterSet && !deptFilterSet.has(p.deptId)) return false;
    if (ui.series && p.series !== ui.series) return false;
    if (ui.status && p.status !== ui.status) return false;
    if (kw && ![p.name, p.code, p.levelRange].some(v => String(v || '').toLowerCase().includes(kw))) return false;
    return true;
  });

  const treeHtml = H.renderOrgDeptSidebar({
    treeKey: ui.treeKey, allLabel: '全部岗位', onSelectName: 'selectPosTree',
    countFn: (kind, id) => {
      if (kind === 'all') return S.positions.length;
      if (kind === 'org') return S.positions.filter(p => H.descendantOrgIds(id).has(p.orgId)).length;
      return S.positions.filter(p => H.descendantDeptIds(id).has(p.deptId)).length;
    }
  });

  return `
    <div class="page-header-row">
      <h2 class="page-header-title">岗位管理</h2>
      <button class="ant-btn ant-btn-primary" id="btn-pos-create">+ 新增岗位</button>
    </div>
    <div class="dir-split">
      ${treeHtml}
      <div class="dir-main-pane">
        <div class="filter-bar">
          <div class="filter-group">
            <input class="ant-input" id="pos-f-q" style="width:220px;" placeholder="岗位名称 / 岗位编码 / 职级" value="${ui.q.replace(/"/g, '&quot;')}" />
            <select class="ant-select" id="pos-f-series">
              <option value="">全部序列</option>
              ${['技术序列', '安全序列', '产品序列', '管理序列', '职能序列'].map(s => `<option value="${s}" ${ui.series === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
            <select class="ant-select" id="pos-f-status">
              <option value="">全部状态</option>
              <option value="已启用" ${ui.status === '已启用' ? 'selected' : ''}>已启用</option>
              <option value="已停用" ${ui.status === '已停用' ? 'selected' : ''}>已停用</option>
            </select>
            <button class="ant-btn ant-btn-primary" id="btn-pos-search">查询</button>
            <button class="ant-btn" id="btn-pos-reset">重置</button>
          </div>
        </div>
        <div class="ant-table-wrap">
          <table class="ant-table">
            <thead><tr>
              <th>岗位名称</th><th>岗位编码</th><th>所属组织</th><th>所属部门</th><th>岗位序列</th><th>职级范围</th><th>在岗人数</th><th>状态</th><th>操作</th>
            </tr></thead>
            <tbody id="pos-tbody">
              ${filtered.length === 0 ? `<tr><td colspan="9" style="text-align:center;color:#64748B;padding:28px;">暂无匹配岗位</td></tr>` : filtered.map(p => {
                const cnt = S.users.filter(u => u.positionId === p.id && u.status !== '已归档').length;
                return `<tr>
                  <td><strong>${p.name}</strong></td>
                  <td class="mono">${p.code}</td>
                  <td>${H.orgName(p.orgId)}</td>
                  <td>${H.deptName(p.deptId)}</td>
                  <td>${p.series}</td>
                  <td class="mono">${p.levelRange || '—'}</td>
                  <td>${cnt} 人</td>
                  <td>${window.STATUS_TAG(p.status)}</td>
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
          <div class="table-footer"><span>共 ${filtered.length} 个岗位</span><span>与组织、部门树实时联动</span></div>
        </div>
      </div>
    </div>
  `;
};

window.wirePositionsHandlers = function () {
  const S = window.DIR_STORE, ui = S.ui.positions;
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
        { key: 'name', label: '岗位名称', required: true, placeholder: '如 高级平台工程师' },
        { key: 'code', label: '岗位编码', required: true, placeholder: '如 POS-DEV-03' },
        { key: 'series', label: '岗位序列', type: 'select', options: ['技术序列', '安全序列', '产品序列', '管理序列', '职能序列'] },
        { key: 'levelRange', label: '职级范围', placeholder: '如 P6-P8' },
        { key: 'sortOrder', label: '排序号', defaultValue: '10' },
        { key: 'validFrom', label: '生效日期', defaultValue: '2026-12-11' },
        { key: 'status', label: '状态', type: 'select', options: ['已启用', '已停用'] },
        { key: 'note', label: '岗位说明', type: 'textarea' }
      ],
      initialValues: editing ? { ...editing } : { orgId: defaultOrgId, deptId: selDept?.id || deptOpts(defaultOrgId)[0]?.value || '', series: '技术序列', status: '已启用' },
      onFieldChange: (key, val) => {
        if (key === 'orgId') {
          const sel = document.getElementById('crud-f-deptId');
          if (sel) sel.innerHTML = deptOpts(val).map(o => `<option value="${o.value}">${o.label}</option>`).join('');
        }
      },
      onSubmit: (v) => {
        const dup = S.positions.find(x => x.code.toLowerCase() === v.code.toLowerCase() && (!editing || x.id !== editing.id));
        if (dup) { window.showToast(`岗位编码 ${v.code} 已存在`, true); return false; }
        if (editing) {
          Object.assign(editing, v, { sortOrder: Number(v.sortOrder) || 0, version: editing.version + 1 });
          window.showToast('岗位信息已更新');
        } else {
          S.positions.push({ id: `pos-${Date.now()}`, ...v, sortOrder: Number(v.sortOrder) || 0, version: 1 });
          window.showToast('岗位创建成功');
        }
        window.render();
      }
    });
  };

  const apply = () => {
    ui.q = document.getElementById('pos-f-q').value;
    ui.series = document.getElementById('pos-f-series').value;
    ui.status = document.getElementById('pos-f-status').value;
    window.render();
  };
  document.getElementById('btn-pos-search')?.addEventListener('click', apply);
  document.getElementById('pos-f-series')?.addEventListener('change', apply);
  document.getElementById('pos-f-status')?.addEventListener('change', apply);
  document.getElementById('pos-f-q')?.addEventListener('keydown', e => { if (e.key === 'Enter') apply(); });
  document.getElementById('btn-pos-reset')?.addEventListener('click', () => { ui.q = ''; ui.series = ''; ui.status = ''; window.render(); });
  document.getElementById('btn-pos-create')?.addEventListener('click', () => openPosModal(null));

  document.getElementById('pos-tbody')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pos-act]');
    if (!btn) return;
    const act = btn.getAttribute('data-pos-act'), id = btn.getAttribute('data-id');
    const pos = S.positions.find(x => x.id === id);
    if (!pos) return;
    if (act === 'edit') openPosModal(pos);
    else if (act === 'status') { pos.status = pos.status === '已启用' ? '已停用' : '已启用'; pos.version += 1; window.render(); window.showToast(`岗位已${pos.status}`); }
    else if (act === 'detail') {
      window.openDetailDrawer(`岗位详情 · ${pos.name}`, [
        ['岗位名称', pos.name], ['岗位编码', pos.code], ['所属组织', window.DIR_HELPERS.orgName(pos.orgId)],
        ['所属部门', window.DIR_HELPERS.deptName(pos.deptId)], ['岗位序列', pos.series], ['职级范围', pos.levelRange],
        ['生效日期', pos.validFrom], ['状态 / 版本', `${pos.status} · v${pos.version}`], ['岗位说明', pos.note]
      ]);
    } else if (act === 'delete') {
      if (S.users.some(u => u.positionId === id)) { window.showToast('无法删除：该岗位下仍有在岗成员', true); return; }
      S.positions = S.positions.filter(x => x.id !== id);
      window.render();
      window.showToast('岗位已删除');
    }
  });
};

// ============================================================================
// 4. 用户管理 (/iam/users) — 左组织部门树 + 完整实体字段 + 工号规则 + 头像
// ============================================================================
window.selectUserTree = function (key) { window.DIR_STORE.ui.users.treeKey = key; window.render(); };

window.renderUsersPage = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.users;
  const kw = ui.q.trim().toLowerCase();
  const orgFilterSet = ui.treeKey.startsWith('org:') ? H.descendantOrgIds(ui.treeKey.slice(4)) : null;
  const deptFilterSet = ui.treeKey.startsWith('dept:') ? H.descendantDeptIds(ui.treeKey.slice(5)) : null;

  const filtered = S.users.filter(u => {
    if (orgFilterSet && !orgFilterSet.has(u.orgId)) return false;
    if (deptFilterSet && !deptFilterSet.has(u.deptId) && !(u.extraDeptIds || []).some(d => deptFilterSet.has(d))) return false;
    if (ui.positionId && u.positionId !== ui.positionId) return false;
    if (ui.role && !(u.roles || []).includes(ui.role)) return false;
    if (ui.status && u.status !== ui.status) return false;
    if (kw && ![u.realName, u.displayName, u.username, u.empNo, u.mobile, u.email].some(v => String(v || '').toLowerCase().includes(kw))) return false;
    return true;
  });

  const treeHtml = H.renderOrgDeptSidebar({
    treeKey: ui.treeKey, allLabel: '全部成员', onSelectName: 'selectUserTree',
    countFn: (kind, id) => {
      if (kind === 'all') return S.users.length;
      if (kind === 'org') return S.users.filter(u => H.descendantOrgIds(id).has(u.orgId)).length;
      return S.users.filter(u => { const ds = H.descendantDeptIds(id); return ds.has(u.deptId) || (u.extraDeptIds || []).some(x => ds.has(x)); }).length;
    }
  });

  const allRoles = ['SYSTEM_SUPER_ADMIN', 'TENANT_ADMIN', 'TIANXUAN_ADMIN', 'TIANSHU_READER', 'AUDIT_READONLY'];

  return `
    <div class="page-header-row">
      <h2 class="page-header-title">用户管理</h2>
      <div style="display:flex;gap:8px;">
        <button class="ant-btn" id="btn-emp-rule">⚙ 工号规则（下个：${H.previewEmpNo()}）</button>
        <button class="ant-btn ant-btn-primary" id="btn-user-create">+ 新增用户</button>
      </div>
    </div>
    <div class="dir-split">
      ${treeHtml}
      <div class="dir-main-pane">
        <div class="filter-bar">
          <div class="filter-group">
            <input class="ant-input" id="usr-f-q" style="width:240px;" placeholder="姓名 / 账号 / 工号 / 手机号 / 邮箱" value="${ui.q.replace(/"/g, '&quot;')}" />
            <select class="ant-select" id="usr-f-pos">
              <option value="">全部岗位</option>
              ${S.positions.map(p => `<option value="${p.id}" ${ui.positionId === p.id ? 'selected' : ''}>${p.name}</option>`).join('')}
            </select>
            <select class="ant-select" id="usr-f-role">
              <option value="">全部角色</option>
              ${allRoles.map(r => `<option value="${r}" ${ui.role === r ? 'selected' : ''}>${r}</option>`).join('')}
            </select>
            <select class="ant-select" id="usr-f-status">
              <option value="">全部状态</option>
              ${['在职', '已停用', '已归档'].map(s => `<option value="${s}" ${ui.status === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
            <button class="ant-btn ant-btn-primary" id="btn-usr-search">查询</button>
            <button class="ant-btn" id="btn-usr-reset">重置</button>
          </div>
        </div>
        <div class="ant-table-wrap">
          <table class="ant-table">
            <thead><tr>
              <th>用户 / 账号</th><th>工号</th><th>性别</th><th>手机 / 邮箱</th>
              <th>所属组织 / 部门</th><th>岗位</th><th>角色绑定</th><th>状态</th><th>操作</th>
            </tr></thead>
            <tbody id="usr-tbody">
              ${filtered.length === 0 ? `<tr><td colspan="9" style="text-align:center;color:#64748B;padding:28px;">暂无匹配成员</td></tr>` : filtered.map(u => {
                const av = u.avatarUrl
                  ? `<img src="${u.avatarUrl}" alt="av" style="width:32px;height:32px;border-radius:50%;object-fit:cover;flex-shrink:0;" />`
                  : `<span style="width:32px;height:32px;border-radius:50%;background:#EAF0FD;color:#315ACB;display:inline-flex;align-items:center;justify-content:center;font-weight:600;font-size:13px;flex-shrink:0;">${(u.realName || u.username).slice(0, 1)}</span>`;
                return `<tr>
                  <td>
                    <div style="display:flex;align-items:center;gap:10px;">
                      ${av}
                      <div>
                        <div style="font-weight:600;">${u.realName} <span style="font-weight:400;color:#64748B;font-size:12px;">(${u.displayName})</span></div>
                        <div class="mono" style="color:#64748B;">${u.username}</div>
                      </div>
                    </div>
                  </td>
                  <td class="mono">${u.empNo}</td>
                  <td>${H.genderText(u.gender)}</td>
                  <td>
                    <div class="mono">${u.mobile || '—'}</div>
                    <div class="mono" style="color:#64748B;">${u.email || '—'}</div>
                  </td>
                  <td>
                    <div>${H.orgName(u.orgId)}</div>
                    <div style="font-size:12px;color:#64748B;">${H.deptName(u.deptId)}${(u.extraDeptIds || []).length ? ` +${u.extraDeptIds.length} 兼职` : ''}</div>
                  </td>
                  <td>${H.posName(u.positionId)}</td>
                  <td>${(u.roles || []).map(r => `<span class="ant-tag ant-tag-processing" style="margin:1px 2px;">${r}</span>`).join('') || '—'}</td>
                  <td>${window.STATUS_TAG(u.status)}</td>
                  <td><div class="table-actions">
                    <button class="ant-btn ant-btn-link" data-usr-act="detail" data-id="${u.id}">详情</button>
                    <button class="ant-btn ant-btn-link" data-usr-act="edit" data-id="${u.id}">编辑</button>
                    ${u.status !== '已归档' ? `<button class="ant-btn ant-btn-link" data-usr-act="status" data-id="${u.id}">${u.status === '在职' ? '停用' : '启用'}</button>` : ''}
                    <button class="ant-btn ant-btn-link danger" data-usr-act="delete" data-id="${u.id}">删除</button>
                  </div></td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
          <div class="table-footer"><span>共 ${filtered.length} 名成员</span><span>支持左树联动、工号自动规则与头像上传</span></div>
        </div>
      </div>
    </div>
  `;
};

window.wireUsersHandlers = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.users;

  // Employee No Rule Modal (exact EmployeeNoRuleDialog.tsx)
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
        window.render();
        window.showToast(`工号规则已保存，下一个工号：${H.previewEmpNo()}`);
      }
    });
  });

  // Create / Edit User Modal (Full fields + Avatar upload + Org→Dept→Pos cascade)
  const openUserModal = (editing) => {
    const selDept = ui.treeKey.startsWith('dept:') ? S.depts.find(d => d.id === ui.treeKey.slice(5)) : null;
    const defaultOrgId = editing?.orgId || selDept?.orgId || (ui.treeKey.startsWith('org:') ? ui.treeKey.slice(4) : S.orgs[0]?.id || '');
    const orgOpts = S.orgs.map(o => ({ value: o.id, label: `${o.name} (${o.code})` }));
    const deptOpts = (orgId) => S.depts.filter(d => d.orgId === orgId).map(d => ({ value: d.id, label: `${d.name} (${d.code})` }));
    const posOpts = (deptId) => [{ value: '', label: '暂不分配岗位' }, ...S.positions.filter(p => p.deptId === deptId).map(p => ({ value: p.id, label: `${p.name} (${p.code})` }))];
    const defaultDeptId = editing?.deptId || selDept?.id || deptOpts(defaultOrgId)[0]?.value || '';

    window.openRichModal({
      title: editing ? `编辑用户 · ${editing.realName}` : '新增用户',
      fields: [
        { key: 'avatarUrl', label: '用户头像', type: 'avatar' },
        { key: 'realName', label: '真实姓名', required: true, placeholder: '如 张三' },
        { key: 'displayName', label: '显示名称', required: true, placeholder: '如 zhang.san' },
        { key: 'username', label: '登录账号', required: true, placeholder: '唯一登录账号' },
        { key: 'empNo', label: '工号（自动按规则生成，可微调）', required: true },
        { key: 'gender', label: '性别', type: 'selectObj', options: [{ value: 'MALE', label: '男' }, { value: 'FEMALE', label: '女' }, { value: 'UNDISCLOSED', label: '保密' }] },
        { key: 'mobile', label: '手机号', required: true, placeholder: '+8613800000000' },
        { key: 'email', label: '邮箱', required: true, placeholder: 'name@egon.top' },
        { key: 'orgId', label: '所属组织', type: 'selectObj', required: true, options: orgOpts },
        { key: 'deptId', label: '主部门', type: 'selectObj', required: true, options: deptOpts(defaultOrgId) },
        { key: 'positionId', label: '岗位', type: 'selectObj', options: posOpts(defaultDeptId) },
        { key: 'rolesText', label: '角色绑定（逗号分隔）', placeholder: '如 TENANT_ADMIN,TIANSHU_READER' },
        { key: 'joinDate', label: '入职日期', defaultValue: '2026-12-11' },
        { key: 'status', label: '成员状态', type: 'select', options: ['在职', '已停用', '已归档'] },
        { key: 'note', label: '备注', type: 'textarea' }
      ],
      initialValues: editing
        ? { ...editing, rolesText: (editing.roles || []).join(',') }
        : { avatarUrl: '', empNo: H.previewEmpNo(), gender: 'MALE', orgId: defaultOrgId, deptId: defaultDeptId, positionId: posOpts(defaultDeptId)[1]?.value || '', rolesText: 'TENANT_ADMIN', status: '在职' },
      onFieldChange: (key, val) => {
        if (key === 'orgId') {
          const dSel = document.getElementById('crud-f-deptId');
          const dList = deptOpts(val);
          if (dSel) dSel.innerHTML = dList.map(o => `<option value="${o.value}">${o.label}</option>`).join('');
          const pSel = document.getElementById('crud-f-positionId');
          if (pSel) pSel.innerHTML = posOpts(dList[0]?.value || '').map(o => `<option value="${o.value}">${o.label}</option>`).join('');
        } else if (key === 'deptId') {
          const pSel = document.getElementById('crud-f-positionId');
          if (pSel) pSel.innerHTML = posOpts(val).map(o => `<option value="${o.value}">${o.label}</option>`).join('');
        }
      },
      onSubmit: (v) => {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) { window.showToast('请输入有效邮箱地址', true); return false; }
        const dupUser = S.users.find(x => x.username.toLowerCase() === v.username.toLowerCase() && (!editing || x.id !== editing.id));
        if (dupUser) { window.showToast(`登录账号 ${v.username} 已存在`, true); return false; }
        const roles = (v.rolesText || '').split(',').map(s => s.trim()).filter(Boolean);
        if (editing) {
          Object.assign(editing, v, { roles });
          window.showToast('用户信息已更新');
        } else {
          S.users.unshift({ id: `u-${Date.now()}`, ...v, extraDeptIds: [], roles, lastLoginAt: '—' });
          S.empNoRule.nextSeq += 1;
          window.showToast(`用户 ${v.realName}（工号 ${v.empNo}）创建成功`);
        }
        window.render();
      }
    });
  };

  const apply = () => {
    ui.q = document.getElementById('usr-f-q').value;
    ui.positionId = document.getElementById('usr-f-pos').value;
    ui.role = document.getElementById('usr-f-role').value;
    ui.status = document.getElementById('usr-f-status').value;
    window.render();
  };
  document.getElementById('btn-usr-search')?.addEventListener('click', apply);
  document.getElementById('usr-f-pos')?.addEventListener('change', apply);
  document.getElementById('usr-f-role')?.addEventListener('change', apply);
  document.getElementById('usr-f-status')?.addEventListener('change', apply);
  document.getElementById('usr-f-q')?.addEventListener('keydown', e => { if (e.key === 'Enter') apply(); });
  document.getElementById('btn-usr-reset')?.addEventListener('click', () => { ui.q = ''; ui.positionId = ''; ui.role = ''; ui.status = ''; window.render(); });
  document.getElementById('btn-user-create')?.addEventListener('click', () => openUserModal(null));

  document.getElementById('usr-tbody')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-usr-act]');
    if (!btn) return;
    const act = btn.getAttribute('data-usr-act'), id = btn.getAttribute('data-id');
    const u = S.users.find(x => x.id === id);
    if (!u) return;
    if (act === 'edit') openUserModal(u);
    else if (act === 'status') { u.status = u.status === '在职' ? '已停用' : '在职'; window.render(); window.showToast(`成员状态已切换为 ${u.status}`); }
    else if (act === 'detail') {
      window.openDetailDrawer(`成员详情 · ${u.realName}`, [
        ['真实姓名', u.realName], ['显示名称', u.displayName], ['登录账号', u.username], ['工号', u.empNo],
        ['性别', H.genderText(u.gender)], ['手机号', u.mobile], ['邮箱', u.email],
        ['所属组织', H.orgName(u.orgId)], ['主部门', H.deptName(u.deptId)],
        ['兼职部门', (u.extraDeptIds || []).length ? u.extraDeptIds.map(x => H.deptName(x)).join('、') : '—'],
        ['岗位', H.posName(u.positionId)], ['角色绑定', (u.roles || []).join('、') || '—'],
        ['入职日期', u.joinDate], ['成员状态', u.status], ['最近登录时间', u.lastLoginAt], ['备注', u.note]
      ]);
    } else if (act === 'delete') {
      S.users = S.users.filter(x => x.id !== id);
      window.render();
      window.showToast('成员已删除');
    }
  });
};
