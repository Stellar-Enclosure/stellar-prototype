// ============================================================================
// 天权 (Tianquan) 身份与安全模块（原授柄 OAuth2 与安全治理能力完整合入天权）
// 包含：OAuth 客户端（含资源授权弹窗）、资源服务器 (Resource Server)、登录设备与会话、签名密钥 (JWKS)
// ============================================================================

window.OAUTH_STORE = {
  clients: [
    {
      id: 'cli-1', clientId: 'stellar-portal-public', name: '星垣统一门户 (Portal)', clientType: 'PUBLIC_PKCE',
      grantTypes: ['authorization_code', 'refresh_token'], redirectUris: 'https://*.stellar.k8s.internal.egon.top/auth/oidc/callback',
      scopes: 'openid profile email offline_access', accessTokenTtl: '900s', status: '已启用',
      resourceGrants: [{ serverCode: 'tianquan-api', scopes: ['openid', 'profile', 'iam:read', 'iam:write'] }, { serverCode: 'tianshu-api', scopes: ['config:read', 'registry:read'] }]
    },
    {
      id: 'cli-2', clientId: 'tianshu-admin-public', name: '天枢控制台前端', clientType: 'PUBLIC_PKCE',
      grantTypes: ['authorization_code', 'refresh_token'], redirectUris: 'https://*.stellar.k8s.internal.egon.top/tianshu/auth/callback',
      scopes: 'openid profile config:read config:write', accessTokenTtl: '900s', status: '已启用',
      resourceGrants: [{ serverCode: 'tianshu-api', scopes: ['config:read', 'config:write', 'registry:read'] }]
    },
    {
      id: 'cli-3', clientId: 'yuheng-gateway-m2m', name: '玉衡网关服务间客户端', clientType: 'CONFIDENTIAL_M2M',
      grantTypes: ['client_credentials'], redirectUris: '—',
      scopes: 'internal:introspect internal:route:sync', accessTokenTtl: '300s', status: '已启用',
      resourceGrants: [{ serverCode: 'tianquan-api', scopes: ['internal:introspect'] }]
    }
  ],
  resourceServers: [
    { id: 'rs-1', code: 'tianquan-api', name: '天权身份与权限 API', audience: 'https://auth.stellar.internal/tianquan', scopes: 'openid, profile, iam:read, iam:write, internal:introspect', status: '已启用', note: '核心身份、目录与 RBAC 后端' },
    { id: 'rs-2', code: 'tianshu-api', name: '天枢配置中心 API', audience: 'https://api.stellar.internal/tianshu', scopes: 'config:read, config:write, registry:read', status: '已启用', note: '配置管理与 K8s 服务发现后端' },
    { id: 'rs-3', code: 'tianxuan-api', name: '天璇动态线程池 API', audience: 'https://api.stellar.internal/tianxuan', scopes: 'dtp:read, dtp:tune', status: '已启用', note: '运行治理后端' }
  ],
  sessions: [
    { id: 'sess-101', staffId: 'staff-1001', username: 'stellar-tester', tenantId: 'control', device: 'Chrome 131 · macOS', ip: '10.244.1.18', loginAt: '2026-12-11 09:12:04', lastActiveAt: '2026-12-11 18:45:10', status: '在线' },
    { id: 'sess-102', staffId: 'staff-1002', username: 'tenant-admin', tenantId: 'test1', device: 'Edge 131 · Windows 11', ip: '10.244.2.41', loginAt: '2026-12-11 10:05:33', lastActiveAt: '2026-12-11 18:32:19', status: '在线' },
    { id: 'sess-103', staffId: 'staff-1004', username: 'chen.xiaoxue', tenantId: 'test1', device: 'Safari 18 · iOS', ip: '10.244.3.77', loginAt: '2026-12-10 21:40:00', lastActiveAt: '2026-12-11 15:11:02', status: '在线' }
  ],
  signingKeys: [
    { id: 'key-1', kid: 'stellar-rs256-202612', algorithm: 'RS256', use: 'sig', keyStatus: '主签发 (ACTIVE)', createdAt: '2026-12-01 00:00:00', expiresAt: '2027-03-01 00:00:00' },
    { id: 'key-2', kid: 'stellar-rs256-202609', algorithm: 'RS256', use: 'sig', keyStatus: '仅验签 (VERIFY_ONLY)', createdAt: '2026-09-01 00:00:00', expiresAt: '2026-12-31 00:00:00' }
  ],
  ui: {
    clients: { clientId: '', name: '', clientType: '', status: '' },
    servers: { code: '', name: '', status: '' },
    sessions: { username: '', tenantId: '', ip: '' }
  }
};

