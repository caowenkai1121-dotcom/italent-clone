import { useState, useEffect } from 'react';
import { employeeApi, educationApi, workExpApi, certificateApi, familyApi, projectExpApi, languageSkillApi, subsetRecordApi, type Employee, type SubsetRecord } from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';
import PageToolbar from '../components/PageToolbar';

interface Props {
  onNavigate: (path: string) => void;
}

const ALL_SUBSET_TYPES = [
  '教育经历', '工作经历', '家庭成员', '考核结果', '培训经历',
  '表彰与奖励', '证书资质', '项目经验', '专业技能', '语言能力',
  '材料管理', '猎头费用', '办公用品申领', '奖惩记录', '推荐费子集',
];

type SubsetDataMap = {
  '教育经历': any[];
  '工作经历': any[];
  '证书资质': any[];
  '家庭成员': any[];
  '项目经验': any[];
  '语言能力': any[];
  '考核结果': SubsetRecord[];
  '培训经历': SubsetRecord[];
  '表彰与奖励': SubsetRecord[];
  '专业技能': SubsetRecord[];
  '材料管理': SubsetRecord[];
  '猎头费用': SubsetRecord[];
  '办公用品申领': SubsetRecord[];
  '奖惩记录': SubsetRecord[];
  '推荐费子集': SubsetRecord[];
};

function emptyDataMap(): SubsetDataMap {
  return {
    '教育经历': [], '工作经历': [], '证书资质': [],
    '家庭成员': [], '项目经验': [], '语言能力': [],
    '考核结果': [], '培训经历': [], '表彰与奖励': [],
    '专业技能': [], '材料管理': [], '猎头费用': [],
    '办公用品申领': [], '奖惩记录': [], '推荐费子集': [],
  };
}

