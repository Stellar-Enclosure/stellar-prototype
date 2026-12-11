// ============================================================================
// 天权 (Tianquan) 目录与操作日志模块
// - 命名统一为「天权 (tianquan)」
// - 实体：租户(Tenant) / 监管区划(Region + 层级设置) / 组织(Org) / 部门(Dept) / 岗位(Position) / 职员(Staff + HR档案 + 独立角色绑定) / 用户(User + 完整自然人身份数据)
// - 严格单字段独立筛选 + 二次确认写操作日志 (id, type, staffId, timestamp...)
// ============================================================================

window.DIR_STORE = {
  empNoRule: { prefixRule: 'XY{YYYY}', sequenceDigits: 4, nextSeq: 5, timezone: 'Asia/Shanghai', version: 2 },

  // 角色目录（供职员列表展示角色名称 + 独立角色绑定弹窗勾选）
  roleCatalog: [
    { code: 'SYSTEM_SUPER_ADMIN', name: '系统超级管理员', app: '全平台', risk: 'HIGH' },
    { code: 'TENANT_ADMIN', name: '租户管理员', app: '天权', risk: 'MEDIUM' },
    { code: 'TIANXUAN_ADMIN', name: '天璇应用管理员', app: '天璇', risk: 'MEDIUM' },
    { code: 'TIANSHU_READER', name: '天枢配置只读', app: '天枢', risk: 'LOW' },
    { code: 'YUHENG_ADMIN', name: '玉衡网关管理员', app: '玉衡', risk: 'MEDIUM' },
    { code: 'AUDIT_READONLY', name: '安全审计只读', app: '天权', risk: 'LOW' }
  ],

  // 0. 租户表 (Tenant — subscribedApps 控制购买/开通了哪些业务应用，与该租户角色列表及权限上限实时联动)
  tenants: [
    { id: 't-1', code: 'control', name: '平台控制租户', domain: 'control.stellar.k8s.internal.egon.top', adminAccount: 'stellar-tester', subscribedApps: ['hr', 'expense', 'crm'], status: '已启用', createdAt: '2024-01-01', note: '平台级集中治理与测试租户' },
    { id: 't-2', code: 'test1', name: '测试业务租户一', domain: 'test1.stellar.k8s.internal.egon.top', adminAccount: 'tenant-admin', subscribedApps: ['hr', 'expense'], status: '已启用', createdAt: '2024-06-01', note: '已购买 HR 与费控应用（未购买 CRM）' },
    { id: 't-3', code: 'test2', name: '测试业务租户二', domain: 'test2.stellar.k8s.internal.egon.top', adminAccount: 'tenant2-admin', subscribedApps: ['expense'], status: '已启用', createdAt: '2025-02-10', note: '仅购买费控应用（未购买 HR 与 CRM）' }
  ],

  // 1. 监管区划层级配置 (Region Levels)
  regionLevels: [
    { id: 'lvl-1', order: 1, code: 'PROVINCE', name: '省级', status: '已启用' },
    { id: 'lvl-2', order: 2, code: 'CITY', name: '市级', status: '已启用' },
    { id: 'lvl-3', order: 3, code: 'DISTRICT', name: '区县级', status: '已启用' },
    { id: 'lvl-4', order: 4, code: 'STREET', name: '街道', status: '已启用' },
    { id: 'lvl-5', order: 5, code: 'GRID', name: '自定义网格', status: '已启用' }
  ],

  // 1b. 监管区划 (Region)
  regions: [
    { id: 'reg-1', parentId: null, code: '310000', name: '上海市', levelCode: 'PROVINCE', sortOrder: 1, status: '已启用', note: '华东核心监管区' },
    { id: 'reg-2', parentId: 'reg-1', code: '310115', name: '浦东新区', levelCode: 'DISTRICT', sortOrder: 1, status: '已启用', note: '张江科学城片区' },
    { id: 'reg-3', parentId: 'reg-2', code: '310115-ZJ01', name: '张江高科技网格', levelCode: 'GRID', sortOrder: 1, status: '已启用', note: '园区网格' },
    { id: 'reg-4', parentId: null, code: '110000', name: '北京市', levelCode: 'PROVINCE', sortOrder: 2, status: '已启用', note: '华北监管区' },
    { id: 'reg-5', parentId: 'reg-4', code: '110108', name: '海淀区', levelCode: 'DISTRICT', sortOrder: 1, status: '已启用', note: '中关村软件园片区' },
    { id: 'reg-6', parentId: null, code: '440300', name: '深圳市', levelCode: 'CITY', sortOrder: 3, status: '已启用', note: '华南监管区' }
  ],

  // 2. 组织 (Organization — 移除生效/失效时间，补齐联系人/联系电话/地址)
  orgs: [
    {
      id: 'org-1', parentId: null, code: 'ORG-XY-HQ', name: '星垣科技有限公司',
      orgType: '集团总部', regionId: 'reg-2', legalRep: '张明远', creditCode: '91310000MA1FL8XY01',
      contactName: '林秘书', contactPhone: '021-68881000', address: '上海市浦东新区张江高科技园区星垣大厦 18F',
      sortOrder: 1, status: '已启用', version: 3, note: '集团主体法人单位'
    },
    {
      id: 'org-2', parentId: 'org-1', code: 'ORG-XY-BJ', name: '星垣（北京）数据技术有限公司',
      orgType: '子公司', regionId: 'reg-5', legalRep: '林致远', creditCode: '91110108MA01XYBJ88',
      contactName: '王磊', contactPhone: '010-82882000', address: '北京市海淀区中关村软件园二期 9 号楼',
      sortOrder: 2, status: '已启用', version: 2, note: '华北区研发与交付主体'
    },
    {
      id: 'org-3', parentId: 'org-1', code: 'ORG-XY-SZ', name: '星垣科技深圳分公司',
      orgType: '分公司', regionId: 'reg-6', legalRep: '陈思远', creditCode: '91440300MA5FXYSZ66',
      contactName: '陈晓雪', contactPhone: '0755-86663000', address: '深圳市南山区粤海街道科技园南区 R3-B',
      sortOrder: 3, status: '已启用', version: 1, note: '华南区业务与运维分支'
    }
  ],

  // 3. 部门 (Department — 移除成本中心编码与生效日期)
  depts: [
    { id: 'dept-1', orgId: 'org-1', parentId: null, code: 'DEPT-TECH', name: '技术研发中心', leader: '马里奥', phone: '021-68881010', sortOrder: 1, status: '已启用', version: 2, note: '基础架构与平台研发' },
    { id: 'dept-2', orgId: 'org-1', parentId: 'dept-1', code: 'DEPT-ARCH', name: '平台架构部', leader: '马里奥', phone: '021-68881011', sortOrder: 1, status: '已启用', version: 2, note: '天权、天枢、玉衡核心底座' },
    { id: 'dept-3', orgId: 'org-1', parentId: 'dept-1', code: 'DEPT-SEC', name: '安全治理部', leader: '周安宁', phone: '021-68881012', sortOrder: 2, status: '已启用', version: 1, note: 'IAM 合规与安全治理' },
    { id: 'dept-4', orgId: 'org-2', parentId: null, code: 'DEPT-BJ-DATA', name: '数据智能部', leader: '王磊', phone: '010-82882010', sortOrder: 1, status: '已启用', version: 1, note: '瑶光知识库与 AI 平台' },
    { id: 'dept-5', orgId: 'org-3', parentId: null, code: 'DEPT-SZ-OPS', name: '云运维保障部', leader: '陈晓雪', phone: '0755-86663010', sortOrder: 1, status: '已启用', version: 1, note: 'K8s 集群与稳定性保障' }
  ],

  // 4. 岗位 (Position — 移除生效日期与职级范围；序列改为「基本序列(P1-P9)」与「管理序列(M1-M9, P6起转入)」)
  positions: [
    { id: 'pos-1', orgId: 'org-1', deptId: 'dept-2', code: 'POS-ARCH-01', name: '首席架构师', series: '基本序列', rank: 'P9', sortOrder: 1, status: '已启用', version: 2, note: '统筹多租户与分布式平台架构' },
    { id: 'pos-2', orgId: 'org-1', deptId: 'dept-2', code: 'POS-DEV-02', name: '高级平台工程师', series: '基本序列', rank: 'P6', sortOrder: 2, status: '已启用', version: 1, note: '核心中间件与控制台研发（达 P6 可转 M1）' },
    { id: 'pos-3', orgId: 'org-1', deptId: 'dept-3', code: 'POS-SEC-01', name: '安全审计专家', series: '基本序列', rank: 'P7', sortOrder: 1, status: '已启用', version: 1, note: 'RBAC 约束与安全审计' },
    { id: 'pos-4', orgId: 'org-2', deptId: 'dept-4', code: 'POS-MGR-01', name: '部门负责人', series: '管理序列', rank: 'M2', sortOrder: 1, status: '已启用', version: 1, note: '管理序列 M2（对应 P7+），负责部门研发管理' },
    { id: 'pos-5', orgId: 'org-3', deptId: 'dept-5', code: 'POS-SRE-01', name: 'SRE 稳定性工程师', series: '基本序列', rank: 'P6', sortOrder: 1, status: '已启用', version: 1, note: '集群发布与运行治理' },
    { id: 'pos-6', orgId: 'org-3', deptId: 'dept-5', code: 'POS-OPS-IDLE', name: '储备运维岗', series: '基本序列', rank: 'P3', sortOrder: 2, status: '已启用', version: 1, note: '当前无在岗职员，可用于验证停用/删除' }
  ],

  // 5. 全局用户表 (User — 多国籍 + 身份证/护照/驾照/银行卡均为 List 且每条支持多张照片/附件)
  users: [
    {
      id: 'usr-1001', username: 'stellar-tester', displayName: '马里奥', avatarUrl: '', gender: 'MALE',
      mobile: '+8613800000001', email: 'stellar-tester@egon.top',
      nationalities: [{ country: '中国', primary: '主国籍' }, { country: '新加坡', primary: '第二国籍' }],
      ethnicity: '汉族', race: '亚裔',
      idCards: [{ no: '310115199001011234', issuer: '上海市公安局浦东分局', expireAt: '2035-01-01', attachments: [{ name: '身份证正面.jpg', isImg: false }, { name: '身份证反面.jpg', isImg: false }] }],
      passports: [{ no: 'E45891201', country: '中国', expireAt: '2032-06-30', attachments: [{ name: '中国护照首页.jpg', isImg: false }] }],
      driverLicenses: [{ no: '310115199001011234', carClass: 'C1', expireAt: '2031-05-01', attachments: [{ name: '驾照正副页.jpg', isImg: false }] }],
      bankCards: [
        { bankName: '招商银行上海张江支行', cardNo: '6225880112348899', usage: '工资卡', attachments: [{ name: '招行卡正面.jpg', isImg: false }] },
        { bankName: '中国工商银行浦东支行', cardNo: '6222021001007788', usage: '报销卡', attachments: [] }
      ],
      accountStatus: '正常', boundTenants: ['control', 'test1'], createdAt: '2024-01-05 09:00:00', lastLoginAt: '2026-12-11 16:08:22'
    },
    {
      id: 'usr-1002', username: 'tenant-admin', displayName: '王磊', avatarUrl: '', gender: 'MALE',
      mobile: '+8613800000002', email: 'wang.lei@egon.top',
      nationalities: [{ country: '中国', primary: '主国籍' }],
      ethnicity: '汉族', race: '亚裔',
      idCards: [{ no: '110108199205122345', issuer: '北京市公安局海淀分局', expireAt: '2034-05-12', attachments: [{ name: '身份证扫描件.pdf', isImg: false }] }],
      passports: [{ no: 'E51203344', country: '中国', expireAt: '2030-10-01', attachments: [] }],
      driverLicenses: [{ no: '110108199205122345', carClass: 'C1', expireAt: '2029-08-01', attachments: [] }],
      bankCards: [{ bankName: '中国工商银行北京海淀支行', cardNo: '6222020200016677', usage: '工资卡', attachments: [] }],
      accountStatus: '正常', boundTenants: ['control', 'test1'], createdAt: '2024-06-10 10:15:00', lastLoginAt: '2026-12-11 15:42:10'
    },
    {
      id: 'usr-1003', username: 'sec-auditor', displayName: '周安宁', avatarUrl: '', gender: 'FEMALE',
      mobile: '+8613800000003', email: 'zhou.anning@egon.top',
      nationalities: [{ country: '中国', primary: '主国籍' }],
      ethnicity: '回族', race: '亚裔',
      idCards: [{ no: '310104199409203456', issuer: '上海市公安局徐汇分局', expireAt: '2036-09-20', attachments: [] }],
      passports: [{ no: 'E67812233', country: '中国', expireAt: '2031-03-01', attachments: [] }],
      driverLicenses: [],
      bankCards: [{ bankName: '中国建设银行上海徐汇支行', cardNo: '6217001210004455', usage: '工资卡', attachments: [] }],
      accountStatus: '正常', boundTenants: ['control'], createdAt: '2024-03-18 14:20:00', lastLoginAt: '2026-11-28 09:12:00'
    },
    {
      id: 'usr-1004', username: 'chen.xiaoxue', displayName: '陈晓雪', avatarUrl: '', gender: 'FEMALE',
      mobile: '+8613800000004', email: 'chen.xiaoxue@egon.top',
      nationalities: [{ country: '中国', primary: '主国籍' }],
      ethnicity: '汉族', race: '亚裔',
      idCards: [{ no: '440305199511084567', issuer: '深圳市公安局南山分局', expireAt: '2037-11-08', attachments: [] }],
      passports: [{ no: 'E78905566', country: '中国', expireAt: '2033-01-15', attachments: [] }],
      driverLicenses: [{ no: '440305199511084567', carClass: 'C2', expireAt: '2032-07-01', attachments: [] }],
      bankCards: [{ bankName: '招商银行深圳科技园支行', cardNo: '6225880755003322', usage: '工资卡', attachments: [] }],
      accountStatus: '正常', boundTenants: ['control'], createdAt: '2025-02-01 08:30:00', lastLoginAt: '2026-12-11 14:25:33'
    },
    {
      id: 'usr-1005', username: 'li.ming', displayName: '李明', avatarUrl: '', gender: 'MALE',
      mobile: '+8613800000005', email: 'li.ming@egon.top',
      nationalities: [{ country: '中国', primary: '主国籍' }],
      ethnicity: '满族', race: '亚裔',
      idCards: [{ no: '110105199603155678', issuer: '北京市公安局朝阳分局', expireAt: '2035-03-15', attachments: [] }],
      passports: [], driverLicenses: [],
      bankCards: [{ bankName: '中国银行北京朝阳支行', cardNo: '6216610100009911', usage: '工资卡', attachments: [] }],
      accountStatus: '正常', boundTenants: [], createdAt: '2026-12-10 11:00:00', lastLoginAt: '—'
    }
  ],

  // 6. 租户职员表 (Staff — 含离职日期 + 就业经历/学习经历/个人简历均为 List 且支持多附件)
  staffs: [
    {
      id: 'staff-1001', tenantId: 'control', userId: 'usr-1001', empNo: 'XY20260001', realName: '马里奥',
      orgId: 'org-1', deptId: 'dept-2', extraDeptIds: ['dept-1'], positionId: 'pos-1', extraPositionIds: ['pos-2'],
      roles: ['SYSTEM_SUPER_ADMIN'], joinDate: '2024-01-05', leaveDate: '', status: '在职',
      workExperiences: [
        { period: '2024.01 - 至今', company: '星垣科技有限公司', title: '首席架构师', duty: '主导多租户统一身份与云原生平台底座架构', attachments: [{ name: '入职任命书.pdf', isImg: false }] },
        { period: '2019.07 - 2023.12', company: '某云平台技术公司', title: '高级技术专家', duty: '负责分布式配置中心与 API 网关体系', attachments: [{ name: '离职证明.pdf', isImg: false }, { name: '年度优秀奖状.jpg', isImg: false }] }
      ],
      educationExperiences: [
        { period: '2015.09 - 2019.06', school: '上海交通大学', major: '计算机科学与技术', degree: '本科', attachments: [{ name: '毕业证书.jpg', isImg: false }, { name: '学位证书.jpg', isImg: false }] }
      ],
      bio: '长期深耕分布式基础架构、RBAC3 权限治理与云原生多租户平台建设。',
      resumes: [{ name: '马里奥-架构师履历-2026.pdf', isImg: false }, { name: '技术专利清单.pdf', isImg: false }],
      note: '系统超级管理员职员记录'
    },
    {
      id: 'staff-1002', tenantId: 'control', userId: 'usr-1002', empNo: 'XY20260002', realName: '王磊',
      orgId: 'org-2', deptId: 'dept-4', extraDeptIds: [], positionId: 'pos-4', extraPositionIds: [],
      roles: ['TENANT_ADMIN'], joinDate: '2024-06-10', leaveDate: '', status: '在职',
      workExperiences: [
        { period: '2024.06 - 至今', company: '星垣（北京）数据技术有限公司', title: '部门负责人', duty: '负责华北区数据智能与知识库平台交付', attachments: [] }
      ],
      educationExperiences: [
        { period: '2014.09 - 2018.06', school: '北京航空航天大学', major: '软件工程', degree: '本科', attachments: [{ name: '学历认证报告.pdf', isImg: false }] }
      ],
      bio: '负责华北区数据与知识库平台团队管理与交付。',
      resumes: [{ name: '王磊-个人简历.pdf', isImg: false }],
      note: '华北区数据负责人'
    },
    {
      id: 'staff-1003', tenantId: 'control', userId: 'usr-1003', empNo: 'XY20260003', realName: '周安宁',
      orgId: 'org-1', deptId: 'dept-3', extraDeptIds: [], positionId: 'pos-3', extraPositionIds: [],
      roles: ['AUDIT_READONLY'], joinDate: '2024-03-18', leaveDate: '2026-11-30', status: '已停用',
      workExperiences: [{ period: '2024.03 - 2026.11', company: '星垣科技有限公司', title: '安全审计专家', duty: '企业权限合规与零信任审计', attachments: [] }],
      educationExperiences: [{ period: '2016.09 - 2020.06', school: '复旦大学', major: '信息安全', degree: '本科', attachments: [] }],
      bio: '专注企业权限合规与零信任审计体系。',
      resumes: [{ name: '周安宁-安全简历.pdf', isImg: false }],
      note: '外派期间暂时停用'
    },
    {
      id: 'staff-1004', tenantId: 'control', userId: 'usr-1004', empNo: 'XY20260004', realName: '陈晓雪',
      orgId: 'org-3', deptId: 'dept-5', extraDeptIds: ['dept-2'], positionId: 'pos-5', extraPositionIds: ['pos-2'],
      roles: ['TIANXUAN_ADMIN', 'TIANSHU_READER'], joinDate: '2025-02-01', leaveDate: '', status: '在职',
      workExperiences: [{ period: '2025.02 - 至今', company: '星垣科技深圳分公司', title: 'SRE 稳定性工程师', duty: 'K8s 稳定性与动态线程池治理', attachments: [] }],
      educationExperiences: [{ period: '2017.09 - 2021.06', school: '华南理工大学', major: '网络工程', degree: '本科', attachments: [] }],
      bio: '负责 K8s 稳定性、动态线程池治理与 GitOps 发布流水线。',
      resumes: [{ name: '陈晓雪-SRE简历.pdf', isImg: false }],
      note: '兼任平台架构部工程师'
    }
  ],

  // 7. 操作日志表
  operationLogs: [
    { id: 'op-20261211-0001', type: 'STAFF_STATUS_CHANGE', action: '停用职员', staffId: 'staff-1001', staffName: '马里奥', targetType: 'STAFF', targetId: 'staff-1003', reason: '外派项目期间临时冻结租户访问', result: 'SUCCESS', timestamp: '2026-12-11T14:20:15Z' },
    { id: 'op-20261211-0002', type: 'ORG_UPDATE', action: '更新组织信息', staffId: 'staff-1001', staffName: '马里奥', targetType: 'ORG', targetId: 'org-1', reason: '补充管辖区划、联系人与地址', result: 'SUCCESS', timestamp: '2026-12-11T15:05:42Z' },
    { id: 'op-20261211-0003', type: 'REGION_LEVEL_UPDATE', action: '更新区划层级设置', staffId: 'staff-1001', staffName: '马里奥', targetType: 'REGION_LEVEL', targetId: 'lvl-5', reason: '启用自定义网格层级', result: 'SUCCESS', timestamp: '2026-12-11T15:30:00Z' }
  ],

  ui: {
    tenants: { code: '', name: '', domain: '', status: '' },
    regions: { name: '', code: '', levelCode: '', status: '', collapsed: new Set() },
    orgs: { name: '', code: '', legalRep: '', creditCode: '', orgType: '', regionId: '', status: '', collapsed: new Set() },
    depts: { selectedOrgId: '', name: '', code: '', leader: '', status: '', collapsed: new Set() },
    positions: { treeKey: 'all', name: '', code: '', series: '', rank: '', status: '' },
    users: { username: '', displayName: '', mobile: '', email: '', nationality: '', accountStatus: '' },
    staffs: { treeKey: 'all', empNo: '', realName: '', mobile: '', positionId: '', role: '', status: '' },
    opLogs: { type: '', staffId: '', targetType: '', targetId: '', result: '' }
  }
};

