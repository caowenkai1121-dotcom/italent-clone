import { useState, useEffect, useRef } from 'react';
import { attendanceApi, authApi, orgApi, scheduleApi, leaveApi, attmanSettingApi, leavePolicyApi, approvalChainApi, notificationRuleApi, type AttendanceRecord, type AttendanceSummary, type Department, type Employee, type MonthlySummary, type DailyStat, type PersonalAttendanceResponse, type DailyStats, type CalendarDay, type Schedule, type LeaveRecord, type DeptAttendanceStat, type AttmanSetting, type LeavePolicy, type ApprovalChain, type NotificationRule } from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';
import PageToolbar from '../components/PageToolbar';

interface Props {
  currentPath: string;
  onNavigate: (path: string) => void;
}

type FilterTab = '人员' | '真实姓名' | '部门';

const FILTER_TABS: FilterTab[] = ['人员', '真实姓名', '部门'];

export default function AttmanPage({ currentPath, onNavigate }: Props) {
  const [summary, setSummary] = useState<AttendanceSummary | null>(null);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().slice(0, 10));
  const [departments, setDepartments] = useState<Department[]>([]);
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [searchName, setSearchName] = useState('');
  const [activeFilterTab, setActiveFilterTab] = useState<FilterTab>('人员');
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [showAdvancedFilter, setShowAdvancedFilter] = useState(false);
  const [showMoreActions, setShowMoreActions] = useState(false);
  const [typeFilter, setTypeFilter] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('DESC');
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [calendarMonth, setCalendarMonth] = useState(new Date().toISOString().slice(0, 7));
  const [monthlyData, setMonthlyData] = useState<MonthlySummary | null>(null);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [scheduleTotal, setScheduleTotal] = useState(0);
  const [scheduleFilter, setScheduleFilter] = useState('');
  const [leaves, setLeaves] = useState<LeaveRecord[]>([]);
  const [leaveFilter, setLeaveFilter] = useState('');
  const [leaveTypeFilter, setLeaveTypeFilter] = useState('');
  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [scheduleForm, setScheduleForm] = useState<Record<string, string>>({});
  const [showLeaveForm, setShowLeaveForm] = useState(false);
  const [leaveForm, setLeaveForm] = useState<Record<string, string>>({});
  const [refreshTick, setRefreshTick] = useState(0);
  const [deptStats, setDeptStats] = useState<DeptAttendanceStat[]>([]);
  const [monthlyHistory, setMonthlyHistory] = useState<MonthlySummary[]>([]);
  const [mgmtTab, setMgmtTab] = useState<'record' | 'resign'>('record');
  const [settings, setSettings] = useState<AttmanSetting[]>([]);
  const [leavePolicies, setLeavePolicies] = useState<LeavePolicy[]>([]);
  const [approvalChains, setApprovalChains] = useState<ApprovalChain[]>([]);
  const [notificationRules, setNotificationRules] = useState<NotificationRule[]>([]);
  const moreRef = useRef<HTMLDivElement>(null);
  const [editingScheduleId, setEditingScheduleId] = useState<number | null>(null);
  const [showSupplementForm, setShowSupplementForm] = useState(false);
  const [supplementForm, setSupplementForm] = useState<Record<string, string>>({});

  // Advanced filter states
  const [advDateFrom, setAdvDateFrom] = useState('');
  const [advDateTo, setAdvDateTo] = useState('');
  const [advEmployeeStatus, setAdvEmployeeStatus] = useState('');
  const [advAttStatus, setAdvAttStatus] = useState('');
  // Quick search state
  const [quickSearchText, setQuickSearchText] = useState('');

  // Personal query states
  const [currentEmployee, setCurrentEmployee] = useState<Employee | null>(null);
  const [personalLoading, setPersonalLoading] = useState(true);
  const [personalData, setPersonalData] = useState<PersonalAttendanceResponse | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
  const [queryCalendarYear, setQueryCalendarYear] = useState(new Date().getFullYear());
  const [queryCalendarMonth, setQueryCalendarMonth] = useState(new Date().getMonth() + 1);
  const [dailyData, setDailyData] = useState<DailyStats | null>(null);
  const [dailyLoading, setDailyLoading] = useState(false);

  const [pageSize, setPageSize] = useState(20);
  const [schedulePage, setSchedulePage] = useState(1);

  // Tab switching
  const [activeTab, setActiveTab] = useState(0);
  const tabs = ['考勤概览', '考勤数据', '异常考勤', '加班明细', '请假记录', '出差记录', '补签记录', '外勤记录'];

  // Toast system
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2000);
  };
  const importResignRef = useRef<HTMLInputElement>(null);
  const importCardRef = useRef<HTMLInputElement>(null);

  // Query sub-page state for comprehensive data grid
  const [queryGridLoading, setQueryGridLoading] = useState(false);
  const [queryRecords, setQueryRecords] = useState<AttendanceRecord[]>([]);
  const [queryTotal, setQueryTotal] = useState(0);
  const [queryPage, setQueryPage] = useState(1);
  const [queryPageSize, setQueryPageSize] = useState(20);
  const [querySearchName, setQuerySearchName] = useState('');
  const [queryDeptFilter, setQueryDeptFilter] = useState('');
  const [queryStatusFilter, setQueryStatusFilter] = useState('');
  const [queryDateFrom, setQueryDateFrom] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10));
  const [queryDateTo, setQueryDateTo] = useState(new Date().toISOString().slice(0, 10));

  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);

  useEffect(() => {
    let cancelled = false;
    const fetchDepts = async () => {
      try {
        const data = await orgApi.departments();
        if (!cancelled) setDepartments(data);
      } catch { setError('加载部门数据失败'); }
    };
    fetchDepts();
    return () => { cancelled = true; };
  }, []);

  // Fetch settings data (clock-in rules, leave policies, approval chains, notification rules)
  useEffect(() => {
    attmanSettingApi.list().then(res => setSettings(res.data || [])).catch(() => { setError('加载打卡规则失败'); });
    leavePolicyApi.list().then(res => setLeavePolicies(res.data || [])).catch(() => { setError('加载假期策略失败'); });
    approvalChainApi.list().then(res => setApprovalChains(res.data || [])).catch(() => { setError('加载审批流程失败'); });
    notificationRuleApi.list().then(res => setNotificationRules(res.data || [])).catch(() => { setError('加载通知规则失败'); });
  }, []);

  useEffect(() => {
    let cancelled = false;
    const fetchSummary = async () => {
      try {
        const data = await attendanceApi.summary(dateFilter);
        if (!cancelled) setSummary(data);
      } catch { setError('加载考勤概览失败'); }
    };
    fetchSummary();
    return () => { cancelled = true; };
  }, [dateFilter]);

  useEffect(() => {
    if (viewMode !== 'calendar') return;
    let cancelled = false;
    const fetchMonthly = async () => {
      try {
        const data = await attendanceApi.monthly(calendarMonth);
        if (!cancelled) setMonthlyData(data);
      } catch { setError('加载月度考勤数据失败'); }
    };
    fetchMonthly();
    return () => { cancelled = true; };
  }, [viewMode, calendarMonth]);

  useEffect(() => {
    let cancelled = false;
    const fetchSchedules = async () => {
      try {
        const params: Record<string, string> = {};
        if (scheduleFilter) params.status = scheduleFilter;
        const result = await scheduleApi.list(params);
        if (!cancelled) {
          setSchedules(result.data);
          setScheduleTotal(result.total);
        }
      } catch { setError('加载排班数据失败'); }
    };
    fetchSchedules();
    return () => { cancelled = true; };
  }, [scheduleFilter, refreshTick]);

  useEffect(() => {
    let cancelled = false;
    const fetchLeaves = async () => {
      try {
        const params: Record<string, string> = {};
        if (leaveFilter && leaveFilter !== '全部') params.status = leaveFilter;
        if (leaveTypeFilter && leaveTypeFilter !== '全部类型') params.leaveType = leaveTypeFilter;
        const result = await leaveApi.list(params);
        if (!cancelled) setLeaves(result.data);
      } catch { setError('加载请假数据失败'); }
    };
    fetchLeaves();
    return () => { cancelled = true; };
  }, [leaveFilter, leaveTypeFilter]);

  useEffect(() => {
    let cancelled = false;
    const fetchDeptStats = async () => {
      try {
        const data = await attendanceApi.departmentStats(dateFilter);
        if (!cancelled) setDeptStats(data);
      } catch { setError('加载部门考勤统计失败'); }
    };
    fetchDeptStats();
    return () => { cancelled = true; };
  }, [dateFilter]);

  useEffect(() => {
    let cancelled = false;
    const fetchMonthlyHistory = async () => {
      try {
        const now = new Date();
        const months: string[] = [];
        for (let i = 4; i >= 0; i--) {
          const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
          months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
        }
        const results = await Promise.all(months.map(m => attendanceApi.monthly(m).catch(() => null)));
        if (!cancelled) setMonthlyHistory(results.filter(r => r !== null) as MonthlySummary[]);
      } catch { setError('加载历史考勤数据失败'); }
    };
    fetchMonthlyHistory();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const fetchRecords = async () => {
      setLoading(true);
      try {
        const params: Record<string, string> = { page: String(page), pageSize: String(pageSize) };
        if (dateFilter) params.date = dateFilter;
        if (statusFilter) params.status = statusFilter;
        if (departmentFilter) params.departmentId = departmentFilter;
        if (searchName) params.search = searchName;
        if (typeFilter) params.type = typeFilter;
        if (sortBy) params.sortBy = sortBy;
        if (sortOrder) params.sortOrder = sortOrder;
        if (advDateFrom) params.dateFrom = advDateFrom;
        if (advDateTo) params.dateTo = advDateTo;
        if (advEmployeeStatus) params.employeeStatus = advEmployeeStatus;
        if (advAttStatus) params.attStatus = advAttStatus;
        const result = await attendanceApi.list(params);
        if (!cancelled) {
          setRecords(result.data);
          setTotal(result.total);
          setLoading(false);
        }
      } catch { if (!cancelled) setLoading(false); }
    };
    fetchRecords();
    return () => { cancelled = true; };
  }, [page, pageSize, dateFilter, statusFilter, departmentFilter, searchName, typeFilter, sortBy, sortOrder, advDateFrom, advDateTo, advEmployeeStatus, advAttStatus]);

  // Fetch current employee info
  useEffect(() => {
    let cancelled = false;
    const fetchEmployee = async () => {
      try {
        const emp = await authApi.me();
        if (!cancelled) setCurrentEmployee(emp);
      } catch { setError('加载员工信息失败'); }
    };
    fetchEmployee();
    return () => { cancelled = true; };
  }, []);

  // Fetch personal attendance for the selected month
  useEffect(() => {
    let cancelled = false;
    const monthStr = `${queryCalendarYear}-${String(queryCalendarMonth).padStart(2, '0')}`;
    const fetchPersonal = async () => {
      setPersonalLoading(true);
      try {
        const data = await attendanceApi.personal({ month: monthStr });
        if (!cancelled) {
          setPersonalData(data);
          setPersonalLoading(false);
        }
      } catch { if (!cancelled) setPersonalLoading(false); }
    };
    fetchPersonal();
    return () => { cancelled = true; };
  }, [queryCalendarYear, queryCalendarMonth]);

  // Fetch daily data when selected date changes
  useEffect(() => {
    let cancelled = false;
    const fetchDaily = async () => {
      setDailyLoading(true);
      try {
        const data = await attendanceApi.personal({ date: selectedDate });
        if (!cancelled) {
          setDailyData(data.dailyStats);
          setDailyLoading(false);
        }
      } catch { if (!cancelled) setDailyLoading(false); }
    };
    fetchDaily();
    return () => { cancelled = true; };
  }, [selectedDate]);

  // Fetch comprehensive query grid data for the query sub-page
  useEffect(() => {
    if (subPage !== 'query') return;
    let cancelled = false;
    const fetchQueryGrid = async () => {
      setQueryGridLoading(true);
      try {
        const params: Record<string, string> = { page: String(queryPage), pageSize: String(queryPageSize) };
        if (queryDateFrom) params.dateFrom = queryDateFrom;
        if (queryDateTo) params.dateTo = queryDateTo;
        if (querySearchName) params.search = querySearchName;
        if (queryDeptFilter) params.departmentId = queryDeptFilter;
        if (queryStatusFilter) params.status = queryStatusFilter;
        params.sortBy = 'date';
        params.sortOrder = 'DESC';
        const result = await attendanceApi.list(params);
        if (!cancelled) {
          setQueryRecords(result.data);
          setQueryTotal(result.total);
          setQueryGridLoading(false);
        }
      } catch { if (!cancelled) setQueryGridLoading(false); }
    };
    fetchQueryGrid();
    return () => { cancelled = true; };
  }, [currentPath, queryPage, queryPageSize, queryDateFrom, queryDateTo, querySearchName, queryDeptFilter, queryStatusFilter]);

  const handlePrevMonth = () => {
    if (queryCalendarMonth === 1) {
      setQueryCalendarYear(y => y - 1);
      setQueryCalendarMonth(12);
    } else {
      setQueryCalendarMonth(m => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (queryCalendarMonth === 12) {
      setQueryCalendarYear(y => y + 1);
      setQueryCalendarMonth(1);
    } else {
      setQueryCalendarMonth(m => m + 1);
    }
  };

  const handleDateClick = (dateStr: string) => {
    setSelectedDate(dateStr);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === records.length && records.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(records.map(r => r.id)));
    }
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

  const clearFilters = () => {
    setSearchName('');
    setStatusFilter('');
    setDepartmentFilter('');
    setTypeFilter('');
    setAdvDateFrom('');
    setAdvDateTo('');
    setAdvEmployeeStatus('');
    setAdvAttStatus('');
    setPage(1);
  };

  const handleScheduleEdit = (s: Schedule) => {
    setEditingScheduleId(s.id);
    setScheduleForm({
      name: s.name,
      scheduleType: s.scheduleType,
      dailyHours: s.dailyHours,
      startDate: s.startDate,
      endDate: s.endDate,
      status: s.status === '启用中' ? '启用' : s.status === '已停用' ? '停用' : s.status,
    });
    setShowScheduleForm(true);
  };

  const handleScheduleToggle = async (s: Schedule) => {
    const newStatus = s.status === '启用中' ? '已停用' : '启用中';
    try {
      await scheduleApi.update(s.id, { status: newStatus });
      setRefreshTick(t => t + 1);
    } catch { setError('操作失败'); }
  };

  const handleLeaveApprove = async (l: LeaveRecord) => {
    try {
      await leaveApi.update(l.id, { status: '已通过' });
      setRefreshTick(t => t + 1);
    } catch { setError('审批失败'); }
  };

  const handleLeaveReject = async (l: LeaveRecord) => {
    try {
      await leaveApi.update(l.id, { status: '已拒绝' });
      setRefreshTick(t => t + 1);
    } catch { setError('审批失败'); }
  };

  const handleSupplement = (r: AttendanceRecord) => {
    setSupplementForm({
      employeeName: r.realName || r.nickname,
      employeeId: String(r.employeeId),
      date: r.date,
    });
    setShowSupplementForm(true);
  };

  const handleQuickLeave = (r: AttendanceRecord) => {
    setLeaveForm({
      employeeName: r.realName || r.nickname,
      employeeId: String(r.employeeId),
      startDate: r.date,
    });
    setShowLeaveForm(true);
  };

  const handleExport = async () => {
    try {
      const blob = await attendanceApi.exportProfilesCsv();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `考勤记录_${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch { setError('导出失败'); }
  };

  const subPage = currentPath?.split('/')[2] || 'query';
  const pageTitle = {
    query: '考勤综合查询', profile: '考勤档案', employee: '员工考勤', schedule: '排班管理',
    mgmt: '考勤管理', apply: '考勤申请', analytics: '数据分析',
    clock: '打卡数据', settings: '设置',
  }[subPage] || '考勤综合查询';

  return (
    <div style={{ padding: 16, backgroundColor: 'var(--bg-hover)', minHeight: '100%', fontSize: 13 }}>
      {error && <div className="error-banner">{error}</div>}
      {toastMsg && <div className="error-banner" style={{ background: 'var(--primary-color)', border: 'none' }}>{toastMsg}</div>}

      <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }}>
          <input type="checkbox" style={{ cursor: 'pointer' }} /> 全选
        </label>
        <PageToolbar
          showApproval
          showImport
          showExport
          showFilter
          onSubmitApproval={() => showToast('已提交审批')}
          onWithdraw={() => showToast('已撤回申请')}
          onUrge={() => showToast('已催办处理')}
          onExport={handleExport}
          onFilter={() => showToast('筛选功能')}
          extraActions={[{ label: '新增', onClick: () => showToast('新增功能') }]}
        />
      </div>
      <h4 style={{ fontSize: 14, fontWeight: 600, margin: '16px 0 8px', color: 'var(--text-primary)' }}>考勤数据汇总</h4>
      <div role="tablist" style={{ display: 'flex', gap: 0, marginBottom: 16, background: 'var(--white)', borderRadius: 6, border: '1px solid var(--border-color)' }}>
        {tabs.map((t, i) => (
          <button key={t} role="tab" aria-selected={i === activeTab} onClick={() => setActiveTab(i)} style={{
            padding: '8px 18px', border: 'none', background: i === activeTab ? 'var(--primary-color)' : 'transparent',
            color: i === activeTab ? 'var(--white)' : 'var(--text-secondary)', fontSize: 12,
            fontWeight: i === activeTab ? 600 : 400, cursor: 'pointer', borderRadius: i === activeTab ? '4px' : '0',
          }}>{t}</button>
        ))}
      </div>

      {/* Page Title */}
      {subPage !== 'query' && (
        <div>
          <h2 style={{ fontSize: 16, fontWeight: 600, margin: '0 0 4px', color: 'var(--text-primary)' }}>{pageTitle}</h2>
          <h4 style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400, margin: '0 0 4px' }}>假勤管理 / {pageTitle}</h4>
          <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 12px', color: 'var(--text-primary)' }}>{pageTitle}概览</h3>
        </div>
      )}

      {/* Sub-page: Profile */}
      {subPage === 'profile' && (
        <div style={{ background: 'var(--white)', borderRadius: 6, padding: 20, marginBottom: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
            <input type="text" placeholder="搜索员工姓名/花名" style={searchInputStyle} value={searchName} onChange={e => { setSearchName(e.target.value); setPage(1); }} />
            <input type="date" value={dateFilter} onChange={e => { setDateFilter(e.target.value); setPage(1); }} style={dateInputStyle} />
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                <th style={thStyle}>姓名</th><th style={thStyle}>部门</th><th style={thStyle}>日期</th>
                <th style={thStyle}>签到</th><th style={thStyle}>签退</th><th style={thStyle}>状态</th>
                <th style={thStyle}>操作</th>
                <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: page.col.pos === 'right' ? 600 : 500, color: 'var(--text-secondary)' }}>状态</th>
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>暂无考勤记录</td></tr>
              ) : (
                records.slice(0, 20).map(r => (
                  <tr key={r.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                    <td style={tdStyle}>{r.realName || r.nickname}</td>
                    <td style={tdStyle}>{r.department}</td>
                    <td style={tdStyle}>{r.date}</td>
                    <td style={tdStyle}>{r.checkIn || '-'}</td>
                    <td style={tdStyle}>{r.checkOut || '-'}</td>
                    <td style={tdStyle}>
                      <span style={{
                        padding: '2px 8px', borderRadius: 3, fontSize: 11,
                        background: r.status === '正常' ? '#e8ffea' : r.status === '迟到' ? '#fff2f0' : r.status === '早退' ? '#fff2f0' : 'var(--content-bg)',
                        color: r.status === '正常' ? 'var(--success)' : r.status === '迟到' ? 'var(--danger)' : r.status === '早退' ? 'var(--danger)' : '#c9cdd4',
                      }}>{r.status}</span>
                    </td>
                    <td style={tdStyle}>
                      <button style={linkStyle} onClick={() => onNavigate('/employees?id=' + r.employeeId)}>查看</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Sub-page: Schedule */}
      {subPage === 'schedule' && (
        <div>
          <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
            <div style={{ flex: 1, background: 'var(--white)', borderRadius: 6, padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>排班计划总数</div><div style={{ fontSize: 24, fontWeight: 700, color: 'var(--primary-color)' }}>{scheduleTotal}</div></div>
            </div>
            <div style={{ flex: 1, background: 'var(--white)', borderRadius: 6, padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>启用中</div><div style={{ fontSize: 24, fontWeight: 700, color: 'var(--success)' }}>{schedules.filter(s => s.status === '启用中').length}</div></div>
            </div>
            <div style={{ flex: 1, background: 'var(--white)', borderRadius: 6, padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>已归档</div><div style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-muted)' }}>{schedules.filter(s => s.status === '已归档').length}</div></div>
            </div>
          </div>
          <div style={{ background: 'var(--white)', borderRadius: 6, padding: 20, marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>排班列表</span>
                <select value={scheduleFilter} onChange={e => setScheduleFilter(e.target.value)} style={{ padding: '4px 8px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12 }}>
                  <option value="">全部状态</option><option value="启用中">启用中</option><option value="已停用">已停用</option><option value="已归档">已归档</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button style={btnPrimaryStyle} onClick={() => { setScheduleForm({}); setEditingScheduleId(null); setShowScheduleForm(true); }}>+ 新增排班</button>
              </div>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                  <th style={thStyle}>排班名称</th><th style={thStyle}>适用部门</th><th style={thStyle}>班次类型</th>
                  <th style={thStyle}>日工时</th><th style={thStyle}>开始日期</th><th style={thStyle}>结束日期</th>
                  <th style={thStyle}>状态</th><th style={thStyle}>操作</th>
                </tr>
              </thead>
              <tbody>
                {schedules.length === 0 ? (
                  <tr><td colSpan={8} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>暂无排班记录</td></tr>
                ) : (
                  schedules.map(s => (
                    <tr key={s.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                      <td style={{ ...tdStyle, fontWeight: 500 }}>{s.name}</td><td style={tdStyle}>{s.departmentName}</td>
                      <td style={tdStyle}>{s.scheduleType}</td><td style={tdStyle}>{s.dailyHours}</td>
                      <td style={tdStyle}>{s.startDate}</td><td style={tdStyle}>{s.endDate}</td>
                      <td style={tdStyle}><span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 11, background: s.status === '启用中' ? '#e8ffea' : 'var(--content-bg)', color: s.status === '启用中' ? 'var(--success)' : 'var(--text-muted)' }}>{s.status}</span></td>
                      <td style={tdStyle}>
                        <button style={linkStyle} onClick={() => handleScheduleEdit(s)}>编辑</button>
                        <span style={{ color: 'var(--border-color)', margin: '0 4px' }}>|</span>
                        <button style={{ ...linkStyle, color: s.status === '启用中' ? 'var(--danger)' : 'var(--primary-color)' }} onClick={() => handleScheduleToggle(s)}>{s.status === '启用中' ? '停用' : '启用'}</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
            <div style={{ marginTop: 12, display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)' }}>
              <span>共 {scheduleTotal} 条排班记录</span>
              <div style={{ display: 'flex', gap: 4 }}>
                <button style={pageBtnStyle} disabled={schedulePage <= 1} onClick={() => setSchedulePage(p => p - 1)}>上一页</button>
                <button style={{ ...pageBtnStyle, background: 'var(--primary-color)', color: 'var(--white)' }}>{schedulePage}</button>
                <button style={pageBtnStyle} onClick={() => setSchedulePage(p => p + 1)}>下一页</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sub-page: Attendance Management */}
      {subPage === 'mgmt' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Tabs: 考勤记录 / 补签管理 */}
          <div style={{ display: 'flex', gap: 0 }}>
            <button onClick={() => setMgmtTab('record')} style={{
              padding: '8px 20px', border: 'none', borderBottom: mgmtTab === 'record' ? '2px solid var(--primary-color)' : '2px solid transparent',
              background: 'transparent', color: mgmtTab === 'record' ? 'var(--primary-color)' : 'var(--text-secondary)',
              cursor: 'pointer', fontSize: 14, fontWeight: mgmtTab === 'record' ? 600 : 400,
            }}>考勤记录</button>
            <button onClick={() => setMgmtTab('resign')} style={{
              padding: '8px 20px', border: 'none', borderBottom: mgmtTab === 'resign' ? '2px solid var(--primary-color)' : '2px solid transparent',
              background: 'transparent', color: mgmtTab === 'resign' ? 'var(--primary-color)' : 'var(--text-secondary)',
              cursor: 'pointer', fontSize: 14, fontWeight: mgmtTab === 'resign' ? 600 : 400,
            }}>补签管理</button>
          </div>

          <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 4px', color: 'var(--text-primary)' }}>考勤管理概览</h3>
          <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 4px', color: 'var(--text-primary)' }}>部门出勤报表</h3>
          <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 4px', color: 'var(--text-primary)' }}>考勤异常处理</h3>
          <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 4px', color: 'var(--text-primary)' }}>补签审批管理</h3>
          <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 4px', color: 'var(--text-primary)' }}>考勤数据导出</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 4px', color: 'var(--text-primary)' }}>假期余额查询</h3>


          {/* Overview cards */}
          <div style={{ display: 'flex', gap: 12 }}>
            {[
              { label: '应出勤人数', value: summary ? String(summary.totalEmployees) : '-', color: 'var(--text-primary)' },
              { label: '实际出勤', value: summary ? String(summary.presentCount) : '-', color: 'var(--success)' },
              { label: '迟到人数', value: summary ? String(summary.late) : '-', color: '#ed6a0c' },
              { label: '早退人数', value: summary ? String(summary.early) : '-', color: 'var(--warning)' },
              { label: '缺勤人数', value: summary ? String(summary.absent) : '-', color: 'var(--danger)' },
              { label: '请假人数', value: String(leaves.filter(l => l.status === '已通过' || l.status === '待审批').length), color: '#722ed1' },
            ].map((m, i) => (
              <div key={i} style={{ flex: 1, background: 'var(--white)', borderRadius: 6, padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{m.label}</div>
                <div style={{ fontSize: 24, fontWeight: 700, color: m.color }}>{m.value}</div>
              </div>
            ))}
          </div>

          {/* Info banner */}
          <div style={{ background: '#f0f7ff', borderRadius: 6, padding: '10px 16px', fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.8 }}>
            <div>1. 员工申请休假/公出/出差/加班后，若修改员工的班次或工作日历发生变化，已申请的单据可能会不匹配变化后的班次日期类型，请前往【不匹配班次的单据】去处理</div>
            <div>2. 员工考勤结果有异常时可先尝试重算考勤</div>
          </div>

          {/* Filter bar */}
          <div style={{ background: 'var(--white)', borderRadius: 6, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <FilterField label="员工"><input placeholder="请输入" style={filterInputStyle} value={searchName} onChange={e => setSearchName(e.target.value)} /></FilterField>
            <FilterField label="部门">
              <select style={filterSelectStyle} value={departmentFilter} onChange={e => setDepartmentFilter(e.target.value)}>
                <option value="">全部</option>
                {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </FilterField>
            <FilterField label="考勤状态">
              <select style={filterSelectStyle} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                <option value="">全部</option>
                <option value="正常">正常</option>
                <option value="迟到">迟到</option>
                <option value="早退">早退</option>
                <option value="缺勤">缺勤</option>
                <option value="请假">请假</option>
              </select>
            </FilterField>
            <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>考勤日期：2026-05-01 ~ 2026-05-31</span>
            <button style={{ ...linkStyle, fontSize: 12 }} onClick={() => setShowAdvancedFilter(v => !v)}>高级筛选</button>
            <button style={{ ...linkStyle, fontSize: 12, color: 'var(--danger)' }} onClick={clearFilters}>清空已选</button>
          </div>

          {/* Advanced Filter Panel */}
          {showAdvancedFilter && (
            <div style={{ background: 'var(--white)', borderRadius: 6, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', border: '1px solid var(--primary-color)' }}>
              <FilterField label="开始日期">
                <input type="date" style={filterInputStyle} value={advDateFrom} onChange={e => { setAdvDateFrom(e.target.value); setPage(1); }} />
              </FilterField>
              <FilterField label="结束日期">
                <input type="date" style={filterInputStyle} value={advDateTo} onChange={e => { setAdvDateTo(e.target.value); setPage(1); }} />
              </FilterField>
              <FilterField label="部门">
                <select style={filterSelectStyle} value={departmentFilter} onChange={e => { setDepartmentFilter(e.target.value); setPage(1); }}>
                  <option value="">全部</option>
                  {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </FilterField>
              <FilterField label="员工状态">
                <select style={filterSelectStyle} value={advEmployeeStatus} onChange={e => { setAdvEmployeeStatus(e.target.value); setPage(1); }}>
                  <option value="">全部</option>
                  <option value="在职">在职</option>
                  <option value="离职">离职</option>
                  <option value="试用期">试用期</option>
                </select>
              </FilterField>
              <FilterField label="考勤状态">
                <select style={filterSelectStyle} value={advAttStatus} onChange={e => { setAdvAttStatus(e.target.value); setPage(1); }}>
                  <option value="">全部</option>
                  <option value="正常">正常</option>
                  <option value="迟到">迟到</option>
                  <option value="早退">早退</option>
                  <option value="缺卡">缺卡</option>
                  <option value="旷工">旷工</option>
                </select>
              </FilterField>
            </div>
          )}

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: 8 }}>
            <button style={actionBtnStyle} onClick={() => importResignRef.current?.click()}>导入补签申请</button>
            <input type="file" ref={importResignRef} style={{ display: 'none' }} accept=".csv" onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => {
                const csv = reader.result as string;
                attendanceApi.importProfiles(csv, 'supplement')
                  .then(res => alert(`成功导入 ${res.count} 条补签申请记录`))
                  .catch(() => setError('补签申请导入失败，请检查文件格式'));
              };
              reader.onerror = () => setError('文件读取失败');
              reader.readAsText(file);
              e.target.value = '';
            }} />
            <button style={actionBtnStyle} onClick={handleExport}>导出</button>
            <button style={actionBtnStyle} onClick={() => importCardRef.current?.click()}>导入刷卡记录</button>
            <input type="file" ref={importCardRef} style={{ display: 'none' }} accept=".csv,.txt" onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => {
                const csv = reader.result as string;
                attendanceApi.importProfiles(csv, 'card')
                  .then(res => alert(`成功导入 ${res.count} 条刷卡记录`))
                  .catch(() => setError('刷卡记录导入失败，请检查文件格式'));
              };
              reader.onerror = () => setError('文件读取失败');
              reader.readAsText(file);
              e.target.value = '';
            }} />
          </div>

          {/* Data table */}
          <div style={{ background: 'var(--white)', borderRadius: 6, overflow: 'auto' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, minWidth: 1400 }}>
                <thead>
                  <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                    <th style={{ ...thStyle, width: 40 }}><input type="checkbox" checked={selectedIds.size === records.length && records.length > 0} onChange={toggleSelectAll} /></th>
                    <th style={thStyle}>员工</th><th style={thStyle}>考勤日期</th>
                    <th style={thStyle}>部门</th><th style={thStyle}>工号</th>
                    <th style={thStyle}>真实姓名</th><th style={thStyle}>考勤状态</th>
                    <th style={thStyle}>考勤组织</th><th style={thStyle}>缺卡次数</th>
                    <th style={thStyle}>工作时长</th><th style={thStyle}>缺勤时长</th>
                    <th style={thStyle}>补签状态</th><th style={thStyle}>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {records.length === 0 ? (
                    <tr><td colSpan={13} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>暂无数据</td></tr>
                  ) : (
                    records.map(r => (
                      <tr key={r.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                        <td style={tdStyle}><input type="checkbox" style={{ width: 14, height: 14 }} checked={selectedIds.has(r.id)} onChange={() => toggleSelectOne(r.id)} /></td>
                        <td style={{ ...tdStyle, fontWeight: 500 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span style={{
                              width: 24, height: 24, borderRadius: '50%', background: 'var(--primary-color)',
                              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                              color: 'var(--white)', fontSize: 11, flexShrink: 0,
                            }}>{(r.realName || r.nickname || '?')[0]}</span>
                            {r.realName || r.nickname}
                          </div>
                        </td>
                        <td style={tdStyle}>{r.date}</td>
                        <td style={tdStyle}>{r.department}</td>
                        <td style={tdStyle}>{r.employeeNumber || '--'}</td>
                        <td style={tdStyle}>{r.realName || r.nickname}</td>
                        <td style={tdStyle}>
                          <span style={{
                            padding: '2px 8px', borderRadius: 3, fontSize: 11,
                            background: r.status === '正常' ? '#e8ffea' : r.status === '迟到' ? '#fff7e6' : r.status === '缺勤' ? '#fff2f0' : 'var(--content-bg)',
                            color: r.status === '正常' ? 'var(--success)' : r.status === '迟到' ? 'var(--warning)' : r.status === '缺勤' ? 'var(--danger)' : 'var(--text-muted)',
                          }}>{r.status}</span>
                        </td>
                        <td style={tdStyle}>{r.department}</td>
                        <td style={tdStyle}>{r.missedPunches != null ? r.missedPunches : '--'}</td>
                        <td style={tdStyle}>{r.workHours || '--'}</td>
                        <td style={tdStyle}>{r.absenceHours || '--'}</td>
                        <td style={tdStyle}>{r.supplementStatus || '--'}</td>
                        <td style={tdStyle}>
                          <button style={linkStyle} onClick={() => handleSupplement(r)}>补签</button>
                          <span style={{ color: 'var(--border-color)', margin: '0 4px' }}>|</span>
                          <button style={linkStyle} onClick={() => handleQuickLeave(r)}>请假</button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            {/* Pagination */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderTop: '1px solid var(--content-bg)' }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共{total}条</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                <select style={{ padding: '4px 8px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12 }} value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }}>
                  <option value={15}>15条/页</option><option value={30}>30条/页</option><option value={50}>50条/页</option>
                </select>
                <span style={{ color: 'var(--text-muted)' }}>{page}/{Math.max(1, Math.ceil(total / pageSize))}</span>
                <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} style={{ padding: '2px 6px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 12 }}>&lt;</button>
                <button onClick={() => setPage(p => p + 1)} style={{ padding: '2px 6px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 12 }}>&gt;</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sub-page: Apply */}
      {subPage === 'apply' && (
        <div>
          <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
            <div style={{ flex: 1, background: 'var(--white)', borderRadius: 6, padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>待审批</div><div style={{ fontSize: 24, fontWeight: 700, color: 'var(--warning)' }}>{leaves.filter(l => l.status === '待审批').length}</div></div>
            </div>
            <div style={{ flex: 1, background: 'var(--white)', borderRadius: 6, padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>总申请</div><div style={{ fontSize: 24, fontWeight: 700, color: 'var(--primary-color)' }}>{leaves.length}</div></div>
            </div>
            <div style={{ flex: 1, background: 'var(--white)', borderRadius: 6, padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>已通过</div><div style={{ fontSize: 24, fontWeight: 700, color: 'var(--success)' }}>{leaves.filter(l => l.status === '已通过').length}</div></div>
            </div>
            <div style={{ flex: 1, background: 'var(--white)', borderRadius: 6, padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>已拒绝</div><div style={{ fontSize: 24, fontWeight: 700, color: 'var(--danger)' }}>{leaves.filter(l => l.status === '已拒绝').length}</div></div>
            </div>
          </div>
          <div style={{ background: 'var(--white)', borderRadius: 6, padding: 20, marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: 12 }}>
                <select value={leaveTypeFilter} onChange={e => setLeaveTypeFilter(e.target.value)} style={{ padding: '5px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12 }}>
                  <option value="">全部类型</option><option>休假</option><option>公出</option><option>出差</option><option>加班</option>
                </select>
                {['全部', '待审批', '已通过', '已拒绝'].map(s => (
                  <button key={s} onClick={() => setLeaveFilter(s === '全部' ? '' : s)} style={{ ...filterChipStyle, background: leaveFilter === s || (s === '全部' && !leaveFilter) ? '#e8f3ff' : 'var(--content-bg)', color: leaveFilter === s || (s === '全部' && !leaveFilter) ? 'var(--primary-color)' : 'var(--text-secondary)' }}>{s}</button>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button style={btnPrimaryStyle} onClick={() => { setLeaveForm({}); setShowLeaveForm(true); }}>+ 新建申请</button>
              </div>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                  <th style={thStyle}>申请人</th><th style={thStyle}>类型</th>
                  <th style={thStyle}>开始日期</th><th style={thStyle}>结束日期</th><th style={thStyle}>天数</th>
                  <th style={thStyle}>原因</th><th style={thStyle}>状态</th><th style={thStyle}>操作</th>
                </tr>
              </thead>
              <tbody>
                {leaves.length === 0 ? (
                  <tr><td colSpan={8} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>暂无请假记录</td></tr>
                ) : (
                  leaves.map(l => (
                    <tr key={l.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                      <td style={{ ...tdStyle, fontWeight: 500 }}>{l.realName || l.nickname}</td>
                      <td style={tdStyle}>{l.leaveType}</td><td style={tdStyle}>{l.startDate}</td><td style={tdStyle}>{l.endDate}</td>
                      <td style={tdStyle}>{l.days}天</td><td style={tdStyle}>{l.reason}</td>
                      <td style={tdStyle}>
                        <span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 11,
                          background: l.status === '已通过' ? '#e8ffea' : l.status === '已拒绝' ? '#fff2f0' : '#fff7e6',
                          color: l.status === '已通过' ? 'var(--success)' : l.status === '已拒绝' ? 'var(--danger)' : 'var(--warning)'
                        }}>{l.status}</span>
                      </td>
                      <td style={tdStyle}>
                        {l.status === '待审批' ? (
                          <><button style={{ ...linkStyle, color: 'var(--success)' }} onClick={() => handleLeaveApprove(l)}>通过</button><span style={{ color: 'var(--border-color)', margin: '0 4px' }}>|</span><button style={{ ...linkStyle, color: 'var(--danger)' }} onClick={() => handleLeaveReject(l)}>拒绝</button></>
                        ) : (
                          <button style={linkStyle} onClick={() => onNavigate('/employees?id=' + l.employeeId)}>查看</button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
            <div style={{ marginTop: 12, display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)' }}>
              <span>共 {leaves.length} 条申请记录</span>
            </div>
          </div>
        </div>
      )}

      {/* Sub-page: Analytics */}
      {subPage === 'analytics' && (() => {
        const attRate = summary && summary.totalEmployees > 0
          ? Math.round((summary.normal / summary.totalEmployees) * 100)
          : 0;
        // Month-over-month trends
        const prevMonthly = monthlyHistory.length > 1 ? monthlyHistory[monthlyHistory.length - 2] : null;
        const curMonthly = monthlyHistory.length > 0 ? monthlyHistory[monthlyHistory.length - 1] : null;
        const calcTrend = (cur: number, prev: number) => {
          if (!prev) return '';
          const diff = cur - prev;
          return diff >= 0 ? `+${diff}` : String(diff);
        };
        const prevNormal = prevMonthly ? prevMonthly.dailyStats.reduce((a, d) => a + d.normal, 0) : 0;
        const curNormal = curMonthly ? curMonthly.dailyStats.reduce((a, d) => a + d.normal, 0) : 0;
        const prevPresent = prevMonthly ? Math.round(prevMonthly.dailyStats.reduce((a, d) => a + d.total, 0) / Math.max(1, prevMonthly.dailyStats.length)) : 0;
        const curPresent = summary ? summary.presentCount : 0;
        const prevLate = prevMonthly ? prevMonthly.dailyStats.reduce((a, d) => a + d.late, 0) : 0;
        const curLate = summary ? summary.late : 0;
        const prevEarly = prevMonthly ? prevMonthly.dailyStats.reduce((a, d) => a + d.early, 0) : 0;
        const curEarly = summary ? summary.early : 0;
        const prevAbsent = prevMonthly ? prevMonthly.dailyStats.reduce((a, d) => a + d.absent, 0) : 0;
        const curAbsent = summary ? summary.absent : 0;
        return (
        <div>
          <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
            {[
              { label: '出勤率', value: summary ? `${attRate}%` : '-', color: 'var(--success)', trend: calcTrend(attRate, prevMonthly && prevMonthly.totalEmployees > 0 ? Math.round((prevNormal / prevMonthly.totalEmployees) * 100) : attRate) },
              { label: '已打卡', value: summary ? String(summary.presentCount) : '-', color: 'var(--primary-color)', trend: calcTrend(curPresent, prevPresent) },
              { label: '迟到人数', value: summary ? String(summary.late) : '-', color: 'var(--warning)', trend: calcTrend(curLate, prevLate) },
              { label: '早退人数', value: summary ? String(summary.early) : '-', color: 'var(--danger)', trend: calcTrend(curEarly, prevEarly) },
              { label: '缺勤人数', value: summary ? String(summary.absent) : '-', color: '#722ed1', trend: calcTrend(curAbsent, prevAbsent) },
            ].map((m, i) => (
              <div key={i} style={{ flex: 1, background: 'var(--white)', borderRadius: 6, padding: '16px 20px' }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{m.label}</div>
                <div style={{ fontSize: 28, fontWeight: 700, color: m.color, marginBottom: 4 }}>{m.value}</div>
                <div style={{ fontSize: 11, color: m.trend ? (m.trend.startsWith('+') ? 'var(--success)' : 'var(--danger)') : 'var(--text-muted)' }}>{m.trend ? `较上月 ${m.trend}` : '暂无对比'}</div>
              </div>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
            <div style={{ background: 'var(--white)', borderRadius: 6, padding: 20 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 16 }}>各部门出勤率统计</div>
              {deptStats.length > 0 ? deptStats.map((d) => (
                <div key={d.id} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8, fontSize: 12 }}>
                  <span style={{ width: 90, textAlign: 'right', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.name}</span>
                  <div style={{ flex: 1, height: 16, background: 'var(--content-bg)', borderRadius: 8, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${d.rate}%`, background: d.rate >= 97 ? 'var(--success)' : d.rate >= 95 ? 'var(--primary-color)' : 'var(--warning)', borderRadius: 8, minWidth: 2 }} />
                  </div>
                  <span style={{ width: 44, fontWeight: 600, color: 'var(--text-primary)' }}>{d.rate}%</span>
                </div>
              )) : (
                <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 12 }}>加载中...</div>
              )}
            </div>
            <div style={{ background: 'var(--white)', borderRadius: 6, padding: 20 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 16 }}>近30天考勤趋势</div>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 160, padding: '0 10px' }}>
                {(monthlyData?.dailyStats && monthlyData.dailyStats.length > 0
                  ? monthlyData.dailyStats.map(d => ({ day: parseInt(d.date.split('-')[2]), normal: d.normal, late: d.late, early: d.early, total: d.total }))
                  : []
                ).map((d, i) => {
                  const maxH = 140;
                  const h = d.total > 0 ? (d.normal / d.total) * maxH : 0;
                  return (
                    <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <div style={{ width: '100%', height: h, background: 'linear-gradient(180deg, #3370ff33, #3370ff08)', borderRadius: '2px 2px 0 0', position: 'relative' }}>
                        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: h * 0.75, background: 'var(--primary-color)', borderRadius: '0 0 2px 2px', opacity: 0.7 }} />
                      </div>
                      {(d.day) % 7 === 0 && <span style={{ fontSize: 9, color: 'var(--text-muted)', marginTop: 4 }}>{d.day}</span>}
                    </div>
                  );
                })}
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 24, marginTop: 12, fontSize: 12 }}>
                <span style={{ color: 'var(--primary-color)' }}>■ 出勤人数</span>
                <span style={{ color: 'var(--success)' }}>■ 正常打卡</span>
                <span style={{ color: 'var(--warning)' }}>■ 异常考勤</span>
              </div>
            </div>
          </div>
          <div style={{ background: 'var(--white)', borderRadius: 6, padding: 20 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 16 }}>月度汇总数据</div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                  <th style={thStyle}>月份</th><th style={thStyle}>总人数</th><th style={thStyle}>正常打卡</th>
                  <th style={thStyle}>迟到</th><th style={thStyle}>早退</th><th style={thStyle}>缺勤</th>
                  <th style={thStyle}>请假</th><th style={thStyle}>出勤率</th>
                </tr>
              </thead>
              <tbody>
                {(() => {
                  const rows: { m: string; total: number; normal: number; late: number; early: number; absent: number; leave: number; rate: string }[] = [];
                  // Build rows from real monthly history
                  for (const mh of [...monthlyHistory].reverse()) {
                    const ds = mh.dailyStats;
                    if (!ds || ds.length === 0) continue;
                    const sum = (fn: (d: DailyStat) => number) => ds.reduce((a, d) => a + fn(d), 0);
                    const totalNormal = sum(d => d.normal);
                    const totalLate = sum(d => d.late);
                    const totalEarly = sum(d => d.early);
                    const totalAbsent = sum(d => d.absent);
                    const totalLeave = sum(d => d.leaveCount || 0);
                    const totalRecords = totalNormal + totalLate + totalEarly + totalAbsent + totalLeave;
                    const rate = totalRecords > 0 ? Math.round((totalNormal / totalRecords) * 100) : 0;
                    rows.push({ m: mh.month, total: mh.totalEmployees, normal: totalNormal, late: totalLate, early: totalEarly, absent: totalAbsent, leave: totalLeave, rate: rate + '%' });
                  }
                  return rows.length === 0 ? (
                    <tr><td colSpan={8} style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 12 }}>暂无月度汇总数据</td></tr>
                  ) : rows.slice(0, 5).map((row, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                      <td style={tdStyle}>{row.m}</td><td style={tdStyle}>{row.total}</td>
                      <td style={tdStyle}>{row.normal}</td><td style={tdStyle}>{row.late}</td>
                      <td style={tdStyle}>{row.early}</td><td style={tdStyle}>{row.absent}</td>
                      <td style={tdStyle}>{row.leave}</td>
                      <td style={{ ...tdStyle, fontWeight: 600, color: parseFloat(row.rate) > 95 ? 'var(--success)' : 'var(--warning)' }}>{row.rate}</td>
                    </tr>
                  ));
                })()}
              </tbody>
            </table>
          </div>
        </div>
      )})()}

      {/* Sub-page: Clock Data */}
      {subPage === 'clock' && (
        <div style={{ background: 'var(--white)', borderRadius: 6, padding: 20, marginBottom: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
            <span style={{ fontSize: 14, fontWeight: 500 }}>打卡数据</span>
            <button style={actionBtnStyle} onClick={handleExport}>导出打卡数据</button>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                <th style={thStyle}>姓名</th><th style={thStyle}>部门</th><th style={thStyle}>日期</th>
                <th style={thStyle}>签到时间</th><th style={thStyle}>签退时间</th><th style={thStyle}>打卡方式</th>
              </tr>
            </thead>
            <tbody>
              {records.slice(0, 20).map(r => (
                <tr key={r.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                  <td style={tdStyle}>{r.realName || r.nickname}</td>
                  <td style={tdStyle}>{r.department}</td>
                  <td style={tdStyle}>{r.date}</td>
                  <td style={tdStyle}>{r.checkIn || '-'}</td>
                  <td style={tdStyle}>{r.checkOut || '-'}</td>
                  <td style={tdStyle}>{r.type || '考勤机'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Sub-page: Settings */}
      {subPage === 'settings' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div style={{ background: 'var(--white)', borderRadius: 6, padding: 20 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 16 }}>打卡规则设置</div>
            {(settings.length > 0 ? settings : []).map((s, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f7f8fa', fontSize: 13 }}>
                <span style={{ color: 'var(--text-secondary)' }}>{s.name || (s as any).label}</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{s.value}</span>
              </div>
            ))}
            {settings.length === 0 && <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 12 }}>暂无打卡规则</div>}
          </div>
          <div style={{ background: 'var(--white)', borderRadius: 6, padding: 20 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 16 }}>假期类型管理</div>
            {(leavePolicies.length > 0 ? leavePolicies.map(p => ({ label: p.leaveType, value: p.quota === -1 ? '按加班时长' : `${p.quota}${p.unit}` })) : []).map((s, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f7f8fa', fontSize: 13 }}>
                <span style={{ color: 'var(--text-secondary)' }}>{s.label}</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{s.value}</span>
              </div>
            ))}
            {leavePolicies.length === 0 && <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 12 }}>暂无假期类型</div>}
          </div>
          <div style={{ background: 'var(--white)', borderRadius: 6, padding: 20 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 16 }}>审批流程设置</div>
            {(approvalChains.length > 0 ? approvalChains.map(c => ({
              label: (c as any).name || '',
              value: (c as any).nodes != null ? `${(c as any).nodes}节点 · ${(c as any).status || ''}` : '未知',
            })) : []).map((s, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f7f8fa', fontSize: 13 }}>
                <span style={{ color: 'var(--text-secondary)' }}>{s.label}</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{s.value}</span>
              </div>
            ))}
            {approvalChains.length === 0 && <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 12 }}>暂无审批流程</div>}
          </div>
          <div style={{ background: 'var(--white)', borderRadius: 6, padding: 20 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 16 }}>提醒通知设置</div>
            {(notificationRules.length > 0 ? notificationRules.map(r => ({ label: (r as any).title || (r as any).name || '', value: `${(r as any).type || (r as any).channel || ''} · ${(r as any).event || ''}` })) : []).map((s, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f7f8fa', fontSize: 13 }}>
                <span style={{ color: 'var(--text-secondary)' }}>{s.label}</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{s.value}</span>
              </div>
            ))}
            {notificationRules.length === 0 && <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 12 }}>暂无提醒通知</div>}
          </div>
        </div>
      )}

      {/* Personal Query Layout - 考勤综合查询 */}
      {subPage === 'query' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* User Info Bar */}
          <div style={{ background: 'var(--white)', borderRadius: 6, padding: '12px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%', background: 'var(--primary-color)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--white)', fontSize: 16, fontWeight: 600, flexShrink: 0,
            }}>
              {currentEmployee ? (currentEmployee.realName || currentEmployee.nickname || '?')[0] : '?'}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
                {currentEmployee ? (currentEmployee.realName || currentEmployee.nickname) : '加载中...'}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                {(() => {
                  const now = new Date();
                  const y = now.getFullYear();
                  const m = String(now.getMonth() + 1).padStart(2, '0');
                  const d = String(now.getDate()).padStart(2, '0');
                  return `${y}年${m}月${d}日`;
                })()}
                {'  '}部门: {currentEmployee?.department || '--'}
              </div>
            </div>
            <button onClick={() => onNavigate('/attman/settings')} style={{
              padding: '5px 14px', border: '1px solid var(--primary-color)', borderRadius: 4,
              background: 'var(--white)', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12,
            }}>
              查看考勤规则
            </button>
          </div>

          {/* Calendar + 当日考勤统计 side by side */}
          <div style={{ display: 'flex', gap: 12 }}>
            {/* Calendar */}
            <div style={{ background: 'var(--white)', borderRadius: 6, padding: 16, flex: 1 }}>
              {/* Month/Year Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, marginBottom: 12 }}>
                <button onClick={handlePrevMonth} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, color: 'var(--text-secondary)', padding: '4px 8px' }}>
                  &lt;
                </button>
                <span style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)' }}>
                  {queryCalendarYear}年{queryCalendarMonth}月
                </span>
                <button onClick={handleNextMonth} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, color: 'var(--text-secondary)', padding: '4px 8px' }}>
                  &gt;
                </button>
              </div>
              {/* Weekday Headers */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: 4 }}>
                {['一', '二', '三', '四', '五', '六', '日'].map(dow => (
                  <div key={dow} style={{ textAlign: 'center', fontSize: 12, color: 'var(--text-muted)', padding: '6px 0' }}>
                    {dow}
                  </div>
                ))}
              </div>
              {/* Calendar Grid */}
              {(() => {
                const today = new Date();
                const todayStr = today.toISOString().slice(0, 10);

                const recordMap = new Map<string, CalendarDay[]>();
                if (personalData) {
                  for (const r of personalData.calendar) {
                    const existing = recordMap.get(r.date) || [];
                    existing.push(r);
                    recordMap.set(r.date, existing);
                  }
                }

                // Calculate first/last day of selected month
                const firstDay = new Date(queryCalendarYear, queryCalendarMonth - 1, 1);
                const lastDay = new Date(queryCalendarYear, queryCalendarMonth, 0);
                const daysInMonth = lastDay.getDate();
                // Monday=1 ... Sunday=7, getDay() Sunday=0
                const startDayOfWeek = firstDay.getDay();
                const leadingBlanks = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1;

                // Status -> color mapping
                const statusColor: Record<string, string> = {
                  'normal': 'var(--success)',
                  'late': '#fa8c16',
                  'early': '#fadb14',
                  'absent': 'var(--danger)',
                  'leave': '#722ed1',
                  'rest': 'var(--text-muted)',
                };
                const statusLabel: Record<string, string> = {
                  'normal': '出勤', 'late': '迟到', 'early': '早退',
                  'absent': '缺勤', 'leave': '请假', 'rest': '休息',
                };

                const monthDays: { dateStr: string; day: number; isCurrentMonth: boolean }[] = [];
                // Leading blanks
                if (leadingBlanks > 0) {
                  const prevLastDay = new Date(queryCalendarYear, queryCalendarMonth - 1, 0).getDate();
                  for (let i = leadingBlanks - 1; i >= 0; i--) {
                    const d = prevLastDay - i;
                    const y = queryCalendarMonth === 1 ? queryCalendarYear - 1 : queryCalendarYear;
                    const m = queryCalendarMonth === 1 ? 12 : queryCalendarMonth - 1;
                    const ds = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                    monthDays.push({ dateStr: ds, day: d, isCurrentMonth: false });
                  }
                }
                // Current month days
                for (let d = 1; d <= daysInMonth; d++) {
                  const ds = `${queryCalendarYear}-${String(queryCalendarMonth).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                  monthDays.push({ dateStr: ds, day: d, isCurrentMonth: true });
                }
                // Trailing blanks to fill the last row
                const totalCells = leadingBlanks + daysInMonth;
                const trailingBlanks = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
                for (let d = 1; d <= trailingBlanks; d++) {
                  const y = queryCalendarMonth === 12 ? queryCalendarYear + 1 : queryCalendarYear;
                  const m = queryCalendarMonth === 12 ? 1 : queryCalendarMonth + 1;
                  const ds = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                  monthDays.push({ dateStr: ds, day: d, isCurrentMonth: false });
                }

                return (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
                    {monthDays.map(({ dateStr, day, isCurrentMonth }, di) => {
                      const isToday = dateStr === todayStr;
                      const isSelected = dateStr === selectedDate;
                      const dayRecords = recordMap.get(dateStr);
                      const mainRecord = dayRecords?.[0];
                      const attStatus = mainRecord?.status || '';
                      const color = statusColor[attStatus] || 'var(--text-muted)';
                      const label = statusLabel[attStatus] || '';

                      return (
                        <div
                          key={di}
                          onClick={() => handleDateClick(dateStr)}
                          style={{
                            aspectRatio: '1',
                            padding: 2,
                            cursor: 'pointer',
                            border: '1px solid var(--content-bg)',
                            borderRadius: 4,
                            background: isSelected ? '#e8f3ff' : isToday ? '#f0f7ff' : 'var(--white)',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            opacity: isCurrentMonth ? 1 : 0.3,
                          }}
                        >
                          <span style={{
                            fontSize: 13,
                            fontWeight: isToday ? 600 : 400,
                            color: isSelected ? 'var(--primary-color)' : isToday ? 'var(--primary-color)' : isCurrentMonth ? 'var(--text-primary)' : 'var(--text-muted)',
                            width: 24, height: 24, borderRadius: '50%',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            background: isToday && !isSelected ? '#e8f3ff' : 'transparent',
                          }}>
                            {day}
                          </span>
                          {isCurrentMonth && attStatus && (
                            <span style={{
                              fontSize: 8,
                              color: color,
                              marginTop: 1,
                              lineHeight: 1,
                              whiteSpace: 'nowrap',
                            }}>{label}</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

            {/* 当日考勤统计 */}
            <div style={{ background: 'var(--white)', borderRadius: 6, padding: 16, width: 240, flexShrink: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 12 }}>
                当日考勤统计
              </div>
              {dailyLoading ? (
                <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 12 }}>加载中...</div>
              ) : !dailyData ? (
                <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 12 }}>
                  这里什么都没有...
                </div>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                      <th style={thStyle}>签到</th>
                      <th style={thStyle}>签退</th>
                      <th style={thStyle}>状态</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid var(--content-bg)' }}>
                      <td style={tdStyle}>{dailyData.actualClockIn || '-'}</td>
                      <td style={tdStyle}>{dailyData.actualClockOut || '-'}</td>
                      <td style={tdStyle}>
                        <span style={{
                          padding: '2px 8px', borderRadius: 3, fontSize: 11,
                          background: dailyData.absent ? '#fff2f0' : '#e8ffea',
                          color: dailyData.absent ? 'var(--danger)' : 'var(--success)',
                        }}>
                          {dailyData.absent ? '缺勤' : '正常'}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* 不匹配班次的单据 */}
          <div style={{ background: 'var(--white)', borderRadius: 6, padding: 16 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 12 }}>
              不匹配班次的单据
            </div>
            {personalData && personalData.mismatchedSchedules && personalData.mismatchedSchedules.length > 0 ? (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead>
                  <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                    <th style={thStyle}>日期</th><th style={thStyle}>类型</th><th style={thStyle}>说明</th>
                  </tr>
                </thead>
                <tbody>
                  {(personalData.mismatchedSchedules as any[]).map((item: any, idx: number) => (
                    <tr key={idx} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                      <td style={tdStyle}>{item.date || '-'}</td>
                      <td style={tdStyle}>{item.type || '-'}</td>
                      <td style={tdStyle}>{item.description || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 12 }}>
                暂无数据
              </div>
            )}
          </div>

          {/* 考勤状态 */}
          <div style={{ background: 'var(--white)', borderRadius: 6, padding: 16 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 12 }}>
              考勤状态
            </div>
            {!dailyData ? (
              <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 12 }}>
                暂无数据
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, minWidth: 500 }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                      <th style={thStyle}>应打卡</th>
                      <th style={thStyle}>取卡范围</th>
                      <th style={thStyle}>实打卡</th>
                      <th style={thStyle}>单据</th>
                      <th style={thStyle}>缺勤</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid var(--content-bg)' }}>
                      <td style={tdStyle}>{dailyData.shouldClock || '--'}</td>
                      <td style={tdStyle}>{dailyData.clockRange || '--'}</td>
                      <td style={tdStyle}>{dailyData.actualClockIn || '--'} ~ {dailyData.actualClockOut || '--'}</td>
                      <td style={tdStyle}>{dailyData.documents > 0 ? `${dailyData.documents}条` : '--'}</td>
                      <td style={tdStyle}>{dailyData.absent ? '是' : '--'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* 加班 */}
          <div style={{ background: 'var(--white)', borderRadius: 6, padding: 16 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 12 }}>
              加班
            </div>
            {personalLoading ? (
              <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 12 }}>加载中...</div>
            ) : (() => {
              const overtimeRecords = personalData ? (personalData.overtimeRecords || []) : [];
              return overtimeRecords.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 12 }}>
                  暂无数据
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, minWidth: 500 }}>
                    <thead>
                      <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                        <th style={thStyle}>日期</th><th style={thStyle}>类型</th><th style={thStyle}>天数</th><th style={thStyle}>原因</th><th style={thStyle}>状态</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(overtimeRecords as any[]).map((r: any, idx: number) => (
                        <tr key={r.id || idx} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                          <td style={tdStyle}>{r.startDate || r.date || '-'}</td>
                          <td style={tdStyle}>{r.leaveType || '加班'}</td>
                          <td style={tdStyle}>{r.days ? `${r.days}天` : '-'}</td>
                          <td style={tdStyle}>{r.reason || '-'}</td>
                          <td style={tdStyle}>
                            <span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 11,
                              background: r.status === '已通过' ? '#e8ffea' : r.status === '已拒绝' ? '#fff2f0' : '#fff7e6',
                              color: r.status === '已通过' ? 'var(--success)' : r.status === '已拒绝' ? 'var(--danger)' : 'var(--warning)'
                            }}>{r.status || '-'}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            })()}
          </div>

          {/* 考勤综合查询 - 数据表格 */}
          <div style={{ background: 'var(--white)', borderRadius: 6, padding: 16 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 12 }}>
              考勤综合查询
            </div>
            {/* Filter bar */}
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>日期范围:</span>
              <input type="date" value={queryDateFrom} onChange={e => { setQueryDateFrom(e.target.value); setQueryPage(1); }}
                style={dateInputStyle} />
              <span style={{ color: 'var(--text-muted)' }}>~</span>
              <input type="date" value={queryDateTo} onChange={e => { setQueryDateTo(e.target.value); setQueryPage(1); }}
                style={dateInputStyle} />
              <input type="text" placeholder="搜索员工姓名" value={querySearchName}
                onChange={e => { setQuerySearchName(e.target.value); setQueryPage(1); }}
                style={searchInputStyle} />
              <select value={queryDeptFilter} onChange={e => { setQueryDeptFilter(e.target.value); setQueryPage(1); }}
                style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '5px 10px', fontSize: 12, color: 'var(--text-primary)' }}>
                <option value="">全部部门</option>
                {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              <select value={queryStatusFilter} onChange={e => { setQueryStatusFilter(e.target.value); setQueryPage(1); }}
                style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '5px 10px', fontSize: 12, color: 'var(--text-primary)' }}>
                <option value="">全部状态</option>
                <option value="正常">正常</option>
                <option value="迟到">迟到</option>
                <option value="早退">早退</option>
                <option value="缺勤">缺勤</option>
                <option value="请假">请假</option>
              </select>
              <button onClick={() => { setQuerySearchName(''); setQueryDeptFilter(''); setQueryStatusFilter(''); setQueryDateFrom(new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10)); setQueryDateTo(new Date().toISOString().slice(0, 10)); setQueryPage(1); }}
                style={{ ...linkStyle, fontSize: 12, color: 'var(--text-muted)' }}>重置</button>
            </div>
            {/* Data Table */}
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, minWidth: 900 }}>
                <thead>
                  <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                    <th style={thStyle}>工号</th>
                    <th style={thStyle}>姓名</th>
                    <th style={thStyle}>部门</th>
                    <th style={thStyle}>考勤日期</th>
                    <th style={thStyle}>签到</th>
                    <th style={thStyle}>签退</th>
                    <th style={thStyle}>状态</th>
                    <th style={thStyle}>打卡方式</th>
                    <th style={thStyle}>工作时长</th>
                    <th style={thStyle}>缺勤时长</th>
                    <th style={thStyle}>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {queryGridLoading ? (
                    <tr><td colSpan={11} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>加载中...</td></tr>
                  ) : queryRecords.length === 0 ? (
                    <tr><td colSpan={11} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>暂无考勤记录</td></tr>
                  ) : (
                    queryRecords.map(r => (
                      <tr key={r.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                        <td style={tdStyle}>{r.employeeNumber || '--'}</td>
                        <td style={{ ...tdStyle, fontWeight: 500, color: 'var(--primary-color)', cursor: 'pointer' }}
                          onClick={() => onNavigate('/employees?id=' + r.employeeId)}>{r.realName || r.nickname}</td>
                        <td style={tdStyle}>{r.department || '--'}</td>
                        <td style={tdStyle}>{r.date}</td>
                        <td style={tdStyle}>{r.checkIn || '-'}</td>
                        <td style={tdStyle}>{r.checkOut || '-'}</td>
                        <td style={tdStyle}>
                          <span style={{
                            padding: '2px 8px', borderRadius: 3, fontSize: 11,
                            background: r.status === '正常' ? '#e8ffea' : r.status === '迟到' ? '#fff7e6' : r.status === '缺勤' ? '#fff2f0' : 'var(--content-bg)',
                            color: r.status === '正常' ? 'var(--success)' : r.status === '迟到' ? 'var(--warning)' : r.status === '缺勤' ? 'var(--danger)' : 'var(--text-muted)',
                          }}>{r.status}</span>
                        </td>
                        <td style={tdStyle}>{r.type || '--'}</td>
                        <td style={tdStyle}>{r.workHours || '--'}</td>
                        <td style={tdStyle}>{r.absenceHours || '--'}</td>
                        <td style={tdStyle}>
                          <button style={linkStyle} onClick={() => { setSearchName(r.realName || r.nickname); onNavigate('/attman/profile'); }}>查看档案</button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            {/* Pagination */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0 0', borderTop: '1px solid var(--content-bg)' }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共{queryTotal}条</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                <select style={{ padding: '4px 8px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12 }} value={queryPageSize} onChange={e => { setQueryPageSize(Number(e.target.value)); setQueryPage(1); }}>
                  <option value={15}>15条/页</option><option value={20}>20条/页</option><option value={50}>50条/页</option>
                </select>
                <span style={{ color: 'var(--text-muted)' }}>{queryPage}/{Math.max(1, Math.ceil(queryTotal / queryPageSize))}</span>
                <button disabled={queryPage <= 1} onClick={() => setQueryPage(p => p - 1)} style={pageBtnStyle}>&lt;</button>
                <button disabled={queryPage >= Math.ceil(queryTotal / queryPageSize)} onClick={() => setQueryPage(p => p + 1)} style={pageBtnStyle}>&gt;</button>
              </div>
            </div>
          </div>

          {/* 便捷搜索 - floating right panel */}
          <div style={{
            position: 'fixed', right: 20, bottom: 60, width: 280,
            background: 'var(--white)', borderRadius: 8, padding: 16,
            boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
            zIndex: 100,
          }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8 }}>
              便捷搜索
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12, lineHeight: 1.6 }}>
              可搜索权限下指定员工，查看此员工指定日期的考勤信息，快速排查考勤异常，可在用户社区中搜索【考勤综合查询】查看详细说明
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <input
                type="text"
                placeholder="输入员工姓名或工号"
                value={quickSearchText}
                onChange={e => setQuickSearchText(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && quickSearchText.trim()) {
                    setSearchName(quickSearchText.trim());
                    onNavigate('/attman/profile');
                  }
                }}
                style={{
                  border: '1px solid var(--border-color)', borderRadius: 4,
                  padding: '6px 10px', fontSize: 12, width: '100%',
                }}
              />
              <button
                onClick={() => {
                  if (quickSearchText.trim()) {
                    setSearchName(quickSearchText.trim());
                    onNavigate('/attman/profile');
                  }
                }}
                disabled={!quickSearchText.trim()}
                style={{
                  padding: '5px 14px', border: '1px solid var(--primary-color)', borderRadius: 4,
                  background: quickSearchText.trim() ? 'var(--primary-color)' : 'var(--content-bg)',
                  color: quickSearchText.trim() ? 'var(--white)' : 'var(--text-muted)',
                  cursor: quickSearchText.trim() ? 'pointer' : 'not-allowed', fontSize: 12,
                }}
              >
                搜索
              </button>
            </div>
          </div>
        </div>
      )}
      <FormModal visible={showScheduleForm} title={editingScheduleId ? '编辑排班' : '新增排班'} fields={[
        { key: 'name', label: '排班名称', required: true, placeholder: '排班名称' },
        { key: 'scheduleType', label: '排班类型', type: 'select', options: ['固定班次', '弹性班次', '轮班制', '自定义'] },
        { key: 'dailyHours', label: '每日工时', placeholder: '例如：8小时' },
        { key: 'startDate', label: '开始日期', type: 'date' },
        { key: 'endDate', label: '结束日期', type: 'date' },
        { key: 'status', label: '状态', type: 'select', options: ['启用', '停用', '草稿'] },
      ]} form={scheduleForm} setForm={setScheduleForm}
        onClose={() => { setShowScheduleForm(false); setEditingScheduleId(null); }}
        onConfirm={async () => {
          if (!scheduleForm.name) return;
          try {
            const payload: Partial<Schedule> = { name: scheduleForm.name, scheduleType: scheduleForm.scheduleType, dailyHours: scheduleForm.dailyHours, startDate: scheduleForm.startDate, endDate: scheduleForm.endDate, status: scheduleForm.status || '启用' };
            if (editingScheduleId) {
              await scheduleApi.update(editingScheduleId, payload);
            } else {
              await scheduleApi.create(payload);
            }
          } catch { setError(editingScheduleId ? '更新失败' : '创建失败'); return; }
          setShowScheduleForm(false); setScheduleForm({}); setEditingScheduleId(null); setRefreshTick(t => t + 1);
        }}
      />
      <FormModal visible={showLeaveForm} title="新建申请" fields={[
        { key: 'leaveType', label: '请假类型', type: 'select', required: true, options: ['年假', '事假', '病假', '婚假', '产假', '陪产假', '调休', '其他'] },
        { key: 'startDate', label: '开始日期', type: 'date', required: true },
        { key: 'endDate', label: '结束日期', type: 'date', required: true },
        { key: 'days', label: '天数', type: 'number' },
        { key: 'reason', label: '请假原因', placeholder: '请假原因' },
        { key: 'status', label: '状态', type: 'select', options: ['待审批', '已通过', '已驳回', '已撤销'] },
      ]} form={leaveForm} setForm={setLeaveForm}
        onClose={() => setShowLeaveForm(false)}
        onConfirm={async () => {
          if (!leaveForm.leaveType || !leaveForm.startDate || !leaveForm.endDate) return;
          try {
            const leaveData: Partial<LeaveRecord> = { leaveType: leaveForm.leaveType, startDate: leaveForm.startDate, endDate: leaveForm.endDate, days: Number(leaveForm.days) || 1, reason: leaveForm.reason, status: leaveForm.status || '待审批' };
            if (leaveForm.employeeId) leaveData.employeeId = Number(leaveForm.employeeId);
            await leaveApi.create(leaveData);
          } catch { setError('创建失败'); return; }
          setShowLeaveForm(false); setLeaveForm({}); setRefreshTick(t => t + 1);
        }}
      />
      <FormModal visible={showSupplementForm} title="补签申请" fields={[
        { key: 'employeeName', label: '员工', placeholder: '员工姓名' },
        { key: 'date', label: '补签日期', type: 'date', required: true },
        { key: 'reason', label: '补签原因', placeholder: '补签原因' },
        { key: 'type', label: '补签类型', type: 'select', options: ['补签到', '补签退', '补全天'] },
      ]} form={supplementForm} setForm={setSupplementForm}
        onClose={() => setShowSupplementForm(false)}
        onConfirm={async () => {
          if (!supplementForm.date) return;
          try {
            const empId = supplementForm.employeeId ? Number(supplementForm.employeeId) : 0;
            const status = supplementForm.type === '补全天' ? '正常' : '已补签';
            await attendanceApi.update(empId, { date: supplementForm.date, status });
          } catch { setError('补签失败'); return; }
          setShowSupplementForm(false); setSupplementForm({}); setRefreshTick(t => t + 1);
        }}
        confirmText="提交补签"
      />
    </div>
  );
}

function FilterField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <span style={{ color: 'var(--text-secondary)', fontSize: 12, minWidth: 72, textAlign: 'right' }}>{label}</span>
      {children}
    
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

const thStyle: React.CSSProperties = { padding: '8px 10px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12 };
const tdStyle: React.CSSProperties = { padding: '8px 10px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' };
const btnPrimaryStyle: React.CSSProperties = { padding: '5px 14px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 };
const actionBtnStyle: React.CSSProperties = { padding: '5px 12px', background: 'var(--white)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 4, cursor: 'pointer', fontSize: 12 };
const linkStyle: React.CSSProperties = { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: 0 };
const pageBtnStyle: React.CSSProperties = { padding: '3px 10px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 12 };
const filterInputStyle: React.CSSProperties = { border: '1px solid var(--border-color)', borderRadius: 4, padding: '5px 10px', fontSize: 12, flex: 1 };
const filterSelectStyle: React.CSSProperties = { border: '1px solid var(--border-color)', borderRadius: 4, padding: '5px 10px', fontSize: 12, color: 'var(--text-primary)', background: 'var(--white)' };
const searchInputStyle: React.CSSProperties = { border: '1px solid var(--border-color)', borderRadius: 4, padding: '5px 10px', fontSize: 12, minWidth: 200 };
const dateInputStyle: React.CSSProperties = { border: '1px solid var(--border-color)', borderRadius: 4, padding: '5px 10px', fontSize: 12 };
const filterChipStyle: React.CSSProperties = { padding: '4px 12px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--content-bg)', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 12, borderStyle: 'none' };