// ============================================================================
// 1. OAuth2 客户端管理 (/iam/oauth/clients) — 含行内「资源授权」弹窗
// ============================================================================
window.renderOAuthClientsPage = function () {
  const S = window.OAUTH_STORE, ui = S.ui.clients;
  const filtered = S.clients.filter(c =>
    (!ui.clientId || c.clientId.toLowerCase().includes(ui.clientId.toLowerCase())) &&
    (!ui.name || c.name.toLowerCase().includes(ui.name.toLowerCase())) &&
    (!ui.clientType || c.clientType === ui.clientType) &&
    (!ui.status || c.status === ui.status)
  );
  return `
    <div class="page-header-row"><h2 class="page-header-title">OAuth 客户端</h2><button class="ant-btn ant-btn-primary" id="btn-oa-cli-create">+ 注册客户端</button></div>
    <div class="filter-bar"><div class="filter-group">
      <input class="ant-input" id="oac-f-cid" style="width:170px;" placeholder="Client ID" value="${ui.clientId.replace(/"/g, '&quot;')}" />
      <input class="ant-input" id="oac-f-name" style="width:150px;" placeholder="客户端名称" value="${ui.name.replace(/"/g, '&quot;')}" />
      <select class="ant-select" id="oac-f-type"><option value="">全部类型</option><option value="PUBLIC_PKCE" ${ui.clientType === 'PUBLIC_PKCE' ? 'selected' : ''}>公开客户端 (PKCE)</option><option value="CONFIDENTIAL_M2M" ${ui.clientType === 'CONFIDENTIAL_M2M' ? 'selected' : ''}>机密客户端 (M2M)</option></select>
      <select class="ant-select" id="oac-f-status"><option value="">全部状态</option><option value="已启用" ${ui.status === '已启用' ? 'selected' : ''}>已启用</option><option value="已停用" ${ui.status === '已停用' ? 'selected' : ''}>已停用</option></select>
      <button class="ant-btn ant-btn-primary" id="btn-oac-search">查询</button><button class="ant-btn" id="btn-oac-reset">重置</button>
    </div></div>
    <div class="ant-table-wrap"><table class="ant-table"><thead><tr><th>Client ID</th><th>客户端名称</th><th>类型</th><th>授权模式</th><th>Access Token TTL</th><th>已授权资源服务器</th><th>状态</th><th>操作</th></tr></thead><tbody id="oac-tbody">
      ${filtered.length === 0 ? `<tr><td colspan="8" style="text-align:center;color:#64748B;padding:28px;">暂无客户端</td></tr>` : filtered.map(c => `<tr>
        <td class="mono"><strong>${c.clientId}</strong></td><td>${c.name}</td>
        <td><span class="ant-tag ${c.clientType === 'PUBLIC_PKCE' ? 'ant-tag-processing' : 'ant-tag-warning'}">${c.clientType}</span></td>
        <td class="mono">${(c.grantTypes || []).join(', ')}</td><td class="mono">${c.accessTokenTtl}</td>
        <td>${(c.resourceGrants || []).map(g => `<span class="ant-tag ant-tag-success" style="margin:1px;">${g.serverCode} (${g.scopes.length})</span>`).join('') || '—'}</td>
        <td>${window.STATUS_TAG(c.status)}</td>
        <td><div class="table-actions">
          <button class="ant-btn ant-btn-link" data-oac-act="grants" data-id="${c.id}">资源授权</button>
          <button class="ant-btn ant-btn-link" data-oac-act="edit" data-id="${c.id}">编辑</button>
          ${c.clientType === 'CONFIDENTIAL_M2M' ? `<button class="ant-btn ant-btn-link" data-oac-act="rotate" data-id="${c.id}">轮转密钥</button>` : ''}
          <button class="ant-btn ant-btn-link" data-oac-act="status" data-id="${c.id}">${c.status === '已启用' ? '停用' : '启用'}</button>
        </div></td>
      </tr>`).join('')}
    </tbody></table><div class="table-footer"><span>共 ${filtered.length} 个 OAuth2 客户端</span><span>支持 OIDC PKCE 与服务间 Client Credentials</span></div></div>
  `;
};

