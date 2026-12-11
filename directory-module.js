// ============================================================================
// 天权 (Tianquan) 目录与操作日志模块
// - 租户统一开通应用机制（control 与普通租户完全一致，无代码特殊化；全选即展示「全部应用」）
// - 用户：按国家聚合的「国籍与法定证件列表」（含身份证/护照/驾照/多图照片/备注）+「银行卡列表」（含多图/备注）
// - 职员：就业经历/学习经历 List 每条含「备注」+ 多附件，个人简历多附件，离职日期
// - 操作日志：标准 PostgreSQL JSONB 表结构 (id, timestamp, biz, tenantId, appCode, staffId, orgId, action, result, summary JSONB)
// ============================================================================

window.DIR_STORE = {
  empNoRule: { prefixRule: 'XY{YYYY}', sequenceDigits: 4, nextSeq: 5, timezone: 'Asia/Shanghai', version: 2 },

  // 0. 租户表 (control 无任何代码特权，只是 subscribedApps 勾选了全部应用！)
  tenants: [
    {
      id: 't-1', code: 'control', name: '平台控制租户', domain: 'control.stellar.k8s.internal.egon.top',
      adminAccount: 'stellar-tester',
      subscribedApps: ['tianquan', 'tianshu', 'yuheng', 'yaoguang', 'tianji', 'tianxuan', 'hr', 'expense', 'crm'],
      status: '已启用', createdAt: '2024-01-01', note: '已开通全部应用'
    },
    {
      id: 't-2', code: 'test1', name: '测试业务租户一', domain: 'test1.stellar.k8s.internal.egon.top',
      adminAccount: 'tenant-admin',
      subscribedApps: ['tianquan', 'hr', 'expense'],
      status: '已启用', createdAt: '2024-06-01', note: '已开通天权、HR、费控报销'
    },
    {
      id: 't-3', code: 'test2', name: '测试业务租户二', domain: 'test2.stellar.k8s.internal.egon.top',
      adminAccount: 'tenant2-admin',
      subscribedApps: ['tianquan', 'expense'],
      status: '已启用', createdAt: '2025-02-10', note: '已开通天权、费控报销'
    }
  ],

  // 1. 监管区划层级配置
  regionLevels: [
    { id: 'lvl-1', order: 1, code: 'PROVINCE', name: '省级', status: '已启用' },
    { id: 'lvl-2', order: 2, code: 'CITY', name: '市级', status: '已启用' },
    { id: 'lvl-3', order: 3, code: 'DISTRICT', name: '区县级', status: '已启用' },
    { id: 'lvl-4', order: 4, code: 'STREET', name: '街道', status: '已启用' },
    { id: 'lvl-5', order: 5, code: 'GRID', name: '自定义网格', status: '已启用' }
  ],

  regions: [
    { id: 'reg-1', parentId: null, code: '310000', name: '上海市', levelCode: 'PROVINCE', sortOrder: 1, status: '已启用', note: '华东核心监管区' },
    { id: 'reg-2', parentId: 'reg-1', code: '310115', name: '浦东新区', levelCode: 'DISTRICT', sortOrder: 1, status: '已启用', note: '张江科学城片区' },
    { id: 'reg-3', parentId: 'reg-2', code: '310115-ZJ01', name: '张江高科技网格', levelCode: 'GRID', sortOrder: 1, status: '已启用', note: '园区网格' },
    { id: 'reg-4', parentId: null, code: '110000', name: '北京市', levelCode: 'PROVINCE', sortOrder: 2, status: '已启用', note: '华北监管区' },
    { id: 'reg-5', parentId: 'reg-4', code: '110108', name: '海淀区', levelCode: 'DISTRICT', sortOrder: 1, status: '已启用', note: '中关村软件园片区' },
    { id: 'reg-6', parentId: null, code: '440300', name: '深圳市', levelCode: 'CITY', sortOrder: 3, status: '已启用', note: '华南监管区' }
  ],

  // 2. 组织
  orgs: [
    { id: 'org-1', parentId: null, code: 'ORG-XY-HQ', name: '星垣科技有限公司', orgType: '集团总部', regionId: 'reg-2', legalRep: '张明远', creditCode: '91310000MA1FL8XY01', contactName: '林秘书', contactPhone: '021-68881000', address: '上海市浦东新区张江高科技园区星垣大厦 18F', sortOrder: 1, status: '已启用', version: 3, note: '集团主体法人单位' },
    { id: 'org-2', parentId: 'org-1', code: 'ORG-XY-BJ', name: '星垣（北京）数据技术有限公司', orgType: '子公司', regionId: 'reg-5', legalRep: '林致远', creditCode: '91110108MA01XYBJ88', contactName: '王磊', contactPhone: '010-82882000', address: '北京市海淀区中关村软件园二期 9 号楼', sortOrder: 2, status: '已启用', version: 2, note: '华北区研发与交付主体' },
    { id: 'org-3', parentId: 'org-1', code: 'ORG-XY-SZ', name: '星垣科技深圳分公司', orgType: '分公司', regionId: 'reg-6', legalRep: '陈思远', creditCode: '91440300MA5FXYSZ66', contactName: '陈晓雪', contactPhone: '0755-86663000', address: '深圳市南山区粤海街道科技园南区 R3-B', sortOrder: 3, status: '已启用', version: 1, note: '华南区业务与运维分支' }
  ],

  // 3. 部门
  depts: [
    { id: 'dept-1', orgId: 'org-1', parentId: null, code: 'DEPT-TECH', name: '技术研发中心', leader: '马里奥', phone: '021-68881010', sortOrder: 1, status: '已启用', version: 2, note: '基础架构与平台研发' },
    { id: 'dept-2', orgId: 'org-1', parentId: 'dept-1', code: 'DEPT-ARCH', name: '平台架构部', leader: '马里奥', phone: '021-68881011', sortOrder: 1, status: '已启用', version: 2, note: '天权、天枢、玉衡核心底座' },
    { id: 'dept-3', orgId: 'org-1', parentId: 'dept-1', code: 'DEPT-SEC', name: '安全治理部', leader: '周安宁', phone: '021-68881012', sortOrder: 2, status: '已启用', version: 1, note: 'IAM 合规与安全治理' },
    { id: 'dept-4', orgId: 'org-2', parentId: null, code: 'DEPT-BJ-DATA', name: '数据智能部', leader: '王磊', phone: '010-82882010', sortOrder: 1, status: '已启用', version: 1, note: '瑶光知识库与 AI 平台' },
    { id: 'dept-5', orgId: 'org-3', parentId: null, code: 'DEPT-SZ-OPS', name: '云运维保障部', leader: '陈晓雪', phone: '0755-86663010', sortOrder: 1, status: '已启用', version: 1, note: 'K8s 集群与稳定性保障' }
  ],

  // 4. 岗位
  positions: [
    { id: 'pos-1', orgId: 'org-1', deptId: 'dept-2', code: 'POS-ARCH-01', name: '首席架构师', series: '基本序列', rank: 'P9', sortOrder: 1, status: '已启用', version: 2, note: '统筹多租户与分布式平台架构' },
    { id: 'pos-2', orgId: 'org-1', deptId: 'dept-2', code: 'POS-DEV-02', name: '高级平台工程师', series: '基本序列', rank: 'P6', sortOrder: 2, status: '已启用', version: 1, note: '达 P6 可转 M1' },
    { id: 'pos-3', orgId: 'org-1', deptId: 'dept-3', code: 'POS-SEC-01', name: '安全审计专家', series: '基本序列', rank: 'P7', sortOrder: 1, status: '已启用', version: 1, note: 'RBAC 合规审计' },
    { id: 'pos-4', orgId: 'org-2', deptId: 'dept-4', code: 'POS-MGR-01', name: '部门负责人', series: '管理序列', rank: 'M2', sortOrder: 1, status: '已启用', version: 1, note: '管理序列 M2' },
    { id: 'pos-5', orgId: 'org-3', deptId: 'dept-5', code: 'POS-SRE-01', name: 'SRE 稳定性工程师', series: '基本序列', rank: 'P6', sortOrder: 1, status: '已启用', version: 1, note: '稳定性保障' },
    { id: 'pos-6', orgId: 'org-3', deptId: 'dept-5', code: 'POS-OPS-IDLE', name: '储备运维岗', series: '基本序列', rank: 'P3', sortOrder: 2, status: '已启用', version: 1, note: '空岗，可用于验证停用/删除' }
  ],

  // 5. 全局用户表：国籍+身份证+护照+驾照合并为按国家维度的 identityDocs[]，每条带备注与多附件
  users: [
    {
      id: 'usr-1001', username: 'stellar-tester', displayName: '马里奥', avatarUrl: '', gender: 'MALE',
      mobile: '+8613800000001', email: 'stellar-tester@egon.top', ethnicity: '汉族', race: '亚裔',
      identityDocs: [
        {
          country: '中国', primary: '主国籍', idCardNo: '310115199001011234', passportNo: 'E45891201',
          driverLicenseNo: '310115199001011234 (C1)', expireAt: '2035-01-01', note: '常驻地法定证件齐全',
          attachments: [{ name: '中国身份证正反面.jpg', isImg: false }, { name: '中国护照首页.jpg', isImg: false }, { name: 'C1驾照.jpg', isImg: false }]
        },
        {
          country: '新加坡', primary: '第二国籍/永居', idCardNo: 'S9012345A', passportNo: 'K8829103B',
          driverLicenseNo: 'SG-DL-8812', expireAt: '2032-08-30', note: '亚太业务出差证件',
          attachments: [{ name: '新加坡护照扫描.pdf', isImg: false }]
        }
      ],
      bankCards: [
        { bankName: '招商银行上海张江支行', cardNo: '6225880112348899', usage: '工资卡', note: '每月10日发薪主卡', attachments: [{ name: '招行卡正面.jpg', isImg: false }] },
        { bankName: '中国工商银行浦东支行', cardNo: '6222021001007788', usage: '报销卡', note: '差旅费用报销专用', attachments: [] }
      ],
      accountStatus: '正常', boundTenants: ['control', 'test1'], createdAt: '2024-01-05 09:00:00', lastLoginAt: '2026-12-11 16:08:22'
    },
    {
      id: 'usr-1002', username: 'tenant-admin', displayName: '王磊', avatarUrl: '', gender: 'MALE',
      mobile: '+8613800000002', email: 'wang.lei@egon.top', ethnicity: '汉族', race: '亚裔',
      identityDocs: [
        { country: '中国', primary: '主国籍', idCardNo: '110108199205122345', passportNo: 'E51203344', driverLicenseNo: '110108199205122345 (C1)', expireAt: '2034-05-12', note: '已核验原件', attachments: [{ name: '身份证扫描件.pdf', isImg: false }] }
      ],
      bankCards: [{ bankName: '中国工商银行北京海淀支行', cardNo: '6222020200016677', usage: '工资卡', note: '主结算卡', attachments: [] }],
      accountStatus: '正常', boundTenants: ['control', 'test1'], createdAt: '2024-06-10 10:15:00', lastLoginAt: '2026-12-11 15:42:10'
    },
    {
      id: 'usr-1003', username: 'sec-auditor', displayName: '周安宁', avatarUrl: '', gender: 'FEMALE',
      mobile: '+8613800000003', email: 'zhou.anning@egon.top', ethnicity: '回族', race: '亚裔',
      identityDocs: [
        { country: '中国', primary: '主国籍', idCardNo: '310104199409203456', passportNo: 'E67812233', driverLicenseNo: '', expireAt: '2036-09-20', note: '无驾照', attachments: [] }
      ],
      bankCards: [{ bankName: '中国建设银行上海徐汇支行', cardNo: '6217001210004455', usage: '工资卡', note: '', attachments: [] }],
      accountStatus: '正常', boundTenants: ['control'], createdAt: '2024-03-18 14:20:00', lastLoginAt: '2026-11-28 09:12:00'
    },
    {
      id: 'usr-1004', username: 'chen.xiaoxue', displayName: '陈晓雪', avatarUrl: '', gender: 'FEMALE',
      mobile: '+8613800000004', email: 'chen.xiaoxue@egon.top', ethnicity: '汉族', race: '亚裔',
      identityDocs: [
        { country: '中国', primary: '主国籍', idCardNo: '440305199511084567', passportNo: 'E78905566', driverLicenseNo: '440305199511084567 (C2)', expireAt: '2037-11-08', note: '深圳常驻', attachments: [] }
      ],
      bankCards: [{ bankName: '招商银行深圳科技园支行', cardNo: '6225880755003322', usage: '工资卡', note: '', attachments: [] }],
      accountStatus: '正常', boundTenants: ['control'], createdAt: '2025-02-01 08:30:00', lastLoginAt: '2026-12-11 14:25:33'
    },
    {
      id: 'usr-1005', username: 'li.ming', displayName: '李明', avatarUrl: '', gender: 'MALE',
      mobile: '+8613800000005', email: 'li.ming@egon.top', ethnicity: '满族', race: '亚裔',
      identityDocs: [
        { country: '中国', primary: '主国籍', idCardNo: '110105199603155678', passportNo: '', driverLicenseNo: '110105199603155678 (C1)', expireAt: '2035-03-15', note: '待入职核验', attachments: [] }
      ],
      bankCards: [{ bankName: '中国银行北京朝阳支行', cardNo: '6216610100009911', usage: '工资卡', note: '', attachments: [] }],
      accountStatus: '正常', boundTenants: [], createdAt: '2026-12-10 11:00:00', lastLoginAt: '—'
    }
  ],

  // 6. 职员表（就业经历/学习经历每条均带 note 备注 + 多附件）
  staffs: [
    {
      id: 'staff-1001', tenantId: 'control', userId: 'usr-1001', empNo: 'XY20260001', realName: '马里奥',
      orgId: 'org-1', deptId: 'dept-2', extraDeptIds: ['dept-1'], positionId: 'pos-1', extraPositionIds: ['pos-2'],
      roles: ['SYSTEM_SUPER_ADMIN'], joinDate: '2024-01-05', leaveDate: '', status: '在职',
      workExperiences: [
        { period: '2024.01 - 至今', company: '星垣科技有限公司', title: '首席架构师', duty: '主导多租户统一身份与云原生平台底座架构', note: '核心创始架构师', attachments: [{ name: '入职任命书.pdf', isImg: false }] },
        { period: '2019.07 - 2023.12', company: '某云平台技术公司', title: '高级技术专家', duty: '分布式配置中心与 API 网关体系', note: '背调已通过', attachments: [{ name: '离职证明.pdf', isImg: false }] }
      ],
      educationExperiences: [
        { period: '2015.09 - 2019.06', school: '上海交通大学', major: '计算机科学与技术', degree: '本科', note: '学信网已核验', attachments: [{ name: '毕业证书.jpg', isImg: false }, { name: '学位证书.jpg', isImg: false }] }
      ],
      bio: '长期深耕分布式基础架构、RBAC 权限治理与云原生多租户平台建设。',
      resumes: [{ name: '马里奥-架构师履历-2026.pdf', isImg: false }, { name: '技术专利清单.pdf', isImg: false }],
      note: '系统超级管理员职员记录'
    },
    {
      id: 'staff-1002', tenantId: 'control', userId: 'usr-1002', empNo: 'XY20260002', realName: '王磊',
      orgId: 'org-2', deptId: 'dept-4', extraDeptIds: [], positionId: 'pos-4', extraPositionIds: [],
      roles: ['TENANT_ADMIN', 'HR_APP_ADMIN'], joinDate: '2024-06-10', leaveDate: '', status: '在职',
      workExperiences: [{ period: '2024.06 - 至今', company: '星垣（北京）数据技术有限公司', title: '部门负责人', duty: '华北区数据智能平台交付', note: '年度绩效 A', attachments: [] }],
      educationExperiences: [{ period: '2014.09 - 2018.06', school: '北京航空航天大学', major: '软件工程', degree: '本科', note: '全日制统招', attachments: [] }],
      bio: '负责华北区数据与知识库平台团队管理与交付。',
      resumes: [{ name: '王磊-个人简历.pdf', isImg: false }],
      note: '华北区数据负责人'
    },
    {
      id: 'staff-1003', tenantId: 'control', userId: 'usr-1003', empNo: 'XY20260003', realName: '周安宁',
      orgId: 'org-1', deptId: 'dept-3', extraDeptIds: [], positionId: 'pos-3', extraPositionIds: [],
      roles: ['AUDIT_READONLY'], joinDate: '2024-03-18', leaveDate: '2026-11-30', status: '已停用',
      workExperiences: [{ period: '2024.03 - 2026.11', company: '星垣科技有限公司', title: '安全审计专家', duty: '企业权限合规审计', note: '已交接工作', attachments: [] }],
      educationExperiences: [{ period: '2016.09 - 2020.06', school: '复旦大学', major: '信息安全', degree: '本科', note: '', attachments: [] }],
      bio: '专注企业权限合规与零信任审计体系。',
      resumes: [{ name: '周安宁-安全简历.pdf', isImg: false }],
      note: '外派期间暂时停用'
    },
    {
      id: 'staff-1004', tenantId: 'control', userId: 'usr-1004', empNo: 'XY20260004', realName: '陈晓雪',
      orgId: 'org-3', deptId: 'dept-5', extraDeptIds: ['dept-2'], positionId: 'pos-5', extraPositionIds: ['pos-2'],
      roles: ['T1_EAST_HR', 'T1_DEPT_APPROVER'], joinDate: '2025-02-01', leaveDate: '', status: '在职',
      workExperiences: [{ period: '2025.02 - 至今', company: '星垣科技深圳分公司', title: 'SRE 稳定性工程师', duty: 'K8s 稳定性与动态线程池治理', note: '兼任平台架构部', attachments: [] }],
      educationExperiences: [{ period: '2017.09 - 2021.06', school: '华南理工大学', major: '网络工程', degree: '本科', note: '', attachments: [] }],
      bio: '负责 K8s 稳定性、动态线程池治理与 GitOps 发布流水线。',
      resumes: [{ name: '陈晓雪-SRE简历.pdf', isImg: false }],
      note: '兼任平台架构部工程师'
    }
  ],

  // 7. 操作日志表（PostgreSQL + JSONB summary 扩展字段）
  // 列：id, timestamp, biz, tenantId, appCode, staffId, orgId, action, result, summary (JSONB)
  operationLogs: [
    {
      id: 'op-20261211-0001', timestamp: '2026-12-11T14:20:15.230Z',
      biz: 'IAM_STAFF', tenantId: 'control', appCode: 'tianquan',
      staffId: 'staff-1001', orgId: 'org-1', action: 'STAFF_STATUS_CHANGE', result: 'SUCCESS',
      summary: { targetType: 'STAFF', targetId: 'staff-1003', targetName: '周安宁', before: { status: '在职' }, after: { status: '已停用' }, reason: '外派项目期间临时冻结租户访问', clientIp: '10.244.1.18' }
    },
    {
      id: 'op-20261211-0002', timestamp: '2026-12-11T15:05:42.810Z',
      biz: 'TENANT_SUBSCRIPTION', tenantId: 'control', appCode: 'tianquan',
      staffId: 'staff-1001', orgId: 'org-1', action: 'TENANT_APP_SUBSCRIPTION', result: 'SUCCESS',
      summary: { targetTenant: 'test1', addedApps: ['hr', 'expense'], removedApps: [], reason: '年度商业订阅开通' }
    },
    {
      id: 'op-20261211-0003', timestamp: '2026-12-11T17:45:10.095Z',
      biz: 'IAM_RBAC', tenantId: 'test1', appCode: 'tianquan',
      staffId: 'staff-1002', orgId: 'org-2', action: 'ROLE_GRANT_UPDATE', result: 'SUCCESS',
      summary: { roleCode: 'T1_EAST_HR', roleName: '华东人事专员', menuCount: 2, actionCount: 3, dataScopeMode: 'REGION', resolvedOrgIds: ['org-1'] }
    }
  ],

  ui: {
    tenants: { code: '', name: '', domain: '', status: '' },
    regions: { name: '', code: '', levelCode: '', status: '', collapsed: new Set() },
    orgs: { name: '', code: '', legalRep: '', creditCode: '', orgType: '', regionId: '', status: '', collapsed: new Set() },
    depts: { selectedOrgId: '', name: '', code: '', leader: '', status: '', collapsed: new Set() },
    positions: { treeKey: 'all', name: '', code: '', series: '', rank: '', status: '' },
    users: { username: '', displayName: '', mobile: '', email: '', country: '', accountStatus: '' },
    staffs: { treeKey: 'all', empNo: '', realName: '', mobile: '', positionId: '', role: '', status: '' },
    opLogs: { biz: '', tenantId: '', appCode: '', staffId: '', orgId: '', action: '', result: '', jsonQuery: '' }
  }
};