window.DIR_HELPERS = {
  genderText(g) { return g === 'MALE' ? '男' : g === 'FEMALE' ? '女' : '保密'; },
  maskSecret(val, head = 4, tail = 4) {
    const s = String(val || '').trim();
    if (!s || s === '—') return '—';
    if (s.length <= head + tail) return s;
    return `${s.slice(0, head)}****${s.slice(-tail)}`;
  },
  rankOptions(series) {
    if (series === '管理序列') {
      return [
        { value: 'M1', label: 'M1（对应 P6 起）' }, { value: 'M2', label: 'M2（对应 P7）' },
        { value: 'M3', label: 'M3（对应 P8）' }, { value: 'M4', label: 'M4（对应 P9）' },
        { value: 'M5', label: 'M5' }, { value: 'M6', label: 'M6' },
        { value: 'M7', label: 'M7' }, { value: 'M8', label: 'M8' }, { value: 'M9', label: 'M9' }
      ];
    }
    return ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9'].map(r => ({
      value: r, label: r === 'P6' ? 'P6（可转管理序列 M1 起）' : r
    }));
  },
  roleName(code) { return window.RBAC_STORE?.roles.find(r => r.code === code)?.name || window.DIR_STORE.roleCatalog.find(r => r.code === code)?.name || code; },
  levelName(code) { return window.DIR_STORE.regionLevels.find(l => l.code === code)?.name || code || '—'; },
  nowIso() { return new Date().toISOString().replace(/\.\d{3}Z$/, 'Z'); },
  recordOpLog({ type, action, targetType, targetId, reason = '', result = 'SUCCESS' }) {
    const seq = String(window.DIR_STORE.operationLogs.length + 1).padStart(4, '0');
    const actorStaff = window.DIR_STORE.staffs[0];
    window.DIR_STORE.operationLogs.unshift({
      id: `op-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${seq}`,
      type, action,
      staffId: actorStaff?.id || 'staff-1001',
      staffName: actorStaff?.realName || '马里奥',
      targetType, targetId, reason, result,
      timestamp: this.nowIso()
    });
  },
  openConfirmWithReason({ title, description, onConfirm }) {
    window.openRichModal({
      title,
      fields: [
        { key: '_tip', label: '操作确认', type: 'readonly', defaultValue: description },
        { key: 'reason', label: '操作原因（写入操作日志）', type: 'textarea', required: true, placeholder: '请输入本次二次确认的操作原因...' }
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
// 0. 租户管理 (/iam/tenants)
// ============================================================================
window.renderTenantsPage = function () {
  const S = window.DIR_STORE, ui = S.ui.tenants;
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
        <thead><tr><th>租户编码</th><th>租户名称</th><th>访问域名</th><th>默认管理员</th><th>已开通业务应用</th><th>状态</th><th>操作</th></tr></thead>
        <tbody id="ten-tbody">
          ${filtered.length === 0 ? `<tr><td colspan="7" style="text-align:center;color:#64748B;padding:28px;">暂无匹配租户</td></tr>` : filtered.map(t => {
            const appTags = t.code === 'control'
              ? '<span class="ant-tag ant-tag-processing">全平台应用</span>'
              : (t.subscribedApps || []).map(ac => `<span class="ant-tag ant-tag-success" style="margin:1px;">${window.RBAC_HELPERS?.appName(ac) || ac}</span>`).join('') || '<span style="color:#94A3B8;">仅基础目录</span>';
            return `<tr>
              <td class="mono"><strong>${t.code}</strong></td><td>${t.name}</td><td class="mono">${t.domain}</td>
              <td class="mono">${t.adminAccount}</td><td>${appTags}</td><td>${window.STATUS_TAG(t.status)}</td>
              <td><div class="table-actions">
                ${t.code !== 'control' ? `<button class="ant-btn ant-btn-link" data-ten-act="apps" data-id="${t.id}">开通应用</button>` : ''}
                <button class="ant-btn ant-btn-link" data-ten-act="detail" data-id="${t.id}">详情</button>
                <button class="ant-btn ant-btn-link" data-ten-act="edit" data-id="${t.id}">编辑</button>
                ${t.code !== 'control' ? `<button class="ant-btn ant-btn-link" data-ten-act="status" data-id="${t.id}">${t.status === '已启用' ? '停用' : '启用'}</button>` : ''}
              </div></td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
      <div class="table-footer"><span>共 ${filtered.length} 个租户</span><span>开通/退订业务应用将实时联动该租户可见的应用管理员角色及自定义角色权限上限</span></div>
    </div>
  `;
};

window.wireTenantsHandlers = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.tenants;
  const openModal = (editing) => window.openRichModal({
    title: editing ? `编辑租户 · ${editing.name}` : '新增租户',
    fields: [
      { key: 'code', label: '租户编码', required: true, placeholder: '如 acme' },
      { key: 'name', label: '租户名称', required: true },
      { key: 'domain', label: '访问域名', required: true, placeholder: '如 acme.stellar.k8s.internal.egon.top' },
      { key: 'adminAccount', label: '租户管理员账号', required: true },
      { key: 'status', label: '状态', type: 'select', options: ['已启用', '已停用'] },
      { key: 'note', label: '备注', type: 'textarea' }
    ],
    initialValues: editing || { status: '已启用' },
    onSubmit: (v) => {
      if (S.tenants.some(x => x.code.toLowerCase() === v.code.toLowerCase() && (!editing || x.id !== editing.id))) { window.showToast(`租户编码 ${v.code} 已存在`, true); return false; }
      if (editing) {
        Object.assign(editing, v);
        H.recordOpLog({ type: 'TENANT_UPDATE', action: '编辑租户', targetType: 'TENANT', targetId: editing.id, reason: `更新租户 ${editing.code}` });
        window.showToast('租户已更新');
      } else {
        const item = { id: `t-${Date.now()}`, ...v, subscribedApps: [], createdAt: new Date().toISOString().slice(0, 10) };
        S.tenants.push(item);
        H.recordOpLog({ type: 'TENANT_CREATE', action: '新增租户', targetType: 'TENANT', targetId: item.id, reason: `创建租户 ${item.code}` });
        window.showToast('租户创建成功，请点击「开通应用」授权业务系统');
      }
      window.render();
    }
  });
  const apply = () => { ui.code = document.getElementById('ten-f-code').value.trim(); ui.name = document.getElementById('ten-f-name').value.trim(); ui.domain = document.getElementById('ten-f-domain').value.trim(); ui.status = document.getElementById('ten-f-status').value; window.render(); };
  document.getElementById('btn-ten-search')?.addEventListener('click', apply);
  document.getElementById('ten-f-status')?.addEventListener('change', apply);
  document.getElementById('btn-ten-reset')?.addEventListener('click', () => { Object.assign(ui, { code: '', name: '', domain: '', status: '' }); window.render(); });
  document.getElementById('btn-ten-create')?.addEventListener('click', () => openModal(null));
  document.getElementById('ten-tbody')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-ten-act]'); if (!btn) return;
    const act = btn.getAttribute('data-ten-act'), t = S.tenants.find(x => x.id === btn.getAttribute('data-id')); if (!t) return;
    if (act === 'apps') {
      const paidApps = (window.RBAC_STORE?.resourceApps || []).filter(a => a.category === 'TENANT_PAID');
      window.openRichModal({
        title: `开通业务应用 · ${t.name} (${t.code})`,
        fields: [
          { key: '_tip', label: '联动规则', type: 'readonly', defaultValue: '勾选开通后，该租户将自动获得对应的「应用管理员」预置角色及自定义角色划分该应用权限的能力；取消勾选将自动回收。' },
          { key: 'apps', label: '选择开通的业务应用（天权基础目录默认开通）', type: 'checkboxes', options: paidApps.map(a => ({ value: a.appCode, label: a.appName })) },
          { key: 'reason', label: '变更说明（写入操作日志）', type: 'textarea', required: true, defaultValue: '商业合同订阅变更' }
        ],
        initialValues: { _tip: '勾选开通后，该租户将自动获得对应的「应用管理员」预置角色及自定义角色划分该应用权限的能力；取消勾选将自动回收。', apps: t.subscribedApps || [], reason: '商业合同订阅变更' },
        onSubmit: (v) => {
          t.subscribedApps = v.apps || [];
          const pruned = window.RBAC_HELPERS?.cascadePruneAllTenants() || [];
          H.recordOpLog({ type: 'TENANT_APP_SUBSCRIPTION', action: '变更租户开通应用', targetType: 'TENANT', targetId: t.code, reason: `${v.reason}（已开通：${t.subscribedApps.join(',') || '无'}）` });
          window.render();
          window.showToast(pruned.length ? `已更新开通应用，并自动回收裁剪角色：${pruned.join('、')}` : `租户 ${t.code} 开通应用已更新`);
        }
      });
    } else if (act === 'edit') openModal(t);
    else if (act === 'detail') window.openDetailDrawer(`租户详情 · ${t.name}`, [['租户编码', t.code], ['租户名称', t.name], ['访问域名', t.domain], ['默认管理员', t.adminAccount], ['已开通业务应用', (t.subscribedApps || []).map(c => window.RBAC_HELPERS?.appName(c) || c).join('、') || '仅基础目录'], ['创建时间', t.createdAt], ['状态', t.status], ['备注', t.note]]);
    else if (act === 'status') {
      const next = t.status === '已启用' ? '已停用' : '已启用';
      H.openConfirmWithReason({
        title: `${next === '已停用' ? '停用' : '启用'}租户 · ${t.name}`,
        description: `二次确认：将租户「${t.name} (${t.code})」状态变更为「${next}」？`,
        onConfirm: (reason) => { t.status = next; H.recordOpLog({ type: 'TENANT_STATUS_CHANGE', action: `${next === '已停用' ? '停用' : '启用'}租户`, targetType: 'TENANT', targetId: t.id, reason }); window.render(); window.showToast(`租户已${next}`); }
      });
    }
  });
};

// ============================================================================
// 1. 监管区划 (/iam/regions) — 新增「层级设置」+ 按钮改为「新增区划」
// ============================================================================
window.renderRegionsPage = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.regions;
  const activeLevels = S.regionLevels.filter(l => l.status === '已启用').sort((a, b) => a.order - b.order);
  const filtered = S.regions.filter(r =>
    (!ui.name || r.name.toLowerCase().includes(ui.name.toLowerCase())) &&
    (!ui.code || r.code.toLowerCase().includes(ui.code.toLowerCase())) &&
    (!ui.levelCode || r.levelCode === ui.levelCode) &&
    (!ui.status || r.status === ui.status)
  );
  const rows = H.flattenTree(H.buildTree(filtered), ui.collapsed);

  return `
    <div class="page-header-row">
      <h2 class="page-header-title">监管区划</h2>
      <div style="display:flex;gap:8px;">
        <button class="ant-btn" id="btn-reg-levels">⚙ 监管区划层级设置（${activeLevels.length} 级）</button>
        <button class="ant-btn ant-btn-primary" id="btn-reg-create">+ 新增区划</button>
      </div>
    </div>
    <div class="filter-bar"><div class="filter-group">
      <input class="ant-input" id="reg-f-name" style="width:150px;" placeholder="区划名称" value="${ui.name.replace(/"/g, '&quot;')}" />
      <input class="ant-input" id="reg-f-code" style="width:140px;" placeholder="区划编码" value="${ui.code.replace(/"/g, '&quot;')}" />
      <select class="ant-select" id="reg-f-level"><option value="">全部层级</option>${activeLevels.map(l => `<option value="${l.code}" ${ui.levelCode === l.code ? 'selected' : ''}>L${l.order} · ${l.name}</option>`).join('')}</select>
      <select class="ant-select" id="reg-f-status"><option value="">全部状态</option><option value="已启用" ${ui.status === '已启用' ? 'selected' : ''}>已启用</option><option value="已停用" ${ui.status === '已停用' ? 'selected' : ''}>已停用</option></select>
      <button class="ant-btn ant-btn-primary" id="btn-reg-search">查询</button>
      <button class="ant-btn" id="btn-reg-reset">重置</button>
    </div></div>
    <div class="ant-table-wrap">
      <table class="ant-table">
        <thead><tr><th>区划名称</th><th>区划编码</th><th>层级</th><th>关联组织数</th><th>排序</th><th>状态</th><th>操作</th></tr></thead>
        <tbody id="reg-tbody">
          ${rows.length === 0 ? `<tr><td colspan="7" style="text-align:center;color:#64748B;padding:28px;">暂无匹配区划</td></tr>` : rows.map(({ record: r, depth, hasChildren }) => `<tr>
            <td><div style="display:flex;align-items:center;gap:6px;padding-left:${depth * 20}px;">
              ${hasChildren ? `<button type="button" class="ant-btn ant-btn-text ant-btn-sm" style="width:20px;height:20px;padding:0;" data-reg-toggle="${r.id}">${ui.collapsed.has(r.id) ? '▸' : '▾'}</button>` : `<span style="display:inline-block;width:20px;"></span>`}
              <strong>${r.name}</strong>
            </div></td>
            <td class="mono">${r.code}</td><td>${H.levelName(r.levelCode)}</td>
            <td>${S.orgs.filter(o => o.regionId === r.id).length}</td><td>${r.sortOrder}</td>
            <td>${window.STATUS_TAG(r.status)}</td>
            <td><div class="table-actions">
              <button class="ant-btn ant-btn-link" data-reg-act="child" data-id="${r.id}">新增下级</button>
              <button class="ant-btn ant-btn-link" data-reg-act="detail" data-id="${r.id}">详情</button>
              <button class="ant-btn ant-btn-link" data-reg-act="edit" data-id="${r.id}">编辑</button>
              <button class="ant-btn ant-btn-link" data-reg-act="status" data-id="${r.id}">${r.status === '已启用' ? '停用' : '启用'}</button>
              <button class="ant-btn ant-btn-link danger" data-reg-act="delete" data-id="${r.id}">删除</button>
            </div></td>
          </tr>`).join('')}
        </tbody>
      </table>
      <div class="table-footer"><span>共 ${rows.length} 个区划</span><span>当前层级体系：${activeLevels.map(l => `L${l.order}${l.name}`).join(' → ')}</span></div>
    </div>
  `;
};

window.wireRegionsHandlers = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.regions;

  // 监管区划层级设置弹窗（完整 CRUD：新增层级/编辑/启停/删除）
  const openLevelManager = () => {
    const levels = S.regionLevels.slice().sort((a, b) => a.order - b.order);
    const bodyHtml = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <span style="font-size:13px;color:#64748B;">定义租户监管区划层级顺序，新增区划时按此层级可选。</span>
        <button type="button" class="ant-btn ant-btn-primary ant-btn-sm" id="btn-add-reg-level">+ 新增层级</button>
      </div>
      <div class="ant-table-wrap">
        <table class="ant-table">
          <thead><tr><th>顺序</th><th>层级编码</th><th>层级名称</th><th>状态</th><th>操作</th></tr></thead>
          <tbody id="reg-lvl-tbody">
            ${levels.map(l => `<tr>
              <td>L${l.order}</td><td class="mono">${l.code}</td><td><strong>${l.name}</strong></td>
              <td>${window.STATUS_TAG(l.status)}</td>
              <td><div class="table-actions">
                <button type="button" class="ant-btn ant-btn-link" data-lvl-act="toggle" data-id="${l.id}">${l.status === '已启用' ? '停用' : '启用'}</button>
                <button type="button" class="ant-btn ant-btn-link danger" data-lvl-act="delete" data-id="${l.id}">删除</button>
              </div></td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    `;
    window.openCustomModal({ title: '监管区划层级设置', bodyHtml, onReady: () => {
      document.getElementById('btn-add-reg-level')?.addEventListener('click', () => {
        window.closeCrudModal();
        window.openRichModal({
          title: '新增监管区划层级',
          fields: [
            { key: 'order', label: '层级顺序（数字）', required: true, defaultValue: String(S.regionLevels.length + 1) },
            { key: 'code', label: '层级编码', required: true, placeholder: '如 VILLAGE / ZONE' },
            { key: 'name', label: '层级名称', required: true, placeholder: '如 社区 / 片区' }
          ],
          onSubmit: (v) => {
            if (S.regionLevels.some(x => x.code.toLowerCase() === v.code.toLowerCase())) { window.showToast('层级编码已存在', true); return false; }
            const item = { id: `lvl-${Date.now()}`, order: Number(v.order) || (S.regionLevels.length + 1), code: v.code.toUpperCase(), name: v.name, status: '已启用' };
            S.regionLevels.push(item);
            H.recordOpLog({ type: 'REGION_LEVEL_CREATE', action: '新增区划层级', targetType: 'REGION_LEVEL', targetId: item.id, reason: `新增 L${item.order} ${item.name}` });
            window.render(); window.showToast('区划层级已新增');
          }
        });
      });
      document.getElementById('reg-lvl-tbody')?.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-lvl-act]'); if (!btn) return;
        const act = btn.getAttribute('data-lvl-act'), id = btn.getAttribute('data-id'), lvl = S.regionLevels.find(x => x.id === id);
        if (!lvl) return;
        if (act === 'toggle') {
          if (lvl.status === '已启用' && S.regions.some(r => r.levelCode === lvl.code)) { window.showToast('无法停用：已有区划使用该层级', true); return; }
          lvl.status = lvl.status === '已启用' ? '已停用' : '已启用';
          H.recordOpLog({ type: 'REGION_LEVEL_UPDATE', action: `${lvl.status === '已停用' ? '停用' : '启用'}区划层级`, targetType: 'REGION_LEVEL', targetId: lvl.id, reason: lvl.name });
          window.render(); openLevelManager();
        } else if (act === 'delete') {
          if (S.regions.some(r => r.levelCode === lvl.code)) { window.showToast('无法删除：已有区划引用该层级', true); return; }
          S.regionLevels = S.regionLevels.filter(x => x.id !== id);
          H.recordOpLog({ type: 'REGION_LEVEL_DELETE', action: '删除区划层级', targetType: 'REGION_LEVEL', targetId: id, reason: lvl.name });
          window.render(); openLevelManager();
        }
      });
    }});
  };

  const openModal = (editing, parent) => {
    const parentOpts = [{ value: '', label: '无（顶级区划）' }, ...S.regions.filter(x => !editing || x.id !== editing.id).map(x => ({ value: x.id, label: `${x.name} (${x.code})` }))];
    const levelOpts = S.regionLevels.filter(l => l.status === '已启用').sort((a, b) => a.order - b.order).map(l => ({ value: l.code, label: `L${l.order} · ${l.name}` }));
    window.openRichModal({
      title: editing ? `编辑区划 · ${editing.name}` : parent ? `新增下级区划（上级：${parent.name}）` : '新增区划',
      fields: [
        { key: 'name', label: '区划名称', required: true },
        { key: 'code', label: '区划编码', required: true },
        { key: 'levelCode', label: '监管区划层级', type: 'selectObj', required: true, options: levelOpts },
        { key: 'parentId', label: '上级区划', type: 'selectObj', options: parentOpts },
        { key: 'sortOrder', label: '排序号', defaultValue: '10' },
        { key: 'status', label: '状态', type: 'select', options: ['已启用', '已停用'] },
        { key: 'note', label: '备注', type: 'textarea' }
      ],
      initialValues: editing ? { ...editing, parentId: editing.parentId || '' } : { parentId: parent?.id || '', levelCode: levelOpts[parent ? 1 : 0]?.value || 'PROVINCE', status: '已启用' },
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
  const apply = () => { ui.name = document.getElementById('reg-f-name').value.trim(); ui.code = document.getElementById('reg-f-code').value.trim(); ui.levelCode = document.getElementById('reg-f-level').value; ui.status = document.getElementById('reg-f-status').value; window.render(); };
  document.getElementById('btn-reg-search')?.addEventListener('click', apply);
  document.getElementById('reg-f-level')?.addEventListener('change', apply);
  document.getElementById('reg-f-status')?.addEventListener('change', apply);
  document.getElementById('btn-reg-reset')?.addEventListener('click', () => { Object.assign(ui, { name: '', code: '', levelCode: '', status: '' }); window.render(); });
  document.getElementById('btn-reg-levels')?.addEventListener('click', openLevelManager);
  document.getElementById('btn-reg-create')?.addEventListener('click', () => openModal(null, null));
  document.getElementById('reg-tbody')?.addEventListener('click', (e) => {
    const tog = e.target.closest('[data-reg-toggle]')?.getAttribute('data-reg-toggle');
    if (tog) { if (ui.collapsed.has(tog)) ui.collapsed.delete(tog); else ui.collapsed.add(tog); window.render(); return; }
    const btn = e.target.closest('[data-reg-act]'); if (!btn) return;
    const act = btn.getAttribute('data-reg-act'), id = btn.getAttribute('data-id'), r = S.regions.find(x => x.id === id);
    if (!r) return;
    if (act === 'child') openModal(null, r);
    else if (act === 'edit') openModal(r, null);
    else if (act === 'detail') window.openDetailDrawer(`区划详情 · ${r.name}`, [['区划名称', r.name], ['区划编码', r.code], ['层级', H.levelName(r.levelCode)], ['上级区划', r.parentId ? H.regionName(r.parentId) : '顶级区划'], ['状态', r.status], ['备注', r.note]]);
    else if (act === 'status') {
      const next = r.status === '已启用' ? '已停用' : '已启用';
      H.openConfirmWithReason({ title: `${next === '已停用' ? '停用' : '启用'}区划 · ${r.name}`, description: `二次确认：将区划「${r.name}」变更为「${next}」？`, onConfirm: (reason) => { r.status = next; H.recordOpLog({ type: 'REGION_STATUS_CHANGE', action: `${next === '已停用' ? '停用' : '启用'}区划`, targetType: 'REGION', targetId: r.id, reason }); window.render(); window.showToast(`区划已${next}`); } });
    } else if (act === 'delete') {
      if (S.regions.some(x => x.parentId === id) || S.orgs.some(o => o.regionId === id)) { window.showToast('无法删除：存在下级区划或绑定组织', true); return; }
      H.openConfirmWithReason({ title: `删除区划 · ${r.name}`, description: `二次确认：删除区划「${r.name}」？`, onConfirm: (reason) => { S.regions = S.regions.filter(x => x.id !== id); H.recordOpLog({ type: 'REGION_DELETE', action: '删除区划', targetType: 'REGION', targetId: id, reason }); window.render(); window.showToast('区划已删除'); } });
    }
  });
};

// ============================================================================
// 2. 组织管理 (/iam/organizations) — 按钮「新增组织」，无生效/失效时间，含联系人/电话/地址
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
    <div class="page-header-row"><h2 class="page-header-title">组织管理</h2><button class="ant-btn ant-btn-primary" id="btn-org-create">+ 新增组织</button></div>
    <div class="filter-bar"><div class="filter-group">
      <input class="ant-input" id="org-f-name" style="width:135px;" placeholder="组织名称" value="${ui.name.replace(/"/g, '&quot;')}" />
      <input class="ant-input" id="org-f-code" style="width:125px;" placeholder="组织编码" value="${ui.code.replace(/"/g, '&quot;')}" />
      <input class="ant-input" id="org-f-legal" style="width:105px;" placeholder="法定代表人" value="${ui.legalRep.replace(/"/g, '&quot;')}" />
      <input class="ant-input" id="org-f-credit" style="width:160px;" placeholder="统一社会信用代码" value="${ui.creditCode.replace(/"/g, '&quot;')}" />
      <select class="ant-select" id="org-f-type"><option value="">全部类型</option>${['集团总部', '子公司', '分公司', '控股企业'].map(t => `<option value="${t}" ${ui.orgType === t ? 'selected' : ''}>${t}</option>`).join('')}</select>
      <select class="ant-select" id="org-f-region"><option value="">全部区划</option>${S.regions.map(r => `<option value="${r.id}" ${ui.regionId === r.id ? 'selected' : ''}>${r.name}</option>`).join('')}</select>
      <select class="ant-select" id="org-f-status"><option value="">全部状态</option><option value="已启用" ${ui.status === '已启用' ? 'selected' : ''}>已启用</option><option value="已停用" ${ui.status === '已停用' ? 'selected' : ''}>已停用</option></select>
      <button class="ant-btn ant-btn-primary" id="btn-org-search">查询</button>
      <button class="ant-btn" id="btn-org-reset">重置</button>
    </div></div>
    <div class="ant-table-wrap">
      <table class="ant-table">
        <thead><tr>
          <th>组织名称</th><th>组织编码</th><th>类型</th><th>管辖区划</th><th>法定代表人</th><th>统一社会信用代码</th>
          <th>联系人 / 电话</th><th>状态</th><th>操作</th>
        </tr></thead>
        <tbody id="org-tbody">
          ${rows.length === 0 ? `<tr><td colspan="9" style="text-align:center;color:#64748B;padding:28px;">暂无匹配组织</td></tr>` : rows.map(({ record: o, depth, hasChildren }) => `<tr>
            <td><div style="display:flex;align-items:center;gap:6px;padding-left:${depth * 20}px;">
              ${hasChildren ? `<button type="button" class="ant-btn ant-btn-text ant-btn-sm" style="width:20px;height:20px;padding:0;" data-org-toggle="${o.id}">${ui.collapsed.has(o.id) ? '▸' : '▾'}</button>` : `<span style="display:inline-block;width:20px;"></span>`}
              <strong>${o.name}</strong>
            </div></td>
            <td class="mono">${o.code}</td><td>${o.orgType}</td><td>${H.regionName(o.regionId)}</td>
            <td>${o.legalRep || '—'}</td><td class="mono">${o.creditCode || '—'}</td>
            <td><div>${o.contactName || '—'}</div><div class="mono" style="color:#64748B;">${o.contactPhone || '—'}</div></td>
            <td>${window.STATUS_TAG(o.status)}</td>
            <td><div class="table-actions">
              <button class="ant-btn ant-btn-link" data-org-act="child" data-id="${o.id}">新增下级</button>
              <button class="ant-btn ant-btn-link" data-org-act="detail" data-id="${o.id}">详情</button>
              <button class="ant-btn ant-btn-link" data-org-act="edit" data-id="${o.id}">编辑</button>
              <button class="ant-btn ant-btn-link" data-org-act="status" data-id="${o.id}">${o.status === '已启用' ? '停用' : '启用'}</button>
              <button class="ant-btn ant-btn-link danger" data-org-act="delete" data-id="${o.id}">删除</button>
            </div></td>
          </tr>`).join('')}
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
      title: editing ? `编辑组织 · ${editing.name}` : parentOrg ? `新增下级组织（上级：${parentOrg.name}）` : '新增组织',
      fields: [
        { key: 'name', label: '组织名称', required: true },
        { key: 'code', label: '组织编码', required: true },
        { key: 'orgType', label: '组织类型', type: 'select', options: ['集团总部', '子公司', '分公司', '控股企业'] },
        { key: 'parentId', label: '上级组织', type: 'selectObj', options: parentOpts },
        { key: 'regionId', label: '管辖区划', type: 'selectObj', options: regionOpts },
        { key: 'legalRep', label: '法定代表人', required: true },
        { key: 'creditCode', label: '统一社会信用代码', required: true, placeholder: '18 位统一社会信用代码' },
        { key: 'contactName', label: '联系人', required: true },
        { key: 'contactPhone', label: '联系电话', required: true },
        { key: 'address', label: '地址', required: true },
        { key: 'sortOrder', label: '排序号', defaultValue: '10' },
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
  const apply = () => { Object.assign(ui, { name: document.getElementById('org-f-name').value.trim(), code: document.getElementById('org-f-code').value.trim(), legalRep: document.getElementById('org-f-legal').value.trim(), creditCode: document.getElementById('org-f-credit').value.trim(), orgType: document.getElementById('org-f-type').value, regionId: document.getElementById('org-f-region').value, status: document.getElementById('org-f-status').value }); window.render(); };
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
    else if (act === 'detail') window.openDetailDrawer(`组织详情 · ${org.name}`, [['组织名称', org.name], ['组织编码', org.code], ['组织类型', org.orgType], ['上级组织', org.parentId ? H.orgName(org.parentId) : '顶级组织'], ['管辖区划', H.regionName(org.regionId)], ['法定代表人', org.legalRep], ['统一社会信用代码', org.creditCode], ['联系人', org.contactName], ['联系电话', org.contactPhone], ['地址', org.address], ['状态 / 版本', `${org.status} · v${org.version}`], ['备注', org.note]]);
    else if (act === 'status') {
      const next = org.status === '已启用' ? '已停用' : '已启用';
      H.openConfirmWithReason({ title: `${next === '已停用' ? '停用' : '启用'}组织 · ${org.name}`, description: `二次确认：将组织「${org.name}」变更为「${next}」？`, onConfirm: (reason) => { org.status = next; org.version += 1; H.recordOpLog({ type: 'ORG_STATUS_CHANGE', action: `${next === '已停用' ? '停用' : '启用'}组织`, targetType: 'ORG', targetId: org.id, reason }); window.render(); window.showToast(`组织已${next}`); } });
    } else if (act === 'delete') {
      if (S.orgs.some(x => x.parentId === id) || S.depts.some(d => d.orgId === id) || S.staffs.some(st => st.orgId === id)) { window.showToast('无法删除：该组织仍存在下级组织、部门或职员', true); return; }
      H.openConfirmWithReason({ title: `删除组织 · ${org.name}`, description: `二次确认：删除组织「${org.name}」？`, onConfirm: (reason) => { S.orgs = S.orgs.filter(x => x.id !== id); H.recordOpLog({ type: 'ORG_DELETE', action: '删除组织', targetType: 'ORG', targetId: id, reason }); window.render(); window.showToast('组织已删除'); } });
    }
  });
};