window.wireOAuthClientsHandlers = function () {
  const S = window.OAUTH_STORE, H = window.DIR_HELPERS, ui = S.ui.clients;
  const openModal = (editing) => window.openRichModal({
    title: editing ? `编辑客户端 · ${editing.clientId}` : '注册 OAuth2 客户端',
    fields: [
      { key: 'clientId', label: 'Client ID', required: true },
      { key: 'name', label: '客户端名称', required: true },
      { key: 'clientType', label: '客户端类型', type: 'select', options: ['PUBLIC_PKCE', 'CONFIDENTIAL_M2M'] },
      { key: 'grantTypesText', label: '授权模式（逗号分隔）', required: true, defaultValue: 'authorization_code,refresh_token' },
      { key: 'redirectUris', label: 'Redirect URIs', placeholder: 'https://.../callback' },
      { key: 'scopes', label: '允许 Scopes', defaultValue: 'openid profile email' },
      { key: 'accessTokenTtl', label: 'Access Token TTL', defaultValue: '900s' },
      { key: 'status', label: '状态', type: 'select', options: ['已启用', '已停用'] }
    ],
    initialValues: editing ? { ...editing, grantTypesText: (editing.grantTypes || []).join(',') } : { clientType: 'PUBLIC_PKCE', status: '已启用' },
    onSubmit: (v) => {
      const grantTypes = (v.grantTypesText || '').split(',').map(s => s.trim()).filter(Boolean);
      if (editing) { Object.assign(editing, v, { grantTypes }); H.recordOpLog({ biz: 'OAUTH2', action: 'OAUTH_CLIENT_UPDATE', summary: { clientId: editing.clientId } }); }
      else { S.clients.push({ id: `cli-${Date.now()}`, ...v, grantTypes, resourceGrants: [] }); H.recordOpLog({ biz: 'OAUTH2', action: 'OAUTH_CLIENT_CREATE', summary: { clientId: v.clientId } }); }
      window.render(); window.showToast('客户端已保存');
    }
  });
  const apply = () => { Object.assign(ui, { clientId: document.getElementById('oac-f-cid').value.trim(), name: document.getElementById('oac-f-name').value.trim(), clientType: document.getElementById('oac-f-type').value, status: document.getElementById('oac-f-status').value }); window.render(); };
  document.getElementById('btn-oac-search')?.addEventListener('click', apply);
  ['oac-f-type', 'oac-f-status'].forEach(id => document.getElementById(id)?.addEventListener('change', apply));
  document.getElementById('btn-oac-reset')?.addEventListener('click', () => { Object.assign(ui, { clientId: '', name: '', clientType: '', status: '' }); window.render(); });
  document.getElementById('btn-oa-cli-create')?.addEventListener('click', () => openModal(null));
  document.getElementById('oac-tbody')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-oac-act]'); if (!btn) return;
    const act = btn.getAttribute('data-oac-act'), c = S.clients.find(x => x.id === btn.getAttribute('data-id')); if (!c) return;
    if (act === 'edit') openModal(c);
    else if (act === 'grants') {
      const curServers = (c.resourceGrants || []).map(g => g.serverCode);
      window.openRichModal({
        title: `客户端资源授权 · ${c.clientId}`,
        fields: [
          { key: 'servers', label: '勾选允许调用的资源服务器 (Resource Server)', type: 'checkboxes', options: S.resourceServers.map(rs => ({ value: rs.code, label: `${rs.name} (${rs.code})` })) },
          { key: 'reason', label: '变更说明', type: 'textarea', required: true, defaultValue: '更新客户端资源访问边界' }
        ],
        initialValues: { servers: curServers, reason: '更新客户端资源访问边界' },
        onSubmit: (v) => {
          c.resourceGrants = (v.servers || []).map(sc => {
            const rs = S.resourceServers.find(x => x.code === sc);
            return { serverCode: sc, scopes: (rs?.scopes || '').split(',').map(s => s.trim()).filter(Boolean) };
          });
          H.recordOpLog({ biz: 'OAUTH2', action: 'CLIENT_RESOURCE_GRANT', summary: { clientId: c.clientId, grantedServers: v.servers, reason: v.reason } });
          window.render(); window.showToast('客户端资源授权已更新');
        }
      });
    } else if (act === 'rotate') {
      H.openConfirmWithReason({ title: `轮转客户端密钥 · ${c.clientId}`, description: `二次确认：为机密客户端「${c.clientId}」生成新 Secret 并使旧密钥进入宽限期？`, onConfirm: (reason) => { H.recordOpLog({ biz: 'OAUTH2', action: 'CLIENT_SECRET_ROTATE', summary: { clientId: c.clientId, reason } }); window.showToast('新客户端密钥已签发（已写入操作日志）'); } });
    } else if (act === 'status') {
      const next = c.status === '已启用' ? '已停用' : '已启用';
      H.openConfirmWithReason({ title: `${next === '已停用' ? '停用' : '启用'}客户端 · ${c.clientId}`, description: `确认变更为「${next}」？`, onConfirm: (reason) => { c.status = next; H.recordOpLog({ biz: 'OAUTH2', action: 'OAUTH_CLIENT_STATUS', summary: { clientId: c.clientId, status: next, reason } }); window.render(); window.showToast(`客户端已${next}`); } });
    }
  });
};