window.DIR_HELPERS = {
  genderText(g) { return g === 'MALE' ? '男' : g === 'FEMALE' ? '女' : '保密'; },
  rankOptions(series) {
    if (series === '管理序列') {
      return [
        { value: 'M1', label: 'M1（对应 P6 起）' }, { value: 'M2', label: 'M2（对应 P7）' },
        { value: 'M3', label: 'M3（对应 P8）' }, { value: 'M4', label: 'M4（对应 P9）' },
        { value: 'M5', label: 'M5' }, { value: 'M6', label: 'M6' }, { value: 'M7', label: 'M7' }, { value: 'M8', label: 'M8' }, { value: 'M9', label: 'M9' }
      ];
    }
    return ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9'].map(r => ({ value: r, label: r === 'P6' ? 'P6（可转管理序列 M1 起）' : r }));
  },
  roleName(code) { return window.RBAC_STORE?.roles.find(r => r.code === code)?.name || code; },
  levelName(code) { return window.DIR_STORE.regionLevels.find(l => l.code === code)?.name || code || '—'; },
  nowIso() { return new Date().toISOString(); },
  staffName(id) { return window.DIR_STORE.staffs.find(s => s.id === id)?.realName || id; },

  // 写入标准 PostgreSQL JSONB 操作日志
  recordOpLog({ biz = 'IAM_DIRECTORY', appCode = 'tianquan', action, result = 'SUCCESS', summary = {} }) {
    const seq = String(window.DIR_STORE.operationLogs.length + 1).padStart(4, '0');
    const tenantId = window.RBAC_HELPERS?.currentTenantCode() || 'control';
    const actorStaff = tenantId === 'control' ? window.DIR_STORE.staffs[0] : window.DIR_STORE.staffs[1];
    window.DIR_STORE.operationLogs.unshift({
      id: `op-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${seq}`,
      timestamp: this.nowIso(),
      biz, tenantId, appCode,
      staffId: actorStaff?.id || 'staff-1001',
      orgId: actorStaff?.orgId || 'org-1',
      action, result,
      summary: typeof summary === 'string' ? { message: summary } : summary
    });
  },

  openConfirmWithReason({ title, description, onConfirm }) {
    window.openRichModal({
      title,
      fields: [
        { key: '_tip', label: '操作确认', type: 'readonly', defaultValue: description },
        { key: 'reason', label: '操作原因（将写入 JSONB 操作日志）', type: 'textarea', required: true, placeholder: '请输入本次二次确认原因...' }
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
    const build = (pid, depth = 0) => (byParent.get(pid) || []).slice().sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)).map(record => ({ record, depth, children: build(record.id, depth + 1) }));
    return build(null, 0);
  },
  flattenTree(nodes, collapsed) {
    const out = [];
    const walk = (list) => { for (const n of list) { out.push({ record: n.record, depth: n.depth, hasChildren: n.children.length > 0 }); if (!collapsed.has(n.record.id)) walk(n.children); } };
    walk(nodes);
    return out;
  },
  descendantOrgIds(orgId) {
    const set = new Set([orgId]);
    let added = true;
    while (added) { added = false; for (const o of window.DIR_STORE.orgs) if (o.parentId && set.has(o.parentId) && !set.has(o.id)) { set.add(o.id); added = true; } }
    return set;
  },
  descendantDeptIds(deptId) {
    const set = new Set([deptId]);
    let added = true;
    while (added) { added = false; for (const d of window.DIR_STORE.depts) if (d.parentId && set.has(d.parentId) && !set.has(d.id)) { set.add(d.id); added = true; } }
    return set;
  },
  renderOrgDeptSidebar({ treeKey, allLabel, countFn, onSelectName }) {
    const orgTree = this.buildTree(window.DIR_STORE.orgs);
    const renderDeptNodes = (depts, depth) => depts.map(dn => `
      <button type="button" class="dir-tree-node ${treeKey === `dept:${dn.record.id}` ? 'active' : ''}" style="padding-left:${14 + depth * 16}px;" onclick="${onSelectName}('dept:${dn.record.id}')">
        <span class="dir-tree-label">📁 ${dn.record.name}</span><span class="dir-tree-count">${countFn('dept', dn.record.id)}</span>
      </button>${renderDeptNodes(dn.children, depth + 1)}
    `).join('');
    const renderOrgNodes = (nodes, depth) => nodes.map(on => {
      const ownDepts = this.buildTree(window.DIR_STORE.depts.filter(d => d.orgId === on.record.id));
      return `
        <button type="button" class="dir-tree-node ${treeKey === `org:${on.record.id}` ? 'active' : ''}" style="padding-left:${10 + depth * 14}px;" onclick="${onSelectName}('org:${on.record.id}')">
          <span class="dir-tree-label">🏢 ${on.record.name}</span><span class="dir-tree-count">${countFn('org', on.record.id)}</span>
        </button>${renderDeptNodes(ownDepts, depth + 1)}${renderOrgNodes(on.children, depth + 1)}
      `;
    }).join('');
    return `<aside class="dir-tree-pane"><div class="dir-tree-title">组织与部门</div><div class="dir-tree-list"><button type="button" class="dir-tree-node ${treeKey === 'all' ? 'active' : ''}" onclick="${onSelectName}('all')"><span class="dir-tree-label">👥 ${allLabel}</span><span class="dir-tree-count">${countFn('all')}</span></button>${renderOrgNodes(orgTree, 0)}</div></aside>`;
  }
};

// ============================================================================
// 0. 租户管理 (/iam/tenants) — 全部租户统一走「开通应用」（含 control，无代码特殊化！）
// ============================================================================
window.renderTenantsPage = function () {
  const S = window.DIR_STORE, ui = S.ui.tenants;
  const allAppCodes = (window.RBAC_STORE?.resourceApps || []).map(a => a.appCode);
  const filtered = S.tenants.filter(t =>
    (!ui.code || t.code.toLowerCase().includes(ui.code.toLowerCase())) &&
    (!ui.name || t.name.toLowerCase().includes(ui.name.toLowerCase())) &&
    (!ui.domain || t.domain.toLowerCase().includes(ui.domain.toLowerCase())) &&
    (!ui.status || t.status === ui.status)
  );
  return `
    <div class="page-header-row"><h2 class="page-header-title">租户管理</h2><button class="ant-btn ant-btn-primary" id="btn-ten-create">+ 新增租户</button></div>
    <div class="filter-bar"><div class="filter-group">
      <input class="ant-input" id="ten-f-code" style="width:130px;" placeholder="租户编码" value="${ui.code.replace(/"/g, '&quot;')}" />
      <input class="ant-input" id="ten-f-name" style="width:150px;" placeholder="租户名称" value="${ui.name.replace(/"/g, '&quot;')}" />
      <input class="ant-input" id="ten-f-domain" style="width:200px;" placeholder="访问域名" value="${ui.domain.replace(/"/g, '&quot;')}" />
      <select class="ant-select" id="ten-f-status"><option value="">全部状态</option><option value="已启用" ${ui.status === '已启用' ? 'selected' : ''}>已启用</option><option value="已停用" ${ui.status === '已停用' ? 'selected' : ''}>已停用</option></select>
      <button class="ant-btn ant-btn-primary" id="btn-ten-search">查询</button>
      <button class="ant-btn" id="btn-ten-reset">重置</button>
    </div></div>
    <div class="ant-table-wrap">
      <table class="ant-table">
        <thead><tr><th>租户编码</th><th>租户名称</th><th>访问域名</th><th>默认管理员</th><th>已开通应用</th><th>状态</th><th>操作</th></tr></thead>
        <tbody id="ten-tbody">
          ${filtered.length === 0 ? `<tr><td colspan="7" style="text-align:center;color:#64748B;padding:28px;">暂无匹配租户</td></tr>` : filtered.map(t => {
            const sub = t.subscribedApps || [];
            const isAll = allAppCodes.length > 0 && allAppCodes.every(c => sub.includes(c));
            const appTags = isAll
              ? `<span class="ant-tag ant-tag-processing">全部应用 (${sub.length})</span>`
              : (sub.map(ac => `<span class="ant-tag ant-tag-success" style="margin:1px;">${window.RBAC_HELPERS?.appName(ac) || ac}</span>`).join('') || '<span style="color:#94A3B8;">未开通</span>');
            return `<tr>
              <td class="mono"><strong>${t.code}</strong></td><td>${t.name}</td><td class="mono">${t.domain}</td>
              <td class="mono">${t.adminAccount}</td><td>${appTags}</td><td>${window.STATUS_TAG(t.status)}</td>
              <td><div class="table-actions">
                <button class="ant-btn ant-btn-link" data-ten-act="apps" data-id="${t.id}">开通应用</button>
                <button class="ant-btn ant-btn-link" data-ten-act="detail" data-id="${t.id}">详情</button>
                <button class="ant-btn ant-btn-link" data-ten-act="edit" data-id="${t.id}">编辑</button>
                <button class="ant-btn ant-btn-link" data-ten-act="status" data-id="${t.id}">${t.status === '已启用' ? '停用' : '启用'}</button>
              </div></td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
      <div class="table-footer"><span>共 ${filtered.length} 个租户</span><span>所有租户统一按已勾选开通应用控制可见范围；全选即显示「全部应用」</span></div>
    </div>
  `;
};

window.wireTenantsHandlers = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.tenants;
  const openModal = (editing) => window.openRichModal({
    title: editing ? `编辑租户 · ${editing.name}` : '新增租户',
    fields: [
      { key: 'code', label: '租户编码', required: true },
      { key: 'name', label: '租户名称', required: true },
      { key: 'domain', label: '访问域名', required: true },
      { key: 'adminAccount', label: '租户管理员账号', required: true },
      { key: 'status', label: '状态', type: 'select', options: ['已启用', '已停用'] },
      { key: 'note', label: '备注', type: 'textarea' }
    ],
    initialValues: editing || { status: '已启用' },
    onSubmit: (v) => {
      if (S.tenants.some(x => x.code.toLowerCase() === v.code.toLowerCase() && (!editing || x.id !== editing.id))) { window.showToast(`租户编码 ${v.code} 已存在`, true); return false; }
      if (editing) {
        Object.assign(editing, v);
        H.recordOpLog({ biz: 'TENANT_MGMT', action: 'TENANT_UPDATE', summary: { tenantCode: editing.code, name: editing.name } });
        window.showToast('租户已更新');
      } else {
        const item = { id: `t-${Date.now()}`, ...v, subscribedApps: ['tianquan'], createdAt: new Date().toISOString().slice(0, 10) };
        S.tenants.push(item);
        H.recordOpLog({ biz: 'TENANT_MGMT', action: 'TENANT_CREATE', summary: { tenantCode: item.code, name: item.name, initialApps: item.subscribedApps } });
        window.showToast('租户创建成功，请点击「开通应用」配置订阅');
      }
      window.render();
    }
  });
  const apply = () => { Object.assign(ui, { code: document.getElementById('ten-f-code').value.trim(), name: document.getElementById('ten-f-name').value.trim(), domain: document.getElementById('ten-f-domain').value.trim(), status: document.getElementById('ten-f-status').value }); window.render(); };
  document.getElementById('btn-ten-search')?.addEventListener('click', apply);
  document.getElementById('ten-f-status')?.addEventListener('change', apply);
  document.getElementById('btn-ten-reset')?.addEventListener('click', () => { Object.assign(ui, { code: '', name: '', domain: '', status: '' }); window.render(); });
  document.getElementById('btn-ten-create')?.addEventListener('click', () => openModal(null));
  document.getElementById('ten-tbody')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-ten-act]'); if (!btn) return;
    const act = btn.getAttribute('data-ten-act'), t = S.tenants.find(x => x.id === btn.getAttribute('data-id')); if (!t) return;
    if (act === 'apps') {
      const allApps = window.RBAC_STORE?.resourceApps || [];
      window.openRichModal({
        title: `开通应用 · ${t.name} (${t.code})`,
        fields: [
          { key: '_tip', label: '统一开通机制', type: 'readonly', defaultValue: '全部租户（含 control）均按此开通列表决定可见应用、预置应用管理员角色及自定义角色权限上限；全选即为「全部应用」。' },
          { key: 'apps', label: '勾选开通的应用', type: 'checkboxes', options: allApps.map(a => ({ value: a.appCode, label: a.appName })) },
          { key: 'reason', label: '变更原因', type: 'textarea', required: true, defaultValue: '应用开通配置变更' }
        ],
        initialValues: { _tip: '全部租户（含 control）均按此开通列表决定可见应用、预置应用管理员角色及自定义角色权限上限；全选即为「全部应用」。', apps: t.subscribedApps || [], reason: '应用开通配置变更' },
        onSubmit: (v) => {
          const before = [...(t.subscribedApps || [])];
          t.subscribedApps = v.apps || [];
          const pruned = window.RBAC_HELPERS?.cascadePruneAllTenants() || [];
          H.recordOpLog({ biz: 'TENANT_SUBSCRIPTION', action: 'TENANT_APP_SUBSCRIPTION', summary: { targetTenant: t.code, before, after: t.subscribedApps, prunedRoles: pruned, reason: v.reason } });
          window.render();
          window.showToast(pruned.length ? `开通应用已更新，已自动裁剪下级角色：${pruned.join('、')}` : `租户 ${t.code} 应用开通已更新`);
        }
      });
    } else if (act === 'edit') openModal(t);
    else if (act === 'detail') window.openDetailDrawer(`租户详情 · ${t.name}`, [['租户编码', t.code], ['租户名称', t.name], ['访问域名', t.domain], ['默认管理员', t.adminAccount], ['已开通应用', (t.subscribedApps || []).map(c => window.RBAC_HELPERS?.appName(c) || c).join('、') || '无'], ['创建时间', t.createdAt], ['状态', t.status], ['备注', t.note]]);
    else if (act === 'status') {
      const next = t.status === '已启用' ? '已停用' : '已启用';
      H.openConfirmWithReason({ title: `${next === '已停用' ? '停用' : '启用'}租户 · ${t.name}`, description: `二次确认：将租户「${t.code}」变更为「${next}」？`, onConfirm: (reason) => { t.status = next; H.recordOpLog({ biz: 'TENANT_MGMT', action: 'TENANT_STATUS_CHANGE', summary: { targetTenant: t.code, status: next, reason } }); window.render(); window.showToast(`租户已${next}`); } });
    }
  });
};

// ============================================================================
// 1. 监管区划 (/iam/regions)
// ============================================================================
window.renderRegionsPage = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.regions;
  const activeLevels = S.regionLevels.filter(l => l.status === '已启用').sort((a, b) => a.order - b.order);
  const filtered = S.regions.filter(r => (!ui.name || r.name.toLowerCase().includes(ui.name.toLowerCase())) && (!ui.code || r.code.toLowerCase().includes(ui.code.toLowerCase())) && (!ui.levelCode || r.levelCode === ui.levelCode) && (!ui.status || r.status === ui.status));
  const rows = H.flattenTree(H.buildTree(filtered), ui.collapsed);
  return `
    <div class="page-header-row"><h2 class="page-header-title">监管区划</h2><div style="display:flex;gap:8px;"><button class="ant-btn" id="btn-reg-levels">⚙ 监管区划层级设置（${activeLevels.length} 级）</button><button class="ant-btn ant-btn-primary" id="btn-reg-create">+ 新增区划</button></div></div>
    <div class="filter-bar"><div class="filter-group">
      <input class="ant-input" id="reg-f-name" style="width:150px;" placeholder="区划名称" value="${ui.name.replace(/"/g, '&quot;')}" />
      <input class="ant-input" id="reg-f-code" style="width:140px;" placeholder="区划编码" value="${ui.code.replace(/"/g, '&quot;')}" />
      <select class="ant-select" id="reg-f-level"><option value="">全部层级</option>${activeLevels.map(l => `<option value="${l.code}" ${ui.levelCode === l.code ? 'selected' : ''}>L${l.order} · ${l.name}</option>`).join('')}</select>
      <select class="ant-select" id="reg-f-status"><option value="">全部状态</option><option value="已启用" ${ui.status === '已启用' ? 'selected' : ''}>已启用</option><option value="已停用" ${ui.status === '已停用' ? 'selected' : ''}>已停用</option></select>
      <button class="ant-btn ant-btn-primary" id="btn-reg-search">查询</button><button class="ant-btn" id="btn-reg-reset">重置</button>
    </div></div>
    <div class="ant-table-wrap"><table class="ant-table"><thead><tr><th>区划名称</th><th>区划编码</th><th>层级</th><th>关联组织数</th><th>排序</th><th>状态</th><th>操作</th></tr></thead><tbody id="reg-tbody">
      ${rows.length === 0 ? `<tr><td colspan="7" style="text-align:center;color:#64748B;padding:28px;">暂无匹配区划</td></tr>` : rows.map(({ record: r, depth, hasChildren }) => `<tr>
        <td><div style="display:flex;align-items:center;gap:6px;padding-left:${depth * 20}px;">${hasChildren ? `<button type="button" class="ant-btn ant-btn-text ant-btn-sm" style="width:20px;height:20px;padding:0;" data-reg-toggle="${r.id}">${ui.collapsed.has(r.id) ? '▸' : '▾'}</button>` : `<span style="display:inline-block;width:20px;"></span>`}<strong>${r.name}</strong></div></td>
        <td class="mono">${r.code}</td><td>${H.levelName(r.levelCode)}</td><td>${S.orgs.filter(o => o.regionId === r.id).length}</td><td>${r.sortOrder}</td><td>${window.STATUS_TAG(r.status)}</td>
        <td><div class="table-actions"><button class="ant-btn ant-btn-link" data-reg-act="child" data-id="${r.id}">新增下级</button><button class="ant-btn ant-btn-link" data-reg-act="detail" data-id="${r.id}">详情</button><button class="ant-btn ant-btn-link" data-reg-act="edit" data-id="${r.id}">编辑</button><button class="ant-btn ant-btn-link" data-reg-act="status" data-id="${r.id}">${r.status === '已启用' ? '停用' : '启用'}</button><button class="ant-btn ant-btn-link danger" data-reg-act="delete" data-id="${r.id}">删除</button></div></td>
      </tr>`).join('')}
    </tbody></table><div class="table-footer"><span>共 ${rows.length} 个区划</span><span></span></div></div>
  `;
};

window.wireRegionsHandlers = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.regions;
  const openLevelManager = () => {
    const levels = S.regionLevels.slice().sort((a, b) => a.order - b.order);
    window.openCustomModal({
      title: '监管区划层级设置',
      bodyHtml: `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><span style="font-size:13px;color:#64748B;">维护区划层级顺序</span><button type="button" class="ant-btn ant-btn-primary ant-btn-sm" id="btn-add-reg-level">+ 新增层级</button></div><div class="ant-table-wrap"><table class="ant-table"><thead><tr><th>顺序</th><th>编码</th><th>名称</th><th>状态</th><th>操作</th></tr></thead><tbody id="reg-lvl-tbody">${levels.map(l => `<tr><td>L${l.order}</td><td class="mono">${l.code}</td><td><strong>${l.name}</strong></td><td>${window.STATUS_TAG(l.status)}</td><td><div class="table-actions"><button type="button" class="ant-btn ant-btn-link" data-lvl-act="toggle" data-id="${l.id}">${l.status === '已启用' ? '停用' : '启用'}</button><button type="button" class="ant-btn ant-btn-link danger" data-lvl-act="delete" data-id="${l.id}">删除</button></div></td></tr>`).join('')}</tbody></table></div>`,
      onReady: () => {
        document.getElementById('btn-add-reg-level')?.addEventListener('click', () => {
          window.closeCrudModal();
          window.openRichModal({ title: '新增监管区划层级', fields: [{ key: 'order', label: '顺序', required: true, defaultValue: String(S.regionLevels.length + 1) }, { key: 'code', label: '编码', required: true }, { key: 'name', label: '名称', required: true }], onSubmit: (v) => { const item = { id: `lvl-${Date.now()}`, order: Number(v.order) || 6, code: v.code.toUpperCase(), name: v.name, status: '已启用' }; S.regionLevels.push(item); H.recordOpLog({ biz: 'IAM_REGION', action: 'REGION_LEVEL_CREATE', summary: item }); window.render(); window.showToast('层级已新增'); } });
        });
        document.getElementById('reg-lvl-tbody')?.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-lvl-act]'); if (!btn) return;
          const act = btn.getAttribute('data-lvl-act'), id = btn.getAttribute('data-id'), lvl = S.regionLevels.find(x => x.id === id);
          if (!lvl) return;
          if (act === 'toggle') { if (lvl.status === '已启用' && S.regions.some(r => r.levelCode === lvl.code)) { window.showToast('已有区划使用该层级，无法停用', true); return; } lvl.status = lvl.status === '已启用' ? '已停用' : '已启用'; window.render(); openLevelManager(); }
          else if (act === 'delete') { if (S.regions.some(r => r.levelCode === lvl.code)) { window.showToast('已有区划引用该层级，无法删除', true); return; } S.regionLevels = S.regionLevels.filter(x => x.id !== id); window.render(); openLevelManager(); }
        });
      }
    });
  };
  const openModal = (editing, parent) => {
    const parentOpts = [{ value: '', label: '无（顶级区划）' }, ...S.regions.filter(x => !editing || x.id !== editing.id).map(x => ({ value: x.id, label: `${x.name} (${x.code})` }))];
    const levelOpts = S.regionLevels.filter(l => l.status === '已启用').sort((a, b) => a.order - b.order).map(l => ({ value: l.code, label: `L${l.order} · ${l.name}` }));
    window.openRichModal({
      title: editing ? `编辑区划 · ${editing.name}` : parent ? `新增下级区划（上级：${parent.name}）` : '新增区划',
      fields: [{ key: 'name', label: '区划名称', required: true }, { key: 'code', label: '区划编码', required: true }, { key: 'levelCode', label: '监管区划层级', type: 'selectObj', required: true, options: levelOpts }, { key: 'parentId', label: '上级区划', type: 'selectObj', options: parentOpts }, { key: 'sortOrder', label: '排序号', defaultValue: '10' }, { key: 'status', label: '状态', type: 'select', options: ['已启用', '已停用'] }, { key: 'note', label: '备注', type: 'textarea' }],
      initialValues: editing ? { ...editing, parentId: editing.parentId || '' } : { parentId: parent?.id || '', levelCode: levelOpts[parent ? 1 : 0]?.value || 'PROVINCE', status: '已启用' },
      onSubmit: (v) => {
        if (S.regions.some(x => x.code.toLowerCase() === v.code.toLowerCase() && (!editing || x.id !== editing.id))) { window.showToast('区划编码已存在', true); return false; }
        if (editing) { Object.assign(editing, v, { parentId: v.parentId || null, sortOrder: Number(v.sortOrder) || 0 }); H.recordOpLog({ biz: 'IAM_REGION', action: 'REGION_UPDATE', summary: { id: editing.id, code: editing.code, name: editing.name } }); }
        else { const item = { id: `reg-${Date.now()}`, ...v, parentId: v.parentId || null, sortOrder: Number(v.sortOrder) || 0 }; S.regions.push(item); H.recordOpLog({ biz: 'IAM_REGION', action: 'REGION_CREATE', summary: { id: item.id, code: item.code, name: item.name } }); }
        window.render(); window.showToast('保存成功');
      }
    });
  };
  const apply = () => { Object.assign(ui, { name: document.getElementById('reg-f-name').value.trim(), code: document.getElementById('reg-f-code').value.trim(), levelCode: document.getElementById('reg-f-level').value, status: document.getElementById('reg-f-status').value }); window.render(); };
  document.getElementById('btn-reg-search')?.addEventListener('click', apply);
  ['reg-f-level', 'reg-f-status'].forEach(id => document.getElementById(id)?.addEventListener('change', apply));
  document.getElementById('btn-reg-reset')?.addEventListener('click', () => { Object.assign(ui, { name: '', code: '', levelCode: '', status: '' }); window.render(); });
  document.getElementById('btn-reg-levels')?.addEventListener('click', openLevelManager);
  document.getElementById('btn-reg-create')?.addEventListener('click', () => openModal(null, null));
  document.getElementById('reg-tbody')?.addEventListener('click', (e) => {
    const tog = e.target.closest('[data-reg-toggle]')?.getAttribute('data-reg-toggle');
    if (tog) { if (ui.collapsed.has(tog)) ui.collapsed.delete(tog); else ui.collapsed.add(tog); window.render(); return; }
    const btn = e.target.closest('[data-reg-act]'); if (!btn) return;
    const act = btn.getAttribute('data-reg-act'), id = btn.getAttribute('data-id'), r = S.regions.find(x => x.id === id); if (!r) return;
    if (act === 'child') openModal(null, r); else if (act === 'edit') openModal(r, null);
    else if (act === 'detail') window.openDetailDrawer(`区划详情 · ${r.name}`, [['区划名称', r.name], ['区划编码', r.code], ['层级', H.levelName(r.levelCode)], ['上级区划', r.parentId ? H.regionName(r.parentId) : '顶级区划'], ['状态', r.status], ['备注', r.note]]);
    else if (act === 'status') { const next = r.status === '已启用' ? '已停用' : '已启用'; H.openConfirmWithReason({ title: `${next === '已停用' ? '停用' : '启用'}区划 · ${r.name}`, description: `确认变更为「${next}」？`, onConfirm: (reason) => { r.status = next; H.recordOpLog({ biz: 'IAM_REGION', action: 'REGION_STATUS_CHANGE', summary: { id: r.id, status: next, reason } }); window.render(); window.showToast(`区划已${next}`); } }); }
    else if (act === 'delete') { if (S.regions.some(x => x.parentId === id) || S.orgs.some(o => o.regionId === id)) { window.showToast('存在下级区划或绑定组织，无法删除', true); return; } H.openConfirmWithReason({ title: `删除区划 · ${r.name}`, description: `确认删除区划「${r.name}」？`, onConfirm: (reason) => { S.regions = S.regions.filter(x => x.id !== id); H.recordOpLog({ biz: 'IAM_REGION', action: 'REGION_DELETE', summary: { id, name: r.name, reason } }); window.render(); window.showToast('已删除'); } }); }
  });
};

// ============================================================================
// 2. 组织管理 (/iam/organizations)
// ============================================================================
window.renderOrganizationsPage = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.orgs;
  const filtered = S.orgs.filter(o => (!ui.name || o.name.toLowerCase().includes(ui.name.toLowerCase())) && (!ui.code || o.code.toLowerCase().includes(ui.code.toLowerCase())) && (!ui.legalRep || (o.legalRep || '').toLowerCase().includes(ui.legalRep.toLowerCase())) && (!ui.creditCode || (o.creditCode || '').toLowerCase().includes(ui.creditCode.toLowerCase())) && (!ui.orgType || o.orgType === ui.orgType) && (!ui.regionId || o.regionId === ui.regionId) && (!ui.status || o.status === ui.status));
  const rows = H.flattenTree(H.buildTree(filtered), ui.collapsed);
  return `
    <div class="page-header-row"><h2 class="page-header-title">组织管理</h2><button class="ant-btn ant-btn-primary" id="btn-org-create">+ 新增组织</button></div>
    <div class="filter-bar"><div class="filter-group">
      <input class="ant-input" id="org-f-name" style="width:130px;" placeholder="组织名称" value="${ui.name.replace(/"/g, '&quot;')}" />
      <input class="ant-input" id="org-f-code" style="width:120px;" placeholder="组织编码" value="${ui.code.replace(/"/g, '&quot;')}" />
      <input class="ant-input" id="org-f-legal" style="width:105px;" placeholder="法定代表人" value="${ui.legalRep.replace(/"/g, '&quot;')}" />
      <input class="ant-input" id="org-f-credit" style="width:160px;" placeholder="统一社会信用代码" value="${ui.creditCode.replace(/"/g, '&quot;')}" />
      <select class="ant-select" id="org-f-type"><option value="">全部类型</option>${['集团总部', '子公司', '分公司', '控股企业'].map(t => `<option value="${t}" ${ui.orgType === t ? 'selected' : ''}>${t}</option>`).join('')}</select>
      <select class="ant-select" id="org-f-region"><option value="">全部区划</option>${S.regions.map(r => `<option value="${r.id}" ${ui.regionId === r.id ? 'selected' : ''}>${r.name}</option>`).join('')}</select>
      <select class="ant-select" id="org-f-status"><option value="">全部状态</option><option value="已启用" ${ui.status === '已启用' ? 'selected' : ''}>已启用</option><option value="已停用" ${ui.status === '已停用' ? 'selected' : ''}>已停用</option></select>
      <button class="ant-btn ant-btn-primary" id="btn-org-search">查询</button><button class="ant-btn" id="btn-org-reset">重置</button>
    </div></div>
    <div class="ant-table-wrap"><table class="ant-table"><thead><tr><th>组织名称</th><th>组织编码</th><th>类型</th><th>管辖区划</th><th>法定代表人</th><th>统一社会信用代码</th><th>联系人 / 电话</th><th>状态</th><th>操作</th></tr></thead><tbody id="org-tbody">
      ${rows.length === 0 ? `<tr><td colspan="9" style="text-align:center;color:#64748B;padding:28px;">暂无匹配组织</td></tr>` : rows.map(({ record: o, depth, hasChildren }) => `<tr>
        <td><div style="display:flex;align-items:center;gap:6px;padding-left:${depth * 20}px;">${hasChildren ? `<button type="button" class="ant-btn ant-btn-text ant-btn-sm" style="width:20px;height:20px;padding:0;" data-org-toggle="${o.id}">${ui.collapsed.has(o.id) ? '▸' : '▾'}</button>` : `<span style="display:inline-block;width:20px;"></span>`}<strong>${o.name}</strong></div></td>
        <td class="mono">${o.code}</td><td>${o.orgType}</td><td>${H.regionName(o.regionId)}</td><td>${o.legalRep || '—'}</td><td class="mono">${o.creditCode || '—'}</td>
        <td><div>${o.contactName || '—'}</div><div class="mono" style="color:#64748B;">${o.contactPhone || '—'}</div></td><td>${window.STATUS_TAG(o.status)}</td>
        <td><div class="table-actions"><button class="ant-btn ant-btn-link" data-org-act="child" data-id="${o.id}">新增下级</button><button class="ant-btn ant-btn-link" data-org-act="detail" data-id="${o.id}">详情</button><button class="ant-btn ant-btn-link" data-org-act="edit" data-id="${o.id}">编辑</button><button class="ant-btn ant-btn-link" data-org-act="status" data-id="${o.id}">${o.status === '已启用' ? '停用' : '启用'}</button><button class="ant-btn ant-btn-link danger" data-org-act="delete" data-id="${o.id}">删除</button></div></td>
      </tr>`).join('')}
    </tbody></table><div class="table-footer"><span>共 ${rows.length} 个组织</span><span></span></div></div>
  `;
};

window.wireOrganizationsHandlers = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.orgs;
  const openOrgModal = (editing, parentOrg) => {
    const parentOpts = [{ value: '', label: '无（顶级组织）' }, ...S.orgs.filter(x => !editing || x.id !== editing.id).map(x => ({ value: x.id, label: `${x.name} (${x.code})` }))];
    const regionOpts = [{ value: '', label: '暂不绑定区划' }, ...S.regions.map(r => ({ value: r.id, label: `${r.name} (${r.code})` }))];
    window.openRichModal({
      title: editing ? `编辑组织 · ${editing.name}` : parentOrg ? `新增下级组织（上级：${parentOrg.name}）` : '新增组织',
      fields: [{ key: 'name', label: '组织名称', required: true }, { key: 'code', label: '组织编码', required: true }, { key: 'orgType', label: '组织类型', type: 'select', options: ['集团总部', '子公司', '分公司', '控股企业'] }, { key: 'parentId', label: '上级组织', type: 'selectObj', options: parentOpts }, { key: 'regionId', label: '管辖区划', type: 'selectObj', options: regionOpts }, { key: 'legalRep', label: '法定代表人', required: true }, { key: 'creditCode', label: '统一社会信用代码', required: true }, { key: 'contactName', label: '联系人', required: true }, { key: 'contactPhone', label: '联系电话', required: true }, { key: 'address', label: '地址', required: true }, { key: 'sortOrder', label: '排序号', defaultValue: '10' }, { key: 'status', label: '状态', type: 'select', options: ['已启用', '已停用'] }, { key: 'note', label: '备注', type: 'textarea' }],
      initialValues: editing ? { ...editing, parentId: editing.parentId || '', regionId: editing.regionId || '' } : { parentId: parentOrg?.id || '', regionId: '', orgType: parentOrg ? '子公司' : '集团总部', status: '已启用' },
      onSubmit: (v) => {
        if (v.creditCode && !/^[0-9A-Z]{18}$/.test(v.creditCode)) { window.showToast('统一社会信用代码需为 18 位大写字母或数字', true); return false; }
        if (S.orgs.some(x => x.code.toLowerCase() === v.code.toLowerCase() && (!editing || x.id !== editing.id))) { window.showToast('组织编码已存在', true); return false; }
        if (editing) { Object.assign(editing, v, { parentId: v.parentId || null, regionId: v.regionId || null, sortOrder: Number(v.sortOrder) || 0, version: editing.version + 1 }); H.recordOpLog({ biz: 'IAM_ORG', action: 'ORG_UPDATE', summary: { id: editing.id, code: editing.code, name: editing.name } }); }
        else { const item = { id: `org-${Date.now()}`, ...v, parentId: v.parentId || null, regionId: v.regionId || null, sortOrder: Number(v.sortOrder) || 0, version: 1 }; S.orgs.push(item); H.recordOpLog({ biz: 'IAM_ORG', action: 'ORG_CREATE', summary: { id: item.id, code: item.code, name: item.name } }); }
        window.render(); window.showToast('保存成功');
      }
    });
  };
  const apply = () => { Object.assign(ui, { name: document.getElementById('org-f-name').value.trim(), code: document.getElementById('org-f-code').value.trim(), legalRep: document.getElementById('org-f-legal').value.trim(), creditCode: document.getElementById('org-f-credit').value.trim(), orgType: document.getElementById('org-f-type').value, regionId: document.getElementById('org-f-region').value, status: document.getElementById('org-f-status').value }); window.render(); };
  document.getElementById('btn-org-search')?.addEventListener('click', apply);
  ['org-f-type', 'org-f-region', 'org-f-status'].forEach(id => document.getElementById(id)?.addEventListener('change', apply));
  document.getElementById('btn-org-reset')?.addEventListener('click', () => { Object.assign(ui, { name: '', code: '', legalRep: '', creditCode: '', orgType: '', regionId: '', status: '' }); window.render(); });
  document.getElementById('btn-org-create')?.addEventListener('click', () => openOrgModal(null, null));
  document.getElementById('org-tbody')?.addEventListener('click', (e) => {
    const tog = e.target.closest('[data-org-toggle]')?.getAttribute('data-org-toggle');
    if (tog) { if (ui.collapsed.has(tog)) ui.collapsed.delete(tog); else ui.collapsed.add(tog); window.render(); return; }
    const btn = e.target.closest('[data-org-act]'); if (!btn) return;
    const act = btn.getAttribute('data-org-act'), id = btn.getAttribute('data-id'), org = S.orgs.find(x => x.id === id); if (!org) return;
    if (act === 'child') openOrgModal(null, org); else if (act === 'edit') openOrgModal(org, null);
    else if (act === 'detail') window.openDetailDrawer(`组织详情 · ${org.name}`, [['组织名称', org.name], ['组织编码', org.code], ['类型', org.orgType], ['上级组织', org.parentId ? H.orgName(org.parentId) : '顶级组织'], ['管辖区划', H.regionName(org.regionId)], ['法定代表人', org.legalRep], ['统一社会信用代码', org.creditCode], ['联系人', org.contactName], ['联系电话', org.contactPhone], ['地址', org.address], ['状态', org.status], ['备注', org.note]]);
    else if (act === 'status') { const next = org.status === '已启用' ? '已停用' : '已启用'; H.openConfirmWithReason({ title: `${next === '已停用' ? '停用' : '启用'}组织 · ${org.name}`, description: `确认变更为「${next}」？`, onConfirm: (reason) => { org.status = next; H.recordOpLog({ biz: 'IAM_ORG', action: 'ORG_STATUS_CHANGE', summary: { id: org.id, status: next, reason } }); window.render(); window.showToast(`组织已${next}`); } }); }
    else if (act === 'delete') { if (S.orgs.some(x => x.parentId === id) || S.depts.some(d => d.orgId === id) || S.staffs.some(st => st.orgId === id)) { window.showToast('存在下级组织、部门或职员，无法删除', true); return; } H.openConfirmWithReason({ title: `删除组织 · ${org.name}`, description: `确认删除组织「${org.name}」？`, onConfirm: (reason) => { S.orgs = S.orgs.filter(x => x.id !== id); H.recordOpLog({ biz: 'IAM_ORG', action: 'ORG_DELETE', summary: { id, name: org.name, reason } }); window.render(); window.showToast('已删除'); } }); }
  });
};

// ============================================================================
// 3. 部门管理 (/iam/departments)
// ============================================================================
window.selectDeptOrg = function (orgId) { window.DIR_STORE.ui.depts.selectedOrgId = orgId; window.render(); };

window.renderDepartmentsPage = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.depts;
  const orgTree = H.buildTree(S.orgs);
  const renderOrgNodes = (nodes, depth) => nodes.map(n => `<button type="button" class="dir-tree-node ${ui.selectedOrgId === n.record.id ? 'active' : ''}" style="padding-left:${10 + depth * 14}px;" onclick="selectDeptOrg('${n.record.id}')"><span class="dir-tree-label">🏢 ${n.record.name}</span><span class="dir-tree-count">${S.depts.filter(d => d.orgId === n.record.id).length}</span></button>${renderOrgNodes(n.children, depth + 1)}`).join('');
  const filtered = S.depts.filter(d => (!ui.selectedOrgId || d.orgId === ui.selectedOrgId) && (!ui.name || d.name.toLowerCase().includes(ui.name.toLowerCase())) && (!ui.code || d.code.toLowerCase().includes(ui.code.toLowerCase())) && (!ui.leader || (d.leader || '').toLowerCase().includes(ui.leader.toLowerCase())) && (!ui.status || d.status === ui.status));
  const rows = H.flattenTree(H.buildTree(filtered), ui.collapsed);
  return `
    <div class="page-header-row"><h2 class="page-header-title">部门管理</h2><button class="ant-btn ant-btn-primary" id="btn-dept-create">+ 新增部门</button></div>
    <div class="dir-split">
      <aside class="dir-tree-pane"><div class="dir-tree-title">组织树</div><div class="dir-tree-list"><button type="button" class="dir-tree-node ${!ui.selectedOrgId ? 'active' : ''}" onclick="selectDeptOrg('')"><span class="dir-tree-label">🌐 全部组织</span><span class="dir-tree-count">${S.depts.length}</span></button>${renderOrgNodes(orgTree, 0)}</div></aside>
      <div class="dir-main-pane">
        <div class="filter-bar"><div class="filter-group">
          <input class="ant-input" id="dept-f-name" style="width:140px;" placeholder="部门名称" value="${ui.name.replace(/"/g, '&quot;')}" />
          <input class="ant-input" id="dept-f-code" style="width:130px;" placeholder="部门编码" value="${ui.code.replace(/"/g, '&quot;')}" />
          <input class="ant-input" id="dept-f-leader" style="width:120px;" placeholder="部门负责人" value="${ui.leader.replace(/"/g, '&quot;')}" />
          <select class="ant-select" id="dept-f-status"><option value="">全部状态</option><option value="已启用" ${ui.status === '已启用' ? 'selected' : ''}>已启用</option><option value="已停用" ${ui.status === '已停用' ? 'selected' : ''}>已停用</option></select>
          <button class="ant-btn ant-btn-primary" id="btn-dept-search">查询</button><button class="ant-btn" id="btn-dept-reset">重置</button>
        </div></div>
        <div class="ant-table-wrap"><table class="ant-table"><thead><tr><th>部门名称</th><th>部门编码</th><th>所属组织</th><th>负责人</th><th>联系电话</th><th>职员数</th><th>状态</th><th>操作</th></tr></thead><tbody id="dept-tbody">
          ${rows.length === 0 ? `<tr><td colspan="8" style="text-align:center;color:#64748B;padding:28px;">暂无匹配部门</td></tr>` : rows.map(({ record: d, depth, hasChildren }) => {
            const cnt = S.staffs.filter(st => (st.deptId === d.id || (st.extraDeptIds || []).includes(d.id)) && st.status !== '已离职归档').length;
            return `<tr><td><div style="display:flex;align-items:center;gap:6px;padding-left:${depth * 20}px;">${hasChildren ? `<button type="button" class="ant-btn ant-btn-text ant-btn-sm" style="width:20px;height:20px;padding:0;" data-dept-toggle="${d.id}">${ui.collapsed.has(d.id) ? '▸' : '▾'}</button>` : `<span style="display:inline-block;width:20px;"></span>`}<strong>${d.name}</strong></div></td><td class="mono">${d.code}</td><td>${H.orgName(d.orgId)}</td><td>${d.leader || '—'}</td><td class="mono">${d.phone || '—'}</td><td>${cnt} 人</td><td>${window.STATUS_TAG(d.status)}</td><td><div class="table-actions"><button class="ant-btn ant-btn-link" data-dept-act="child" data-id="${d.id}">新增子部门</button><button class="ant-btn ant-btn-link" data-dept-act="detail" data-id="${d.id}">详情</button><button class="ant-btn ant-btn-link" data-dept-act="edit" data-id="${d.id}">编辑</button><button class="ant-btn ant-btn-link" data-dept-act="status" data-id="${d.id}">${d.status === '已启用' ? '停用' : '启用'}</button><button class="ant-btn ant-btn-link danger" data-dept-act="delete" data-id="${d.id}">删除</button></div></td></tr>`;
          }).join('')}
        </tbody></table><div class="table-footer"><span>共 ${rows.length} 个部门</span><span></span></div></div>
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
      fields: [{ key: 'orgId', label: '所属组织', type: 'selectObj', required: true, options: orgOpts }, { key: 'parentId', label: '上级部门', type: 'selectObj', options: parentDeptOpts(defaultOrgId) }, { key: 'name', label: '部门名称', required: true }, { key: 'code', label: '部门编码', required: true }, { key: 'leader', label: '部门负责人' }, { key: 'phone', label: '联系电话' }, { key: 'sortOrder', label: '排序号', defaultValue: '10' }, { key: 'status', label: '状态', type: 'select', options: ['已启用', '已停用'] }, { key: 'note', label: '备注', type: 'textarea' }],
      initialValues: editing ? { ...editing, parentId: editing.parentId || '' } : { orgId: defaultOrgId, parentId: parentDept?.id || '', status: '已启用' },
      onFieldChange: (k, val) => { if (k === 'orgId') { const s = document.getElementById('crud-f-parentId'); if (s) s.innerHTML = parentDeptOpts(val).map(o => `<option value="${o.value}">${o.label}</option>`).join(''); } },
      onSubmit: (v) => {
        if (S.depts.some(x => x.code.toLowerCase() === v.code.toLowerCase() && (!editing || x.id !== editing.id))) { window.showToast('部门编码已存在', true); return false; }
        if (editing) { Object.assign(editing, v, { parentId: v.parentId || null, sortOrder: Number(v.sortOrder) || 0, version: editing.version + 1 }); H.recordOpLog({ biz: 'IAM_DEPT', action: 'DEPT_UPDATE', summary: { id: editing.id, code: editing.code, name: editing.name } }); }
        else { const item = { id: `dept-${Date.now()}`, ...v, parentId: v.parentId || null, sortOrder: Number(v.sortOrder) || 0, version: 1 }; S.depts.push(item); H.recordOpLog({ biz: 'IAM_DEPT', action: 'DEPT_CREATE', summary: { id: item.id, code: item.code, name: item.name } }); }
        window.render(); window.showToast('保存成功');
      }
    });
  };
  const apply = () => { Object.assign(ui, { name: document.getElementById('dept-f-name').value.trim(), code: document.getElementById('dept-f-code').value.trim(), leader: document.getElementById('dept-f-leader').value.trim(), status: document.getElementById('dept-f-status').value }); window.render(); };
  document.getElementById('btn-dept-search')?.addEventListener('click', apply);
  document.getElementById('dept-f-status')?.addEventListener('change', apply);
  document.getElementById('btn-dept-reset')?.addEventListener('click', () => { Object.assign(ui, { name: '', code: '', leader: '', status: '' }); window.render(); });
  document.getElementById('btn-dept-create')?.addEventListener('click', () => openDeptModal(null, null));
  document.getElementById('dept-tbody')?.addEventListener('click', (e) => {
    const tog = e.target.closest('[data-dept-toggle]')?.getAttribute('data-dept-toggle');
    if (tog) { if (ui.collapsed.has(tog)) ui.collapsed.delete(tog); else ui.collapsed.add(tog); window.render(); return; }
    const btn = e.target.closest('[data-dept-act]'); if (!btn) return;
    const act = btn.getAttribute('data-dept-act'), id = btn.getAttribute('data-id'), d = S.depts.find(x => x.id === id); if (!d) return;
    if (act === 'child') openDeptModal(null, d); else if (act === 'edit') openDeptModal(d, null);
    else if (act === 'detail') window.openDetailDrawer(`部门详情 · ${d.name}`, [['部门名称', d.name], ['部门编码', d.code], ['所属组织', H.orgName(d.orgId)], ['上级部门', d.parentId ? H.deptName(d.parentId) : '一级部门'], ['负责人', d.leader], ['电话', d.phone], ['状态', d.status], ['备注', d.note]]);
    else if (act === 'status') { const next = d.status === '已启用' ? '已停用' : '已启用'; H.openConfirmWithReason({ title: `${next === '已停用' ? '停用' : '启用'}部门 · ${d.name}`, description: `确认变更为「${next}」？`, onConfirm: (reason) => { d.status = next; H.recordOpLog({ biz: 'IAM_DEPT', action: 'DEPT_STATUS_CHANGE', summary: { id: d.id, status: next, reason } }); window.render(); window.showToast(`部门已${next}`); } }); }
    else if (act === 'delete') { if (S.depts.some(x => x.parentId === id) || S.positions.some(p => p.deptId === id) || S.staffs.some(st => st.deptId === id || (st.extraDeptIds || []).includes(id))) { window.showToast('存在子部门、岗位或关联职员，无法删除', true); return; } H.openConfirmWithReason({ title: `删除部门 · ${d.name}`, description: `确认删除部门「${d.name}」？`, onConfirm: (reason) => { S.depts = S.depts.filter(x => x.id !== id); H.recordOpLog({ biz: 'IAM_DEPT', action: 'DEPT_DELETE', summary: { id, name: d.name, reason } }); window.render(); window.showToast('已删除'); } }); }
  });
};

