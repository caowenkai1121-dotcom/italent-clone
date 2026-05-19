import { useState, useEffect, useRef } from 'react';
import { employeeApi, orgApi, employeeFilterApi, dictionaryApi, italentApi, type Employee, type EmployeeSummary, type Department, type OrgUnit, type DataSourceResult } from '../api/client';
import FormModal, { type OptionItem } from '../components/shared/FormModal';
import PageToolbar from '../components/PageToolbar';

interface Props {
  currentPath: string;
  onNavigate: (path: string) => void;
}

type FilterTab = '人员' | '真实姓名' | '电子邮件' | '部门' | '职位';

const FILTER_TABS: FilterTab[] = ['人员', '真实姓名', '电子邮件', '部门', '职位'];

export default function OrgEmployeePage({ onNavigate }: Props) {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [total, setTotal] = useState(0);
  const [empSummary, setEmpSummary] = useState<EmployeeSummary | null>(null);
  const [targetCounts, setTargetCounts] = useState<Record<string, number>>({});
  const totalActive = empSummary?.totalActive ?? 0;
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [activeFilterTab, setActiveFilterTab] = useState<FilterTab>('人员');
  const [employmentType, setEmploymentType] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [departments, setDepartments] = useState<Department[]>([]);
  const [jobCategories, setJobCategories] = useState<string[]>([]);
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [orgTree, setOrgTree] = useState<OrgUnit[]>([]);
  const [selectedOrgUnit, setSelectedOrgUnit] = useState<number | null>(null);
  const [expandedOrgUnits, setExpandedOrgUnits] = useState<Set<number>>(new Set());
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [showAdvancedFilter, setShowAdvancedFilter] = useState(false);
  const [showCollectionDropdown, setShowCollectionDropdown] = useState(false);
  const [showCollectDropdown, setShowCollectDropdown] = useState(false);
  const collectRef = useRef<HTMLDivElement>(null);
  const collectionRef = useRef<HTMLDivElement>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [importModalVisible, setImportModalVisible] = useState(false);
  const [batchEditVisible, setBatchEditVisible] = useState(false);
  const [batchEditForm, setBatchEditForm] = useState<Record<string, string>>({ department: '', position: '', employmentType: '', status: '' });
  const [notificationVisible, setNotificationVisible] = useState(false);
  const [notificationForm, setNotificationForm] = useState<Record<string, string>>({ message: '', type: '系统通知' });
  const [refreshKey, setRefreshKey] = useState(0);
  const [advFilters, setAdvFilters] = useState({ position: '', gender: '', hireDateStart: '', hireDateEnd: '', personnelType: '', jobCategory: '', realName: '', employeeStatus: '', phone: '', email: '', idNumber: '', department: '', employForm: '', workLocation: '', education: '', birthDateStart: '', birthDateEnd: '', nickname: '', employeeNumber: '', employType: '', serviceType: '' });
  const [sortBy, setSortBy] = useState('id');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('DESC');
  const [activeEmployeeTab, setActiveEmployeeTab] = useState(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => { setToastMsg(msg); setTimeout(() => setToastMsg(null), 2000); };



  const [pageSize, setPageSize] = useState(300);
  const [showColumnPicker, setShowColumnPicker] = useState(false);
  const columnPickerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (columnPickerRef.current && !columnPickerRef.current.contains(e.target as Node)) setShowColumnPicker(false);
      if (collectionRef.current && !collectionRef.current.contains(e.target as Node)) setShowCollectionDropdown(false);
      if (collectRef.current && !collectRef.current.contains(e.target as Node)) setShowCollectDropdown(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);
  const [selectAllMatching, setSelectAllMatching] = useState(false);
  const [datasourceOptions, setDatasourceOptions] = useState<DataSourceResult[]>([]);
  const [printBadgeVisible, setPrintBadgeVisible] = useState(false);
  const [activePipeline, setActivePipeline] = useState('TenantBase.InServiceNavView');

  // Helper: extract dropdown options from datasource results
  const getDsOptions = (key: string): string[] => {
    const ds = datasourceOptions.find(d => d.key === key);
    if (ds && ds.dataSourceResults) return ds.dataSourceResults.map(r => r.text);
    return [];
  };

  // Column resize state
  const defaultColWidths: Record<string, number> = { checkbox: 36, nickname: 80, realName: 80, position: 100, department: 100, idNumber: 140, phone: 110, hireDate: 100, actions: 100 };
  const [colWidths, setColWidths] = useState<Record<string, number>>(() => {
    try { const s = localStorage.getItem('italent_col_widths'); if (s) return { ...defaultColWidths, ...JSON.parse(s) }; } catch {}
    return defaultColWidths;
  });
  const [resizing, setResizing] = useState<{ col: string; startX: number; startW: number } | null>(null);

  useEffect(() => {
    if (!resizing) return;
    const onMove = (e: MouseEvent) => {
      setColWidths(prev => {
        const diff = e.clientX - resizing.startX;
        const newW = Math.max(40, resizing.startW + diff);
        const next = { ...prev, [resizing.col]: newW };
        try { localStorage.setItem('italent_col_widths', JSON.stringify(next)); } catch {}
        return next;
      });
    };
    const onUp = () => setResizing(null);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
  }, [resizing]);

  // Compute sticky left offsets from column widths
  const stickyLefts = {
    checkbox: 0,
    nickname: colWidths.checkbox,
    realName: colWidths.checkbox + colWidths.nickname,
  };

  // Column visibility — matches target's column picker, persisted to localStorage
  type ColumnKey = 'gender' | 'jobCategory' | 'personnelType' | 'orgLevel1' | 'employmentType' | 'employForm' | 'lineManager' | 'employeeNumber' | 'email' | 'employeeStatus';
  const loadColumnPrefs = (): Record<ColumnKey, boolean> => {
    try {
      const stored = localStorage.getItem('italent_visible_columns');
      if (stored) return JSON.parse(stored);
    } catch {}
    return { gender: false, jobCategory: false, personnelType: false, orgLevel1: false, employmentType: false, employForm: false, lineManager: false, employeeNumber: false, email: false, employeeStatus: false };
  };
  const [visibleColumns, setVisibleColumns] = useState<Record<ColumnKey, boolean>>(loadColumnPrefs);
  const toggleColumn = (key: ColumnKey) => setVisibleColumns(prev => {
    const next = { ...prev, [key]: !prev[key] };
    try { localStorage.setItem('italent_visible_columns', JSON.stringify(next)); } catch {}
    return next;
  });
  const visibleColCount = Object.values(visibleColumns).filter(Boolean).length;
  const COLUMN_LABELS: Record<ColumnKey, string> = {
    gender: '性别', jobCategory: '岗位类别', personnelType: '人员类别',
    orgLevel1: '一级组织', employmentType: '雇佣关系', employForm: '用工形式', lineManager: '直线经理',
    employeeNumber: '工号', email: '邮箱', employeeStatus: '员工状态',
  };
  const totalColumns = 8 + visibleColCount; // checkbox + 7 base (nickname, realName, position, department, idNumber, phone, hireDate, actions) + optional
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      orgApi.departments().catch(() => [] as Department[]),
      orgApi.tree().catch(() => [] as OrgUnit[]),
      employeeApi.summary().catch(() => null),
      italentApi.countInfo().catch(() => null),
      italentApi.datasourceOnSearch().catch(() => [] as DataSourceResult[]),
      dictionaryApi.grouped().catch(() => ({}) as Record<string, {label:string;value:string}[]>),
    ]).then(([depts, tree, summary, countInfo, dsResults, dict]) => {
      if (cancelled) return;
      setDepartments(depts);
      setOrgTree(tree);
      if (summary) setEmpSummary(summary as EmployeeSummary);
      if (countInfo) {
        const counts: Record<string, number> = {};
        (countInfo as any).Data?.forEach((item: any) => { counts[item.viewName] = item.count; });
        setTargetCounts(counts);
      }
      if (dsResults && Array.isArray(dsResults)) setDatasourceOptions(dsResults as DataSourceResult[]);
      const groups = (dict as any).data || dict;
      if (groups && Array.isArray(groups['jobCategory'])) setJobCategories(groups['jobCategory']);
    });
    return () => { cancelled = true; };
  }, []);

  const [filterOptions, setFilterOptions] = useState<{ employmentTypes: string[]; employeeStatuses: string[] }>({ employmentTypes: [], employeeStatuses: [] });

  useEffect(() => {
    employeeFilterApi.options().then(res => {
      setFilterOptions({ employmentTypes: res.employmentTypes || [], employeeStatuses: res.employeeStatuses || [] });
    }).catch(() => { setError('加载筛选选项失败'); });
  }, []);

  useEffect(() => {
    let cancelled = false;
    const fetchEmployees = async () => {
      setLoading(true);
      try {
        const params: Record<string, any> = { page: page - 1, size: pageSize };
        // Build search string: combine search bar + advFilters for realName/nickname without overwriting
        const searchParts: string[] = [];
        if (search) searchParts.push(search);
        if (!search && advFilters.realName) searchParts.push(advFilters.realName);
        if (!search && !advFilters.realName && advFilters.nickname) searchParts.push(advFilters.nickname);
        if (searchParts.length > 0) params.search = searchParts.join(' ');
        if (departmentFilter) params.OIdDepartment = departmentFilter;
        if (employmentType) params.EmployType = employmentType;
        if (statusFilter) params.EmployeeStatus = statusFilter;
        if (advFilters.position) params.OIdJobPosition = advFilters.position;
        if (advFilters.gender) params.gender = advFilters.gender;
        if (advFilters.hireDateStart) params.hireDateStart = advFilters.hireDateStart;
        if (advFilters.hireDateEnd) params.hireDateEnd = advFilters.hireDateEnd;
        if (advFilters.personnelType) params.personnelType = advFilters.personnelType;
        if (advFilters.jobCategory) params.jobCategory = advFilters.jobCategory;
        if (!statusFilter && advFilters.employeeStatus) params.EmployeeStatus = advFilters.employeeStatus;
        if (advFilters.phone) params.phone = advFilters.phone;
        if (advFilters.email) params.email = advFilters.email;
        if (advFilters.idNumber) params.idNumber = advFilters.idNumber;
        if (!departmentFilter && advFilters.department) params.OIdDepartment = advFilters.department;
        if (advFilters.employeeNumber) params.employeeNumber = advFilters.employeeNumber;
        if (!employmentType && advFilters.employType) params.EmployType = advFilters.employType;
        if (advFilters.serviceType) params.serviceType = advFilters.serviceType;
        if (sortBy && sortOrder) params.sort = `${sortBy},${sortOrder}`;
        const result = await italentApi.tableList(params);
        if (!cancelled) {
          setEmployees(result.data);
          setTotal(result.total);
          setLoading(false);
        }
      } catch { if (!cancelled) setLoading(false); }
    };
    fetchEmployees();
    return () => { cancelled = true; };
  }, [page, search, departmentFilter, employmentType, statusFilter, refreshKey, sortBy, sortOrder]);

  const toggleSelectAll = () => {
    if (selectAllMatching) {
      setSelectAllMatching(false);
      setSelectedIds(new Set());
      return;
    }
    if (selectedIds.size === employees.length && employees.length > 0) {
      setSelectedIds(new Set());
      setSelectAllMatching(false);
    } else {
      setSelectedIds(new Set(employees.map(e => e.id)));
      setSelectAllMatching(false);
    }
  };

  const toggleSelectAllMatching = () => {
    setSelectAllMatching(true);
    setSelectedIds(new Set(employees.map(e => e.id)));
  };

  const toggleSelectOne = (id: number) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortOrder(prev => prev === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setSortBy(column);
      setSortOrder('ASC');
    }
    setPage(1);
  };

  const handleExportCSV = () => {
    const dataToExport = selectedIds.size > 0 ? employees.filter(e => selectedIds.has(e.id)) : employees;
    const columns = ['realName', 'nickname', 'employeeNumber', 'gender', 'department', 'position', 'employeeStatus', 'hireDate', 'email', 'phone'];
    const header = ['姓名', '花名', '工号', '性别', '部门', '职位', '状态', '入职日期', '邮箱', '电话'];
    const csvContent = header.join(',') + '\n' + dataToExport.map(e => columns.map(c => (e as any)[c] || '').join(',')).join('\n');
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `employees_${selectedIds.size > 0 ? 'selected' : 'filtered'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const clearFilters = () => {
    setSearch('');
    setActiveFilterTab('人员');
    setEmploymentType('');
    setStatusFilter('');
    setDepartmentFilter('');
    setSelectedOrgUnit(null);
    setActivePipeline('TenantBase.InServiceNavView');
    setSelectAllMatching(false);
    setAdvFilters({ position: '', gender: '', hireDateStart: '', hireDateEnd: '', personnelType: '', jobCategory: '', realName: '', employeeStatus: '', phone: '', email: '', idNumber: '', department: '', employForm: '', workLocation: '', education: '', birthDateStart: '', birthDateEnd: '', nickname: '', employeeNumber: '', employType: '', serviceType: '' });
    setPage(1);
  };

  const handleSidebarClick = (unit: OrgUnit) => {
    if (selectedOrgUnit === unit.id) {
      setSelectedOrgUnit(null);
      setDepartmentFilter('');
    } else {
      setSelectedOrgUnit(unit.id);
      // Match by department name — the /tree API already maps org_units to departments by name
      const matchingDept = departments.find(d => d.name === unit.name);
      setDepartmentFilter(matchingDept ? String(matchingDept.id) : '');
    }
    setPage(1);
  };

  const openAddModal = () => {
    setModalVisible(true);
  };

  const handleAddEmployee = async () => {
    setModalVisible(false);
    setRefreshKey(k => k + 1);
  };

  const handleInitiateDataCollection = async () => {
    if (selectedIds.size === 0) { alert('请先选择员工'); return; }
    try {
      await employeeApi.initiateDataCollection([...selectedIds]);
      alert('已发起信息采集');
      setSelectedIds(new Set());
    } catch { setError('操作失败，请重试'); }
  };

  const handleBatchEdit = () => {
    if (selectedIds.size === 0) { alert('请先选择员工'); return; }
    setBatchEditForm({ department: '', position: '', employmentType: '', status: '' });
    setBatchEditVisible(true);
  };

  const handleBatchEditConfirm = async () => {
    try {
      await employeeApi.batchUpdate([...selectedIds], batchEditForm);
      setBatchEditVisible(false);
      setSelectedIds(new Set());
      setRefreshKey(k => k + 1);
    } catch { setError('操作失败，请重试'); }
  };

  const handleBatchDownloadAttachments = () => {
    if (selectedIds.size === 0) { alert('请先选择员工'); return; }
    const ids = [...selectedIds].join(',');
    employeeApi.downloadAttachments(ids).then(blob => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'attachments.zip';
      a.click();
      URL.revokeObjectURL(url);
    }).catch(() => { setError('操作失败，请重试'); });
  };

  const handleSendNotificationConfirm = async () => {
    try {
      await employeeApi.sendNotification([...selectedIds], notificationForm.message, notificationForm.type);
      setNotificationVisible(false);
      alert('通知已发送');
    } catch { setError('操作失败，请重试'); }
  };

  const customStyles = '@keyframes pulse{0%,100%{opacity:0.4}50%{opacity:0.8}}@keyframes slideDown{from{opacity:0;max-height:0}to{opacity:1;max-height:200px}}.employee-row:hover .row-actions{opacity:1}.resize-handle{position:absolute;right:0;top:0;bottom:0;width:6px;cursor:col-resize;z-index:5}.resize-handle:hover{background:var(--primary-color);opacity:0.2}.tree-child-enter{animation:slideDown .2s ease-out forwards;overflow:hidden}';
  useEffect(() => {
    const el = document.createElement('style');
    el.textContent = customStyles;
    document.head.appendChild(el);
    return () => el.remove();
  }, []);
  return (
    <>
    {toastMsg && (
      <div style={{
        position: 'fixed', top: 20, left: '50%', transform: 'translateX(-50%)',
        background: 'var(--primary-color)', color: '#fff', padding: '8px 20px',
        borderRadius: 4, fontSize: 13, zIndex: 9999, boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
      }}>
        {toastMsg}
      </div>
    )}
    <div style={{ display: 'flex', height: '100%', backgroundColor: 'var(--bg-hover)', fontSize: 13 }}>

      {/* Main Content */}
      <div style={{ flex: 1, overflow: 'auto', padding: 16, minWidth: 0 }}>

        <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }}>
          <input type="checkbox" style={{ cursor: 'pointer' }} /> 全选
        </label>
        <PageToolbar showApproval showImport={false} showExport={false} showFilter={false} />
      </div>
      <h4 style={{ fontSize: 14, fontWeight: 600, margin: '16px 0 8px', color: 'var(--text-primary)' }}>人员信息列表</h4>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <button onClick={openAddModal} style={btnPrimaryStyle}>新增</button>
        <PageToolbar showApproval={false} showImport showExport showFilter
          onExport={handleExportCSV}
          onFilter={() => setShowAdvancedFilter(!showAdvancedFilter)}
        />
      </div>
      <div role="tablist" style={{ display: 'flex', gap: 0, marginBottom: 12 }}>
          {['全部在职', '正式人员', '实习生', '劳务人员', '兼职人员', '离职人员', '退休人员', '员工画像' ].map((t, i) => (
            <button key={t} role="tab" aria-selected={i === activeEmployeeTab} onClick={() => {
              setActiveEmployeeTab(i);
              if (t === '兼职人员' || t === '员工画像') { showToast(`${t}功能开发中`); setPage(1); return; }
              if (t === '全部在职') { setStatusFilter(''); setEmploymentType(''); setActivePipeline('TenantBase.InServiceNavView'); }
              else if (t === '正式人员') { setEmploymentType('内部员工'); setStatusFilter(''); setActivePipeline('TenantBase.FormalEmployeelNavView'); }
              else if (t === '实习生') { setEmploymentType('实习生'); setStatusFilter(''); setActivePipeline('TenantBase.TraineeNavVIew'); }
              else if (t === '劳务人员') { setEmploymentType('劳务人员'); setStatusFilter(''); setActivePipeline('TenantBase.LaborNavView'); }
              else if (t === '离职人员') { setStatusFilter('离职'); setEmploymentType(''); setActivePipeline('TenantBase.DimissionEmployeeInfoNavView'); }
              else if (t === '退休人员') { setStatusFilter('退休'); setEmploymentType(''); setActivePipeline('TenantBase.RetiredEmployeeInfoNavView'); }
              setPage(1);
            }} style={{
              padding: '6px 16px', border: 'none', background: i === activeEmployeeTab ? 'var(--primary-color)' : 'var(--white)',
              color: i === activeEmployeeTab ? 'var(--white)' : 'var(--text-secondary)', fontSize: 12,
              fontWeight: i === activeEmployeeTab ? 600 : 400, cursor: 'pointer', borderRadius: i === activeEmployeeTab ? '4px' : '0',
            }}>{t}</button>
          ))}
        </div>

        {/* Stat Badges — matching target process__title__warp style: colored block + h5 label + count */}
        <div style={{ display: 'flex', gap: 20, marginBottom: 16, alignItems: 'center', flexWrap: 'wrap' }}>
          {[
            { label: '全部在职', value: targetCounts['TenantBase.InServiceNavView'] ?? totalActive, color: '#0054f0', viewName: 'TenantBase.InServiceNavView' },
            { label: '正式人员', value: targetCounts['TenantBase.FormalEmployeelNavView'] ?? empSummary?.regular ?? '-', color: '#33383d', viewName: 'TenantBase.FormalEmployeelNavView' },
            { label: '实习生', value: targetCounts['TenantBase.TraineeNavVIew'] ?? empSummary?.intern ?? '-', color: '#33383d', viewName: 'TenantBase.TraineeNavVIew' },
            { label: '劳务人员', value: targetCounts['TenantBase.LaborNavView'] ?? empSummary?.labor ?? '-', color: '#33383d', viewName: 'TenantBase.LaborNavView' },
            { label: '外部人员', value: targetCounts['TenantBase.ExExternalNavView'] ?? empSummary?.external ?? '-', color: '#33383d', viewName: 'TenantBase.ExExternalNavView' },
            { label: '调出人员', value: targetCounts['TenantBase.TransferredPersonnel'] ?? empSummary?.transferredOut ?? '-', color: '#33383d', viewName: 'TenantBase.TransferredPersonnel' },
            { label: '离职人员', value: targetCounts['TenantBase.DimissionEmployeeInfoNavView'] ?? empSummary?.resigned ?? '-', color: '#33383d', viewName: 'TenantBase.DimissionEmployeeInfoNavView' },
            { label: '退休人员', value: targetCounts['TenantBase.RetiredEmployeeInfoNavView'] ?? empSummary?.retired ?? '-', color: '#33383d', viewName: 'TenantBase.RetiredEmployeeInfoNavView' },
          ].map(cat => {
            const isActive = activePipeline === cat.viewName;
            return (
            <div key={cat.label} onClick={() => {
              setActivePipeline(cat.viewName);
              if (cat.label === '全部在职') { setStatusFilter(''); setEmploymentType(''); }
              else if (cat.label === '正式人员') setEmploymentType('内部员工');
              else if (cat.label === '实习生') setEmploymentType('实习生');
              else if (cat.label === '劳务人员') setEmploymentType('劳务人员');
              else if (cat.label === '外部人员') setEmploymentType('外部人员');
              else if (cat.label === '离职人员') setStatusFilter('离职');
              else if (cat.label === '退休人员') setStatusFilter('退休');
              else if (cat.label === '调出人员') setStatusFilter('调出');
              setPage(1);
            }} style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <div style={{
                width: 8, height: 8, borderRadius: 2, flexShrink: 0,
                background: isActive ? '#0054f0' : '#c0c4cc',
              }} />
              <h5 style={{ fontSize: 12, fontWeight: 400, color: isActive ? '#0054f0' : '#33383d', margin: 0, whiteSpace: 'nowrap' }}>{cat.label}</h5>
              <span style={{ fontSize: 14, fontWeight: 600, color: isActive ? '#0054f0' : '#33383d' }}>{cat.value}</span>
            </div>
          )})}
        </div>

        {/* Filter + Action Bar — merged white panel matching target */}
        <div style={{ background: 'var(--white)', borderRadius: 6, marginBottom: 12 }}>
        {/* Filter Row */}
        <div style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', borderBottom: '1px solid var(--border-color)' }}>
          {/* Filter Tab Chips — inline text style matching target */}
          {FILTER_TABS.map((tab) => (
            <span key={tab}
              onClick={() => { setActiveFilterTab(tab); setPage(1); }}
              style={{
                cursor: 'pointer', fontSize: 12, whiteSpace: 'nowrap', marginRight: 12,
                color: activeFilterTab === tab ? '#0054f0' : 'var(--text-secondary)',
                fontWeight: activeFilterTab === tab ? 500 : 400,
              }}
            >
              {tab}
            </span>
          ))}

          {/* Search Input */}
          {activeFilterTab === '人员' ? (
            <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
              <span style={{ position: 'absolute', left: 8, color: '#c9cdd4', fontSize: 12, pointerEvents: 'none', lineHeight: 1 }}>🔍</span>
              <input
                placeholder="搜索姓名/花名"
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
                style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '4px 10px 4px 26px', width: 180, fontSize: 12 }}
              />
            </span>
          ) : activeFilterTab === '真实姓名' ? (
            <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
              <span style={{ position: 'absolute', left: 8, color: '#c9cdd4', fontSize: 12, pointerEvents: 'none', lineHeight: 1 }}>🔍</span>
              <input
                placeholder="搜索真实姓名"
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
                style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '4px 10px 4px 26px', width: 180, fontSize: 12 }}
              />
            </span>
          ) : activeFilterTab === '电子邮件' ? (
            <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
              <span style={{ position: 'absolute', left: 8, color: '#c9cdd4', fontSize: 12, pointerEvents: 'none', lineHeight: 1 }}>🔍</span>
              <input
                placeholder="搜索电子邮件"
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
                style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '4px 10px 4px 26px', width: 180, fontSize: 12 }}
              />
            </span>
          ) : activeFilterTab === '部门' ? (
            <select
              value={departmentFilter}
              onChange={e => { setDepartmentFilter(e.target.value); setPage(1); }}
              style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '4px 10px', width: 180, fontSize: 12 }}
            >
              <option value="">全部部门</option>
              {/* Use datasource department options if available, fall back to departments array */}
              {(() => {
                const dsDepts = getDsOptions('TenantBase.OIdDepartment');
                if (dsDepts.length > 0) return dsDepts.map((name, i) => <option key={'dsd' + i} value={name}>{name}</option>);
                return departments.map(d => <option key={d.id} value={String(d.id)}>{d.name}</option>);
              })()}
            </select>
          ) : (
            <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
              <span style={{ position: 'absolute', left: 8, color: '#c9cdd4', fontSize: 12, pointerEvents: 'none', lineHeight: 1 }}>🔍</span>
              <input
                placeholder="搜索职位"
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
                style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '4px 10px 4px 26px', width: 180, fontSize: 12 }}
              />
            </span>
          )}

          {/* Employment Type */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>雇佣关系：</span>
            <select
              value={employmentType}
              onChange={e => { setEmploymentType(e.target.value); setPage(1); }}
              style={{ border: '1px solid var(--border-color)', borderRadius: 3, padding: '2px 4px', fontSize: 12, color: 'var(--text-primary)', background: 'var(--white)' }}
            >
              <option value="">内部员工, 实习生</option>
              <option value="内部员工">内部员工</option>
              <option value="实习生">实习生</option>
              <option value="劳务人员">劳务人员</option>
              <option value="外部人员">外部人员</option>
            </select>
          </div>

          <span onClick={() => setShowAdvancedFilter(!showAdvancedFilter)} style={{ color: '#0054f0', cursor: 'pointer', fontSize: 12, marginLeft: 8 }}>
            高级筛选
          </span>
          <span onClick={clearFilters} style={{ color: '#0054f0', cursor: 'pointer', fontSize: 12, marginLeft: 12 }}>
            清空已选
          </span>
        </div>

      {/* Action Buttons Row */}
      <div style={{ padding: '8px 16px', display: 'flex', gap: 8, alignItems: 'center' }}>
        <div style={{ position: 'relative' }} ref={collectRef}>
          <button
            onClick={() => setShowCollectDropdown(!showCollectDropdown)}
            style={{ ...actionBtnStyle, display: 'flex', alignItems: 'center', gap: 4 }}
          >
            发起信息采集
            <span style={{ fontSize: 10 }}>▼</span>
          </button>
          {showCollectDropdown && (
            <div style={{
              position: 'absolute', left: 0, top: '100%', zIndex: 100,
              background: 'var(--white)', borderRadius: 6, boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
              minWidth: 180, padding: '4px 0', marginTop: 4,
            }}>
              {['发起入职信息采集', '发起合同信息采集', '发起证件信息采集'].map(label => (
                <div key={label}
                  onClick={() => { setShowCollectDropdown(false); handleInitiateDataCollection(); }}
                  style={{ padding: '8px 16px', cursor: 'pointer', fontSize: 12, color: 'var(--text-secondary)' }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-hover)'; e.currentTarget.style.color = 'var(--primary-color)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = ''; e.currentTarget.style.color = 'var(--text-secondary)'; }}
                >{label}</div>
              ))}
            </div>
          )}
        </div>
        <button onClick={handleBatchEdit} style={actionBtnStyle}>批量编辑</button>
        <button onClick={handleBatchDownloadAttachments} style={actionBtnStyle}>批量下载附件</button>
        <button onClick={openAddModal} style={btnPrimaryStyle}>新增员工</button>
        <div style={{ position: 'relative', marginLeft: 'auto' }} ref={collectionRef}>
          <button
            onClick={() => setShowCollectionDropdown(!showCollectionDropdown)}
            style={{ ...actionBtnStyle, display: 'flex', alignItems: 'center', gap: 4 }}
          >
            更多操作
            <span style={{ fontSize: 10 }}>▼</span>
          </button>
          {showCollectionDropdown && (
            <div style={{
              position: 'absolute', right: 0, top: '100%', zIndex: 100,
              background: 'var(--white)', borderRadius: 6, boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
              minWidth: 140, padding: '4px 0', marginTop: 4,
            }}>
              <div onClick={() => { setShowCollectionDropdown(false); setImportModalVisible(true); }}
                style={{ padding: '8px 16px', cursor: 'pointer', fontSize: 12, color: 'var(--text-secondary)' }}>
                导入
              </div>
              <div onClick={() => { setShowCollectionDropdown(false);
                const dataToExport = selectedIds.size > 0 ? employees.filter(e => selectedIds.has(e.id)) : employees;
                const columns = ['realName', 'nickname', 'employeeNumber', 'gender', 'department', 'position', 'employeeStatus', 'hireDate', 'email', 'phone'];
                const header = ['姓名', '花名', '工号', '性别', '部门', '职位', '状态', '入职日期', '邮箱', '电话'];
                const csv = [header.join(',')].concat(dataToExport.map(e => columns.map(c => (e as any)[c] || '').join(','))).join('\n');
                const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `employees_${selectedIds.size > 0 ? 'selected' : 'filtered'}.csv`;
                a.click();
                URL.revokeObjectURL(url);
              }} style={{ padding: '8px 16px', cursor: 'pointer', fontSize: 12, color: 'var(--text-secondary)' }}>
                导出
              </div>
              <div onClick={() => { setShowCollectionDropdown(false); setPrintBadgeVisible(true); }}
                style={{ padding: '8px 16px', cursor: 'pointer', fontSize: 12, color: 'var(--text-secondary)' }}>
                打印工牌
              </div>
            </div>
          )}
        </div>
      </div>
      </div>

      {/* Advanced Filter Panel */}
      {showAdvancedFilter && (
        <>
          <div style={{ position: 'fixed', inset: 0, zIndex: 99, background: 'rgba(0,0,0,0.1)' }} onClick={() => setShowAdvancedFilter(false)} />
          <div style={{
            position: 'fixed', top: 50, right: 0, bottom: 0, width: 320, zIndex: 100,
            background: 'var(--white)', boxShadow: '-4px 0 20px rgba(0,0,0,0.12)',
            display: 'flex', flexDirection: 'column',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', borderBottom: '1px solid var(--border-color)' }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>高级筛选</span>
              <button onClick={() => setShowAdvancedFilter(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: 'var(--text-muted)', padding: 0, lineHeight: 1 }}>×</button>
            </div>
            <div style={{ flex: 1, overflow: 'auto', padding: 16 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  { key: 'realName', label: '真实姓名', type: 'input', placeholder: '请输入' },
                  { key: 'position', label: '职位', type: 'input', placeholder: '请输入职位' },
                  { key: 'gender', label: '性别', type: 'select', options: ['', ...(getDsOptions('Gender').length > 0 ? getDsOptions('Gender') : ['男', '女'])], optionLabels: ['不限', ...(getDsOptions('Gender').length > 0 ? getDsOptions('Gender') : ['男', '女'])] },
                  { key: 'employeeStatus', label: '人员状态', type: 'select', options: ['', ...(getDsOptions('TenantBase.EmployeeStatus').length > 0 ? getDsOptions('TenantBase.EmployeeStatus') : filterOptions.employeeStatuses)], optionLabels: ['不限', ...(getDsOptions('TenantBase.EmployeeStatus').length > 0 ? getDsOptions('TenantBase.EmployeeStatus') : filterOptions.employeeStatuses)] },
                  { key: 'personnelType', label: '人员类别', type: 'select', options: filterOptions.employmentTypes.length > 0 ? ['', ...filterOptions.employmentTypes] : [''], optionLabels: filterOptions.employmentTypes.length > 0 ? ['不限', ...filterOptions.employmentTypes] : ['不限'] },
                  { key: 'jobCategory', label: '岗位类别', type: 'select', options: ['', ...jobCategories], optionLabels: ['不限', ...jobCategories] },
                  { key: 'phone', label: '手机号码', type: 'input', placeholder: '请输入手机号' },
                  { key: 'email', label: '电子邮件', type: 'input', placeholder: '请输入邮箱' },
                  { key: 'idNumber', label: '身份证件号', type: 'input', placeholder: '请输入证件号' },
                  { key: 'hireDateStart', label: '入职日期开始', type: 'date', placeholder: '' },
                  { key: 'hireDateEnd', label: '入职日期结束', type: 'date', placeholder: '' },
                  { key: 'department', label: '部门', type: 'input', placeholder: '请输入部门' },
                  { key: 'employForm', label: '用工形式', type: 'select', options: ['', '全职', '兼职', '劳务派遣', '顾问'], optionLabels: ['不限', '全职', '兼职', '劳务派遣', '顾问'] },
                  { key: 'workLocation', label: '工作地点', type: 'input', placeholder: '请输入工作地点' },
                  { key: 'education', label: '学历', type: 'select', options: ['', '博士', '硕士', '本科', '大专', '高中', '其他'], optionLabels: ['不限', '博士', '硕士', '本科', '大专', '高中', '其他'] },
                  { key: 'birthDateStart', label: '出生日期开始', type: 'date', placeholder: '' },
                  { key: 'birthDateEnd', label: '出生日期结束', type: 'date', placeholder: '' },
                  { key: 'nickname', label: '花名', type: 'input', placeholder: '请输入花名' },
                  { key: 'employeeNumber', label: '工号', type: 'input', placeholder: '请输入工号' },
                  { key: 'employType', label: '雇佣关系', type: 'select', options: ['', ...(getDsOptions('TenantBase.EmployType').length > 0 ? getDsOptions('TenantBase.EmployType') : ['内部员工', '实习生', '劳务人员', '外部人员'])], optionLabels: ['不限', ...(getDsOptions('TenantBase.EmployType').length > 0 ? getDsOptions('TenantBase.EmployType') : ['内部员工', '实习生', '劳务人员', '外部人员'])] },
                  { key: 'serviceType', label: '任职类型', type: 'select', options: ['', ...(getDsOptions('TenantBase.ServiceTypeTriggerDataSource').length > 0 ? getDsOptions('TenantBase.ServiceTypeTriggerDataSource') : ['全职', '兼职', '劳务派遣', '顾问', '返聘'])], optionLabels: ['不限', ...(getDsOptions('TenantBase.ServiceTypeTriggerDataSource').length > 0 ? getDsOptions('TenantBase.ServiceTypeTriggerDataSource') : ['全职', '兼职', '劳务派遣', '顾问', '返聘'])] },
                ].map(f => (
                  <div key={f.key} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <label style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{f.label}</label>
                    {f.type === 'select' ? (
                      <select value={(advFilters as any)[f.key]} onChange={e => setAdvFilters(p => ({ ...p, [f.key]: e.target.value }))}
                        style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 10px', fontSize: 12, width: '100%' }}>
                        {(f.options ?? []).map((o: string, i: number) => <option key={o} value={o}>{f.optionLabels?.[i] ?? o}</option>)}
                      </select>
                    ) : (
                      <input type={f.type === 'date' ? 'date' : 'text'} value={(advFilters as any)[f.key]} onChange={e => setAdvFilters(p => ({ ...p, [f.key]: e.target.value }))}
                        style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 10px', fontSize: 12 }} placeholder={f.placeholder} />
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border-color)', display: 'flex', gap: 8 }}>
              <button onClick={clearFilters} style={{ flex: 1, ...actionBtnStyle }}>重置</button>
              <button onClick={() => { setRefreshKey(k => k + 1); setShowAdvancedFilter(false); }} style={{ flex: 1, ...btnPrimaryStyle }}>查询</button>
            </div>
          </div>
        </>
      )}

      {/* Batch Actions Toolbar */}
      {selectedIds.size > 0 && (
        <div style={{ background: '#e8f3ff', borderRadius: 6, padding: '8px 16px', marginBottom: 12, border: '1px solid #b7d6f5' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 12, color: 'var(--primary-color)', fontWeight: 500 }}>
            {selectAllMatching ? `已选全部 ${total} 项` : `已选 ${selectedIds.size} 项`}
          </span>
          {!selectAllMatching && selectedIds.size === employees.length && total > employees.length && (
            <button onClick={toggleSelectAllMatching}
              style={{ background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, textDecoration: 'underline', padding: 0 }}>
              全选所有匹配结果({total}条)
            </button>
          )}
          <button
            onClick={async () => {
              const count = selectAllMatching ? total : selectedIds.size;
              if (!confirm(`确定删除${selectAllMatching ? '全部匹配的' : '选中的'} ${count} 名员工？此操作不可撤回。`)) return;
              try {
                await employeeApi.batchDelete([...selectedIds]);
                setSelectedIds(new Set());
                setSelectAllMatching(false);
                setRefreshKey(k => k + 1);
              } catch { setError('操作失败，请重试'); }
            }}
            style={{ ...actionBtnStyle, color: 'var(--danger)', borderColor: 'var(--danger)' }}
          >
            批量删除
          </button>
          <select
            defaultValue=""
            onChange={async (e) => {
              const v = e.target.value;
              if (!v) return;
              try {
                await employeeApi.batchUpdateStatus([...selectedIds], v);
                setSelectedIds(new Set());
                setRefreshKey(k => k + 1);
              } catch { setError('操作失败，请重试'); }
            }}
            style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '4px 8px', fontSize: 12 }}
          >
            <option value="">批量修改状态</option>
            <option value="在职">在职</option>
            <option value="离职">离职</option>
            <option value="退休">退休</option>
            <option value="试用">试用</option>
            <option value="停薪留职">停薪留职</option>
          </select>
          <button onClick={() => setSelectedIds(new Set())} style={{ ...actionBtnStyle, marginLeft: 'auto' }}>取消选择</button>
        </div>
        </div>
      )}

      {/* Data Table */}
      <div style={{ background: 'var(--white)', borderRadius: 6, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto', maxHeight: 'calc(100vh - 360px)', overflowY: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, fontSize: 12, minWidth: 1100 }}>
            <thead>
              <tr style={{ background: '#fafbfc', borderBottom: '1px solid var(--border-color)', position: 'sticky', top: 0, zIndex: 3 }}>
                <ResizeTh col="checkbox" width={colWidths.checkbox} sticky left={stickyLefts.checkbox} resizing={resizing} setResizing={setResizing}>
                  <input type="checkbox" checked={selectedIds.size === employees.length && employees.length > 0} onChange={toggleSelectAll} />
                </ResizeTh>
                <ResizeTh col="nickname" width={colWidths.nickname} sticky left={stickyLefts.nickname} resizing={resizing} setResizing={setResizing} sortable column="nickname" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort}>花名</ResizeTh>
                <ResizeTh col="realName" width={colWidths.realName} sticky left={stickyLefts.realName} resizing={resizing} setResizing={setResizing} sortable column="realName" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort}>真实姓名</ResizeTh>
                <ResizeTh col="position" width={colWidths.position} resizing={resizing} setResizing={setResizing} sortable column="position" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort}>职位</ResizeTh>
                <ResizeTh col="department" width={colWidths.department} resizing={resizing} setResizing={setResizing} sortable column="department" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort}>部门</ResizeTh>
                <ResizeTh col="idNumber" width={colWidths.idNumber} resizing={resizing} setResizing={setResizing}>证件号码</ResizeTh>
                <ResizeTh col="phone" width={colWidths.phone} resizing={resizing} setResizing={setResizing}>手机号码</ResizeTh>
                <ResizeTh col="hireDate" width={colWidths.hireDate} resizing={resizing} setResizing={setResizing}>入职日期</ResizeTh>
                {visibleColumns.employeeStatus && <ResizeTh col="employeeStatus" width={90} resizing={resizing} setResizing={setResizing}>员工状态</ResizeTh>}
                {visibleColumns.gender && <ResizeTh col="gender" width={60} resizing={resizing} setResizing={setResizing}>性别</ResizeTh>}
                {visibleColumns.jobCategory && <ResizeTh col="jobCategory" width={90} resizing={resizing} setResizing={setResizing}>岗位类别</ResizeTh>}
                {visibleColumns.personnelType && <ResizeTh col="personnelType" width={90} resizing={resizing} setResizing={setResizing}>人员类别</ResizeTh>}
                {visibleColumns.employeeNumber && <ResizeTh col="employeeNumber" width={90} resizing={resizing} setResizing={setResizing}>工号</ResizeTh>}
                {visibleColumns.email && <ResizeTh col="email" width={160} resizing={resizing} setResizing={setResizing}>邮箱</ResizeTh>}
                {visibleColumns.orgLevel1 && <ResizeTh col="orgLevel1" width={110} resizing={resizing} setResizing={setResizing}>一级组织</ResizeTh>}
                {visibleColumns.employmentType && <ResizeTh col="employmentType" width={90} resizing={resizing} setResizing={setResizing}>雇佣关系</ResizeTh>}
                {visibleColumns.employForm && <ResizeTh col="employForm" width={90} resizing={resizing} setResizing={setResizing}>用工形式</ResizeTh>}
                {visibleColumns.lineManager && <ResizeTh col="lineManager" width={90} resizing={resizing} setResizing={setResizing}>直线经理</ResizeTh>}
                <th style={{ ...thStyle, width: colWidths.actions, textAlign: 'center', borderLeft: '1px solid var(--content-bg)' }}>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }} ref={columnPickerRef}>
                    <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)' }}>操作</span>
                    <span onClick={() => setShowColumnPicker(!showColumnPicker)}
                      style={{ cursor: 'pointer', fontSize: 16, color: '#c9cdd4', fontWeight: 700, lineHeight: 1 }}>⋮</span>
                    {showColumnPicker && (
                      <div style={{
                        position: 'absolute', right: 0, top: '100%', zIndex: 200,
                        background: 'var(--white)', borderRadius: 6, boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
                        minWidth: 200, padding: '8px 0', marginTop: 4,
                      }}>
                        <div style={{ padding: '6px 16px', fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', borderBottom: '1px solid var(--bg-hover)' }}>撤回申请</div>
                        {(Object.keys(COLUMN_LABELS) as ColumnKey[]).map(key => (
                          <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 16px', cursor: 'pointer', fontSize: 12, color: 'var(--text-secondary)' }}
                            onClick={(e) => e.stopPropagation()}>
                            <input type="checkbox" checked={visibleColumns[key]} onChange={() => toggleColumn(key)}
                              style={{ width: 14, height: 14 }} />
                            {COLUMN_LABELS[key]}
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                </th><th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>工龄</th>
              </tr></thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={'skel-' + i} style={{ borderBottom: '1px solid var(--content-bg)', background: i % 2 === 1 ? '#fafbfc' : 'var(--white)' }}>
                    {Array.from({ length: totalColumns }).map((_, j) => (
                      <td key={j} style={{ ...tdStyle }}>
                        <div style={{ height: 12, background: '#f0f1f3', borderRadius: 3, width: j < 4 ? 40 : (60 + (j * 17) % 80) + 'px', animation: 'pulse 1.5s ease-in-out infinite' }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : employees.length === 0 ? (
                <tr><td colSpan={totalColumns} style={{ textAlign: 'center', padding: '60px 40px', color: 'var(--text-muted)' }}>
                  <svg width="64" height="64" viewBox="0 0 64 64" fill="none" style={{ margin: '0 auto 12px', opacity: 0.25 }}>
                    <rect x="8" y="8" width="48" height="48" rx="6" stroke="#86909c" strokeWidth="2" fill="none" />
                    <line x1="20" y1="20" x2="44" y2="20" stroke="#86909c" strokeWidth="2" strokeLinecap="round" />
                    <line x1="20" y1="28" x2="38" y2="28" stroke="#86909c" strokeWidth="2" strokeLinecap="round" />
                    <line x1="20" y1="36" x2="42" y2="36" stroke="#86909c" strokeWidth="2" strokeLinecap="round" />
                    <line x1="20" y1="44" x2="32" y2="44" stroke="#86909c" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                  <div style={{ fontSize: 14, color: '#86909c', marginBottom: 4 }}>暂无数据</div>
                  <div style={{ fontSize: 12, color: '#c9cdd4' }}>请调整筛选条件或新增员工</div>
                </td></tr>
              ) : (
                employees.map((emp, idx) => (
                  <tr key={emp.id} className="employee-row" style={{ borderBottom: '1px solid var(--content-bg)', transition: 'background 0.15s', background: idx % 2 === 1 ? '#fafbfc' : 'var(--white)' }}
                    onMouseEnter={e => { e.currentTarget.style.background = '#eef2f7'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = idx % 2 === 1 ? '#fafbfc' : 'var(--white)'; }}
                  >
                    <td style={{ ...tdStyle, width: colWidths.checkbox, position: 'sticky', left: stickyLefts.checkbox, zIndex: 1, background: 'inherit' }}>
                      <input type="checkbox" checked={selectedIds.has(emp.id)} onChange={() => toggleSelectOne(emp.id)} />
                    </td>
                    <td title={emp.nickname || undefined} style={{ ...tdStyle, width: colWidths.nickname, color: '#0054f0', cursor: 'pointer', position: 'sticky', left: stickyLefts.nickname, zIndex: 1, background: 'inherit' }}
                      onClick={() => onNavigate('/org/employee/' + emp.id)}>{emp.nickname || '-'}</td>
                    <td title={emp.realName} style={{ ...tdStyle, width: colWidths.realName, position: 'sticky', left: stickyLefts.realName, zIndex: 1, background: 'inherit' }}>{emp.realName}</td>
                    <td title={emp.position || undefined} style={{ ...tdStyle, width: colWidths.position }}>{emp.position || '-'}</td>
                    <td title={emp.department || undefined} style={{ ...tdStyle, width: colWidths.department }}>{emp.department || '-'}</td>
                    <td title={emp.idNumber || undefined} style={{ ...tdStyle, width: colWidths.idNumber }}>{emp.idNumber || '--'}</td>
                    <td title={emp.phone || undefined} style={{ ...tdStyle, width: colWidths.phone }}>{emp.phone || '--'}</td>
                    <td title={emp.hireDate || undefined} style={{ ...tdStyle, width: colWidths.hireDate }}>{emp.hireDate || '-'}</td>
                    {visibleColumns.employeeStatus && <td style={{ ...tdStyle, width: 80 }}>
                      <span style={{
                        padding: '2px 8px', borderRadius: 3, fontSize: 11, fontWeight: 500,
                        background: emp.employeeStatus === '在职' ? '#e8ffea' : emp.employeeStatus === '离职' ? '#fff2f0' : emp.employeeStatus === '试用' || emp.employeeStatus === '试用期' ? '#fff7e6' : emp.employeeStatus === '退休' ? '#f4f4f5' : emp.employeeStatus === '停薪留职' ? '#fff7e6' : emp.employeeStatus === '调出' ? '#f4f4f5' : 'var(--content-bg)',
                        color: emp.employeeStatus === '在职' ? '#00b365' : emp.employeeStatus === '离职' ? '#f56c6c' : emp.employeeStatus === '试用' || emp.employeeStatus === '试用期' ? '#e6a23c' : emp.employeeStatus === '退休' ? '#909399' : emp.employeeStatus === '停薪留职' ? '#e6a23c' : emp.employeeStatus === '调出' ? '#909399' : 'var(--text-muted)',
                      }}>{emp.employeeStatus || '-'}</span>
                    </td>}
                    {visibleColumns.gender && <td title={emp.gender || undefined} style={{ ...tdStyle, width: 60 }}>{emp.gender || '-'}</td>}
                    {visibleColumns.jobCategory && <td title={emp.jobCategory || undefined} style={{ ...tdStyle, width: 90 }}>{emp.jobCategory || '-'}</td>}
                    {visibleColumns.personnelType && <td title={emp.personnelType || undefined} style={{ ...tdStyle, width: 90 }}>{emp.personnelType || '-'}</td>}
                    {visibleColumns.employeeNumber && <td title={emp.employeeNumber || undefined} style={{ ...tdStyle, width: 90 }}>{emp.employeeNumber || '-'}</td>}
                    {visibleColumns.email && <td title={emp.email || undefined} style={{ ...tdStyle, width: 160 }}><span style={{ color: 'var(--primary-color)' }}>{emp.email || '-'}</span></td>}
                    {visibleColumns.orgLevel1 && <td title={emp.department || undefined} style={{ ...tdStyle, width: 110 }}>{emp.department || '-'}</td>}
                    {visibleColumns.employmentType && <td title={emp.employmentType || undefined} style={{ ...tdStyle, width: 90 }}>{emp.employmentType || '-'}</td>}
                    {visibleColumns.employForm && <td style={{ ...tdStyle, width: 90 }}>-</td>}
                    {visibleColumns.lineManager && <td style={{ ...tdStyle, width: 90 }}>-</td>}
                    <td style={{ ...tdStyle, width: colWidths.actions, textAlign: 'center' }}>
                      <EditDropdown empId={emp.id} onNavigate={onNavigate} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 16px', alignItems: 'center', borderTop: '1px solid var(--content-bg)' }}>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共{total}条</span>
          <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
            <button style={pageBtnStyle} disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>上一页</button>
            {(() => {
              const totalPages = Math.ceil(total / pageSize) || 1;
              const pages: number[] = [];
              const start = Math.max(1, page - 2);
              const end = Math.min(totalPages, page + 2);
              for (let i = start; i <= end; i++) pages.push(i);
              return pages.map(p => (
                <button key={p} onClick={() => setPage(p)} style={{
                  minWidth: 28, padding: '3px 8px', border: '1px solid ' + (p === page ? 'var(--primary-color)' : 'var(--border-color)'),
                  borderRadius: 4, background: p === page ? 'var(--primary-color)' : 'var(--white)',
                  color: p === page ? 'var(--white)' : 'var(--text-secondary)', cursor: 'pointer', fontSize: 12,
                }}>{p}</button>
              ));
            })()}
            <button style={pageBtnStyle} disabled={page >= Math.ceil(total / pageSize)} onClick={() => setPage(p => Math.min(Math.ceil(total / pageSize) || 1, p + 1))}>下一页</button>
            <div style={{ position: 'relative', display: 'inline-block' }}>
              <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }}
                style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '4px 8px', fontSize: 12, color: 'var(--text-secondary)', marginLeft: 8, appearance: 'auto' }}>
                <option value={20}>20条/页</option>
                <option value={50}>50条/页</option>
                <option value={100}>100条/页</option>
                <option value={300}>300条/页</option>
              </select>
            </div>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 4 }}>共{Math.ceil(total / pageSize) || 1}页</span>
          </div>
        </div>
      </div>

      {/* Add Employee Modal */}
      {modalVisible && <AddEmployeeModal onClose={() => setModalVisible(false)} onSaved={handleAddEmployee} departments={departments} filterOptions={filterOptions} jobCategories={jobCategories} onError={setError} />}

      {/* Print Badge Modal */}
      {printBadgeVisible && <PrintBadgeModal ids={selectAllMatching ? undefined : [...selectedIds]} total={selectAllMatching ? total : undefined} onClose={() => setPrintBadgeVisible(false)} />}

      {/* CSV Import Modal */}
      {importModalVisible && <ImportModal onClose={() => setImportModalVisible(false)} onImported={() => { setImportModalVisible(false); setRefreshKey(k => k + 1); }} />}

      {/* Batch Edit Modal */}
      <FormModal
        visible={batchEditVisible}
        title="批量编辑"
        onClose={() => setBatchEditVisible(false)}
        fields={[
          { key: 'department', label: '部门', type: 'select', options: departments.map(d => ({ label: d.name, value: String(d.id) }) as OptionItem) },
          { key: 'position', label: '职位', type: 'text' },
          { key: 'employmentType', label: '雇佣类型', type: 'select', options: filterOptions.employmentTypes.length > 0 ? filterOptions.employmentTypes : ['内部员工', '实习生', '劳务人员', '外部人员'] },
          { key: 'status', label: '员工状态', type: 'select', options: filterOptions.employeeStatuses.length > 0 ? filterOptions.employeeStatuses : ['在职', '离职', '退休', '试用', '停薪留职'] },
        ]}
        form={batchEditForm}
        setForm={setBatchEditForm}
        onConfirm={handleBatchEditConfirm}
        confirmText="确认更新"
      />

      {/* Send Notification Modal */}
      <FormModal
        visible={notificationVisible}
        title="发送通知"
        onClose={() => setNotificationVisible(false)}
        fields={[
          { key: 'type', label: '通知类型', type: 'select', options: ['系统通知', '公告', '提醒'] },
          { key: 'message', label: '通知内容', type: 'textarea', required: true },
        ]}
        form={notificationForm}
        setForm={setNotificationForm}
        onConfirm={handleSendNotificationConfirm}
        confirmText="发送"
      />
      </div>{/* End main content */}
    </div>
    </>
  );
}

function EditDropdown({ empId, onNavigate }: { empId: number; onNavigate: (path: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <button onClick={() => setOpen(!open)} style={{
        background: 'none', border: 'none', cursor: 'pointer', color: '#0054f0', fontSize: 12,
        display: 'flex', alignItems: 'center', gap: 4, padding: '2px 4px'
      }}>
        编辑人员
        <span style={{ fontSize: 10 }}>▼</span>
      </button>
      {open && (
        <>
          <div style={{ position: 'fixed', inset: 0, zIndex: 99 }} onClick={() => setOpen(false)} />
          <div style={{
            position: 'absolute', top: '100%', left: 0, zIndex: 100,
            background: 'var(--white)', borderRadius: 6, boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
            minWidth: 140, padding: '4px 0', marginTop: 4,
          }}>
            {[
              { label: '查看详情', action: () => onNavigate('/org/employee/' + empId) },
              { label: '编辑信息', action: () => onNavigate('/org/employee/' + empId + '/employment') },
              { label: '任职记录', action: () => onNavigate('/org/employee/' + empId + '/workExp') },
              { label: '合同管理', action: () => onNavigate('/org/employee/' + empId + '/contract') },
              { label: '发送通知', action: () => { const msg = prompt('请输入通知内容：'); if (msg) employeeApi.sendNotification([empId], msg, '系统通知').then(() => alert('通知已发送')).catch(() => alert('发送失败')); } },
            ].map(item => (
              <div key={item.label}
                onClick={() => { setOpen(false); item.action(); }}
                style={{ padding: '8px 16px', cursor: 'pointer', fontSize: 12, color: 'var(--text-secondary)' }}
                onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-hover)'; e.currentTarget.style.color = 'var(--primary-color)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = ''; e.currentTarget.style.color = 'var(--text-secondary)'; }}
              >
                {item.label}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
const CSV_COLUMN_MAP: Record<string, string> = {
  '昵称': 'nickname', '花名': 'nickname',
  '姓名': 'realName', '真实姓名': 'realName', 'realName': 'realName',
  '性别': 'gender', 'gender': 'gender',
  '邮箱': 'email', '电子邮件': 'email', 'email': 'email',
  '电话': 'phone', '手机': 'phone', '手机号': 'phone', 'phone': 'phone',
  '证件类型': 'idType', 'idType': 'idType',
  '证件号': 'idNumber', '证件号码': 'idNumber', '身份证号': 'idNumber', 'idNumber': 'idNumber',
  '出生日期': 'birthday', '生日': 'birthday', 'birthday': 'birthday',
  '部门ID': 'departmentId', 'departmentId': 'departmentId',
  '职位ID': 'positionId', 'positionId': 'positionId',
  '雇佣类型': 'employmentType', 'employmentType': 'employmentType',
  '状态': 'employeeStatus', '员工状态': 'employeeStatus', 'employeeStatus': 'employeeStatus',
  '入职日期': 'hireDate', 'hireDate': 'hireDate',
  '离职日期': 'leaveDate', 'leaveDate': 'leaveDate',
  '工作地点': 'workLocation', 'workLocation': 'workLocation',
  '学历': 'education', '教育程度': 'education', 'education': 'education',
  '岗位类别': 'jobCategory', 'jobCategory': 'jobCategory',
  '人员类别': 'personnelType', 'personnelType': 'personnelType',
  '工号': 'employeeNumber', 'employeeNumber': 'employeeNumber',
};

function parseCSV(text: string): Record<string, string>[] {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) return [];
  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
  const mappedHeaders = headers.map(h => CSV_COLUMN_MAP[h] || '');
  const records: Record<string, string>[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cells: string[] = [];
    let cell = '';
    let inQuotes = false;
    for (const ch of lines[i]) {
      if (ch === '"') { inQuotes = !inQuotes; continue; }
      if (ch === ',' && !inQuotes) { cells.push(cell); cell = ''; continue; }
      cell += ch;
    }
    cells.push(cell);
    const record: Record<string, string> = {};
    for (let j = 0; j < mappedHeaders.length; j++) {
      if (mappedHeaders[j]) {
        record[mappedHeaders[j]] = (cells[j] || '').trim();
      }
    }
    if (Object.keys(record).length > 0) records.push(record);
  }
  return records;
}

function ImportModal({ onClose, onImported }: { onClose: () => void; onImported: () => void }) {
  const [step, setStep] = useState<'upload' | 'preview' | 'importing' | 'done'>('upload');
  const [records, setRecords] = useState<Record<string, string>[]>([]);
  const [result, setResult] = useState({ count: 0, errors: 0 });
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseCSV(reader.result as string);
      setRecords(parsed);
      setStep('preview');
    };
    reader.readAsText(file);
  };

  const handleImport = async () => {
    setStep('importing');
    try {
      const data = await employeeApi.importRecords(records);
      setResult({ count: data.count || records.length, errors: 0 });
      setStep('done');
    } catch {
      setResult({ count: 0, errors: records.length });
      setStep('done');
    }
  };

  const handleDone = () => {
    if (result.count > 0) onImported();
    onClose();
  };

  return (
    <div style={modalOverlayStyle} onClick={onClose}>
      <div style={{ ...modalContentStyle, width: 700 }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid var(--border-color)' }}>
          <h3 style={{ margin: 0, fontSize: 16 }}>批量导入员工</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: 'var(--text-muted)' }}>×</button>
        </div>
        <div style={{ padding: 20 }}>
          {step === 'upload' && (
            <div style={{ textAlign: 'center', padding: 40 }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>📁</div>
              <div style={{ marginBottom: 12, color: 'var(--text-secondary)', fontSize: 14 }}>选择 CSV 文件导入员工数据</div>
              <div style={{ marginBottom: 20, color: 'var(--text-muted)', fontSize: 12 }}>
                支持列：姓名、花名、性别、邮箱、手机、证件号码、入职日期、雇佣类型、部门ID、职位ID、岗位类别、人员类别、工号 等
              </div>
              <div style={{ marginBottom: 12 }}>
                <a href="/api/employees/export/csv" style={{ color: 'var(--primary-color)', fontSize: 12 }}>下载模板CSV</a>
              </div>
              <input ref={fileRef} type="file" accept=".csv" onChange={handleFile}
                style={{ display: 'none' }} />
              <button onClick={() => fileRef.current?.click()} style={btnPrimaryStyle}>选择文件</button>
            </div>
          )}
          {step === 'preview' && (
            <div>
              <div style={{ marginBottom: 12, fontSize: 13, color: 'var(--text-secondary)' }}>
                预览：共解析 {records.length} 条记录。请确认数据无误后点击导入。
              </div>
              <div style={{ maxHeight: 300, overflow: 'auto', border: '1px solid var(--border-color)', borderRadius: 4 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-subtle)', position: 'sticky', top: 0 }}>
                      {records.length > 0 && Object.keys(records[0]).slice(0, 8).map(k => (
                        <th key={k} style={{ padding: '6px 8px', textAlign: 'left', borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{k}</th>
                      ))}
                      {records.length > 0 && Object.keys(records[0]).length > 8 && (
                        <th style={{ padding: '6px 8px', textAlign: 'left', borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>...</th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {records.slice(0, 20).map((r, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                        {Object.values(r).slice(0, 8).map((v, j) => (
                          <td key={j} style={{ padding: '4px 8px', color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>{v || '-'}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
                <button onClick={() => { setStep('upload'); setRecords([]); }} style={actionBtnStyle}>重新选择</button>
                <button onClick={handleImport} style={btnPrimaryStyle}>确认导入</button>
              </div>
            </div>
          )}
          {step === 'importing' && (
            <div style={{ textAlign: 'center', padding: 40 }}>
              <div style={{ fontSize: 24, marginBottom: 12 }}>⏳</div>
              <div style={{ color: 'var(--text-secondary)' }}>正在导入 {records.length} 条记录...</div>
            </div>
          )}
          {step === 'done' && (
            <div style={{ textAlign: 'center', padding: 40 }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>{result.errors > 0 ? '⚠️' : '✅'}</div>
              <div style={{ color: 'var(--text-primary)', fontSize: 15, marginBottom: 4 }}>
                成功导入 {result.count} 条记录
              </div>
              {result.errors > 0 && (
                <div style={{ color: 'var(--danger)', fontSize: 13 }}>{result.errors} 条记录导入失败</div>
              )}
              <button onClick={handleDone} style={{ ...btnPrimaryStyle, marginTop: 16 }}>完成</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function AddEmployeeModal({ onClose, onSaved, departments, filterOptions, jobCategories, onError }: { onClose: () => void; onSaved: () => void; departments: Department[]; filterOptions: { employmentTypes: string[]; employeeStatuses: string[] }; jobCategories: string[]; onError: (msg: string) => void }) {
  const [form, setForm] = useState({
    realName: '', nickname: '', gender: '男', email: '', phone: '',
    idNumber: '', hireDate: new Date().toISOString().slice(0, 10),
    employmentType: '内部员工', departmentId: '', positionId: '',
    jobCategory: '', personnelType: '正式员工', employeeNumber: '',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const handleSubmit = async () => {
    if (!form.realName) { setFormErrors({ realName: '真实姓名不能为空' }); return; }
    try {
      await employeeApi.create({
        realName: form.realName, nickname: form.nickname, gender: form.gender,
        email: form.email, phone: form.phone, idNumber: form.idNumber,
        hireDate: form.hireDate, employmentType: form.employmentType,
        departmentId: form.departmentId ? Number(form.departmentId) : null,
        positionId: form.positionId ? Number(form.positionId) : null,
        jobCategory: form.jobCategory, personnelType: form.personnelType,
        employeeNumber: form.employeeNumber || undefined,
      } as any);
      onSaved();
    } catch { onError('操作失败，请重试'); }
  };

  const fields = [
    { key: 'realName', label: '真实姓名', required: true },
    { key: 'nickname', label: '花名' },
    { key: 'gender', label: '性别', type: 'select', options: ['男', '女'] },
    { key: 'email', label: '电子邮件' },
    { key: 'phone', label: '手机号码' },
    { key: 'idNumber', label: '证件号码' },
    { key: 'hireDate', label: '入职日期', type: 'date' },
    { key: 'employmentType', label: '雇佣类型', type: 'select', options: filterOptions.employmentTypes.length > 0 ? filterOptions.employmentTypes : [] },
    { key: 'personnelType', label: '人员类别', type: 'select', options: filterOptions.employmentTypes.length > 0 ? filterOptions.employmentTypes : [] },
    { key: 'jobCategory', label: '岗位类别', type: 'select', options: jobCategories },
    { key: 'employeeNumber', label: '工号' },
  ];

  return (
    <div style={modalOverlayStyle} onClick={onClose}>
      <div style={modalContentStyle} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid var(--border-color)' }}>
          <h3 style={{ margin: 0, fontSize: 16 }}>新增员工</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: 'var(--text-muted)' }}>×</button>
        </div>
        <div style={{ padding: 20, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 16px', maxHeight: '50vh', overflow: 'auto' }}>
          {/* Department and Position selectors */}
          <div style={{ gridColumn: 'span 2', display: 'flex', gap: 12 }}>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
              <label style={{ minWidth: 70, fontSize: 12, color: 'var(--text-secondary)' }}>部门</label>
              <select value={form.departmentId} onChange={e => setForm(p => ({ ...p, departmentId: e.target.value }))}
                style={{ flex: 1, border: '1px solid var(--border-color)', borderRadius: 4, padding: '5px 10px', fontSize: 12 }}>
                <option value="">请选择</option>
                {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
              <label style={{ minWidth: 70, fontSize: 12, color: 'var(--text-secondary)' }}>职位</label>
              <input value={form.positionId} onChange={e => setForm(p => ({ ...p, positionId: e.target.value }))}
                style={{ flex: 1, border: '1px solid var(--border-color)', borderRadius: 4, padding: '5px 10px', fontSize: 12 }} placeholder="职位ID" />
            </div>
          </div>
          {fields.map(f => {
            const hasError = !!formErrors[f.key];
            const errBorder = hasError ? '1px solid var(--danger)' : '1px solid var(--border-color)';
            const clearErr = () => { if (hasError) setFormErrors(p => { const n = { ...p }; delete n[f.key]; return n; }); };
            return (
              <div key={f.key} style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <label style={{ minWidth: 70, fontSize: 12, color: hasError ? 'var(--danger)' : 'var(--text-secondary)' }}>{f.required ? '*' : ''}{f.label}</label>
                  {f.type === 'select' && f.options ? (
                    <select value={(form as any)[f.key] || ''} onChange={e => { setForm(p => ({ ...p, [f.key]: e.target.value })); clearErr(); }}
                      style={{ flex: 1, border: errBorder, borderRadius: 4, padding: '5px 10px', fontSize: 12 }}>
                      {f.options.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input
                      type={f.type || 'text'}
                      value={(form as any)[f.key] || ''}
                      onChange={e => { setForm(p => ({ ...p, [f.key]: e.target.value })); clearErr(); }}
                      style={{ flex: 1, border: errBorder, borderRadius: 4, padding: '5px 10px', fontSize: 12 }}
                      placeholder={f.label}
                    />
                  )}
                </div>
                {hasError && <span style={{ color: 'var(--danger)', fontSize: 11, marginLeft: 70, marginTop: 2 }}>{formErrors[f.key]}</span>}
              </div>
          )})}
        </div>
        <div style={{ padding: '12px 20px', borderTop: '1px solid var(--border-color)', textAlign: 'right', display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={btnDefaultStyle}>取消</button>
          <button onClick={handleSubmit} style={btnPrimaryStyle}>确认</button>
        </div>
      </div>
    </div>
  );
}

function ResizeTh({ col, width, sticky, left, resizing: _resizing, setResizing, sortable, column, sortBy, sortOrder, onSort, children, style }: {
  col: string; width: number; sticky?: boolean; left?: number;
  resizing: { col: string; startX: number; startW: number } | null;
  setResizing: (r: { col: string; startX: number; startW: number } | null) => void;
  sortable?: boolean; column?: string; sortBy?: string; sortOrder?: 'ASC' | 'DESC'; onSort?: (col: string) => void;
  children: React.ReactNode; style?: React.CSSProperties;
}) {
  const active = sortable && column && sortBy === column;
  const stickyStyles: React.CSSProperties = sticky ? { position: 'sticky', left: left ?? 0, zIndex: 2, background: '#fafbfc' } : {};
  const cursorStyle: React.CSSProperties = sortable ? { cursor: 'pointer', userSelect: 'none' as const } : {};
  const colorStyle = active ? { color: 'var(--primary-color)' } : {};
  return (
    <th style={{ ...thStyle, width, ...stickyStyles, ...cursorStyle, ...colorStyle, ...style, position: 'relative' }}
      onClick={() => { if (sortable && column && onSort) onSort(column); }}>
      {children}{active ? (sortOrder === 'ASC' ? ' ▲' : ' ▼') : ''}
      <div className="resize-handle"
        onMouseDown={e => {
          e.stopPropagation();
          e.preventDefault();
          setResizing({ col, startX: e.clientX, startW: width });
        }}
      />
    </th>
  );
}

const thStyle: React.CSSProperties = { padding: '6px 10px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12, lineHeight: '20px', borderRight: '1px solid #f2f3f5' };
const tdStyle: React.CSSProperties = { padding: '5px 10px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap', lineHeight: '20px', borderRight: '1px solid #f2f3f5' };
const btnPrimaryStyle: React.CSSProperties = { padding: '5px 14px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 };
const btnDefaultStyle: React.CSSProperties = { padding: '5px 14px', background: 'var(--white)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 4, cursor: 'pointer', fontSize: 12 };
const actionBtnStyle: React.CSSProperties = { padding: '5px 12px', background: 'var(--white)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 4, cursor: 'pointer', fontSize: 12 };
const pageBtnStyle: React.CSSProperties = { padding: '3px 10px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 12 };
const modalOverlayStyle: React.CSSProperties = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 };
const modalContentStyle: React.CSSProperties = { background: 'var(--white)', borderRadius: 8, width: 640, maxHeight: '80vh', overflow: 'hidden', boxShadow: '0 8px 40px rgba(0,0,0,0.12)' };
function PrintBadgeModal({ ids, total, onClose }: { ids?: number[]; total?: number; onClose: () => void }) {
  const [template, setTemplate] = useState('default');
  const [size, setSize] = useState('A4');
  const [printing, setPrinting] = useState(false);
  const [done, setDone] = useState(false);

  const count = ids ? ids.length : (total || 0);

  const handlePrint = async () => {
    setPrinting(true);
    try {
      await employeeApi.exportPdf();
      setPrinting(false);
      setDone(true);
    } catch {
      setPrinting(false);
      setDone(true);
    }
  };

  return (
    <div style={modalOverlayStyle} onClick={onClose}>
      <div style={{ ...modalContentStyle, width: 480 }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid var(--border-color)' }}>
          <h3 style={{ margin: 0, fontSize: 16 }}>打印工牌</h3>
      <h3 style={{ margin: 0, fontSize: 16 }}>员工画像分析</h3>

          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: 'var(--text-muted)' }}>×</button>
        </div>
        <div style={{ padding: 24 }}>
          {done ? (
            <div style={{ textAlign: 'center', padding: 40 }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
              <div style={{ color: 'var(--text-primary)', fontSize: 15, marginBottom: 4 }}>打印任务已提交</div>
              <div style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 16 }}>共 {count} 个工牌，请查收下载文件</div>
              <button onClick={onClose} style={btnPrimaryStyle}>完成</button>
            </div>
          ) : (
            <>
              <div style={{ marginBottom: 20, padding: 12, background: '#f5f7fa', borderRadius: 6, fontSize: 13, color: 'var(--text-secondary)' }}>
                将为 {count} 名员工批量打印工牌
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>打印模板</label>
                  <select value={template} onChange={e => setTemplate(e.target.value)}
                    style={{ width: '100%', border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 10px', fontSize: 12 }}>
                    <option value="default">默认模板 (86×54mm)</option>
                    <option value="compact">紧凑模板 (70×50mm)</option>
                    <option value="large">大号模板 (100×70mm)</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>纸张尺寸</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {['A4', 'A3', 'Letter'].map(s => (
                      <button key={s} onClick={() => setSize(s)} style={{
                        padding: '4px 16px', borderRadius: 4, fontSize: 12, cursor: 'pointer',
                        border: size === s ? '1px solid var(--primary-color)' : '1px solid var(--border-color)',
                        background: size === s ? '#e8f3ff' : 'var(--white)',
                        color: size === s ? 'var(--primary-color)' : 'var(--text-secondary)',
                      }}>{s}</button>
                    ))}
                  </div>
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                  <input type="checkbox" style={{ width: 14, height: 14 }} /> 包含二维码
                </label>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24 }}>
                <button onClick={onClose} style={btnDefaultStyle}>取消</button>
                <button onClick={handlePrint} disabled={printing} style={{ ...btnPrimaryStyle, opacity: printing ? 0.6 : 1 }}>
                  {printing ? '生成中...' : '确认打印'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    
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