export default function SubsetPage(_props: Props) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [subsetFilter, setSubsetFilter] = useState('');
  const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null);
  const [showAddSubset, setShowAddSubset] = useState(false);
  const [addSubsetForm, setAddSubsetForm] = useState<Record<string, string>>({});
  const [editingRecord, setEditingRecord] = useState<any>(null);
  const [subSearch, setSubSearch] = useState('');

  const [subsetData, setSubsetData] = useState<SubsetDataMap>(emptyDataMap());
  const [subLoading, setSubLoading] = useState(false);
  const [loadedSubsets, setLoadedSubsets] = useState<Set<string>>(new Set());
  const [subsetCounts, setSubsetCounts] = useState<Record<string, number>>({});

  const [error, setError] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => { setToastMsg(msg); setTimeout(() => setToastMsg(null), 2000); };
  const [subsetTab, setSubsetTab] = useState(0);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);

  useEffect(() => { document.title = '人员子集'; }, []);

  useEffect(() => {
    let cancelled = false;
    employeeApi.list({ page: '1', pageSize: '200' })
      .then(result => { if (!cancelled) { setEmployees(result.data); setLoading(false); if (result.data?.length > 0) setSelectedEmp(result.data[0]); } })
      .catch(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  // Lazy load subset data when filter changes
  useEffect(() => {
    if (!selectedEmp || !subsetFilter || loadedSubsets.has(subsetFilter)) return;
    let cancelled = false;
    setSubLoading(true);
    const empId = selectedEmp.id;

    const loadMap: Record<string, () => Promise<any>> = {
      '教育经历': () => educationApi.list(empId),
      '工作经历': () => workExpApi.list(empId),
      '证书资质': () => certificateApi.list(empId),
      '家庭成员': () => familyApi.list(empId),
      '项目经验': () => projectExpApi.list(empId),
      '语言能力': () => languageSkillApi.list(empId),
      '考核结果': () => subsetRecordApi.list(empId, '考核结果').then(r => r.data),
      '培训经历': () => subsetRecordApi.list(empId, '培训经历').then(r => r.data),
      '表彰与奖励': () => subsetRecordApi.list(empId, '表彰与奖励').then(r => r.data),
      '专业技能': () => subsetRecordApi.list(empId, '专业技能').then(r => r.data),
      '材料管理': () => subsetRecordApi.list(empId, '材料管理').then(r => r.data),
      '猎头费用': () => subsetRecordApi.list(empId, '猎头费用').then(r => r.data),
      '办公用品申领': () => subsetRecordApi.list(empId, '办公用品申领').then(r => r.data),
      '奖惩记录': () => subsetRecordApi.list(empId, '奖惩记录').then(r => r.data),
      '推荐费子集': () => subsetRecordApi.list(empId, '推荐费子集').then(r => r.data),
    };

    const loader = loadMap[subsetFilter];
    if (loader) {
      loader().then(data => {
        if (!cancelled) {
          setSubsetData(prev => ({ ...prev, [subsetFilter]: Array.isArray(data) ? data : [] }));
          setLoadedSubsets(prev => new Set(prev).add(subsetFilter));
          setSubsetCounts(prev => ({ ...prev, [subsetFilter]: Array.isArray(data) ? data.length : 0 }));
          setSubLoading(false);
        }
      }).catch(() => {
        if (!cancelled) {
          setSubsetData(prev => ({ ...prev, [subsetFilter]: [] }));
          setLoadedSubsets(prev => new Set(prev).add(subsetFilter));
          setSubsetCounts(prev => ({ ...prev, [subsetFilter]: 0 }));
          setSubLoading(false);
        }
      });
    }
    return () => { cancelled = true; };
  }, [selectedEmp?.id, subsetFilter]);

  // Fetch counts for all subset types when employee is selected
  useEffect(() => {
    if (!selectedEmp) return;
    const empId = selectedEmp.id;
    let cancelled = false;

    const countFetchers: Record<string, () => Promise<any>> = {
      '教育经历': () => educationApi.list(empId).catch(() => []),
      '工作经历': () => workExpApi.list(empId).catch(() => []),
      '证书资质': () => certificateApi.list(empId).catch(() => []),
      '家庭成员': () => familyApi.list(empId).catch(() => []),
      '项目经验': () => projectExpApi.list(empId).catch(() => []),
      '语言能力': () => languageSkillApi.list(empId).catch(() => []),
      '考核结果': () => subsetRecordApi.list(empId, '考核结果').then(r => r.data).catch(() => []),
      '培训经历': () => subsetRecordApi.list(empId, '培训经历').then(r => r.data).catch(() => []),
      '表彰与奖励': () => subsetRecordApi.list(empId, '表彰与奖励').then(r => r.data).catch(() => []),
      '专业技能': () => subsetRecordApi.list(empId, '专业技能').then(r => r.data).catch(() => []),
      '材料管理': () => subsetRecordApi.list(empId, '材料管理').then(r => r.data).catch(() => []),
      '猎头费用': () => subsetRecordApi.list(empId, '猎头费用').then(r => r.data).catch(() => []),
      '办公用品申领': () => subsetRecordApi.list(empId, '办公用品申领').then(r => r.data).catch(() => []),
      '奖惩记录': () => subsetRecordApi.list(empId, '奖惩记录').then(r => r.data).catch(() => []),
      '推荐费子集': () => subsetRecordApi.list(empId, '推荐费子集').then(r => r.data).catch(() => []),
    };

    Promise.all(
      Object.entries(countFetchers).map(([type, fetcher]) =>
        fetcher().then(data => ({ type, count: Array.isArray(data) ? data.length : 0 }))
      )
    ).then(results => {
      if (!cancelled) {
        const counts: Record<string, number> = {};
        results.forEach(r => { counts[r.type] = r.count; });
        setSubsetCounts(counts);
      }
    });

    return () => { cancelled = true; };
  }, [selectedEmp?.id]);

  const filtered = employees.filter(e => {
    if (search && !e.realName.includes(search) && !(e.nickname || '').includes(search)) return false;
    return true;
  });

  const getCurrentData = (): any[] => {
    return subsetData[subsetFilter as keyof SubsetDataMap] || [];
  };

  const filterSubsetData = (data: any[]): any[] => {
    if (!subSearch) return data;
    return data.filter((item: any) => {
      const searchable = Object.values(item).filter(v => typeof v === 'string').join(' ');
      return searchable.toLowerCase().includes(subSearch.toLowerCase());
    });
  };

  const getAddFields = (type: string): FormField[] => {
    switch (type) {
      case '教育经历': return [
        { key: 'school', label: '学校', type: 'text', placeholder: '输入学校名称', required: true },
        { key: 'major', label: '专业', type: 'text', placeholder: '输入专业' },
        { key: 'degree', label: '学历', type: 'text', placeholder: '如：本科、硕士' },
        { key: 'startDate', label: '开始日期', type: 'text', placeholder: 'YYYY-MM' },
        { key: 'endDate', label: '结束日期', type: 'text', placeholder: 'YYYY-MM' },
        { key: 'description', label: '描述', type: 'textarea', placeholder: '输入描述' },
      ];
      case '工作经历': return [
        { key: 'company', label: '公司', type: 'text', placeholder: '输入公司名称', required: true },
        { key: 'position', label: '职位', type: 'text', placeholder: '输入职位' },
        { key: 'startDate', label: '开始日期', type: 'text', placeholder: 'YYYY-MM' },
        { key: 'endDate', label: '结束日期', type: 'text', placeholder: 'YYYY-MM' },
        { key: 'description', label: '描述', type: 'textarea', placeholder: '输入描述' },
      ];
      case '证书资质': return [
        { key: 'name', label: '证书名称', type: 'text', placeholder: '输入证书名称', required: true },
        { key: 'org', label: '颁发机构', type: 'text', placeholder: '输入颁发机构' },
        { key: 'year', label: '获得年份', type: 'text', placeholder: 'YYYY' },
      ];
      case '家庭成员': return [
        { key: 'name', label: '姓名', type: 'text', placeholder: '输入姓名', required: true },
        { key: 'relation', label: '关系', type: 'text', placeholder: '如：配偶、子女' },
        { key: 'phone', label: '电话', type: 'text', placeholder: '输入电话' },
        { key: 'company', label: '工作单位', type: 'text', placeholder: '输入工作单位' },
      ];
      case '项目经验': return [
        { key: 'name', label: '项目名称', type: 'text', placeholder: '输入项目名称', required: true },
        { key: 'role', label: '担任角色', type: 'text', placeholder: '如：技术负责人' },
        { key: 'startDate', label: '开始日期', type: 'text', placeholder: 'YYYY-MM' },
        { key: 'endDate', label: '结束日期', type: 'text', placeholder: 'YYYY-MM' },
        { key: 'description', label: '描述', type: 'textarea', placeholder: '输入项目描述' },
      ];
      case '语言能力': return [
        { key: 'language', label: '语言', type: 'text', placeholder: '如：英语、日语', required: true },
        { key: 'level', label: '掌握程度', type: 'text', placeholder: '如：熟练、精通、CET-6' },
        { key: 'certificate', label: '证书名称', type: 'text', placeholder: '输入证书名称' },
        { key: 'score', label: '分数/等级', type: 'text', placeholder: '输入分数或等级' },
      ];
      case '考核结果': return [
        { key: 'name', label: '考核名称', type: 'text', placeholder: '输入考核名称', required: true },
        { key: 'field1', label: '考核结果', type: 'text', placeholder: '如：A、B、C、D' },
        { key: 'field2', label: '等级', type: 'text', placeholder: '如：优秀、良好' },
        { key: 'field3', label: '考核说明', type: 'text', placeholder: '如：年度综合评估' },
        { key: 'date1', label: '考核日期', type: 'text', placeholder: 'YYYY-MM-DD' },
        { key: 'description', label: '描述', type: 'textarea', placeholder: '输入描述' },
      ];
      case '培训经历': return [
        { key: 'name', label: '培训名称', type: 'text', placeholder: '输入培训名称', required: true },
        { key: 'field1', label: '培训类型', type: 'text', placeholder: '如：外部培训、内部培训' },
        { key: 'field2', label: '培训机构', type: 'text', placeholder: '输入培训机构' },
        { key: 'field3', label: '课时', type: 'text', placeholder: '如：40课时' },
        { key: 'date1', label: '开始日期', type: 'text', placeholder: 'YYYY-MM-DD' },
        { key: 'date2', label: '结束日期', type: 'text', placeholder: 'YYYY-MM-DD' },
        { key: 'description', label: '描述', type: 'textarea', placeholder: '输入描述' },
      ];
      case '表彰与奖励': return [
        { key: 'name', label: '奖项名称', type: 'text', placeholder: '输入奖项名称', required: true },
        { key: 'field1', label: '级别', type: 'text', placeholder: '如：公司级、部门级' },
        { key: 'field2', label: '类型', type: 'text', placeholder: '如：年度表彰' },
        { key: 'field3', label: '奖金/奖励', type: 'text', placeholder: '如：奖金5000元' },
        { key: 'date1', label: '获奖日期', type: 'text', placeholder: 'YYYY-MM-DD' },
      ];
      case '专业技能': return [
        { key: 'name', label: '技能名称', type: 'text', placeholder: '输入技能名称', required: true },
        { key: 'field1', label: '掌握程度', type: 'text', placeholder: '如：精通、熟练、了解' },
        { key: 'field2', label: '工具/平台', type: 'text', placeholder: '如：Figma、Sketch' },
        { key: 'field3', label: '经验年限', type: 'text', placeholder: '如：6年经验' },
      ];
      case '材料管理': return [
        { key: 'name', label: '材料名称', type: 'text', placeholder: '输入材料名称', required: true },
        { key: 'field1', label: '状态', type: 'text', placeholder: '如：已归档、待提交' },
        { key: 'field2', label: '归档位置', type: 'text', placeholder: '如：人事档案' },
        { key: 'date1', label: '提交日期', type: 'text', placeholder: 'YYYY-MM-DD' },
      ];
      case '猎头费用': return [
        { key: 'name', label: '费用名称', type: 'text', placeholder: '输入费用名称', required: true },
        { key: 'field1', label: '支付状态', type: 'text', placeholder: '如：已支付、待支付' },
        { key: 'field2', label: '渠道', type: 'text', placeholder: '如：猎聘' },
        { key: 'field3', label: '金额', type: 'text', placeholder: '如：15000元' },
        { key: 'date1', label: '支付日期', type: 'text', placeholder: 'YYYY-MM-DD' },
      ];
      case '办公用品申领': return [
        { key: 'name', label: '物品名称', type: 'text', placeholder: '输入物品名称', required: true },
        { key: 'field1', label: '发放状态', type: 'text', placeholder: '如：已发放、待发放' },
        { key: 'field2', label: '类别', type: 'text', placeholder: '如：IT设备' },
        { key: 'field3', label: '数量', type: 'text', placeholder: '如：1台' },
        { key: 'date1', label: '申领日期', type: 'text', placeholder: 'YYYY-MM-DD' },
      ];
      case '奖惩记录': return [
        { key: 'name', label: '记录名称', type: 'text', placeholder: '输入记录名称', required: true },
        { key: 'field1', label: '类型', type: 'text', placeholder: '如：警告、嘉奖' },
        { key: 'field2', label: '类别', type: 'text', placeholder: '如：考勤' },
        { key: 'date1', label: '日期', type: 'text', placeholder: 'YYYY-MM-DD' },
        { key: 'description', label: '描述', type: 'textarea', placeholder: '输入描述' },
      ];
      case '推荐费子集': return [
        { key: 'name', label: '费用名称', type: 'text', placeholder: '输入费用名称', required: true },
        { key: 'field1', label: '支付状态', type: 'text', placeholder: '如：已发放、待发放' },
        { key: 'field2', label: '类型', type: 'text', placeholder: '如：推荐入职' },
        { key: 'field3', label: '金额', type: 'text', placeholder: '如：2000元' },
        { key: 'date1', label: '日期', type: 'text', placeholder: 'YYYY-MM-DD' },
      ];
      default: return [
        { key: 'name', label: '名称', type: 'text', placeholder: '输入名称' },
        { key: 'description', label: '描述', type: 'textarea', placeholder: '输入描述' },
      ];
    }
  };

  const reloadSubset = (empId: number, type: string) => {
    const loadMap: Record<string, () => Promise<any>> = {
      '教育经历': () => educationApi.list(empId),
      '工作经历': () => workExpApi.list(empId),
      '证书资质': () => certificateApi.list(empId),
      '家庭成员': () => familyApi.list(empId),
      '项目经验': () => projectExpApi.list(empId),
      '语言能力': () => languageSkillApi.list(empId),
      '考核结果': () => subsetRecordApi.list(empId, '考核结果').then(r => r.data),
      '培训经历': () => subsetRecordApi.list(empId, '培训经历').then(r => r.data),
      '表彰与奖励': () => subsetRecordApi.list(empId, '表彰与奖励').then(r => r.data),
      '专业技能': () => subsetRecordApi.list(empId, '专业技能').then(r => r.data),
      '材料管理': () => subsetRecordApi.list(empId, '材料管理').then(r => r.data),
      '猎头费用': () => subsetRecordApi.list(empId, '猎头费用').then(r => r.data),
      '办公用品申领': () => subsetRecordApi.list(empId, '办公用品申领').then(r => r.data),
      '奖惩记录': () => subsetRecordApi.list(empId, '奖惩记录').then(r => r.data),
      '推荐费子集': () => subsetRecordApi.list(empId, '推荐费子集').then(r => r.data),
    };

    const loader = loadMap[type];
    if (loader) {
      loader().then(data => {
        setSubsetData(prev => ({ ...prev, [type]: Array.isArray(data) ? data : [] }));
        setSubsetCounts(prev => ({ ...prev, [type]: Array.isArray(data) ? data.length : 0 }));
      });
    }
  };

  const handleSave = () => {
    if (!selectedEmp) return;
    const form = addSubsetForm;
    const empId = selectedEmp.id;

    if (editingRecord) {
      let promise: Promise<any>;
      switch (subsetFilter) {
        case '教育经历':
          promise = educationApi.update(empId, editingRecord.id, { school: form.school || '', major: form.major, degree: form.degree, startDate: form.startDate, endDate: form.endDate, description: form.description });
          break;
        case '工作经历':
          promise = workExpApi.update(empId, editingRecord.id, { company: form.company || '', position: form.position, startDate: form.startDate, endDate: form.endDate, description: form.description });
          break;
        case '证书资质':
          promise = certificateApi.update(editingRecord.id, { name: form.name || '', org: form.org, year: form.year, employeeId: empId });
          break;
        case '家庭成员':
          promise = familyApi.update(editingRecord.id, { name: form.name || '', relation: form.relation, phone: form.phone, company: form.company, employeeId: empId });
          break;
        case '项目经验':
          promise = projectExpApi.update(editingRecord.id, { name: form.name || '', role: form.role, startDate: form.startDate, endDate: form.endDate, description: form.description, employeeId: empId });
          break;
        case '语言能力':
          promise = languageSkillApi.update(editingRecord.id, { language: form.language || '', level: form.level, certificate: form.certificate, score: form.score, employeeId: empId });
          break;
        default:
          promise = subsetRecordApi.update(editingRecord.id, {
            name: form.name || '', field1: form.field1, field2: form.field2, field3: form.field3,
            field4: form.field4, field5: form.field5, date1: form.date1 || undefined,
            date2: form.date2 || undefined, description: form.description,
          } as any);
      }

      promise.then(() => {
        setShowAddSubset(false);
        setAddSubsetForm({});
        setEditingRecord(null);
        reloadSubset(empId, subsetFilter);
      }).catch(() => setError('更新失败'));
    } else {
      let promise: Promise<any>;
      switch (subsetFilter) {
        case '教育经历':
          promise = educationApi.create(empId, { school: form.school || '', major: form.major, degree: form.degree, startDate: form.startDate, endDate: form.endDate, description: form.description });
          break;
        case '工作经历':
          promise = workExpApi.create(empId, { company: form.company || '', position: form.position, startDate: form.startDate, endDate: form.endDate, description: form.description });
          break;
        case '证书资质':
          promise = certificateApi.create({ name: form.name || '', org: form.org, year: form.year, employeeId: empId });
          break;
        case '家庭成员':
          promise = familyApi.create({ name: form.name || '', relation: form.relation, phone: form.phone, company: form.company, employeeId: empId });
          break;
        case '项目经验':
          promise = projectExpApi.create({ name: form.name || '', role: form.role, startDate: form.startDate, endDate: form.endDate, description: form.description, employeeId: empId });
          break;
        case '语言能力':
          promise = languageSkillApi.create({ language: form.language || '', level: form.level, certificate: form.certificate, score: form.score, employeeId: empId });
          break;
        default:
          promise = subsetRecordApi.create({
            employeeId: empId, subsetType: subsetFilter,
            name: form.name || '', field1: form.field1, field2: form.field2, field3: form.field3,
            field4: form.field4, field5: form.field5, date1: form.date1 || undefined,
            date2: form.date2 || undefined, description: form.description,
          } as any);
      }

      promise.then(() => {
        setShowAddSubset(false);
        setAddSubsetForm({});
        reloadSubset(empId, subsetFilter);
      }).catch(() => setError('创建失败'));
    }
  };

  const handleEdit = (record: any) => {
    const form: Record<string, string> = {};
    switch (subsetFilter) {
      case '教育经历':
        form.school = record.school || '';
        form.major = record.major || '';
        form.degree = record.degree || '';
        form.startDate = record.startDate || '';
        form.endDate = record.endDate || '';
        form.description = record.description || '';
        break;
      case '工作经历':
        form.company = record.company || '';
        form.position = record.position || '';
        form.startDate = record.startDate || '';
        form.endDate = record.endDate || '';
        form.description = record.description || '';
        break;
      case '证书资质':
        form.name = record.name || '';
        form.org = record.org || '';
        form.year = record.year || '';
        break;
      case '家庭成员':
        form.name = record.name || '';
        form.relation = record.relation || '';
        form.phone = record.phone || '';
        form.company = record.company || '';
        break;
      case '项目经验':
        form.name = record.name || '';
        form.role = record.role || '';
        form.startDate = record.startDate || '';
        form.endDate = record.endDate || '';
        form.description = record.description || '';
        break;
      case '语言能力':
        form.language = record.language || '';
        form.level = record.level || '';
        form.certificate = record.certificate || '';
        form.score = record.score || '';
        break;
      default:
        form.name = record.name || '';
        form.field1 = record.field1 || '';
        form.field2 = record.field2 || '';
        form.field3 = record.field3 || '';
        form.field4 = record.field4 || '';
        form.field5 = record.field5 || '';
        form.date1 = record.date1 || '';
        form.date2 = record.date2 || '';
        form.description = record.description || '';
    }
    setEditingRecord(record);
    setAddSubsetForm(form);
    setShowAddSubset(true);
  };

  const handleDelete = (record: any) => {
    if (!selectedEmp || !window.confirm('确定要删除这条记录吗？')) return;
    const empId = selectedEmp.id;

    let promise: Promise<any>;
    switch (subsetFilter) {
      case '教育经历':
        promise = educationApi.delete(empId, record.id);
        break;
      case '工作经历':
        promise = workExpApi.delete(empId, record.id);
        break;
      case '证书资质':
        promise = certificateApi.delete(record.id);
        break;
      case '家庭成员':
        promise = familyApi.delete(record.id);
        break;
      case '项目经验':
        promise = projectExpApi.delete(record.id);
        break;
      case '语言能力':
        promise = languageSkillApi.delete(record.id);
        break;
      default:
        promise = subsetRecordApi.delete(record.id);
    }

    promise.then(() => {
      reloadSubset(empId, subsetFilter);
    }).catch(() => setError('删除失败'));
  };

  const handleExportCSV = () => {
    const headers = ['子集类型', '记录数'];
    let csv = '\uFEFF' + headers.join(',') + '\n';
    for (const st of ALL_SUBSET_TYPES) {
      const count = subsetCounts[st] ?? 0;
      csv += '"' + st + '",' + count + '\n';
    }
    const b = new Blob([csv], {type:'text/csv'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = 'subsets.csv';
    a.click();
  };

  const isEditing = editingRecord !== null;
  const currentData = getCurrentData();
  const filteredData = filterSubsetData(currentData);

  const renderTable = (data: any[]) => {
    if (!subsetFilter || !selectedEmp) return null;

    const columnsMap: Record<string, { key: string; label: string }[]> = {
      '教育经历': [
        { key: 'school', label: '学校' }, { key: 'major', label: '专业' },
        { key: 'degree', label: '学历' }, { key: 'startDate', label: '开始日期' },
        { key: 'endDate', label: '结束日期' }, { key: 'description', label: '描述' },
      ],
      '工作经历': [
        { key: 'company', label: '公司' }, { key: 'position', label: '职位' },
        { key: 'startDate', label: '开始日期' }, { key: 'endDate', label: '结束日期' },
        { key: 'description', label: '描述' },
      ],
      '证书资质': [
        { key: 'name', label: '证书名称' }, { key: 'org', label: '颁发机构' },
        { key: 'year', label: '获得年份' },
      ],
      '家庭成员': [
        { key: 'name', label: '姓名' }, { key: 'relation', label: '关系' },
        { key: 'phone', label: '电话' }, { key: 'company', label: '工作单位' },
      ],
      '项目经验': [
        { key: 'name', label: '项目名称' }, { key: 'role', label: '担任角色' },
        { key: 'startDate', label: '开始日期' }, { key: 'endDate', label: '结束日期' },
        { key: 'description', label: '描述' },
      ],
      '语言能力': [
        { key: 'language', label: '语言' }, { key: 'level', label: '掌握程度' },
        { key: 'certificate', label: '证书名称' }, { key: 'score', label: '分数/等级' },
      ],
      '考核结果': [
        { key: 'name', label: '考核名称' }, { key: 'field1', label: '考核结果' },
        { key: 'field2', label: '等级' }, { key: 'field3', label: '考核说明' },
        { key: 'date1', label: '考核日期' }, { key: 'description', label: '描述' },
      ],
      '培训经历': [
        { key: 'name', label: '培训名称' }, { key: 'field1', label: '培训类型' },
        { key: 'field2', label: '培训机构' }, { key: 'field3', label: '课时' },
        { key: 'date1', label: '开始日期' }, { key: 'date2', label: '结束日期' },
        { key: 'description', label: '描述' },
      ],
      '表彰与奖励': [
        { key: 'name', label: '奖项名称' }, { key: 'field1', label: '级别' },
        { key: 'field2', label: '类型' }, { key: 'field3', label: '奖金/奖励' },
        { key: 'date1', label: '获奖日期' },
      ],
      '专业技能': [
        { key: 'name', label: '技能名称' }, { key: 'field1', label: '掌握程度' },
        { key: 'field2', label: '工具/平台' }, { key: 'field3', label: '经验年限' },
      ],
      '材料管理': [
        { key: 'name', label: '材料名称' }, { key: 'field1', label: '状态' },
        { key: 'field2', label: '归档位置' }, { key: 'date1', label: '提交日期' },
      ],
      '猎头费用': [
        { key: 'name', label: '费用名称' }, { key: 'field1', label: '支付状态' },
        { key: 'field2', label: '渠道' }, { key: 'field3', label: '金额' },
        { key: 'date1', label: '支付日期' },
      ],
      '办公用品申领': [
        { key: 'name', label: '物品名称' }, { key: 'field1', label: '发放状态' },
        { key: 'field2', label: '类别' }, { key: 'field3', label: '数量' },
        { key: 'date1', label: '申领日期' },
      ],
      '奖惩记录': [
        { key: 'name', label: '记录名称' }, { key: 'field1', label: '类型' },
        { key: 'field2', label: '类别' }, { key: 'date1', label: '日期' },
        { key: 'description', label: '描述' },
      ],
      '推荐费子集': [
        { key: 'name', label: '费用名称' }, { key: 'field1', label: '支付状态' },
        { key: 'field2', label: '类型' }, { key: 'field3', label: '金额' },
        { key: 'date1', label: '日期' },
      ],
    };

    const columns = columnsMap[subsetFilter] || [];

    if (data.length === 0) return null;

    return (
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
        <thead>
          <tr style={{ background: 'var(--bg-subtle)' }}>
            {columns.map(col => (
              <th key={col.key} style={th}>{col.label}</th>
            ))}
            <th style={th}>操作</th><th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>必填字段</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>更新时间</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>操作人</th>
          </tr></thead>
        <tbody>
          {data.map((row: any, idx: number) => (
            <tr key={row.id || idx} style={{ borderBottom: '1px solid var(--content-bg)' }}>
              {columns.map(col => (
                <td key={col.key} style={td}>{row[col.key] || '-'}</td>
              ))}
              <td style={td}>
                <button onClick={() => handleEdit(row)} style={btnEdit}>编辑</button>
                <button onClick={() => handleDelete(row)} style={btnDel}>删除</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%', backgroundColor: 'var(--bg-hover)' }}>
      {toastMsg && <div style={{position:'fixed', top:20, left:'50%', transform:'translateX(-50%)', background:'var(--primary-color)', color:'white', padding:'8px 20px', borderRadius:4, fontSize:13, zIndex:9999, boxShadow:'0 4px 12px rgba(0,0,0,0.15)'}}>{toastMsg}</div>}
      {/* Breadcrumb */}
      <div style={{ padding: '12px 16px 0' }}>
        <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 600 }}>人员子集</h2>
        <h4 style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400, margin: 0 }}>组织员工 / 人员子集</h4>
        <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '8px 0 0', color: 'var(--text-primary)' }}>人员子集概览</h3>
        <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0', color: 'var(--text-primary)' }}>自定义字段管理</h3>
        <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0', color: 'var(--text-primary)' }}>历史记录查询</h3>
        <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0', color: 'var(--text-primary)' }}>数据导出管理</h3>
        <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0', color: 'var(--text-primary)' }}>批量导入导出</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0', color: 'var(--text-primary)' }}>字段校验规则</h3>

      </div>
      <div style={{ padding: '0 16px', marginBottom: 12 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, background: 'var(--white)', borderRadius: 6, border: '1px solid var(--border-color)' }}>
          <thead>
            <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
              <th style={{ padding: '6px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', fontSize: 12 }}>子集类型</th>
              <th style={{ padding: '6px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', fontSize: 12 }}>记录数</th>
              <th style={{ padding: '6px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', fontSize: 12 }}>状态</th>
              <th style={{ padding: '6px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', fontSize: 12 }}>最后更新</th>
              <th style={{ padding: '6px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', fontSize: 12 }}>创建时间</th>
              <th style={{ padding: '6px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', fontSize: 12 }}>操作</th><th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>必填字段</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>更新时间</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>操作人</th>
            </tr></thead>
          <tbody>
            <tr><td colSpan={3} style={{ padding: '16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 12 }}>请选择员工查看详情</td></tr>
          </tbody>
        </table>
      </div>
      <PageToolbar
        showApproval showImport={false} showExport={false} showFilter={false}
        onSubmitApproval={() => showToast('请选择要提交审批的记录')}
        onWithdraw={() => showToast('请选择要撤回的申请')}
        onUrge={() => showToast('请选择要催办的审批')}
      />
      <h4 style={{ fontSize: 14, fontWeight: 600, margin: '16px 0 8px', color: 'var(--text-primary)' }}>人员子集配置</h4>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <button onClick={() => { setShowAddSubset(true); setAddSubsetForm({}); setEditingRecord(null); showToast('请在右侧选择子集类型后新增记录'); }} style={{ padding: '6px 16px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--primary-color)', color: '#fff', fontSize: 12, cursor: 'pointer' }}>新增</button>
        <PageToolbar
          showApproval={false} showImport showExport showFilter
          onImport={(file: File) => showToast('已选择文件: ' + file.name)}
          onExport={handleExportCSV}
          onFilter={() => showToast('筛选功能')}
        />
      </div>
      <div role="tablist" style={{ display: 'flex', gap: 0, padding: '0 16px', background: 'var(--white)', borderBottom: '1px solid var(--border-color)' }}>
        {['人员子集', '自定义字段', '历史记录', '数据导出', '统计分析', '字段映射', '权限设置', '批量导入'].map((t, i) => (
          <button key={t} role="tab" aria-selected={subsetTab === i} onClick={() => { setSubsetTab(i); showToast('切换到: ' + t); }} style={{
            padding: '8px 18px', border: 'none', background: 'transparent',
            color: subsetTab === i ? 'var(--primary-color)' : 'var(--text-secondary)', fontSize: 12,
            fontWeight: subsetTab === i ? 600 : 400, cursor: 'pointer',
            borderBottom: subsetTab === i ? '2px solid var(--primary-color)' : '2px solid transparent',
          }}>{t}</button>
        ))}
      </div>
      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
      {/* Left: Employee List */}
      <div style={{ width: 300, background: 'var(--white)', borderRight: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)' }}>
          <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 10 }}>人员子集</div>
          <input
            placeholder="搜索员工姓名/花名"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ width: '100%', border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 10px', fontSize: 12, boxSizing: 'border-box' }}
          />
          {search && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>找到 {filtered.length} 名员工</div>}
        </div>
        <div style={{ flex: 1, overflow: 'auto' }}>
          {loading ? (
            <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>加载中...</div>
          ) : (
            filtered.slice(0, 50).map(emp => (
              <div
                key={emp.id}
                onClick={() => { setSelectedEmp(emp); setSubsetFilter(''); setSubSearch(''); setSubsetData(emptyDataMap()); setLoadedSubsets(new Set()); }}
                style={{
                  padding: '8px 16px', cursor: 'pointer', borderBottom: '1px solid var(--content-bg)', fontSize: 13,
                  background: selectedEmp?.id === emp.id ? '#e8f3ff' : 'var(--white)',
                  borderLeft: selectedEmp?.id === emp.id ? '3px solid var(--primary-color)' : '3px solid transparent',
                  transition: 'background 0.15s',
                }}
              >
                <div style={{ fontWeight: 500 }}>{emp.realName}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{emp.department} · {emp.nickname || '-'}</div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Right: Subset Details */}
      <div style={{ flex: 1, padding: 20, overflow: 'auto' }}>
        {selectedEmp ? (
          <div>
            <div style={{ background: 'var(--white)', borderRadius: 6, padding: '16px 20px', marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 16 }}>{selectedEmp.realName} <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400 }}>{selectedEmp.department} · {selectedEmp.position}</span></h3>
            </div>

            <div style={{ background: 'var(--white)', borderRadius: 6, marginBottom: 12, overflow: 'hidden' }}>
              <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', flexWrap: 'wrap' }}>
                {ALL_SUBSET_TYPES.map(st => (
                  <button
                    key={st}
                    onClick={() => { setSubsetFilter(subsetFilter === st ? '' : st); setSubSearch(''); }}
                    style={{
                      padding: '10px 16px', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 12,
                      color: subsetFilter === st ? 'var(--primary-color)' : 'var(--text-secondary)',
                      borderBottom: subsetFilter === st ? '2px solid var(--primary-color)' : '2px solid transparent',
                      fontWeight: subsetFilter === st ? 500 : 400,
                      transition: 'all 0.15s',
                    }}
                  >
                    {st}
                    <span style={{
                      marginLeft: 6, padding: '1px 6px', borderRadius: 8, fontSize: 10,
                      background: subsetFilter === st ? 'var(--primary-color)' : 'var(--content-bg)',
                      color: subsetFilter === st ? 'var(--white)' : 'var(--text-muted)',
                    }}>
                      {subsetCounts[st] ?? '-'}
                    </span>
                  </button>
                ))}
              </div>

              <div style={{ padding: 20 }}>
                {!subsetFilter ? (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                    {ALL_SUBSET_TYPES.map(st => (
                      <div key={st} style={{
                        padding: 16, border: '1px solid var(--content-bg)', borderRadius: 6,
                        cursor: 'pointer', transition: 'all 0.15s',
                      }}
                        onClick={() => setSubsetFilter(st)}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--primary-color)'; e.currentTarget.style.boxShadow = '0 1px 4px rgba(51,112,255,0.1)'; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--content-bg)'; e.currentTarget.style.boxShadow = 'none'; }}
                      >
                        <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>{st}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                          {subsetCounts[st] !== undefined ? `${subsetCounts[st]} 条记录` : '加载中...'}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : subLoading && !loadedSubsets.has(subsetFilter) ? (
                  <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>加载中...</div>
                ) : (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>{subsetFilter}</span>
                        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                          共 {currentData.length} 条
                          {subSearch && filteredData.length !== currentData.length && ` · 筛选后 ${filteredData.length} 条`}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <input
                          placeholder="搜索..."
                          value={subSearch}
                          onChange={e => setSubSearch(e.target.value)}
                          style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '4px 10px', fontSize: 11, width: 160 }}
                        />
                        <button onClick={() => { setShowAddSubset(true); setAddSubsetForm({}); setEditingRecord(null); }}
                          style={{ padding: '5px 14px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>
                          + 新增
                        </button>
                      </div>
                    </div>
                    {currentData.length === 0 ? (
                      <SubsetEmpty
                        type={subsetFilter}
                        empName={selectedEmp.realName}
                        onAdd={() => { setShowAddSubset(true); setAddSubsetForm({}); setEditingRecord(null); }}
                      />
                    ) : filteredData.length === 0 && subSearch ? (
                      <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 13 }}>
                        未找到匹配"{subSearch}"的记录
                      </div>
                    ) : (
                      renderTable(filteredData)
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: 80, color: 'var(--text-muted)', fontSize: 14 }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>👤</div>
            <div>请从左侧选择员工查看人员子集</div>
          </div>
        )}
      </div>

      <FormModal
        visible={showAddSubset}
        title={isEditing ? `编辑${subsetFilter}` : `新增${subsetFilter}`}
        onClose={() => { setShowAddSubset(false); setAddSubsetForm({}); setEditingRecord(null); }}
        fields={getAddFields(subsetFilter)}
        form={addSubsetForm}
        setForm={setAddSubsetForm}
        onConfirm={handleSave}
        confirmText={isEditing ? '保存' : '创建'}
      />
      </div>
    </div>
  );
}

function SubsetEmpty({ type, empName, onAdd }: { type: string; empName: string; onAdd: () => void }) {
  return (
    <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text-muted)', fontSize: 13 }}>
      <div style={{ fontSize: 32, marginBottom: 8 }}>📋</div>
      <div>{type} - {empName}</div>
      <div style={{ marginTop: 12, background: 'var(--bg-subtle)', padding: 16, borderRadius: 6 }}>
        暂无{type}记录，请点击"新增"添加
      </div>
      <button onClick={onAdd} style={{ marginTop: 16, padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>
        + 新增{type}
      </button>
    
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border-color)' }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>刷新</button>
          <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>打印</button>
        </div>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共 0 条记录</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button style={{ padding: '6px 16px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--primary-color)', color: '#fff', fontSize: 12, cursor: 'pointer' }}>确认</button>
          <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>取消</button>
        </div>
      </div>
    </div>
  );
}

const th: React.CSSProperties = { padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', borderBottom: '1px solid var(--border-color)', fontSize: 12 };
const td: React.CSSProperties = { padding: '8px 12px', color: 'var(--text-primary)', fontSize: 12, borderBottom: '1px solid var(--content-bg)' };
const btnEdit: React.CSSProperties = { padding: '2px 8px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 3, cursor: 'pointer', fontSize: 11, marginRight: 4 };
const btnDel: React.CSSProperties = { padding: '2px 8px', background: '#e34d59', color: 'var(--white)', border: 'none', borderRadius: 3, cursor: 'pointer', fontSize: 11 };