// ============================================================================
// 4. 岗位管理 (/iam/positions)
// ============================================================================
window.selectPosTree = function (key) { window.DIR_STORE.ui.positions.treeKey = key; window.render(); };

window.renderPositionsPage = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.positions;
  const orgSet = ui.treeKey.startsWith('org:') ? H.descendantOrgIds(ui.treeKey.slice(4)) : null;
  const deptSet = ui.treeKey.startsWith('dept:') ? H.descendantDeptIds(ui.treeKey.slice(5)) : null;
  const filtered = S.positions.filter(p => (!orgSet || orgSet.has(p.orgId)) && (!deptSet || deptSet.has(p.deptId)) && (!ui.name || p.name.toLowerCase().includes(ui.name.toLowerCase())) && (!ui.code || p.code.toLowerCase().includes(ui.code.toLowerCase())) && (!ui.series || p.series === ui.series) && (!ui.rank || p.rank === ui.rank) && (!ui.status || p.status === ui.status));
  const treeHtml = H.renderOrgDeptSidebar({ treeKey: ui.treeKey, allLabel: '全部岗位', onSelectName: 'selectPosTree', countFn: (kind, id) => kind === 'all' ? S.positions.length : kind === 'org' ? S.positions.filter(p => H.descendantOrgIds(id).has(p.orgId)).length : S.positions.filter(p => H.descendantDeptIds(id).has(p.deptId)).length });
  const allRanks = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9', 'M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9'];
  return `
    <div class="page-header-row"><h2 class="page-header-title">岗位管理</h2><button class="ant-btn ant-btn-primary" id="btn-pos-create">+ 新增岗位</button></div>
    <div class="dir-split">${treeHtml}<div class="dir-main-pane">
      <div class="filter-bar"><div class="filter-group">
        <input class="ant-input" id="pos-f-name" style="width:135px;" placeholder="岗位名称" value="${ui.name.replace(/"/g, '&quot;')}" />
        <input class="ant-input" id="pos-f-code" style="width:125px;" placeholder="岗位编码" value="${ui.code.replace(/"/g, '&quot;')}" />
        <select class="ant-select" id="pos-f-series"><option value="">全部序列</option><option value="基本序列" ${ui.series === '基本序列' ? 'selected' : ''}>基本序列 (P1-P9)</option><option value="管理序列" ${ui.series === '管理序列' ? 'selected' : ''}>管理序列 (M1-M9)</option></select>
        <select class="ant-select" id="pos-f-rank"><option value="">全部职级</option>${allRanks.map(r => `<option value="${r}" ${ui.rank === r ? 'selected' : ''}>${r}</option>`).join('')}</select>
        <select class="ant-select" id="pos-f-status"><option value="">全部状态</option><option value="已启用" ${ui.status === '已启用' ? 'selected' : ''}>已启用</option><option value="已停用" ${ui.status === '已停用' ? 'selected' : ''}>已停用</option></select>
        <button class="ant-btn ant-btn-primary" id="btn-pos-search">查询</button><button class="ant-btn" id="btn-pos-reset">重置</button>
      </div></div>
      <div class="ant-table-wrap"><table class="ant-table"><thead><tr><th>岗位名称</th><th>岗位编码</th><th>所属组织</th><th>所属部门</th><th>岗位序列</th><th>职级</th><th>在岗职员</th><th>状态</th><th>操作</th></tr></thead><tbody id="pos-tbody">
        ${filtered.length === 0 ? `<tr><td colspan="9" style="text-align:center;color:#64748B;padding:28px;">暂无匹配岗位</td></tr>` : filtered.map(p => {
          const cnt = S.staffs.filter(st => (st.positionId === p.id || (st.extraPositionIds || []).includes(p.id)) && st.status !== '已离职归档').length;
          return `<tr><td><strong>${p.name}</strong></td><td class="mono">${p.code}</td><td>${H.orgName(p.orgId)}</td><td>${H.deptName(p.deptId)}</td><td>${p.series}</td><td><span class="ant-tag ant-tag-processing">${p.rank}</span></td><td>${cnt} 人</td><td>${window.STATUS_TAG(p.status)}</td><td><div class="table-actions"><button class="ant-btn ant-btn-link" data-pos-act="detail" data-id="${p.id}">详情</button><button class="ant-btn ant-btn-link" data-pos-act="edit" data-id="${p.id}">编辑</button><button class="ant-btn ant-btn-link" data-pos-act="status" data-id="${p.id}">${p.status === '已启用' ? '停用' : '启用'}</button><button class="ant-btn ant-btn-link danger" data-pos-act="delete" data-id="${p.id}">删除</button></div></td></tr>`;
        }).join('')}
      </tbody></table><div class="table-footer"><span>共 ${filtered.length} 个岗位</span><span></span></div></div>
    </div></div>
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
      fields: [{ key: 'orgId', label: '所属组织', type: 'selectObj', required: true, options: orgOpts }, { key: 'deptId', label: '所属部门', type: 'selectObj', required: true, options: deptOpts(defaultOrgId) }, { key: 'name', label: '岗位名称', required: true }, { key: 'code', label: '岗位编码', required: true }, { key: 'series', label: '岗位序列', type: 'select', required: true, options: ['基本序列', '管理序列'] }, { key: 'rank', label: '职级', type: 'selectObj', required: true, options: H.rankOptions(editing?.series || '基本序列') }, { key: 'sortOrder', label: '排序号', defaultValue: '10' }, { key: 'status', label: '状态', type: 'select', options: ['已启用', '已停用'] }, { key: 'note', label: '岗位说明', type: 'textarea' }],
      initialValues: editing ? { ...editing } : { orgId: defaultOrgId, deptId: selDept?.id || deptOpts(defaultOrgId)[0]?.value || '', series: '基本序列', rank: 'P6', status: '已启用' },
      onFieldChange: (k, val) => {
        if (k === 'orgId') { const s = document.getElementById('crud-f-deptId'); if (s) s.innerHTML = deptOpts(val).map(o => `<option value="${o.value}">${o.label}</option>`).join(''); }
        if (k === 'series') { const s = document.getElementById('crud-f-rank'); if (s) s.innerHTML = H.rankOptions(val).map(o => `<option value="${o.value}">${o.label}</option>`).join(''); }
      },
      onSubmit: (v) => {
        if (S.positions.some(x => x.code.toLowerCase() === v.code.toLowerCase() && (!editing || x.id !== editing.id))) { window.showToast('岗位编码已存在', true); return false; }
        if (editing) { Object.assign(editing, v, { sortOrder: Number(v.sortOrder) || 0, version: editing.version + 1 }); H.recordOpLog({ biz: 'IAM_POSITION', action: 'POSITION_UPDATE', summary: { id: editing.id, code: editing.code, name: editing.name } }); }
        else { const item = { id: `pos-${Date.now()}`, ...v, sortOrder: Number(v.sortOrder) || 0, version: 1 }; S.positions.push(item); H.recordOpLog({ biz: 'IAM_POSITION', action: 'POSITION_CREATE', summary: { id: item.id, code: item.code, name: item.name, series: item.series, rank: item.rank } }); }
        window.render(); window.showToast('保存成功');
      }
    });
  };
  const apply = () => { Object.assign(ui, { name: document.getElementById('pos-f-name').value.trim(), code: document.getElementById('pos-f-code').value.trim(), series: document.getElementById('pos-f-series').value, rank: document.getElementById('pos-f-rank').value, status: document.getElementById('pos-f-status').value }); window.render(); };
  document.getElementById('btn-pos-search')?.addEventListener('click', apply);
  ['pos-f-series', 'pos-f-rank', 'pos-f-status'].forEach(id => document.getElementById(id)?.addEventListener('change', apply));
  document.getElementById('btn-pos-reset')?.addEventListener('click', () => { Object.assign(ui, { name: '', code: '', series: '', rank: '', status: '' }); window.render(); });
  document.getElementById('btn-pos-create')?.addEventListener('click', () => openPosModal(null));
  document.getElementById('pos-tbody')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pos-act]'); if (!btn) return;
    const act = btn.getAttribute('data-pos-act'), id = btn.getAttribute('data-id'), p = S.positions.find(x => x.id === id); if (!p) return;
    const activeCnt = S.staffs.filter(st => (st.positionId === id || (st.extraPositionIds || []).includes(id)) && st.status !== '已离职归档').length;
    if (act === 'edit') openPosModal(p);
    else if (act === 'detail') window.openDetailDrawer(`岗位详情 · ${p.name}`, [['岗位名称', p.name], ['岗位编码', p.code], ['所属组织', H.orgName(p.orgId)], ['所属部门', H.deptName(p.deptId)], ['序列 / 职级', `${p.series} · ${p.rank}`], ['在岗职员数', `${activeCnt} 人`], ['状态', p.status], ['说明', p.note]]);
    else if (act === 'status') {
      const next = p.status === '已启用' ? '已停用' : '已启用';
      if (next === '已停用' && activeCnt > 0) { window.showToast(`无法停用：当前仍有 ${activeCnt} 名在岗职员绑定此岗位`, true); return; }
      H.openConfirmWithReason({ title: `${next === '已停用' ? '停用' : '启用'}岗位 · ${p.name}`, description: `确认变更为「${next}」？`, onConfirm: (reason) => { p.status = next; H.recordOpLog({ biz: 'IAM_POSITION', action: 'POSITION_STATUS_CHANGE', summary: { id: p.id, status: next, reason } }); window.render(); window.showToast(`岗位已${next}`); } });
    } else if (act === 'delete') {
      if (activeCnt > 0) { window.showToast(`无法删除：仍有 ${activeCnt} 名在岗职员`, true); return; }
      H.openConfirmWithReason({ title: `删除岗位 · ${p.name}`, description: `确认删除岗位「${p.name}」？`, onConfirm: (reason) => { S.positions = S.positions.filter(x => x.id !== id); H.recordOpLog({ biz: 'IAM_POSITION', action: 'POSITION_DELETE', summary: { id, name: p.name, reason } }); window.render(); window.showToast('已删除'); } });
    }
  });
};

// ============================================================================
// 5. 职员管理 (/iam/staffs) — 经历 List 均含「备注」+ 角色绑定入口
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
  const treeHtml = H.renderOrgDeptSidebar({ treeKey: ui.treeKey, allLabel: '全部职员', onSelectName: 'selectStaffTree', countFn: (kind, id) => kind === 'all' ? S.staffs.length : kind === 'org' ? S.staffs.filter(st => H.descendantOrgIds(id).has(st.orgId)).length : S.staffs.filter(st => { const ds = H.descendantDeptIds(id); return ds.has(st.deptId) || (st.extraDeptIds || []).some(x => ds.has(x)); }).length });
  const visRoles = (window.RBAC_STORE?.roles || []).filter(r => window.RBAC_HELPERS.isRoleVisible(r));

  return `
    <div class="page-header-row"><h2 class="page-header-title">职员管理</h2><div style="display:flex;gap:8px;"><button class="ant-btn" id="btn-emp-rule">⚙ 工号规则（下个：${H.previewEmpNo()}）</button><button class="ant-btn ant-btn-primary" id="btn-staff-create">+ 新增职员</button></div></div>
    <div class="dir-split">${treeHtml}<div class="dir-main-pane">
      <div class="filter-bar"><div class="filter-group">
        <input class="ant-input" id="stf-f-empNo" style="width:120px;" placeholder="工号" value="${ui.empNo.replace(/"/g, '&quot;')}" />
        <input class="ant-input" id="stf-f-name" style="width:105px;" placeholder="职员姓名" value="${ui.realName.replace(/"/g, '&quot;')}" />
        <input class="ant-input" id="stf-f-mobile" style="width:130px;" placeholder="手机号" value="${ui.mobile.replace(/"/g, '&quot;')}" />
        <select class="ant-select" id="stf-f-pos"><option value="">全部岗位</option>${S.positions.map(p => `<option value="${p.id}" ${ui.positionId === p.id ? 'selected' : ''}>${p.name}</option>`).join('')}</select>
        <select class="ant-select" id="stf-f-role"><option value="">全部角色</option>${visRoles.map(r => `<option value="${r.code}" ${ui.role === r.code ? 'selected' : ''}>${r.name}</option>`).join('')}</select>
        <select class="ant-select" id="stf-f-status"><option value="">全部状态</option>${['在职', '已停用', '已离职归档'].map(s => `<option value="${s}" ${ui.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select>
        <button class="ant-btn ant-btn-primary" id="btn-stf-search">查询</button><button class="ant-btn" id="btn-stf-reset">重置</button>
      </div></div>
      <div class="ant-table-wrap"><table class="ant-table"><thead><tr><th>职员 / 账号</th><th>工号</th><th>性别</th><th>手机 / 邮箱</th><th>组织 / 部门</th><th>岗位</th><th>角色</th><th>状态</th><th>操作</th></tr></thead><tbody id="stf-tbody">
        ${filtered.length === 0 ? `<tr><td colspan="9" style="text-align:center;color:#64748B;padding:28px;">暂无匹配职员</td></tr>` : filtered.map(st => {
          const u = H.userById(st.userId) || {};
          const av = u.avatarUrl ? `<img src="${u.avatarUrl}" style="width:32px;height:32px;border-radius:50%;object-fit:cover;flex-shrink:0;" />` : `<span style="width:32px;height:32px;border-radius:50%;background:#EAF0FD;color:#315ACB;display:inline-flex;align-items:center;justify-content:center;font-weight:600;font-size:13px;flex-shrink:0;">${st.realName.slice(0, 1)}</span>`;
          const visibleStaffRoles = (st.roles || []).filter(c => { const r = window.RBAC_HELPERS?.roleByCode(c); return !r || window.RBAC_HELPERS.isRoleVisible(r); });
          return `<tr>
            <td><div style="display:flex;align-items:center;gap:10px;">${av}<div><div style="font-weight:600;">${st.realName}</div><div class="mono" style="color:#64748B;">${u.username || st.userId}</div></div></div></td>
            <td class="mono">${st.empNo}</td><td>${H.genderText(u.gender)}</td>
            <td><div class="mono">${u.mobile || '—'}</div><div class="mono" style="color:#64748B;">${u.email || '—'}</div></td>
            <td><div>${H.orgName(st.orgId)}</div><div style="font-size:12px;color:#64748B;">主：${H.deptName(st.deptId)}${(st.extraDeptIds || []).length ? ` · 兼：${st.extraDeptIds.map(id => H.deptName(id)).join('、')}` : ''}</div></td>
            <td><div>${H.posName(st.positionId)}</div>${(st.extraPositionIds || []).length ? `<div style="font-size:12px;color:#64748B;">兼：${st.extraPositionIds.map(id => H.posName(id)).join('、')}</div>` : ''}</td>
            <td>${visibleStaffRoles.map(code => `<span class="ant-tag ant-tag-processing" style="margin:1px;">${H.roleName(code)}</span>`).join('') || '未分配'}</td>
            <td>${window.STATUS_TAG(st.status)}</td>
            <td><div class="table-actions">
              <button class="ant-btn ant-btn-link" data-stf-act="detail" data-id="${st.id}">详情</button>
              <button class="ant-btn ant-btn-link" data-stf-act="edit" data-id="${st.id}">编辑</button>
              <button class="ant-btn ant-btn-link" data-stf-act="bindRole" data-id="${st.id}">角色绑定</button>
              ${st.status !== '已离职归档' ? `<button class="ant-btn ant-btn-link" data-stf-act="status" data-id="${st.id}">${st.status === '在职' ? '停用' : '启用'}</button><button class="ant-btn ant-btn-link danger" data-stf-act="archive" data-id="${st.id}">归档</button>` : ''}
            </div></td>
          </tr>`;
        }).join('')}
      </tbody></table><div class="table-footer"><span>共 ${filtered.length} 名职员</span><span></span></div></div>
    </div></div>
  `;
};

window.wireStaffsHandlers = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.staffs;
  document.getElementById('btn-emp-rule')?.addEventListener('click', () => {
    const r = S.empNoRule;
    window.openRichModal({ title: '工号规则设置', fields: [{ key: 'prefixRule', label: '前缀规则', required: true }, { key: 'sequenceDigits', label: '流水号位数（1–16）', required: true }, { key: 'nextSeq', label: '下一流水号', required: true }], initialValues: { prefixRule: r.prefixRule, sequenceDigits: String(r.sequenceDigits), nextSeq: String(r.nextSeq) }, onSubmit: (v) => { r.prefixRule = v.prefixRule; r.sequenceDigits = Math.max(1, Math.min(16, Number(v.sequenceDigits) || 4)); r.nextSeq = Math.max(1, Number(v.nextSeq) || 1); H.recordOpLog({ biz: 'IAM_STAFF', action: 'EMP_RULE_UPDATE', summary: { ...r } }); window.render(); window.showToast(`规则已保存，下一个：${H.previewEmpNo()}`); } });
  });

  const openRoleBindModal = (st) => {
    const visRoles = window.RBAC_STORE.roles.filter(r => window.RBAC_HELPERS.isRoleVisible(r) && r.status === '已启用');
    window.openRichModal({
      title: `角色绑定 · ${st.realName} (${st.empNo})`,
      fields: [
        { key: 'roles', label: '选择角色（仅展示当前租户已开通应用及自定义角色）', type: 'checkboxes', options: visRoles.map(r => ({ value: r.code, label: `${r.name} · [${window.RBAC_HELPERS.appName(r.appCode)}]` })) },
        { key: 'reason', label: '变更原因', type: 'textarea', required: true, placeholder: '请输入本次角色授权或回收原因...' }
      ],
      initialValues: { roles: st.roles || [], reason: '' },
      onSubmit: (v) => {
        const chosen = v.roles || [];
        for (const c of chosen) {
          const r = window.RBAC_HELPERS.roleByCode(c);
          const conflict = (r?.mutexCodes || []).find(mc => chosen.includes(mc));
          if (conflict) { window.showToast(`互斥冲突：「${r.name}」与「${H.roleName(conflict)}」不可同时绑定`, true); return false; }
        }
        const before = [...(st.roles || [])];
        st.roles = chosen;
        H.recordOpLog({ biz: 'IAM_RBAC', action: 'STAFF_ROLE_BIND', summary: { staffId: st.id, staffName: st.realName, before, after: chosen, reason: v.reason } });
        window.render(); window.showToast('角色绑定已更新');
      }
    });
  };

  const openStaffModal = (editing) => {
    const selDept = ui.treeKey.startsWith('dept:') ? S.depts.find(d => d.id === ui.treeKey.slice(5)) : null;
    const defaultOrgId = editing?.orgId || selDept?.orgId || (ui.treeKey.startsWith('org:') ? ui.treeKey.slice(4) : S.orgs[0]?.id || '');
    const userOpts = S.users.map(u => ({ value: u.id, label: `${u.username} · ${u.displayName} (${u.mobile})` }));
    const orgOpts = S.orgs.map(o => ({ value: o.id, label: `${o.name} (${o.code})` }));
    const deptOpts = (orgId) => S.depts.filter(d => d.orgId === orgId).map(d => ({ value: d.id, label: `${d.name} (${d.code})` }));
    const allDeptCheckOpts = S.depts.map(d => ({ value: d.id, label: `${d.name} (${H.orgName(d.orgId)})` }));
    const allPosOpts = S.positions.filter(p => p.status === '已启用').map(p => ({ value: p.id, label: `${p.name} [${p.rank}] (${H.deptName(p.deptId)})` }));
    const defaultDeptId = editing?.deptId || selDept?.id || deptOpts(defaultOrgId)[0]?.value || '';

    window.openRichModal({
      title: editing ? `编辑职员 · ${editing.realName}` : '新增职员',
      fields: [
        { key: 'userId', label: '关联用户账号 (User)', type: 'selectObj', required: true, options: userOpts },
        { key: 'realName', label: '职员姓名', required: true },
        { key: 'empNo', label: '工号', required: true },
        { key: 'joinDate', label: '入职日期', defaultValue: '2026-12-11' },
        { key: 'leaveDate', label: '离职日期', placeholder: '在职留空' },
        { key: 'orgId', label: '所属组织', type: 'selectObj', required: true, options: orgOpts },
        { key: 'deptId', label: '主部门', type: 'selectObj', required: true, options: deptOpts(defaultOrgId) },
        { key: 'positionId', label: '主岗位', type: 'selectObj', options: [{ value: '', label: '暂不分配' }, ...allPosOpts] },
        { key: 'status', label: '职员状态', type: 'select', options: ['在职', '已停用', '已离职归档'] },
        { key: 'extraDeptIds', label: '兼职部门（可多选）', type: 'checkboxes', options: allDeptCheckOpts },
        { key: 'extraPositionIds', label: '兼职岗位（可多选）', type: 'checkboxes', options: allPosOpts },
        { key: 'workExperiences', label: '就业经历（每条含备注与多附件）', type: 'list', withAttachments: true, itemFields: [
          { key: 'period', label: '起止时间', placeholder: '2022.01 - 2024.06' },
          { key: 'company', label: '公司名称', placeholder: '公司全称' },
          { key: 'title', label: '职位', placeholder: '如 高级工程师' },
          { key: 'duty', label: '主要职责', placeholder: '核心工作内容' },
          { key: 'note', label: '备注', placeholder: '背调 / 交接 / 补充说明' }
        ]},
        { key: 'educationExperiences', label: '学习经历（每条含备注与多附件）', type: 'list', withAttachments: true, itemFields: [
          { key: 'period', label: '起止时间', placeholder: '2016.09 - 2020.06' },
          { key: 'school', label: '院校名称', placeholder: '学校名称' },
          { key: 'major', label: '专业', placeholder: '专业名称' },
          { key: 'degree', label: '学历', placeholder: '本科 / 硕士' },
          { key: 'note', label: '备注', placeholder: '学信网核验 / 荣誉说明' }
        ]},
        { key: 'bio', label: '个人介绍', type: 'textarea' },
        { key: 'resumes', label: '个人简历与证明附件（支持多个）', type: 'multiFile' },
        { key: 'note', label: '备注', type: 'textarea' }
      ],
      initialValues: editing ? { ...editing } : { userId: S.users[S.users.length - 1]?.id || '', realName: '', empNo: H.previewEmpNo(), orgId: defaultOrgId, deptId: defaultDeptId, positionId: '', extraDeptIds: [], extraPositionIds: [], leaveDate: '', status: '在职', workExperiences: [], educationExperiences: [], bio: '', resumes: [] },
      onFieldChange: (k, val) => { if (k === 'orgId') { const s = document.getElementById('crud-f-deptId'); if (s) s.innerHTML = deptOpts(val).map(o => `<option value="${o.value}">${o.label}</option>`).join(''); } },
      onSubmit: (v) => {
        const extraDeptIds = (v.extraDeptIds || []).filter(id => id !== v.deptId);
        const extraPositionIds = (v.extraPositionIds || []).filter(id => id !== v.positionId);
        if (editing) {
          Object.assign(editing, v, { extraDeptIds, extraPositionIds });
          H.recordOpLog({ biz: 'IAM_STAFF', action: 'STAFF_UPDATE', summary: { staffId: editing.id, empNo: editing.empNo, realName: editing.realName } });
          window.showToast('职员信息已更新');
        } else {
          const item = { id: `staff-${Date.now()}`, tenantId: window.RBAC_HELPERS.currentTenantCode(), ...v, roles: [], extraDeptIds, extraPositionIds };
          S.staffs.unshift(item);
          S.empNoRule.nextSeq += 1;
          H.recordOpLog({ biz: 'IAM_STAFF', action: 'STAFF_CREATE', summary: { staffId: item.id, userId: item.userId, empNo: item.empNo, realName: item.realName } });
          window.showToast(`职员 ${item.realName}（${item.empNo}）已创建`);
        }
        window.render();
      }
    });
  };

  const apply = () => { Object.assign(ui, { empNo: document.getElementById('stf-f-empNo').value.trim(), realName: document.getElementById('stf-f-name').value.trim(), mobile: document.getElementById('stf-f-mobile').value.trim(), positionId: document.getElementById('stf-f-pos').value, role: document.getElementById('stf-f-role').value, status: document.getElementById('stf-f-status').value }); window.render(); };
  document.getElementById('btn-stf-search')?.addEventListener('click', apply);
  ['stf-f-pos', 'stf-f-role', 'stf-f-status'].forEach(id => document.getElementById(id)?.addEventListener('change', apply));
  document.getElementById('btn-stf-reset')?.addEventListener('click', () => { Object.assign(ui, { empNo: '', realName: '', mobile: '', positionId: '', role: '', status: '' }); window.render(); });
  document.getElementById('btn-staff-create')?.addEventListener('click', () => openStaffModal(null));
  document.getElementById('stf-tbody')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-stf-act]'); if (!btn) return;
    const act = btn.getAttribute('data-stf-act'), id = btn.getAttribute('data-id'), st = S.staffs.find(x => x.id === id); if (!st) return;
    const u = H.userById(st.userId) || {};
    if (act === 'edit') openStaffModal(st);
    else if (act === 'bindRole') openRoleBindModal(st);
    else if (act === 'detail') {
      window.openDetailDrawer(`职员档案 · ${st.realName}`, [
        ['职员 ID', st.id], ['关联用户', `${st.userId} (${u.username || '—'})`], ['工号', st.empNo], ['职员姓名', st.realName],
        ['性别 / 手机 / 邮箱', `${H.genderText(u.gender)} · ${u.mobile || '—'} · ${u.email || '—'}`],
        ['所属组织 / 部门', `${H.orgName(st.orgId)} / 主:${H.deptName(st.deptId)}${(st.extraDeptIds || []).length ? ` · 兼:${st.extraDeptIds.map(x => H.deptName(x)).join('、')}` : ''}`],
        ['岗位', `主:${H.posName(st.positionId)}${(st.extraPositionIds || []).length ? ` · 兼:${st.extraPositionIds.map(x => H.posName(x)).join('、')}` : ''}`],
        ['绑定角色', (st.roles || []).map(c => H.roleName(c)).join('、') || '未分配'],
        ['入职 / 离职日期', `${st.joinDate || '—'} ~ ${st.leaveDate || '在职'}`],
        ['就业经历', (st.workExperiences || []).map(w => `${w.period} | ${w.company} · ${w.title}（${w.duty || ''}）${w.note ? ` [备注:${w.note}]` : ''}${(w.attachments || []).length ? ` [附件:${w.attachments.map(a => a.name).join(',')}]` : ''}`).join('\n') || '—'],
        ['学习经历', (st.educationExperiences || []).map(ed => `${ed.period} | ${ed.school} · ${ed.major}(${ed.degree})${ed.note ? ` [备注:${ed.note}]` : ''}${(ed.attachments || []).length ? ` [附件:${ed.attachments.map(a => a.name).join(',')}]` : ''}`).join('\n') || '—'],
        ['个人介绍', st.bio || '—'], ['个人简历附件', (st.resumes || []).map(f => f.name).join('、') || '未上传'], ['备注', st.note || '—']
      ]);
    } else if (act === 'status') {
      const next = st.status === '在职' ? '已停用' : '在职';
      H.openConfirmWithReason({ title: `${next === '已停用' ? '停用' : '启用'}职员 · ${st.realName}`, description: `确认将「${st.realName}」变更为「${next}」？`, onConfirm: (reason) => { const before = st.status; st.status = next; H.recordOpLog({ biz: 'IAM_STAFF', action: 'STAFF_STATUS_CHANGE', summary: { staffId: st.id, realName: st.realName, before, after: next, reason } }); window.render(); window.showToast(`职员已${next}`); } });
    } else if (act === 'archive') {
      window.openRichModal({
        title: `离职归档职员 · ${st.realName}`,
        fields: [{ key: '_tip', label: '操作确认', type: 'readonly', defaultValue: `确认将职员「${st.realName} (${st.empNo})」设为离职归档？` }, { key: 'leaveDate', label: '离职日期', required: true, defaultValue: new Date().toISOString().slice(0, 10) }, { key: 'reason', label: '离职 / 归档原因', type: 'textarea', required: true }],
        initialValues: { _tip: `确认将职员「${st.realName} (${st.empNo})」设为离职归档？`, leaveDate: st.leaveDate || new Date().toISOString().slice(0, 10), reason: '' },
        onSubmit: (v) => { st.status = '已离职归档'; st.leaveDate = v.leaveDate; H.recordOpLog({ biz: 'IAM_STAFF', action: 'STAFF_ARCHIVE', summary: { staffId: st.id, realName: st.realName, leaveDate: v.leaveDate, reason: v.reason } }); window.render(); window.showToast('职员已离职归档'); }
      });
    }
  });
};