// ============================================================================
// 3. 部门管理 (/iam/departments) — 移除成本中心与生效日期
// ============================================================================
window.selectDeptOrg = function (orgId) { window.DIR_STORE.ui.depts.selectedOrgId = orgId; window.render(); };

window.renderDepartmentsPage = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.depts;
  const orgTree = H.buildTree(S.orgs);
  const renderOrgNodes = (nodes, depth) => nodes.map(n => `
    <button type="button" class="dir-tree-node ${ui.selectedOrgId === n.record.id ? 'active' : ''}" style="padding-left:${10 + depth * 14}px;" onclick="selectDeptOrg('${n.record.id}')">
      <span class="dir-tree-label">🏢 ${n.record.name}</span><span class="dir-tree-count">${S.depts.filter(d => d.orgId === n.record.id).length}</span>
    </button>${renderOrgNodes(n.children, depth + 1)}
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
            <thead><tr><th>部门名称</th><th>部门编码</th><th>所属组织</th><th>负责人</th><th>联系电话</th><th>职员数</th><th>状态</th><th>操作</th></tr></thead>
            <tbody id="dept-tbody">
              ${rows.length === 0 ? `<tr><td colspan="8" style="text-align:center;color:#64748B;padding:28px;">暂无匹配部门</td></tr>` : rows.map(({ record: d, depth, hasChildren }) => {
                const cnt = S.staffs.filter(st => (st.deptId === d.id || (st.extraDeptIds || []).includes(d.id)) && st.status !== '已离职归档').length;
                return `<tr>
                  <td><div style="display:flex;align-items:center;gap:6px;padding-left:${depth * 20}px;">
                    ${hasChildren ? `<button type="button" class="ant-btn ant-btn-text ant-btn-sm" style="width:20px;height:20px;padding:0;" data-dept-toggle="${d.id}">${ui.collapsed.has(d.id) ? '▸' : '▾'}</button>` : `<span style="display:inline-block;width:20px;"></span>`}
                    <strong>${d.name}</strong>
                  </div></td>
                  <td class="mono">${d.code}</td><td>${H.orgName(d.orgId)}</td><td>${d.leader || '—'}</td><td class="mono">${d.phone || '—'}</td>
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
        { key: 'phone', label: '联系电话' },
        { key: 'sortOrder', label: '排序号', defaultValue: '10' },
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
  const apply = () => { Object.assign(ui, { name: document.getElementById('dept-f-name').value.trim(), code: document.getElementById('dept-f-code').value.trim(), leader: document.getElementById('dept-f-leader').value.trim(), status: document.getElementById('dept-f-status').value }); window.render(); };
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
    else if (act === 'detail') window.openDetailDrawer(`部门详情 · ${d.name}`, [['部门名称', d.name], ['部门编码', d.code], ['所属组织', H.orgName(d.orgId)], ['上级部门', d.parentId ? H.deptName(d.parentId) : '一级部门'], ['部门负责人', d.leader], ['联系电话', d.phone], ['状态 / 版本', `${d.status} · v${d.version}`], ['备注', d.note]]);
    else if (act === 'status') {
      const next = d.status === '已启用' ? '已停用' : '已启用';
      H.openConfirmWithReason({ title: `${next === '已停用' ? '停用' : '启用'}部门 · ${d.name}`, description: `二次确认：将部门「${d.name}」变更为「${next}」？`, onConfirm: (reason) => { d.status = next; d.version += 1; H.recordOpLog({ type: 'DEPT_STATUS_CHANGE', action: `${next === '已停用' ? '停用' : '启用'}部门`, targetType: 'DEPT', targetId: d.id, reason }); window.render(); window.showToast(`部门已${next}`); } });
    } else if (act === 'delete') {
      if (S.depts.some(x => x.parentId === id) || S.positions.some(p => p.deptId === id) || S.staffs.some(st => st.deptId === id || (st.extraDeptIds || []).includes(id))) { window.showToast('无法删除：存在子部门、岗位或关联职员', true); return; }
      H.openConfirmWithReason({ title: `删除部门 · ${d.name}`, description: `二次确认：删除部门「${d.name}」？`, onConfirm: (reason) => { S.depts = S.depts.filter(x => x.id !== id); H.recordOpLog({ type: 'DEPT_DELETE', action: '删除部门', targetType: 'DEPT', targetId: id, reason }); window.render(); window.showToast('部门已删除'); } });
    }
  });
};

