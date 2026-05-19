import { useState, useEffect, useRef } from 'react';
import { attmanFilterApi, employeeFilterApi, attmanConfigApi, attendanceApi } from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';
import PageToolbar from '../components/PageToolbar';

interface Props {
  currentPath: string;
  onNavigate: (path: string) => void;
}

interface AttendanceProfile {
  id: number;
  employeeName: string;
  attendanceRule: string;
  attendanceOrg: string;
  orgFullName: string;
  parentOrg: string;
  department: string;
  gender: string;
  personnelCategory: string;
  employeeStatus: string;
  employeeNumber: string;
  jobTitle: string;
  hireDate: string;
  leaveDate: string;
  workLocation: string;
  attendanceMethod: string;
  cardNumber: string;
  attendanceGroup: string;
  workHourSystem: string;
  attendancePlan: string;
  workSystem: string;
  shift: string;
  cycleTemplate: string;
  workCalendarGroup: string;
  effectiveDate: string;
  endDate: string;
  position: string;
  workHourRule: string;
}

type TabKey = '全部档案' | '生效档案' | '本月入职' | '本月离职' | '本月调动' | '异常生效档案';

const TABS: { key: TabKey; label: string }[] = [
  { key: '全部档案', label: '全部档案' },
  { key: '生效档案', label: '生效档案' },
  { key: '本月入职', label: '本月入职' },
  { key: '本月离职', label: '本月离职' },
  { key: '本月调动', label: '本月调动' },
  { key: '异常生效档案', label: '异常生效档案' },
];

const COLUMNS: { key: keyof AttendanceProfile | 'avatar' | 'actions'; label: string; width?: number }[] = [
  { key: 'avatar', label: '员工', width: 120 },
  { key: 'attendanceRule', label: '考勤档案规则', width: 130 },
  { key: 'attendanceOrg', label: '考勤组织', width: 120 },
  { key: 'orgFullName', label: '组织全称', width: 180 },
  { key: 'parentOrg', label: '上级组织', width: 120 },
  { key: 'department', label: '部门', width: 100 },
  { key: 'gender', label: '性别', width: 60 },
  { key: 'personnelCategory', label: '人员类别', width: 100 },
  { key: 'employeeStatus', label: '人员状态', width: 100 },
  { key: 'employeeNumber', label: '工号', width: 80 },
  { key: 'jobTitle', label: '职务', width: 100 },
  { key: 'hireDate', label: '入职日期', width: 100 },
  { key: 'leaveDate', label: '离职日期', width: 100 },
  { key: 'workLocation', label: '工作地点', width: 100 },
  { key: 'attendanceMethod', label: '考勤方式', width: 90 },
  { key: 'cardNumber', label: '考勤卡号', width: 100 },
  { key: 'attendanceGroup', label: '隶属考勤组', width: 110 },
  { key: 'workHourSystem', label: '工时制', width: 80 },
  { key: 'attendancePlan', label: '考勤方案', width: 100 },
  { key: 'workSystem', label: '工作制', width: 80 },
  { key: 'shift', label: '班次', width: 80 },
  { key: 'cycleTemplate', label: '循环模板', width: 100 },
  { key: 'workCalendarGroup', label: '工作日历组', width: 110 },
  { key: 'effectiveDate', label: '生效日期', width: 100 },
  { key: 'endDate', label: '截止日期', width: 100 },
  { key: 'position', label: '职位', width: 100 },
  { key: 'workHourRule', label: '工时规则', width: 100 },
  { key: 'actions', label: '操作', width: 80 },
];