// ============================================================================
// 6. 用户管理 (/iam/users) — 按国家聚合「国籍+身份证+护照+驾照+备注+照片」List
// ============================================================================
window.renderUsersPage = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.users;
  const filtered = S.users.filter(u =>
    (!ui.username || u.username.toLowerCase().includes(ui.username.toLowerCase())) &&
    (!ui.displayName || u.displayName.toLowerCase().includes(ui.displayName.toLowerCase())) &&
    (!ui.mobile || (u.mobile || '').toLowerCase().includes(ui.mobile.toLowerCase())) &&
    (!ui.email || (u.email || '').toLowerCase().includes(ui.email.toLowerCase())) &&
    (!ui.country || (u.identityDocs || []).some(d => (d.country || '').toLowerCase().includes(ui.country.toLowerCase()))) &&
    (!ui.accountStatus || u.accountStatus === ui.accountStatus)
  );
  return `
    <div class="page-header-row"><h2 class="page-header-title">用户管理</h2><button class="ant-btn ant-btn-primary" id="btn-user-create">+ 新增用户</button></div>
    <div class="filter-bar"><div class="filter-group">
      <input class="ant-input" id="u-f-username" style="width:125px;" placeholder="登录账号" value="${ui.username.replace(/"/g, '&quot;')}" />
      <input class="ant-input" id="u-f-display" style="width:115px;" placeholder="显示名称" value="${ui.displayName.replace(/"/g, '&quot;')}" />
      <input class="ant-input" id="u-f-mobile" style="width:130px;" placeholder="手机号" value="${ui.mobile.replace(/"/g, '&quot;')}" />
      <input class="ant-input" id="u-f-email" style="width:140px;" placeholder="邮箱" value="${ui.email.replace(/"/g, '&quot;')}" />
      <input class="ant-input" id="u-f-country" style="width:100px;" placeholder="国籍" value="${ui.country.replace(/"/g, '&quot;')}" />
      <select class="ant-select" id="u-f-status"><option value="">全部状态</option>${['正常', '已锁定', '已停用'].map(s => `<option value="${s}" ${ui.accountStatus === s ? 'selected' : ''}>${s}</option>`).join('')}</select>
      <button class="ant-btn ant-btn-primary" id="btn-u-search">查询</button><button class="ant-btn" id="btn-u-reset">重置</button>
    </div></div>
    <div class="ant-table-wrap"><table class="ant-table"><thead><tr><th>头像 / 显示名</th><th>登录账号</th><th>性别 / 民族</th><th>手机号 / 邮箱</th><th>国籍与法定证件（按国别关联）</th><th>银行卡</th><th>状态</th><th>操作</th></tr></thead><tbody id="u-tbody">
      ${filtered.length === 0 ? `<tr><td colspan="8" style="text-align:center;color:#64748B;padding:28px;">暂无匹配用户</td></tr>` : filtered.map(u => {
        const av = u.avatarUrl ? `<img src="${u.avatarUrl}" style="width:30px;height:30px;border-radius:50%;object-fit:cover;" />` : `<span style="width:30px;height:30px;border-radius:50%;background:#EAF0FD;color:#315ACB;display:inline-flex;align-items:center;justify-content:center;font-weight:600;font-size:12px;">${u.displayName.slice(0, 1)}</span>`;
        const docsSummary = (u.identityDocs || []).map(d => `<span class="ant-tag ant-tag-processing" style="margin:1px;">${d.country}（证${d.idCardNo ? '✓' : '—'} 护${d.passportNo ? '✓' : '—'} 驾${d.driverLicenseNo ? '✓' : '—'}）</span>`).join('') || '—';
        return `<tr>
          <td><div style="display:flex;align-items:center;gap:8px;">${av}<strong>${u.displayName}</strong></div></td>
          <td class="mono">${u.username}</td><td>${H.genderText(u.gender)} · ${u.ethnicity || '—'}</td>
          <td><div class="mono">${u.mobile || '—'}</div><div class="mono" style="color:#64748B;">${u.email || '—'}</div></td>
          <td>${docsSummary}</td><td>${(u.bankCards || []).length} 张</td><td>${window.STATUS_TAG(u.accountStatus)}</td>
          <td><div class="table-actions"><button class="ant-btn ant-btn-link" data-u-act="detail" data-id="${u.id}">详情</button><button class="ant-btn ant-btn-link" data-u-act="edit" data-id="${u.id}">编辑</button><button class="ant-btn ant-btn-link" data-u-act="status" data-id="${u.id}">${u.accountStatus === '正常' ? '停用' : '启用'}</button></div></td>
        </tr>`;
      }).join('')}
    </tbody></table><div class="table-footer"><span>共 ${filtered.length} 个全局用户</span><span>按国家/地区聚合身份证、护照、驾照与证件照片，防跨国信息错配</span></div></div>
  `;
};