// ============================================================================
// 4. 岗位管理 (/iam/positions) — 基本序列(P1-P9) / 管理序列(M1-M9, P6起) + 停用人数校验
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
    (!ui.series || p.series === ui.series) && (!ui.rank || p.rank === ui.rank) && (!ui.status || p.status === ui.status)
  );
  const treeHtml = H.renderOrgDeptSidebar({
    treeKey: ui.treeKey, allLabel: '全部岗位', onSelectName: 'selectPosTree',
    countFn: (kind, id) => kind === 'all' ? S.positions.length : kind === 'org' ? S.positions.filter(p => H.descendantOrgIds(id).has(p.orgId)).length : S.positions.filter(p => H.descendantDeptIds(id).has(p.deptId)).length
  });
  const allRanks = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9', 'M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9'];

  return `
    <div class="page-header-row"><h2 class="page-header-title">岗位管理</h2><button class="ant-btn ant-btn-primary" id="btn-pos-create">+ 新增岗位</button></div>
    <div class="dir-split">
      ${treeHtml}
      <div class="dir-main-pane">
        <div class="filter-bar"><div class="filter-group">
          <input class="ant-input" id="pos-f-name" style="width:135px;" placeholder="岗位名称" value="${ui.name.replace(/"/g, '&quot;')}" />
          <input class="ant-input" id="pos-f-code" style="width:125px;" placeholder="岗位编码" value="${ui.code.replace(/"/g, '&quot;')}" />
          <select class="ant-select" id="pos-f-series"><option value="">全部序列</option><option value="基本序列" ${ui.series === '基本序列' ? 'selected' : ''}>基本序列 (P1-P9)</option><option value="管理序列" ${ui.series === '管理序列' ? 'selected' : ''}>管理序列 (M1-M9)</option></select>
          <select class="ant-select" id="pos-f-rank"><option value="">全部职级</option>${allRanks.map(r => `<option value="${r}" ${ui.rank === r ? 'selected' : ''}>${r}</option>`).join('')}</select>
          <select class="ant-select" id="pos-f-status"><option value="">全部状态</option><option value="已启用" ${ui.status === '已启用' ? 'selected' : ''}>已启用</option><option value="已停用" ${ui.status === '已停用' ? 'selected' : ''}>已停用</option></select>
          <button class="ant-btn ant-btn-primary" id="btn-pos-search">查询</button>
          <button class="ant-btn" id="btn-pos-reset">重置</button>
        </div></div>
        <div class="ant-table-wrap">
          <table class="ant-table">
            <thead><tr><th>岗位名称</th><th>岗位编码</th><th>所属组织</th><th>所属部门</th><th>岗位序列</th><th>职级</th><th>在岗职员</th><th>状态</th><th>操作</th></tr></thead>
            <tbody id="pos-tbody">
              ${filtered.length === 0 ? `<tr><td colspan="9" style="text-align:center;color:#64748B;padding:28px;">暂无匹配岗位</td></tr>` : filtered.map(p => {
                const cnt = S.staffs.filter(st => (st.positionId === p.id || (st.extraPositionIds || []).includes(p.id)) && st.status !== '已离职归档').length;
                return `<tr>
                  <td><strong>${p.name}</strong></td><td class="mono">${p.code}</td><td>${H.orgName(p.orgId)}</td><td>${H.deptName(p.deptId)}</td>
                  <td>${p.series}</td><td><span class="ant-tag ant-tag-processing">${p.rank}</span></td><td>${cnt} 人</td><td>${window.STATUS_TAG(p.status)}</td>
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
          <div class="table-footer"><span>共 ${filtered.length} 个岗位</span><span>基本序列 P1–P9，P6 起转入管理序列 M1–M9</span></div>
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
    const defaultSeries = editing?.series || '基本序列';
    const orgOpts = S.orgs.map(o => ({ value: o.id, label: `${o.name} (${o.code})` }));
    const deptOpts = (orgId) => S.depts.filter(d => d.orgId === orgId).map(d => ({ value: d.id, label: `${d.name} (${d.code})` }));
    window.openRichModal({
      title: editing ? `编辑岗位 · ${editing.name}` : '新增岗位',
      fields: [
        { key: 'orgId', label: '所属组织', type: 'selectObj', required: true, options: orgOpts },
        { key: 'deptId', label: '所属部门', type: 'selectObj', required: true, options: deptOpts(defaultOrgId) },
        { key: 'name', label: '岗位名称', required: true },
        { key: 'code', label: '岗位编码', required: true },
        { key: 'series', label: '岗位序列', type: 'select', required: true, options: ['基本序列', '管理序列'] },
        { key: 'rank', label: '职级（基本 P1-P9 / 管理 M1-M9）', type: 'selectObj', required: true, options: H.rankOptions(defaultSeries) },
        { key: 'sortOrder', label: '排序号', defaultValue: '10' },
        { key: 'status', label: '状态', type: 'select', options: ['已启用', '已停用'] },
        { key: 'note', label: '岗位说明', type: 'textarea' }
      ],
      initialValues: editing ? { ...editing } : { orgId: defaultOrgId, deptId: selDept?.id || deptOpts(defaultOrgId)[0]?.value || '', series: '基本序列', rank: 'P6', status: '已启用' },
      onFieldChange: (k, val) => {
        if (k === 'orgId') { const s = document.getElementById('crud-f-deptId'); if (s) s.innerHTML = deptOpts(val).map(o => `<option value="${o.value}">${o.label}</option>`).join(''); }
        if (k === 'series') { const s = document.getElementById('crud-f-rank'); if (s) s.innerHTML = H.rankOptions(val).map(o => `<option value="${o.value}">${o.label}</option>`).join(''); }
      },
      onSubmit: (v) => {
        if (S.positions.some(x => x.code.toLowerCase() === v.code.toLowerCase() && (!editing || x.id !== editing.id))) { window.showToast(`岗位编码 ${v.code} 已存在`, true); return false; }
        if (editing) {
          Object.assign(editing, v, { sortOrder: Number(v.sortOrder) || 0, version: editing.version + 1 });
          H.recordOpLog({ type: 'POSITION_UPDATE', action: '编辑岗位', targetType: 'POSITION', targetId: editing.id, reason: `更新岗位 ${editing.name}` });
          window.showToast('岗位已更新');
        } else {
          const item = { id: `pos-${Date.now()}`, ...v, sortOrder: Number(v.sortOrder) || 0, version: 1 };
          S.positions.push(item);
          H.recordOpLog({ type: 'POSITION_CREATE', action: '新增岗位', targetType: 'POSITION', targetId: item.id, reason: `新增岗位 ${item.name} (${item.series} ${item.rank})` });
          window.showToast('岗位创建成功');
        }
        window.render();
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
    const act = btn.getAttribute('data-pos-act'), id = btn.getAttribute('data-id'), p = S.positions.find(x => x.id === id);
    if (!p) return;
    const activeStaffCnt = S.staffs.filter(st => (st.positionId === id || (st.extraPositionIds || []).includes(id)) && st.status !== '已离职归档').length;
    if (act === 'edit') openPosModal(p);
    else if (act === 'detail') window.openDetailDrawer(`岗位详情 · ${p.name}`, [['岗位名称', p.name], ['岗位编码', p.code], ['所属组织', H.orgName(p.orgId)], ['所属部门', H.deptName(p.deptId)], ['岗位序列', p.series], ['职级', p.rank], ['在岗职员数', `${activeStaffCnt} 人`], ['状态 / 版本', `${p.status} · v${p.version}`], ['说明', p.note]]);
    else if (act === 'status') {
      const next = p.status === '已启用' ? '已停用' : '已启用';
      if (next === '已停用' && activeStaffCnt > 0) {
        window.showToast(`无法停用：当前仍有 ${activeStaffCnt} 名在岗职员绑定此岗位`, true);
        return;
      }
      H.openConfirmWithReason({ title: `${next === '已停用' ? '停用' : '启用'}岗位 · ${p.name}`, description: `二次确认：将岗位「${p.name}」变更为「${next}」？`, onConfirm: (reason) => { p.status = next; p.version += 1; H.recordOpLog({ type: 'POSITION_STATUS_CHANGE', action: `${next === '已停用' ? '停用' : '启用'}岗位`, targetType: 'POSITION', targetId: p.id, reason }); window.render(); window.showToast(`岗位已${next}`); } });
    } else if (act === 'delete') {
      if (activeStaffCnt > 0) { window.showToast(`无法删除：当前仍有 ${activeStaffCnt} 名在岗职员绑定此岗位`, true); return; }
      H.openConfirmWithReason({ title: `删除岗位 · ${p.name}`, description: `二次确认：删除岗位「${p.name}」？`, onConfirm: (reason) => { S.positions = S.positions.filter(x => x.id !== id); H.recordOpLog({ type: 'POSITION_DELETE', action: '删除岗位', targetType: 'POSITION', targetId: id, reason }); window.render(); window.showToast('岗位已删除'); } });
    }
  });
};