// ============================================================================
// 2. 资源服务器管理 (/iam/oauth/resource-servers)
// ============================================================================
window.renderResourceServersPage = function () {
  const S = window.OAUTH_STORE, ui = S.ui.servers;
  const filtered = S.resourceServers.filter(r => (!ui.code || r.code.toLowerCase().includes(ui.code.toLowerCase())) && (!ui.name || r.name.toLowerCase().includes(ui.name.toLowerCase())) && (!ui.status || r.status === ui.status));
  return `
    <div class="page-header-row"><h2 class="page-header-title">资源服务器 (Resource Server)</h2><button class="ant-btn ant-btn-primary" id="btn-rs-create">+ 注册资源服务器</button></div>
    <div class="filter-bar"><div class="filter-group">
      <input class="ant-input" id="rs-f-code" style="width:150px;" placeholder="服务编码" value="${ui.code.replace(/"/g, '&quot;')}" />
      <input class="ant-input" id="rs-f-name" style="width:160px;" placeholder="名称" value="${ui.name.replace(/"/g, '&quot;')}" />
      <select class="ant-select" id="rs-f-status"><option value="">全部状态</option><option value="已启用" ${ui.status === '已启用' ? 'selected' : ''}>已启用</option><option value="已停用" ${ui.status === '已停用' ? 'selected' : ''}>已停用</option></select>
      <button class="ant-btn ant-btn-primary" id="btn-rs-search">查询</button><button class="ant-btn" id="btn-rs-reset">重置</button>
    </div></div>
    <div class="ant-table-wrap"><table class="ant-table"><thead><tr><th>编码</th><th>名称</th><th>Audience (aud)</th><th>声明 Scopes</th><th>状态</th><th>操作</th></tr></thead><tbody id="rs-tbody">
      ${filtered.map(r => `<tr><td class="mono"><strong>${r.code}</strong></td><td>${r.name}</td><td class="mono">${r.audience}</td><td class="mono">${r.scopes}</td><td>${window.STATUS_TAG(r.status)}</td><td><div class="table-actions"><button class="ant-btn ant-btn-link" data-rs-act="edit" data-id="${r.id}">编辑</button><button class="ant-btn ant-btn-link danger" data-rs-act="delete" data-id="${r.id}">删除</button></div></td></tr>`).join('')}
    </tbody></table><div class="table-footer"><span>共 ${filtered.length} 个资源服务器</span><span></span></div></div>
  `;
};

window.wireResourceServersHandlers = function () {
  const S = window.OAUTH_STORE, H = window.DIR_HELPERS, ui = S.ui.servers;
  const openModal = (editing) => window.openRichModal({
    title: editing ? `编辑资源服务器 · ${editing.code}` : '注册资源服务器',
    fields: [{ key: 'code', label: '编码', required: true }, { key: 'name', label: '名称', required: true }, { key: 'audience', label: 'Audience (JWT aud)', required: true }, { key: 'scopes', label: '声明 Scopes（逗号分隔）', required: true }, { key: 'status', label: '状态', type: 'select', options: ['已启用', '已停用'] }, { key: 'note', label: '说明', type: 'textarea' }],
    initialValues: editing || { status: '已启用' },
    onSubmit: (v) => {
      if (editing) Object.assign(editing, v); else S.resourceServers.push({ id: `rs-${Date.now()}`, ...v });
      H.recordOpLog({ biz: 'OAUTH2', action: editing ? 'RESOURCE_SERVER_UPDATE' : 'RESOURCE_SERVER_CREATE', summary: { code: v.code, audience: v.audience } });
      window.render(); window.showToast('保存成功');
    }
  });
  const apply = () => { Object.assign(ui, { code: document.getElementById('rs-f-code').value.trim(), name: document.getElementById('rs-f-name').value.trim(), status: document.getElementById('rs-f-status').value }); window.render(); };
  document.getElementById('btn-rs-search')?.addEventListener('click', apply);
  document.getElementById('rs-f-status')?.addEventListener('change', apply);
  document.getElementById('btn-rs-reset')?.addEventListener('click', () => { Object.assign(ui, { code: '', name: '', status: '' }); window.render(); });
  document.getElementById('btn-rs-create')?.addEventListener('click', () => openModal(null));
  document.getElementById('rs-tbody')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-rs-act]'); if (!btn) return;
    const act = btn.getAttribute('data-rs-act'), id = btn.getAttribute('data-id'), r = S.resourceServers.find(x => x.id === id); if (!r) return;
    if (act === 'edit') openModal(r);
    else if (act === 'delete') { S.resourceServers = S.resourceServers.filter(x => x.id !== id); H.recordOpLog({ biz: 'OAUTH2', action: 'RESOURCE_SERVER_DELETE', summary: { code: r.code } }); window.render(); window.showToast('已删除'); }
  });
};