const PROFILE_EDIT_FIELDS: FormField[] = [
  { key: 'attendanceRule', label: '考勤档案规则', placeholder: '请输入' },
  { key: 'attendanceOrg', label: '考勤组织', placeholder: '请输入' },
  { key: 'orgFullName', label: '组织全称', placeholder: '请输入' },
  { key: 'parentOrg', label: '上级组织', placeholder: '请输入' },
  { key: 'attendanceMethod', label: '考勤方式', type: 'select', options: ['GPS', 'WiFi', '门禁卡', '人脸识别'] },
  { key: 'cardNumber', label: '考勤卡号', placeholder: '请输入' },
  { key: 'attendanceGroup', label: '隶属考勤组', placeholder: '请输入' },
  { key: 'workHourSystem', label: '工时制', type: 'select', options: ['标准工时制', '综合工时制', '不定时工时制'] },
  { key: 'attendancePlan', label: '考勤方案', placeholder: '请输入' },
  { key: 'workSystem', label: '工作制', placeholder: '请输入' },
  { key: 'shift', label: '班次', placeholder: '请输入' },
  { key: 'cycleTemplate', label: '循环模板', placeholder: '请输入' },
  { key: 'workCalendarGroup', label: '工作日历组', placeholder: '请输入' },
  { key: 'effectiveDate', label: '生效日期', type: 'date' },
  { key: 'endDate', label: '截止日期', type: 'date' },
  { key: 'workHourRule', label: '工时规则', placeholder: '请输入' },
];

const BATCH_EDIT_FIELDS = PROFILE_EDIT_FIELDS;