// ============================================================================
// 5. 职员管理 (/iam/staffs) — 角色展示名称 + 独立角色绑定按钮 + HR 档案字段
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

  return `
    <div class="page-header-row">
      <h2 class="page-header-title">职员管理</h2>
      <div style="display:flex;gap:8px;">
        <button class="ant-btn" id="btn-emp-rule">⚙ 工号规则（下个：${H.previewEmpNo()}）</button>
        <button class="ant-btn ant-btn-primary" id="btn-staff-create">+ 新增职员</button>
      </div>
    </div>
    <div class="dir-split">
      ${treeHtml}
      <div class="dir-main-pane">
        <div class="filter-bar"><div class="filter-group">
          <input class="ant-input" id="stf-f-empNo" style="width:120px;" placeholder="工号" value="${ui.empNo.replace(/"/g, '&quot;')}" />
          <input class="ant-input" id="stf-f-name" style="width:105px;" placeholder="职员姓名" value="${ui.realName.replace(/"/g, '&quot;')}" />
          <input class="ant-input" id="stf-f-mobile" style="width:130px;" placeholder="手机号" value="${ui.mobile.replace(/"/g, '&quot;')}" />
          <select class="ant-select" id="stf-f-pos"><option value="">全部岗位</option>${S.positions.map(p => `<option value="${p.id}" ${ui.positionId === p.id ? 'selected' : ''}>${p.name}</option>`).join('')}</select>
          <select class="ant-select" id="stf-f-role"><option value="">全部角色</option>${S.roleCatalog.map(r => `<option value="${r.code}" ${ui.role === r.code ? 'selected' : ''}>${r.name}</option>`).join('')}</select>
          <select class="ant-select" id="stf-f-status"><option value="">全部状态</option>${['在职', '已停用', '已离职归档'].map(s => `<option value="${s}" ${ui.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select>
          <button class="ant-btn ant-btn-primary" id="btn-stf-search">查询</button>
          <button class="ant-btn" id="btn-stf-reset">重置</button>
        </div></div>
        <div class="ant-table-wrap">
          <table class="ant-table">
            <thead><tr>
              <th>职员 / 关联账号</th><th>工号</th><th>性别</th><th>手机 / 邮箱</th>
              <th>组织 / 部门</th><th>岗位</th><th>角色</th><th>状态</th><th>操作</th>
            </tr></thead>
            <tbody id="stf-tbody">
              ${filtered.length === 0 ? `<tr><td colspan="9" style="text-align:center;color:#64748B;padding:28px;">暂无匹配职员</td></tr>` : filtered.map(st => {
                const u = H.userById(st.userId) || {};
                const av = u.avatarUrl ? `<img src="${u.avatarUrl}" style="width:32px;height:32px;border-radius:50%;object-fit:cover;flex-shrink:0;" />` : `<span style="width:32px;height:32px;border-radius:50%;background:#EAF0FD;color:#315ACB;display:inline-flex;align-items:center;justify-content:center;font-weight:600;font-size:13px;flex-shrink:0;">${st.realName.slice(0, 1)}</span>`;
                return `<tr>
                  <td><div style="display:flex;align-items:center;gap:10px;">${av}<div><div style="font-weight:600;">${st.realName}</div><div class="mono" style="color:#64748B;">${u.username || st.userId}</div></div></div></td>
                  <td class="mono">${st.empNo}</td><td>${H.genderText(u.gender)}</td>
                  <td><div class="mono">${u.mobile || '—'}</div><div class="mono" style="color:#64748B;">${u.email || '—'}</div></td>
                  <td><div>${H.orgName(st.orgId)}</div><div style="font-size:12px;color:#64748B;">主：${H.deptName(st.deptId)}${(st.extraDeptIds || []).length ? ` · 兼：${st.extraDeptIds.map(id => H.deptName(id)).join('、')}` : ''}</div></td>
                  <td><div>${H.posName(st.positionId)}</div>${(st.extraPositionIds || []).length ? `<div style="font-size:12px;color:#64748B;">兼：${st.extraPositionIds.map(id => H.posName(id)).join('、')}</div>` : ''}</td>
                  <td>${(st.roles || []).map(code => `<span class="ant-tag ant-tag-processing" style="margin:1px;" title="${code}">${H.roleName(code)}</span>`).join('') || '未分配'}</td>
                  <td>${window.STATUS_TAG(st.status)}</td>
                  <td><div class="table-actions">
                    <button class="ant-btn ant-btn-link" data-stf-act="detail" data-id="${st.id}">详情</button>
                    <button class="ant-btn ant-btn-link" data-stf-act="edit" data-id="${st.id}">编辑</button>
                    <button class="ant-btn ant-btn-link" data-stf-act="bindRole" data-id="${st.id}">角色绑定</button>
                    ${st.status !== '已离职归档' ? `<button class="ant-btn ant-btn-link" data-stf-act="status" data-id="${st.id}">${st.status === '在职' ? '停用' : '启用'}</button><button class="ant-btn ant-btn-link danger" data-stf-act="archive" data-id="${st.id}">归档</button>` : ''}
                  </div></td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
          <div class="table-footer"><span>共 ${filtered.length} 名职员</span><span>角色绑定由独立权限控制 · 含 HR 完整档案</span></div>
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

  // 独立角色绑定弹窗（仅展示当前租户可见的角色，租户管理员绝看不到系统超管，且校验互斥角色）
  const openRoleBindModal = (st) => {
    const visRoles = window.RBAC_STORE
      ? window.RBAC_STORE.roles.filter(r => window.RBAC_HELPERS.isRoleVisible(r) && r.status === '已启用')
      : S.roleCatalog;
    window.openRichModal({
      title: `角色绑定 · ${st.realName} (${st.empNo})`,
      fields: [
        { key: '_tip', label: '权限与可见范围校验', type: 'readonly', defaultValue: '仅展示当前租户可见的预置角色与本租户自定义角色（系统级角色对租户不可见）：' },
        { key: 'roles', label: '选择角色', type: 'checkboxes', options: visRoles.map(r => ({ value: r.code, label: `${r.name} (${r.risk})` })) },
        { key: 'reason', label: '变更原因（写入操作日志）', type: 'textarea', required: true, placeholder: '请输入本次角色授权或回收的原因...' }
      ],
      initialValues: { _tip: '仅展示当前租户可见的预置角色与本租户自定义角色（系统级角色对租户不可见）：', roles: st.roles || [], reason: '' },
      onSubmit: (v) => {
        const chosen = v.roles || [];
        if (window.RBAC_STORE) {
          for (const c of chosen) {
            const r = window.RBAC_HELPERS.roleByCode(c);
            const conflict = (r?.mutexCodes || []).find(mc => chosen.includes(mc));
            if (conflict) {
              window.showToast(`互斥冲突：「${r.name}」与「${window.RBAC_HELPERS.roleByCode(conflict)?.name || conflict}」不可同时绑定`, true);
              return false;
            }
          }
        }
        st.roles = chosen;
        H.recordOpLog({ type: 'STAFF_ROLE_BIND', action: '变更职员角色绑定', targetType: 'STAFF', targetId: st.id, reason: `${v.reason}（已绑：${st.roles.map(c => H.roleName(c)).join('、') || '无'}）` });
        window.render(); window.showToast('角色绑定已更新');
      }
    });
  };

  // 职员编辑/新增弹窗（不包含角色输入，包含 HR 就业经历/学习经历/个人介绍/个人简历）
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
        { key: 'leaveDate', label: '离职日期', placeholder: '在职留空，如 2026-12-31' },
        { key: 'orgId', label: '所属组织', type: 'selectObj', required: true, options: orgOpts },
        { key: 'deptId', label: '主部门', type: 'selectObj', required: true, options: deptOpts(defaultOrgId) },
        { key: 'positionId', label: '主岗位', type: 'selectObj', options: [{ value: '', label: '暂不分配' }, ...allPosOpts] },
        { key: 'status', label: '职员状态', type: 'select', options: ['在职', '已停用', '已离职归档'] },
        { key: 'extraDeptIds', label: '兼职部门（可多选）', type: 'checkboxes', options: allDeptCheckOpts },
        { key: 'extraPositionIds', label: '兼职岗位（可多选）', type: 'checkboxes', options: allPosOpts },
        { key: 'workExperiences', label: '就业经历（可添加多条，每条支持多附件）', type: 'list', withAttachments: true, itemFields: [
          { key: 'period', label: '起止时间', placeholder: '2022.01 - 2024.06' },
          { key: 'company', label: '公司名称', placeholder: '公司全称' },
          { key: 'title', label: '职位', placeholder: '如 高级工程师' },
          { key: 'duty', label: '主要职责', placeholder: '核心工作内容' }
        ]},
        { key: 'educationExperiences', label: '学习经历（可添加多条，每条支持多附件）', type: 'list', withAttachments: true, itemFields: [
          { key: 'period', label: '起止时间', placeholder: '2016.09 - 2020.06' },
          { key: 'school', label: '院校名称', placeholder: '学校名称' },
          { key: 'major', label: '专业', placeholder: '专业名称' },
          { key: 'degree', label: '学历', placeholder: '本科 / 硕士 / 博士' }
        ]},
        { key: 'bio', label: '个人介绍', type: 'textarea', placeholder: '个人技术专长与简介...' },
        { key: 'resumes', label: '个人简历与证明附件（支持上传多个）', type: 'multiFile' },
        { key: 'note', label: '备注', type: 'textarea' }
      ],
      initialValues: editing ? { ...editing } : { userId: S.users[S.users.length - 1]?.id || '', realName: '', empNo: H.previewEmpNo(), orgId: defaultOrgId, deptId: defaultDeptId, positionId: '', extraDeptIds: [], extraPositionIds: [], leaveDate: '', status: '在职', workExperiences: [], educationExperiences: [], bio: '', resumes: [] },
      onFieldChange: (k, val) => { if (k === 'orgId') { const s = document.getElementById('crud-f-deptId'); if (s) s.innerHTML = deptOpts(val).map(o => `<option value="${o.value}">${o.label}</option>`).join(''); } },
      onSubmit: (v) => {
        const extraDeptIds = (v.extraDeptIds || []).filter(id => id !== v.deptId);
        const extraPositionIds = (v.extraPositionIds || []).filter(id => id !== v.positionId);
        if (editing) {
          Object.assign(editing, v, { extraDeptIds, extraPositionIds });
          H.recordOpLog({ type: 'STAFF_UPDATE', action: '编辑职员档案', targetType: 'STAFF', targetId: editing.id, reason: `更新职员 ${editing.realName} 组织岗位与履历信息` });
          window.showToast('职员信息已更新');
        } else {
          const item = { id: `staff-${Date.now()}`, tenantId: 'control', ...v, roles: [], extraDeptIds, extraPositionIds };
          S.staffs.unshift(item);
          const u = H.userById(v.userId);
          if (u && !u.boundTenants.includes('control')) u.boundTenants.push('control');
          S.empNoRule.nextSeq += 1;
          H.recordOpLog({ type: 'STAFF_CREATE', action: '新增职员', targetType: 'STAFF', targetId: item.id, reason: `用户 ${v.userId} 入职为职员 ${item.realName} (${item.empNo})` });
          window.showToast(`职员 ${item.realName}（工号 ${item.empNo}）已创建，请使用「角色绑定」分配角色`);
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
    const act = btn.getAttribute('data-stf-act'), id = btn.getAttribute('data-id'), st = S.staffs.find(x => x.id === id);
    if (!st) return;
    const u = H.userById(st.userId) || {};
    if (act === 'edit') openStaffModal(st);
    else if (act === 'bindRole') openRoleBindModal(st);
    else if (act === 'detail') {
      window.openDetailDrawer(`职员档案 · ${st.realName}`, [
        ['职员 ID', st.id], ['所属租户', st.tenantId], ['关联用户', `${st.userId} (${u.username || '—'})`],
        ['工号', st.empNo], ['职员姓名', st.realName], ['性别', H.genderText(u.gender)], ['手机号', u.mobile], ['邮箱', u.email],
        ['所属组织', H.orgName(st.orgId)], ['主部门', H.deptName(st.deptId)],
        ['兼职部门', (st.extraDeptIds || []).map(x => H.deptName(x)).join('、') || '—'],
        ['主岗位', H.posName(st.positionId)],
        ['兼职岗位', (st.extraPositionIds || []).map(x => H.posName(x)).join('、') || '—'],
        ['绑定角色', (st.roles || []).map(c => H.roleName(c)).join('、') || '未分配'],
        ['入职日期', st.joinDate || '—'], ['离职日期', st.leaveDate || '—'], ['职员状态', st.status],
        ['就业经历', (st.workExperiences || []).map(w => `${w.period} | ${w.company} · ${w.title}（${w.duty || ''}）${(w.attachments || []).length ? ` [附件:${w.attachments.map(a => a.name).join(',')}]` : ''}`).join('\n') || '—'],
        ['学习经历', (st.educationExperiences || []).map(ed => `${ed.period} | ${ed.school} · ${ed.major} (${ed.degree})${(ed.attachments || []).length ? ` [附件:${ed.attachments.map(a => a.name).join(',')}]` : ''}`).join('\n') || '—'],
        ['个人介绍', st.bio || '—'],
        ['个人简历附件', (st.resumes || []).map(f => f.name).join('、') || '未上传'],
        ['备注', st.note || '—']
      ]);
    } else if (act === 'status') {
      const next = st.status === '在职' ? '已停用' : '在职';
      H.openConfirmWithReason({ title: `${next === '已停用' ? '停用' : '启用'}职员 · ${st.realName}`, description: `二次确认：将职员「${st.realName} (${st.empNo})」变更为「${next}」？`, onConfirm: (reason) => { st.status = next; H.recordOpLog({ type: 'STAFF_STATUS_CHANGE', action: `${next === '已停用' ? '停用' : '启用'}职员`, targetType: 'STAFF', targetId: st.id, reason }); window.render(); window.showToast(`职员已${next}`); } });
    } else if (act === 'archive') {
      window.openRichModal({
        title: `离职归档职员 · ${st.realName}`,
        fields: [
          { key: '_tip', label: '操作确认', type: 'readonly', defaultValue: `二次确认：将职员「${st.realName} (${st.empNo})」设为离职归档并回收权限？` },
          { key: 'leaveDate', label: '离职日期', required: true, defaultValue: new Date().toISOString().slice(0, 10) },
          { key: 'reason', label: '离职 / 归档原因（写入操作日志）', type: 'textarea', required: true }
        ],
        initialValues: { _tip: `二次确认：将职员「${st.realName} (${st.empNo})」设为离职归档并回收权限？`, leaveDate: st.leaveDate || new Date().toISOString().slice(0, 10), reason: '' },
        onSubmit: (v) => { st.status = '已离职归档'; st.leaveDate = v.leaveDate; H.recordOpLog({ type: 'STAFF_ARCHIVE', action: '离职归档职员', targetType: 'STAFF', targetId: st.id, reason: `离职日期 ${v.leaveDate}：${v.reason}` }); window.render(); window.showToast('职员已离职归档'); }
      });
    }
  });
};

// ============================================================================
// 6. 用户管理 (/iam/users) — 含国籍、民族、种族、身份证、护照、驾照、银行卡
// ============================================================================
window.renderUsersPage = function () {
  const S = window.DIR_STORE, H = window.DIR_HELPERS, ui = S.ui.users;
  const filtered = S.users.filter(u =>
    (!ui.username || u.username.toLowerCase().includes(ui.username.toLowerCase())) &&
    (!ui.displayName || u.displayName.toLowerCase().includes(ui.displayName.toLowerCase())) &&
    (!ui.mobile || (u.mobile || '').toLowerCase().includes(ui.mobile.toLowerCase())) &&
    (!ui.email || (u.email || '').toLowerCase().includes(ui.email.toLowerCase())) &&
    (!ui.nationality || (u.nationalities || []).some(n => (n.country || '').toLowerCase().includes(ui.nationality.toLowerCase()))) &&
    (!ui.accountStatus || u.accountStatus === ui.accountStatus)
  );

  return `
    <div class="page-header-row"><h2 class="page-header-title">用户管理（全局身份与自然人基础信息）</h2><button class="ant-btn ant-btn-primary" id="btn-user-create">+ 新增用户</button></div>
    <div class="filter-bar"><div class="filter-group">
      <input class="ant-input" id="u-f-username" style="width:125px;" placeholder="登录账号" value="${ui.username.replace(/"/g, '&quot;')}" />
      <input class="ant-input" id="u-f-display" style="width:115px;" placeholder="显示名称" value="${ui.displayName.replace(/"/g, '&quot;')}" />
      <input class="ant-input" id="u-f-mobile" style="width:130px;" placeholder="手机号" value="${ui.mobile.replace(/"/g, '&quot;')}" />
      <input class="ant-input" id="u-f-email" style="width:140px;" placeholder="邮箱" value="${ui.email.replace(/"/g, '&quot;')}" />
      <input class="ant-input" id="u-f-nat" style="width:100px;" placeholder="国籍" value="${ui.nationality.replace(/"/g, '&quot;')}" />
      <select class="ant-select" id="u-f-status"><option value="">全部状态</option>${['正常', '已锁定', '已停用'].map(s => `<option value="${s}" ${ui.accountStatus === s ? 'selected' : ''}>${s}</option>`).join('')}</select>
      <button class="ant-btn ant-btn-primary" id="btn-u-search">查询</button>
      <button class="ant-btn" id="btn-u-reset">重置</button>
    </div></div>
    <div class="ant-table-wrap">
      <table class="ant-table">
        <thead><tr>
          <th>头像 / 显示名</th><th>登录账号</th><th>性别 / 国籍 / 民族</th><th>手机号 / 邮箱</th>
          <th>证件与银行卡统计</th><th>已加入租户</th><th>状态</th><th>操作</th>
        </tr></thead>
        <tbody id="u-tbody">
          ${filtered.length === 0 ? `<tr><td colspan="8" style="text-align:center;color:#64748B;padding:28px;">暂无匹配用户</td></tr>` : filtered.map(u => {
            const av = u.avatarUrl ? `<img src="${u.avatarUrl}" style="width:30px;height:30px;border-radius:50%;object-fit:cover;" />` : `<span style="width:30px;height:30px;border-radius:50%;background:#EAF0FD;color:#315ACB;display:inline-flex;align-items:center;justify-content:center;font-weight:600;font-size:12px;">${u.displayName.slice(0, 1)}</span>`;
            const nats = (u.nationalities || []).map(n => n.country).filter(Boolean).join(' / ') || '—';
            const stats = `身份证 ${(u.idCards || []).length} · 护照 ${(u.passports || []).length} · 驾照 ${(u.driverLicenses || []).length} · 银行卡 ${(u.bankCards || []).length}`;
            return `<tr>
              <td><div style="display:flex;align-items:center;gap:8px;">${av}<strong>${u.displayName}</strong></div></td>
              <td class="mono">${u.username}</td>
              <td>${H.genderText(u.gender)} · ${nats} · ${u.ethnicity || '—'}</td>
              <td><div class="mono">${u.mobile || '—'}</div><div class="mono" style="color:#64748B;">${u.email || '—'}</div></td>
              <td style="font-size:12px;color:#334155;">${stats}</td>
              <td>${(u.boundTenants || []).map(t => `<span class="ant-tag ant-tag-processing" style="margin:1px;">${t}</span>`).join('') || '未入职'}</td>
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
      <div class="table-footer"><span>共 ${filtered.length} 个全局用户</span><span>支持多国籍、多证件、多银行卡及多张证件照片附件</span></div>
    </div>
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
      { key: 'nationalities', label: '国籍列表（支持多国籍）', type: 'list', withAttachments: false, itemFields: [
        { key: 'country', label: '国家 / 地区', placeholder: '如 中国 / 新加坡' },
        { key: 'primary', label: '性质', placeholder: '主国籍 / 第二国籍' }
      ]},
      { key: 'idCards', label: '身份证列表（每条可传多张正反面照片）', type: 'list', withAttachments: true, itemFields: [
        { key: 'no', label: '证件号码', placeholder: '18 位身份证号' },
        { key: 'issuer', label: '签发机关', placeholder: '如 上海市公安局浦东分局' },
        { key: 'expireAt', label: '有效期至', placeholder: '2035-01-01' }
      ]},
      { key: 'passports', label: '护照列表（每条可传多张照片）', type: 'list', withAttachments: true, itemFields: [
        { key: 'no', label: '护照号', placeholder: '如 E45891201' },
        { key: 'country', label: '签发国', placeholder: '如 中国' },
        { key: 'expireAt', label: '有效期至', placeholder: '2032-06-30' }
      ]},
      { key: 'driverLicenses', label: '驾照列表（每条可传多张照片）', type: 'list', withAttachments: true, itemFields: [
        { key: 'no', label: '驾照号', placeholder: '驾驶证号' },
        { key: 'carClass', label: '准驾车型', placeholder: 'C1 / C2' },
        { key: 'expireAt', label: '有效期至', placeholder: '2031-05-01' }
      ]},
      { key: 'bankCards', label: '银行卡列表（每条可传多张卡面照片）', type: 'list', withAttachments: true, itemFields: [
        { key: 'bankName', label: '开户行', placeholder: '如 招商银行上海张江支行' },
        { key: 'cardNo', label: '银行卡号', placeholder: '6225...' },
        { key: 'usage', label: '用途', placeholder: '工资卡 / 报销卡' }
      ]}
    ],
    initialValues: editing ? { ...editing } : { avatarUrl: '', gender: 'MALE', ethnicity: '汉族', race: '亚裔', accountStatus: '正常', nationalities: [{ country: '中国', primary: '主国籍' }], idCards: [], passports: [], driverLicenses: [], bankCards: [] },
    onSubmit: (v) => {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) { window.showToast('请输入有效邮箱', true); return false; }
      if (S.users.some(x => x.username.toLowerCase() === v.username.toLowerCase() && (!editing || x.id !== editing.id))) { window.showToast(`登录账号 ${v.username} 已存在`, true); return false; }
      if (editing) {
        Object.assign(editing, v);
        H.recordOpLog({ type: 'USER_UPDATE', action: '编辑用户基础信息', targetType: 'USER', targetId: editing.id, reason: `更新用户 ${editing.username}` });
        window.showToast('用户信息已更新');
      } else {
        const item = { id: `usr-${Date.now()}`, ...v, boundTenants: [], createdAt: H.nowIso(), lastLoginAt: '—' };
        S.users.unshift(item);
        H.recordOpLog({ type: 'USER_CREATE', action: '新增用户', targetType: 'USER', targetId: item.id, reason: `创建全局用户 ${item.username}` });
        window.showToast('用户已创建');
      }
      window.render();
    }
  });
  const apply = () => { Object.assign(ui, { username: document.getElementById('u-f-username').value.trim(), displayName: document.getElementById('u-f-display').value.trim(), mobile: document.getElementById('u-f-mobile').value.trim(), email: document.getElementById('u-f-email').value.trim(), nationality: document.getElementById('u-f-nat').value.trim(), accountStatus: document.getElementById('u-f-status').value }); window.render(); };
  document.getElementById('btn-u-search')?.addEventListener('click', apply);
  document.getElementById('u-f-status')?.addEventListener('change', apply);
  document.getElementById('btn-u-reset')?.addEventListener('click', () => { Object.assign(ui, { username: '', displayName: '', mobile: '', email: '', nationality: '', accountStatus: '' }); window.render(); });
  document.getElementById('btn-user-create')?.addEventListener('click', () => openUserModal(null));
  document.getElementById('u-tbody')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-u-act]'); if (!btn) return;
    const act = btn.getAttribute('data-u-act'), id = btn.getAttribute('data-id'), u = S.users.find(x => x.id === id);
    if (!u) return;
    const fmtAtt = (arr) => (arr || []).length ? ` [照片/附件: ${arr.map(a => a.name).join(', ')}]` : '';
    if (act === 'edit') openUserModal(u);
    else if (act === 'detail') {
      const linked = S.staffs.filter(st => st.userId === u.id).map(st => `${st.tenantId}: ${st.realName} (${st.empNo})`).join('；') || '暂未入职';
      window.openDetailDrawer(`用户完整档案 · ${u.username}`, [
        ['用户 ID', u.id], ['登录账号', u.username], ['显示名称', u.displayName],
        ['性别', H.genderText(u.gender)], ['手机号', u.mobile], ['邮箱', u.email],
        ['国籍列表', (u.nationalities || []).map(n => `${n.country}(${n.primary || ''})`).join('、') || '—'],
        ['民族 / 种族', `${u.ethnicity || '—'} / ${u.race || '—'}`],
        ['身份证列表', (u.idCards || []).map(c => `${c.no}（${c.issuer || ''}，至 ${c.expireAt || ''}）${fmtAtt(c.attachments)}`).join('\n') || '—'],
        ['护照列表', (u.passports || []).map(p => `${p.no}（${p.country || ''}，至 ${p.expireAt || ''}）${fmtAtt(p.attachments)}`).join('\n') || '—'],
        ['驾照列表', (u.driverLicenses || []).map(d => `${d.no}（${d.carClass || ''}，至 ${d.expireAt || ''}）${fmtAtt(d.attachments)}`).join('\n') || '—'],
        ['银行卡列表', (u.bankCards || []).map(b => `${b.bankName} · ${b.cardNo} [${b.usage || ''}]${fmtAtt(b.attachments)}`).join('\n') || '—'],
        ['账号状态', u.accountStatus], ['已加入租户', (u.boundTenants || []).join('、') || '无'],
        ['关联职员记录', linked], ['创建时间', u.createdAt], ['最近登录', u.lastLoginAt]
      ]);
    } else if (act === 'status') {
      const next = u.accountStatus === '正常' ? '已停用' : '正常';
      H.openConfirmWithReason({ title: `${next === '已停用' ? '停用' : '启用'}用户 · ${u.username}`, description: `二次确认：将用户「${u.username}」状态变更为「${next}」？`, onConfirm: (reason) => { u.accountStatus = next; H.recordOpLog({ type: 'USER_STATUS_CHANGE', action: `${next === '已停用' ? '停用' : '启用'}用户`, targetType: 'USER', targetId: u.id, reason }); window.render(); window.showToast(`用户已${next}`); } });
    }
  });
};

// ============================================================================
// 7. 操作日志 (/iam/diagnostics/operation-logs)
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
      <select class="ant-select" id="oplog-f-ttype"><option value="">全部目标类型</option>${['TENANT', 'STAFF', 'USER', 'ORG', 'DEPT', 'POSITION', 'REGION', 'REGION_LEVEL', 'RULE'].map(t => `<option value="${t}" ${ui.targetType === t ? 'selected' : ''}>${t}</option>`).join('')}</select>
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
            <td>${l.reason || '—'}</td><td>${window.STATUS_TAG(l.result)}</td><td class="mono">${l.timestamp}</td>
            <td><button class="ant-btn ant-btn-link" data-oplog-detail="${l.id}">详情</button></td>
          </tr>`).join('')}
        </tbody>
      </table>
      <div class="table-footer"><span>共 ${filtered.length} 条操作日志</span><span></span></div>
    </div>
  `;
};

window.wireOperationLogsHandlers = function () {
  const S = window.DIR_STORE, ui = S.ui.opLogs;
  const apply = () => { Object.assign(ui, { type: document.getElementById('oplog-f-type').value, staffId: document.getElementById('oplog-f-staff').value.trim(), targetType: document.getElementById('oplog-f-ttype').value, targetId: document.getElementById('oplog-f-tid').value.trim(), result: document.getElementById('oplog-f-res').value }); window.render(); };
  document.getElementById('btn-oplog-search')?.addEventListener('click', apply);
  ['oplog-f-type', 'oplog-f-ttype', 'oplog-f-res'].forEach(id => document.getElementById(id)?.addEventListener('change', apply));
  document.getElementById('btn-oplog-reset')?.addEventListener('click', () => { Object.assign(ui, { type: '', staffId: '', targetType: '', targetId: '', result: '' }); window.render(); });
  document.getElementById('oplog-tbody')?.addEventListener('click', (e) => {
    const id = e.target.closest('[data-oplog-detail]')?.getAttribute('data-oplog-detail'); if (!id) return;
    const l = S.operationLogs.find(x => x.id === id); if (!l) return;
    window.openDetailDrawer(`操作日志详情 · ${l.id}`, [['id', l.id], ['type', l.type], ['action', l.action], ['staffId', l.staffId], ['操作职员', l.staffName], ['targetType', l.targetType], ['targetId', l.targetId], ['reason', l.reason], ['result', l.result], ['timestamp', l.timestamp]]);
  });
};