window.wireUsersHandlers = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.users;
  const openUserModal = (editing) => window.openRichModal({
    title: editing ? `编辑用户 · ${editing.username}` : '新增用户',
    fields: [
      { key: 'avatarUrl', label: '头像', type: 'avatar' },
      { key: 'username', label: '登录账号', required: true },
      { key: 'displayName', label: '显示名称', required: true },
      { key: 'gender', label: '性别', type: 'selectObj', options: [{ value: 'MALE', label: '男' }, { value: 'FEMALE', label: '女' }, { value: 'UNDISCLOSED', label: '保密' }] },
      { key: 'mobile', label: '手机号', required: true },
      { key: 'email', label: '邮箱', required: true },
      { key: 'ethnicity', label: '民族', defaultValue: '汉族' },
      { key: 'race', label: '种族', defaultValue: '亚裔' },
      { key: 'accountStatus', label: '账号状态', type: 'select', options: ['正常', '已锁定', '已停用'] },
      { key: 'identityDocs', label: '国籍与法定证件列表（按国家关联：身份证 + 护照 + 驾照 + 备注 + 多张证件照）', type: 'list', withAttachments: true, itemFields: [
        { key: 'country', label: '国籍 / 签发国', placeholder: '如 中国 / 新加坡' },
        { key: 'primary', label: '国籍性质', placeholder: '主国籍 / 第二国籍' },
        { key: 'idCardNo', label: '身份证 / 国民号', placeholder: '居民身份证号' },
        { key: 'passportNo', label: '护照号', placeholder: '护照号码' },
        { key: 'driverLicenseNo', label: '驾照号及车型', placeholder: '如 3101... (C1)' },
        { key: 'expireAt', label: '证件有效期', placeholder: '2035-01-01' },
        { key: 'note', label: '备注', placeholder: '核验状态 / 补充说明' }
      ]},
      { key: 'bankCards', label: '银行卡列表（每条含备注与卡面照片）', type: 'list', withAttachments: true, itemFields: [
        { key: 'bankName', label: '开户行', placeholder: '如 招商银行上海张江支行' },
        { key: 'cardNo', label: '银行卡号', placeholder: '6225...' },
        { key: 'usage', label: '用途', placeholder: '工资卡 / 报销卡' },
        { key: 'note', label: '备注', placeholder: '发薪 / 报销说明' }
      ]}
    ],
    initialValues: editing ? { ...editing } : { avatarUrl: '', gender: 'MALE', ethnicity: '汉族', race: '亚裔', accountStatus: '正常', identityDocs: [{ country: '中国', primary: '主国籍', idCardNo: '', passportNo: '', driverLicenseNo: '', expireAt: '', note: '', attachments: [] }], bankCards: [] },
    onSubmit: (v) => {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) { window.showToast('请输入有效邮箱', true); return false; }
      if (S.users.some(x => x.username.toLowerCase() === v.username.toLowerCase() && (!editing || x.id !== editing.id))) { window.showToast('登录账号已存在', true); return false; }
      if (editing) { Object.assign(editing, v); H.recordOpLog({ biz: 'IAM_USER', action: 'USER_UPDATE', summary: { userId: editing.id, username: editing.username } }); window.showToast('用户信息已更新'); }
      else { const item = { id: `usr-${Date.now()}`, ...v, boundTenants: [], createdAt: H.nowIso(), lastLoginAt: '—' }; S.users.unshift(item); H.recordOpLog({ biz: 'IAM_USER', action: 'USER_CREATE', summary: { userId: item.id, username: item.username } }); window.showToast('用户已创建'); }
      window.render();
    }
  });
  const apply = () => { Object.assign(ui, { username: document.getElementById('u-f-username').value.trim(), displayName: document.getElementById('u-f-display').value.trim(), mobile: document.getElementById('u-f-mobile').value.trim(), email: document.getElementById('u-f-email').value.trim(), country: document.getElementById('u-f-country').value.trim(), accountStatus: document.getElementById('u-f-status').value }); window.render(); };
  document.getElementById('btn-u-search')?.addEventListener('click', apply);
  document.getElementById('u-f-status')?.addEventListener('change', apply);
  document.getElementById('btn-u-reset')?.addEventListener('click', () => { Object.assign(ui, { username: '', displayName: '', mobile: '', email: '', country: '', accountStatus: '' }); window.render(); });
  document.getElementById('btn-user-create')?.addEventListener('click', () => openUserModal(null));
  document.getElementById('u-tbody')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-u-act]'); if (!btn) return;
    const act = btn.getAttribute('data-u-act'), id = btn.getAttribute('data-id'), u = S.users.find(x => x.id === id); if (!u) return;
    const fmtAtt = (arr) => (arr || []).length ? ` [照片/附件: ${arr.map(a => a.name).join(', ')}]` : '';
    if (act === 'edit') openUserModal(u);
    else if (act === 'detail') {
      const linked = S.staffs.filter(st => st.userId === u.id).map(st => `${st.tenantId}: ${st.realName} (${st.empNo})`).join('；') || '暂未入职';
      window.openDetailDrawer(`用户完整档案 · ${u.username}`, [
        ['用户 ID', u.id], ['登录账号', u.username], ['显示名称', u.displayName],
        ['性别 / 民族 / 种族', `${H.genderText(u.gender)} · ${u.ethnicity || '—'} · ${u.race || '—'}`],
        ['手机号 / 邮箱', `${u.mobile || '—'} / ${u.email || '—'}`],
        ['国籍与法定证件', (u.identityDocs || []).map(d => `[${d.country} · ${d.primary || ''}] 身份证:${d.idCardNo || '—'} | 护照:${d.passportNo || '—'} | 驾照:${d.driverLicenseNo || '—'} | 有效至:${d.expireAt || '—'}${d.note ? ` | 备注:${d.note}` : ''}${fmtAtt(d.attachments)}`).join('\n') || '—'],
        ['银行卡列表', (u.bankCards || []).map(b => `${b.bankName} · ${b.cardNo} [${b.usage || ''}]${b.note ? ` | 备注:${b.note}` : ''}${fmtAtt(b.attachments)}`).join('\n') || '—'],
        ['账号状态', u.accountStatus], ['关联职员', linked], ['创建时间', u.createdAt], ['最近登录', u.lastLoginAt]
      ]);
    } else if (act === 'status') {
      const next = u.accountStatus === '正常' ? '已停用' : '正常';
      H.openConfirmWithReason({ title: `${next === '已停用' ? '停用' : '启用'}用户 · ${u.username}`, description: `确认变更为「${next}」？`, onConfirm: (reason) => { u.accountStatus = next; H.recordOpLog({ biz: 'IAM_USER', action: 'USER_STATUS_CHANGE', summary: { userId: u.id, status: next, reason } }); window.render(); window.showToast(`用户已${next}`); } });
    }
  });
};