// ============================================================================
// 3. 登录设备与会话 (/iam/security/sessions)
// ============================================================================
window.renderSessionsPage = function () {
  const S = window.OAUTH_STORE, ui = S.ui.sessions;
  const curTenant = window.RBAC_HELPERS.currentTenantCode();
  const isSuper = window.RBAC_HELPERS.isSuperSession();
  const filtered = S.sessions.filter(s =>
    (isSuper || s.tenantId === curTenant) &&
    (!ui.username || s.username.toLowerCase().includes(ui.username.toLowerCase())) &&
    (!ui.tenantId || s.tenantId.toLowerCase().includes(ui.tenantId.toLowerCase())) &&
    (!ui.ip || s.ip.includes(ui.ip))
  );
  return `
    <div class="page-header-row"><h2 class="page-header-title">登录设备与在线会话</h2></div>
    <div class="filter-bar"><div class="filter-group">
      <input class="ant-input" id="ss-f-user" style="width:140px;" placeholder="登录账号" value="${ui.username.replace(/"/g, '&quot;')}" />
      ${isSuper ? `<input class="ant-input" id="ss-f-ten" style="width:110px;" placeholder="租户" value="${ui.tenantId.replace(/"/g, '&quot;')}" />` : ''}
      <input class="ant-input" id="ss-f-ip" style="width:135px;" placeholder="客户端 IP" value="${ui.ip.replace(/"/g, '&quot;')}" />
      <button class="ant-btn ant-btn-primary" id="btn-ss-search">查询</button><button class="ant-btn" id="btn-ss-reset">重置</button>
    </div></div>
    <div class="ant-table-wrap"><table class="ant-table"><thead><tr><th>会话 ID</th><th>账号</th><th>租户</th><th>设备 / 浏览器</th><th>IP 地址</th><th>登录时间</th><th>最近活跃</th><th>状态</th><th>操作</th></tr></thead><tbody id="ss-tbody">
      ${filtered.length === 0 ? `<tr><td colspan="9" style="text-align:center;color:#64748B;padding:28px;">暂无在线会话</td></tr>` : filtered.map(s => `<tr>
        <td class="mono">${s.id}</td><td class="mono"><strong>${s.username}</strong></td><td class="mono">${s.tenantId}</td>
        <td>${s.device}</td><td class="mono">${s.ip}</td><td>${s.loginAt}</td><td>${s.lastActiveAt}</td>
        <td>${window.STATUS_TAG(s.status === '在线' ? 'ACTIVE' : 'DISABLED')}</td>
        <td><button class="ant-btn ant-btn-link danger" data-ss-kick="${s.id}">强制下线</button></td>
      </tr>`).join('')}
    </tbody></table><div class="table-footer"><span>共 ${filtered.length} 个活跃会话</span><span></span></div></div>
  `;
};

window.wireSessionsHandlers = function () {
  const S = window.OAUTH_STORE, H = window.DIR_HELPERS, ui = S.ui.sessions;
  const apply = () => { ui.username = document.getElementById('ss-f-user').value.trim(); const tEl = document.getElementById('ss-f-ten'); if (tEl) ui.tenantId = tEl.value.trim(); ui.ip = document.getElementById('ss-f-ip').value.trim(); window.render(); };
  document.getElementById('btn-ss-search')?.addEventListener('click', apply);
  document.getElementById('btn-ss-reset')?.addEventListener('click', () => { Object.assign(ui, { username: '', tenantId: '', ip: '' }); window.render(); });
  document.getElementById('ss-tbody')?.addEventListener('click', (e) => {
    const id = e.target.closest('[data-ss-kick]')?.getAttribute('data-ss-kick'); if (!id) return;
    const s = S.sessions.find(x => x.id === id); if (!s) return;
    H.openConfirmWithReason({ title: `强制下线 · ${s.username}`, description: `确认吊销会话 ${s.id}（${s.device} / ${s.ip}）？`, onConfirm: (reason) => { S.sessions = S.sessions.filter(x => x.id !== id); H.recordOpLog({ biz: 'SECURITY_SESSION', action: 'SESSION_REVOKE', summary: { sessionId: id, username: s.username, ip: s.ip, reason } }); window.render(); window.showToast('会话已强制下线'); } });
  });
};

// ============================================================================
// 4. 签名密钥管理 JWKS (/iam/security/keys)
// ============================================================================
window.renderSigningKeysPage = function () {
  const S = window.OAUTH_STORE;
  return `
    <div class="page-header-row"><h2 class="page-header-title">签名密钥管理 (JWKS)</h2><button class="ant-btn ant-btn-primary" id="btn-key-rotate">↻ 轮转生成新主密钥</button></div>
    <div class="ant-table-wrap"><table class="ant-table"><thead><tr><th>Key ID (kid)</th><th>算法</th><th>用途</th><th>密钥状态</th><th>创建时间</th><th>计划过期时间</th><th>操作</th></tr></thead><tbody id="key-tbody">
      ${S.signingKeys.map(k => `<tr>
        <td class="mono"><strong>${k.kid}</strong></td><td class="mono">${k.algorithm}</td><td class="mono">${k.use}</td>
        <td><span class="ant-tag ${k.keyStatus.includes('ACTIVE') ? 'ant-tag-success' : 'ant-tag-warning'}">${k.keyStatus}</span></td>
        <td>${k.createdAt}</td><td>${k.expiresAt}</td>
        <td>${!k.keyStatus.includes('ACTIVE') ? `<button class="ant-btn ant-btn-link danger" data-key-revoke="${k.id}">吊销移除</button>` : '<span style="color:#94A3B8;font-size:12px;">当前主签发</span>'}</td>
      </tr>`).join('')}
    </tbody></table><div class="table-footer"><span>共 ${S.signingKeys.length} 组 JWKS 密钥</span><span>发布于 /.well-known/jwks.json，支持无感滚动轮转</span></div></div>
  `;
};

window.wireSigningKeysHandlers = function () {
  const S = window.OAUTH_STORE, H = window.DIR_HELPERS;
  document.getElementById('btn-key-rotate')?.addEventListener('click', () => {
    H.openConfirmWithReason({
      title: '轮转 JWT 签名主密钥',
      description: '将生成新的 RS256 密钥作为主签发密钥，原主密钥自动降级为「仅验签 (VERIFY_ONLY)」以保障在线 Token 平滑过渡。',
      onConfirm: (reason) => {
        S.signingKeys.forEach(k => { if (k.keyStatus.includes('ACTIVE')) k.keyStatus = '仅验签 (VERIFY_ONLY)'; });
        const kid = `stellar-rs256-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(S.signingKeys.length + 1).padStart(2, '0')}`;
        S.signingKeys.unshift({ id: `key-${Date.now()}`, kid, algorithm: 'RS256', use: 'sig', keyStatus: '主签发 (ACTIVE)', createdAt: new Date().toISOString().slice(0, 19).replace('T', ' '), expiresAt: '2027-06-01 00:00:00' });
        H.recordOpLog({ biz: 'SECURITY_JWKS', action: 'SIGNING_KEY_ROTATE', summary: { newKid: kid, reason } });
        window.render(); window.showToast(`新主密钥 ${kid} 已启用`);
      }
    });
  });
  document.getElementById('key-tbody')?.addEventListener('click', (e) => {
    const id = e.target.closest('[data-key-revoke]')?.getAttribute('data-key-revoke'); if (!id) return;
    const k = S.signingKeys.find(x => x.id === id); if (!k) return;
    H.openConfirmWithReason({ title: `吊销签名密钥 · ${k.kid}`, description: `确认从 JWKS 中彻底吊销历史密钥 ${k.kid}？`, onConfirm: (reason) => { S.signingKeys = S.signingKeys.filter(x => x.id !== id); H.recordOpLog({ biz: 'SECURITY_JWKS', action: 'SIGNING_KEY_REVOKE', summary: { kid: k.kid, reason } }); window.render(); window.showToast('历史密钥已吊销'); } });
  });
};