export default function AttmanProfilePage({ currentPath, onNavigate }: Props) {
  const [profiles, setProfiles] = useState<AttendanceProfile[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(300);
  const [activeTab, setActiveTab] = useState<TabKey>('全部档案');
  const [tabCounts, setTabCounts] = useState<Record<TabKey, number>>({
    '全部档案': 0, '生效档案': 0, '本月入职': 0, '本月离职': 0, '本月调动': 0, '异常生效档案': 0,
  });
  const [employeeNameFilter, setEmployeeNameFilter] = useState('');
  const [personnelCategoryFilter, setPersonnelCategoryFilter] = useState('');
  const [attendanceOrgFilter, setAttendanceOrgFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [employeeStatusFilter, setEmployeeStatusFilter] = useState('');
  const [workLocationFilter, setWorkLocationFilter] = useState('');
  const [attendanceMethodFilter, setAttendanceMethodFilter] = useState('');
  const [workHourSystemFilter, setWorkHourSystemFilter] = useState('');
  const [showAdvancedFilter, setShowAdvancedFilter] = useState(false);
  const [orgOptions, setOrgOptions] = useState<string[]>([]);
  const [deptOptions, setDeptOptions] = useState<string[]>([]);
  const [personnelCategories, setPersonnelCategories] = useState<string[]>([]);
  const [employeeStatuses, setEmployeeStatuses] = useState<string[]>([]);
  const [attendanceMethods, setAttendanceMethods] = useState<string[]>([]);
  const [workHourSystems, setWorkHourSystems] = useState<string[]>([]);

  // Edit state
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => { setToastMsg(msg); setTimeout(() => setToastMsg(null), 2000); };
  const [showEditForm, setShowEditForm] = useState(false);
  const [editForm, setEditForm] = useState<Record<string, string>>({});
  const [editingProfileId, setEditingProfileId] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    attmanConfigApi.categories().then(res => {
      const cats: any = res.data || res || {};
      if (Array.isArray(cats.attendance_method) && cats.attendance_method.length > 0) setAttendanceMethods(cats.attendance_method);
      if (Array.isArray(cats.work_hour_system) && cats.work_hour_system.length > 0) setWorkHourSystems(cats.work_hour_system);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    employeeFilterApi.options().then(res => {
      const types: string[] = res.employmentTypes || [];
      const statuses: string[] = res.employeeStatuses || [];
      if (types.length > 0) setPersonnelCategories(['', ...types]);
      if (statuses.length > 0) setEmployeeStatuses(['', ...statuses]);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      setLoading(true);
      try {
        const params: Record<string, string> = { page: String(page), pageSize: String(pageSize) };
        if (activeTab !== '全部档案') params.tab = activeTab;
        if (employeeNameFilter) params.employeeName = employeeNameFilter;
        if (personnelCategoryFilter) params.personnelCategory = personnelCategoryFilter;
        if (attendanceOrgFilter) params.attendanceOrg = attendanceOrgFilter;
        if (departmentFilter) params.department = departmentFilter;
        if (employeeStatusFilter) params.employeeStatus = employeeStatusFilter;
        if (workLocationFilter) params.workLocation = workLocationFilter;
        if (attendanceMethodFilter) params.attendanceMethod = attendanceMethodFilter;
        if (workHourSystemFilter) params.workHourSystem = workHourSystemFilter;
        const result = await attendanceApi.listProfiles(params);
        if (!cancelled) {
          setProfiles(result.data);
          setTotal(result.total);
          setTabCounts(prev => ({ ...prev, '全部档案': result.total }));
          setLoading(false);
        }
      } catch {
        if (!cancelled) {
          setProfiles([]);
          setTotal(0);
          setLoading(false);
        }
      }
    };
    fetchData();
    return () => { cancelled = true; };
  }, [page, pageSize, activeTab, employeeNameFilter, personnelCategoryFilter, attendanceOrgFilter, departmentFilter, employeeStatusFilter, workLocationFilter, attendanceMethodFilter, workHourSystemFilter]);

  useEffect(() => {
    attmanFilterApi.get().then(res => {
      const filters = res.data || res || {};
      if (Array.isArray(filters.orgOptions) && filters.orgOptions.length > 0) setOrgOptions(filters.orgOptions);
      if (Array.isArray(filters.deptOptions) && filters.deptOptions.length > 0) setDeptOptions(filters.deptOptions);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (profiles.length > 0) {
      const orgs = [...new Set(profiles.map(p => p.attendanceOrg))].filter(Boolean);
      const depts = [...new Set(profiles.map(p => p.department))].filter(Boolean);
      if (orgs.length > 0) setOrgOptions(orgs);
      if (depts.length > 0) setDeptOptions(depts);
    }
  }, [profiles]);

  const handleImportFile = async (file: File) => {
    try {
      const text = await file.text();
      const result = await attendanceApi.importProfiles(text);
      showToast(`成功导入${result.count}条档案`);
      setPage(1);
    } catch { showToast('导入失败，请检查CSV格式'); }
  };

  const handleSearch = () => { setPage(1); };
  const handleClearFilters = () => {
    setEmployeeNameFilter(''); setPersonnelCategoryFilter(''); setAttendanceOrgFilter('');
    setDepartmentFilter(''); setEmployeeStatusFilter('');
    setWorkLocationFilter(''); setAttendanceMethodFilter(''); setWorkHourSystemFilter('');
    setPage(1);
  };

  const handleValidate = async () => {
    try {
      const result = await attendanceApi.validateProfiles();
      alert(result.message);
    } catch { setError('档案检测失败'); }
  };

  const handleImportCsv = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = await attendanceApi.importProfiles(text);
      alert(`成功导入${result.count}条档案`);
      handleSearch();
    } catch { setError('导入失败，请检查CSV格式'); }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleBatchEdit = () => {
    if (selectedIds.length === 0) { alert('请先选择要编辑的档案'); return; }
    setEditingProfileId(null);
    setEditForm({});
    setShowEditForm(true);
  };

  const handleEditProfile = (profile: AttendanceProfile) => {
    setEditingProfileId(profile.id);
    const form: Record<string, string> = {};
    for (const f of PROFILE_EDIT_FIELDS) {
      form[f.key] = (profile as any)[f.key] || '';
    }
    setEditForm(form);
    setShowEditForm(true);
  };

  const handleEditConfirm = async () => {
    try {
      if (editingProfileId !== null) {
        await attendanceApi.updateProfile(editingProfileId, editForm);
      } else {
        await attendanceApi.batchUpdateProfiles(selectedIds, editForm);
      }
      setShowEditForm(false);
      setEditForm({});
      setEditingProfileId(null);
      setSelectedIds([]);
      handleSearch();
    } catch { setError('保存失败'); }
  };

  const handleExport = async () => {
    try {
      const blob = await attendanceApi.exportProfilesCsv();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `考勤档案_${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch { setError('导出失败'); }
  };

  const toggleSelect = (id: number) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const editModalTitle = editingProfileId !== null ? '编辑考勤档案' : `批量编辑 (已选${selectedIds.length}条)`;

  return (
    <div style={{ padding: 16, backgroundColor: 'var(--bg-hover)', minHeight: '100%', fontSize: 13 }}>
      {toastMsg && (
        <div style={{
          position: 'fixed', top: 20, left: '50%', transform: 'translateX(-50%)',
          background: 'var(--primary-color)', color: '#fff', padding: '8px 20px',
          borderRadius: 4, fontSize: 13, zIndex: 9999, boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        }}>
          {toastMsg}
        </div>
      )}
      {error && <div className="error-banner">{error}</div>}
      <div style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>考勤档案</span>
          <span title="考勤档案记录了员工的考勤规则、班次、工时等考勤相关配置信息。" style={{ cursor: 'help', display: 'inline-flex', alignItems: 'center' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--text-muted)"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>
          </span>
        </div>
      </div>

      <div style={{ background: 'var(--white)', borderRadius: 6, overflow: 'hidden' }}>
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', padding: '0 16px' }}>
          {TABS.map(tab => (
            <button key={tab.key} onClick={() => { setActiveTab(tab.key); setPage(1); }} style={{
              padding: '10px 16px', background: 'none', border: 'none',
              borderBottom: activeTab === tab.key ? '2px solid var(--primary-color)' : '2px solid transparent',
              cursor: 'pointer', fontSize: 13, whiteSpace: 'nowrap',
              color: activeTab === tab.key ? 'var(--primary-color)' : 'var(--text-secondary)',
              fontWeight: activeTab === tab.key ? 500 : 400,
            }}>{tab.label}({tabCounts[tab.key]})</button>
          ))}
        </div>

        <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--content-bg)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            <FilterGroup label="员工">
              <input type="text" placeholder="请输入员工姓名" value={employeeNameFilter}
                onChange={e => setEmployeeNameFilter(e.target.value)} style={filterInputStyle} />
            </FilterGroup>
            <FilterGroup label="人员类别">
              <select value={personnelCategoryFilter} onChange={e => setPersonnelCategoryFilter(e.target.value)} style={filterSelectStyle}>
                {personnelCategories.map(c => <option key={c} value={c}>{c || '全部'}</option>)}
              </select>
            </FilterGroup>
            <FilterGroup label="考勤组织">
              <select value={attendanceOrgFilter} onChange={e => setAttendanceOrgFilter(e.target.value)} style={filterSelectStyle}>
                <option value="">全部</option>
                {orgOptions.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </FilterGroup>
            <FilterGroup label="部门">
              <select value={departmentFilter} onChange={e => setDepartmentFilter(e.target.value)} style={filterSelectStyle}>
                <option value="">全部</option>
                {deptOptions.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </FilterGroup>
            <FilterGroup label="人员状态">
              <select value={employeeStatusFilter} onChange={e => setEmployeeStatusFilter(e.target.value)} style={filterSelectStyle}>
                {employeeStatuses.map(s => <option key={s} value={s}>{s || '全部'}</option>)}
              </select>
            </FilterGroup>
            <button onClick={() => setShowAdvancedFilter(!showAdvancedFilter)} style={advancedFilterBtnStyle}>
              高级筛选
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"
                style={{ transform: showAdvancedFilter ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}>
                <path d="M7 10l5 5 5-5z"/>
              </svg>
            </button>
            <div style={{ flex: 1 }} />
            <button onClick={handleSearch} style={searchBtnStyle}>查询</button>
            <button onClick={handleClearFilters} style={resetBtnStyle}>重置</button>
          </div>
          {showAdvancedFilter && (
            <div style={{ marginTop: 12, padding: '12px 16px', background: 'var(--bg-subtle)', borderRadius: 4 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                <FilterGroup label="工作地点">
                  <input type="text" placeholder="请输入" value={workLocationFilter} onChange={e => setWorkLocationFilter(e.target.value)} style={filterInputStyle} />
                </FilterGroup>
                <FilterGroup label="考勤方式">
                  <select value={attendanceMethodFilter} onChange={e => setAttendanceMethodFilter(e.target.value)} style={filterSelectStyle}>
                    <option value="">全部</option>{attendanceMethods.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </FilterGroup>
                <FilterGroup label="工时制">
                  <select value={workHourSystemFilter} onChange={e => setWorkHourSystemFilter(e.target.value)} style={filterSelectStyle}>
                    <option value="">全部</option>{workHourSystems.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </FilterGroup>
                <div style={{ flex: 1 }} />
              </div>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 16px', borderBottom: '1px solid var(--content-bg)' }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button onClick={handleValidate} style={actionBtnStyle}>档案检测</button>
            <button onClick={handleBatchEdit} style={actionBtnStyle}>批量编辑</button>
            <PageToolbar showApproval={false} showImport showExport showFilter
              onImport={handleImportFile}
              onExport={handleExport}
              onFilter={() => setShowAdvancedFilter(!showAdvancedFilter)}
            />
          </div>
        </div>

        <div style={{ overflowX: 'auto', overflowY: 'auto', maxHeight: 'calc(100vh - 380px)', minHeight: 300 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, minWidth: 2800 }}>
            <thead>
              <tr>
                <th style={{ padding: '8px 10px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)', whiteSpace: 'nowrap', position: 'sticky', top: 0, zIndex: 1, width: 40 }}>
                  <input type="checkbox" onChange={e => {
                    if (e.target.checked) setSelectedIds(profiles.map(p => p.id));
                    else setSelectedIds([]);
                  }} checked={selectedIds.length > 0 && selectedIds.length === profiles.length} />
                </th>
                {COLUMNS.map(col => (
                  <th key={col.key} style={{ padding: '8px 10px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)', whiteSpace: 'nowrap', position: 'sticky', top: 0, zIndex: 1, minWidth: col.width || 100, maxWidth: col.width || 100 }}>
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                    <td style={{ padding: '8px 10px' }}><div style={{ height: 14, background: 'var(--content-bg)', borderRadius: 3, width: 14 }} /></td>
                    {COLUMNS.map(col => (
                      <td key={col.key} style={{ padding: '8px 10px', whiteSpace: 'nowrap' }}>
                        <div style={{ height: 14, background: 'var(--content-bg)', borderRadius: 3, width: '80%' }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : profiles.length === 0 ? (
                <tr>
                  <td colSpan={COLUMNS.length + 1} style={{ padding: 0 }}>
                    <div style={{ padding: '40px 0', textAlign: 'center' }}>
                      <svg width="60" height="60" viewBox="0 0 120 120" fill="var(--content-bg)">
                        <rect width="120" height="120" rx="12"/>
                        <rect x="35" y="40" width="50" height="4" rx="2" fill="var(--border-color)"/>
                        <rect x="30" y="52" width="60" height="4" rx="2" fill="var(--border-color)"/>
                        <rect x="40" y="64" width="40" height="4" rx="2" fill="var(--border-color)"/>
                      </svg>
                      <div style={{ marginTop: 12, color: 'var(--text-muted)', fontSize: 13 }}>暂无考勤档案数据</div>
                    </div>
                  </td>
                </tr>
              ) : (
                profiles.map(profile => (
                  <tr key={profile.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                    <td style={{ padding: '8px 10px', whiteSpace: 'nowrap' }}>
                      <input type="checkbox" checked={selectedIds.includes(profile.id)} onChange={() => toggleSelect(profile.id)} />
                    </td>
                    {COLUMNS.map(col => {
                      if (col.key === 'avatar') {
                        return (
                          <td key={col.key} style={{ padding: '8px 10px', whiteSpace: 'nowrap' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--white)', fontSize: 12, fontWeight: 600, flexShrink: 0 }}>
                                {profile.employeeName ? profile.employeeName[0] : '?'}
                              </div>
                              <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{profile.employeeName || '-'}</span>
                            </div>
                          </td>
                        );
                      }
                      if (col.key === 'actions') {
                        return (
                          <td key={col.key} style={{ padding: '8px 10px', whiteSpace: 'nowrap' }}>
                            <button onClick={() => handleEditProfile(profile)} style={tableLinkStyle}>编辑</button>
                            <span style={{ color: 'var(--border-color)', margin: '0 4px' }}>|</span>
                            <button onClick={() => onNavigate(`/org/employee/${profile.id}`)} style={tableLinkStyle}>查看</button>
                          </td>
                        );
                      }
                      const value = profile[col.key as keyof AttendanceProfile] as string;
                      return (
                        <td key={col.key} style={{
                          padding: '8px 10px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                          color: col.key === 'employeeStatus' && value === '离职' ? 'var(--danger)'
                            : col.key === 'employeeStatus' && value === '试用期' ? 'var(--warning)' : 'var(--text-primary)',
                        }}>{value || '-'}</td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderTop: '1px solid var(--content-bg)' }}>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共{total}条</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }} style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '4px 8px', fontSize: 12, background: 'var(--white)', color: 'var(--text-primary)', outline: 'none', cursor: 'pointer' }}>
              <option value={50}>50条/页</option>
              <option value={100}>100条/页</option>
              <option value={200}>200条/页</option>
              <option value={300}>300条/页</option>
            </select>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-secondary)' }}>
              <button disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}
                style={{ padding: '2px 4px', background: 'none', border: 'none', cursor: page <= 1 ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', color: page <= 1 ? '#c9cdd4' : 'var(--text-secondary)' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/></svg>
              </button>
              <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{page}</span>
              <span style={{ color: 'var(--text-muted)' }}>/</span>
              <span style={{ color: 'var(--text-muted)' }}>{totalPages}</span>
              <button disabled={page >= totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                style={{ padding: '2px 4px', background: 'none', border: 'none', cursor: page >= totalPages ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', color: page >= totalPages ? '#c9cdd4' : 'var(--text-secondary)' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12 }}>
              <span style={{ color: 'var(--text-muted)' }}>跳至</span>
              <input type="number" min={1} max={totalPages} defaultValue={page}
                onKeyDown={e => { if (e.key === 'Enter') { const val = parseInt((e.target as HTMLInputElement).value); if (val >= 1 && val <= totalPages) setPage(val); } }}
                style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '3px 6px', fontSize: 12, width: 40, textAlign: 'center', outline: 'none', color: 'var(--text-primary)' }} />
              <span style={{ color: 'var(--text-muted)' }}>页</span>
            </div>
          </div>
        </div>
      </div>

      <FormModal
        visible={showEditForm}
        title={editModalTitle}
        fields={editingProfileId !== null ? PROFILE_EDIT_FIELDS : BATCH_EDIT_FIELDS}
        form={editForm}
        setForm={setEditForm}
        onClose={() => { setShowEditForm(false); setEditForm({}); setEditingProfileId(null); }}
        onConfirm={handleEditConfirm}
        confirmText="保存"
      />
    </div>
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <span style={{ fontSize: 12, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{label}</span>
      {children}
    </div>
  );
}

const filterInputStyle: React.CSSProperties = { border: '1px solid var(--border-color)', borderRadius: 4, padding: '5px 10px', fontSize: 12, width: 150, outline: 'none', color: 'var(--text-primary)' };
const filterSelectStyle: React.CSSProperties = { border: '1px solid var(--border-color)', borderRadius: 4, padding: '5px 8px', fontSize: 12, background: 'var(--white)', color: 'var(--text-primary)', outline: 'none', cursor: 'pointer' };
const advancedFilterBtnStyle: React.CSSProperties = { padding: '5px 10px', background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 };
const searchBtnStyle: React.CSSProperties = { padding: '5px 14px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 };
const resetBtnStyle: React.CSSProperties = { padding: '5px 14px', background: 'var(--white)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 4, cursor: 'pointer', fontSize: 12 };
const actionBtnStyle: React.CSSProperties = { padding: '5px 12px', background: 'var(--white)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 4, cursor: 'pointer', fontSize: 12, display: 'flex', alignItems: 'center' };
const actionBtnPrimaryStyle: React.CSSProperties = { padding: '5px 12px', background: 'var(--primary-color)', color: 'var(--white)', border: '1px solid var(--primary-color)', borderRadius: 4, cursor: 'pointer', fontSize: 12, display: 'flex', alignItems: 'center' };
const tableLinkStyle: React.CSSProperties = { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: 0 };