// ============================================================================
// 7. 操作日志 (/iam/operation-logs) — PG JSONB 扩展结构
// 列：id, timestamp, biz, tenantId, appCode, staffId, orgId, action, result, summary (JSONB)
// ============================================================================
window.renderOperationLogsPage = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.opLogs;
  const bizList = [...new Set(S.operationLogs.map(l => l.biz))];
  const appList = [...new Set(S.operationLogs.map(l => l.appCode))];
  const filtered = S.operationLogs.filter(l => {
    const jsonStr = JSON.stringify(l.summary || {}).toLowerCase();
    return (!ui.biz || l.biz === ui.biz) &&
      (!ui.tenantId || l.tenantId.toLowerCase().includes(ui.tenantId.toLowerCase())) &&
      (!ui.appCode || l.appCode === ui.appCode) &&
      (!ui.staffId || l.staffId.toLowerCase().includes(ui.staffId.toLowerCase())) &&
      (!ui.orgId || l.orgId === ui.orgId) &&
      (!ui.action || l.action.toLowerCase().includes(ui.action.toLowerCase())) &&
      (!ui.result || l.result === ui.result) &&
      (!ui.jsonQuery || jsonStr.includes(ui.jsonQuery.toLowerCase()));
  });

  return `
    <div class="page-header-row"><h2 class="page-header-title">操作日志</h2></div>
    <div class="filter-bar"><div class="filter-group">
      <select class="ant-select" id="oplog-f-biz"><option value="">全部业务 (biz)</option>${bizList.map(b => `<option value="${b}" ${ui.biz === b ? 'selected' : ''}>${b}</option>`).join('')}</select>
      <input class="ant-input" id="oplog-f-tenant" style="width:100px;" placeholder="租户" value="${ui.tenantId.replace(/"/g, '&quot;')}" />
      <select class="ant-select" id="oplog-f-app"><option value="">全部应用</option>${appList.map(a => `<option value="${a}" ${ui.appCode === a ? 'selected' : ''}>${a}</option>`).join('')}</select>
      <input class="ant-input" id="oplog-f-staff" style="width:115px;" placeholder="职员 staffId" value="${ui.staffId.replace(/"/g, '&quot;')}" />
      <select class="ant-select" id="oplog-f-org"><option value="">全部组织 (org)</option>${S.orgs.map(o => `<option value="${o.id}" ${ui.orgId === o.id ? 'selected' : ''}>${o.name}</option>`).join('')}</select>
      <input class="ant-input" id="oplog-f-action" style="width:140px;" placeholder="动作 (action)" value="${ui.action.replace(/"/g, '&quot;')}" />
      <select class="ant-select" id="oplog-f-res"><option value="">全部结果</option><option value="SUCCESS" ${ui.result === 'SUCCESS' ? 'selected' : ''}>SUCCESS</option><option value="FAILED" ${ui.result === 'FAILED' ? 'selected' : ''}>FAILED</option></select>
      <input class="ant-input" id="oplog-f-json" style="width:170px;" placeholder="JSONB 摘要检索" value="${ui.jsonQuery.replace(/"/g, '&quot;')}" />
      <button class="ant-btn ant-btn-primary" id="btn-oplog-search">查询</button>
      <button class="ant-btn" id="btn-oplog-reset">重置</button>
    </div></div>
    <div class="ant-table-wrap">
      <table class="ant-table">
        <thead><tr><th>id</th><th>时间戳 (timestamp)</th><th>业务 (biz)</th><th>租户</th><th>应用</th><th>职员 (staff)</th><th>组织 (org)</th><th>动作 (action)</th><th>结果</th><th>摘要 (JSONB)</th></tr></thead>
        <tbody id="oplog-tbody">
          ${filtered.length === 0 ? `<tr><td colspan="10" style="text-align:center;color:#64748B;padding:28px;">暂无操作日志</td></tr>` : filtered.map(l => {
            const rawJson = JSON.stringify(l.summary || {});
            const preview = rawJson.length > 52 ? rawJson.slice(0, 52) + '…' : rawJson;
            return `<tr>
              <td class="mono">${l.id}</td><td class="mono">${l.timestamp}</td><td class="mono">${l.biz}</td>
              <td class="mono">${l.tenantId}</td><td class="mono">${l.appCode}</td>
              <td><span class="mono">${l.staffId}</span> (${H.staffName(l.staffId)})</td>
              <td>${H.orgName(l.orgId)}</td><td class="mono">${l.action}</td><td>${window.STATUS_TAG(l.result)}</td>
              <td>
                <div style="display:flex;align-items:center;gap:6px;">
                  <code class="mono" style="color:#475569;">${preview.replace(/</g, '&lt;')}</code>
                  <button class="ant-btn ant-btn-link" data-oplog-detail="${l.id}">查看 JSONB</button>
                </div>
              </td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
      <div class="table-footer"><span>共 ${filtered.length} 条记录</span><span>PostgreSQL JSONB 扩展摘要字段，支持任意嵌套属性查询与 GIN 索引</span></div>
    </div>
  `;
};

window.wireOperationLogsHandlers = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.opLogs;
  const apply = () => {
    Object.assign(ui, {
      biz: document.getElementById('oplog-f-biz').value,
      tenantId: document.getElementById('oplog-f-tenant').value.trim(),
      appCode: document.getElementById('oplog-f-app').value,
      staffId: document.getElementById('oplog-f-staff').value.trim(),
      orgId: document.getElementById('oplog-f-org').value,
      action: document.getElementById('oplog-f-action').value.trim(),
      result: document.getElementById('oplog-f-res').value,
      jsonQuery: document.getElementById('oplog-f-json').value.trim()
    });
    window.render();
  };
  document.getElementById('btn-oplog-search')?.addEventListener('click', apply);
  ['oplog-f-biz', 'oplog-f-app', 'oplog-f-org', 'oplog-f-res'].forEach(id => document.getElementById(id)?.addEventListener('change', apply));
  document.getElementById('btn-oplog-reset')?.addEventListener('click', () => { Object.assign(ui, { biz: '', tenantId: '', appCode: '', staffId: '', orgId: '', action: '', result: '', jsonQuery: '' }); window.render(); });
  document.getElementById('oplog-tbody')?.addEventListener('click', (e) => {
    const id = e.target.closest('[data-oplog-detail]')?.getAttribute('data-oplog-detail'); if (!id) return;
    const l = S.operationLogs.find(x => x.id === id); if (!l) return;
    window.openDetailDrawer(`操作日志详情 · ${l.id}`, [
      ['id', l.id], ['timestamp', l.timestamp], ['biz（业务）', l.biz], ['tenantId（租户）', l.tenantId],
      ['appCode（应用）', l.appCode], ['staffId（职员）', `${l.staffId} (${H.staffName(l.staffId)})`],
      ['orgId（组织）', `${l.orgId} (${H.orgName(l.orgId)})`], ['action（动作）', l.action], ['result（结果）', l.result],
      ['summary (JSONB)', JSON.stringify(l.summary, null, 2)]
    ]);
  });
};
