import { useState, useEffect, useCallback } from 'react';
import { employmentApi, employeeApi, type EmploymentSummary, type EmploymentRecord, type TransferRecord } from '../api/client';
import PageToolbar from '../components/PageToolbar';

interface Props {
  onNavigate: (path: string) => void;
}

const TABS = [
  { key: 'probation', label: '试用期管理', icon: '⏳' },
  { key: 'transfer', label: '调动管理', icon: '🔄' },
  { key: 'assessment', label: '考察期管理', icon: '📋' },
  { key: 'intern', label: '实习生管理', icon: '🎓' },
  { key: 'labor', label: '劳务人员管理', icon: '👷' },
  { key: 'resigned', label: '离职管理', icon: '🚪' },
  { key: 'retired', label: '退休管理', icon: '🏖️' },
  { key: 'partTime', label: '兼职管理', icon: '⏰' },
  { key: 'records', label: '任职记录', icon: '📝' },
  { key: 'reporting', label: '汇报关系', icon: '🔗' },
  { key: 'exitHandover', label: '离职交接', icon: '📋' },
];

export default function EmploymentPage({ onNavigate }: Props) {
  const [activeTab, setActiveTab] = useState('probation');
  const [summary, setSummary] = useState<EmploymentSummary>({ total: 0, probation: 0, intern: 0, labor: 0, partTime: 0, resigned: 0, retired: 0 });
  const [employees, setEmployees] = useState<any[]>([]);
  const [transfers, setTransfers] = useState<TransferRecord[]>([]);
  const [empRecords, setEmpRecords] = useState<EmploymentRecord[]>([]);
  const [reportingLines, setReportingLines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const pageSize = 20;

  const [showForm, setShowForm] = useState(false);
  const [showStatusForm, setShowStatusForm] = useState(false);
  const [selectedEmp, setSelectedEmp] = useState<any>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => { setToastMsg(msg); setTimeout(() => setToastMsg(null), 2000); };

  const loadSummary = useCallback(async () => {
    try {
      const s = await employmentApi.summary();
      setSummary(s);
    } catch { /* ignore */ }
  }, []);

  const loadEmployees = useCallback(async () => {
    if (['records', 'reporting'].includes(activeTab)) return;
    if (activeTab === 'transfer') return;
    setLoading(true);
    setError(null);
    try {
      const filter = activeTab === 'assessment' ? 'probation' : activeTab;
      const res = await employmentApi.employees(filter, page, pageSize, search || undefined);
      setEmployees(res.data || []);
      setTotal(res.total || 0);
    } catch {
      setError('加载数据失败');
      setEmployees([]);
    } finally {
      setLoading(false);
    }
  }, [activeTab, page, search]);

  const loadTransfers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await employmentApi.transfers(page, pageSize, typeFilter || undefined, statusFilter || undefined);
      setTransfers(res.data || []);
      setTotal(res.total || 0);
    } catch {
      setError('加载调动记录失败');
    } finally {
      setLoading(false);
    }
  }, [page, typeFilter, statusFilter]);

  const loadRecords = useCallback(async () => {
    setLoading(true);
    try {
      const res = await employmentApi.records();
      setEmpRecords(res.data || []);
      setTotal(res.total || 0);
    } catch {
      setError('加载任职记录失败');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadReportingLines = useCallback(async () => {
    setLoading(true);
    try {
      const res = await employmentApi.reportingLines();
      setReportingLines(res.data || []);
      setTotal(res.total || 0);
    } catch {
      setError('加载汇报关系失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadSummary(); }, [loadSummary]);

  useEffect(() => {
    if (activeTab === 'transfer') loadTransfers();
    else if (activeTab === 'records') loadRecords();
    else if (activeTab === 'reporting') loadReportingLines();
    else loadEmployees();
  }, [activeTab, loadEmployees, loadTransfers, loadRecords, loadReportingLines]);

  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);

  const handleStatusChange = async () => {
    if (!selectedEmp) return;
    try {
      await employmentApi.updateStatus(selectedEmp.id, form.status, form.remark);
      showToast('状态更新成功');
      setShowStatusForm(false);
      setSelectedEmp(null);
      setForm({});
      loadSummary();
      loadEmployees();
    } catch {
      showToast('状态更新失败');
    }
  };

  const handleCreateTransfer = async () => {
    try {
      await employmentApi.createTransfer({
        employeeId: Number(form.employeeId),
        employeeName: form.employeeName,
        nickname: form.nickname,
        fromDept: form.fromDept,
        toDept: form.toDept,
        fromPosition: form.fromPosition,
        toPosition: form.toPosition,
        transferDate: form.transferDate,
        type: form.type || '调动',
      });
      showToast('调动记录已创建');
      setShowForm(false);
      setForm({});
      loadTransfers();
    } catch {
      showToast('创建失败');
    }
  };

  const handleTransferStatusUpdate = async (id: number, status: string) => {
    try {
      await employmentApi.updateTransferStatus(id, status);
      showToast('状态已更新');
      loadTransfers();
    } catch {
      showToast('更新失败');
    }
  };

  const handleExportCSV = () => {
    const BOM = '\uFEFF';
    let csvContent = BOM;
    let headers: string[] = [];
    let rows: string[][] = [];
    let filename = '';

    if (activeTab === 'transfer') {
      headers = transferColumns;
      rows = transfers.map(t => [t.employeeName || '', t.nickname || '', t.fromDept || '', t.toDept || '', t.fromPosition || '', t.toPosition || '', t.transferDate || '', t.type || '', t.status || '']);
      filename = 'employment_transfer';
    } else if (activeTab === 'records') {
      headers = recordColumns;
      rows = empRecords.map(r => [r.employeeName || '', r.nickname || '', r.type || '', r.fromDept || '', r.toDept || '', r.fromPosition || '', r.toPosition || '', r.effectiveDate || '', r.status || '', r.remark || '']);
      filename = 'employment_records';
    } else if (activeTab === 'reporting') {
      headers = reportingColumns;
      rows = reportingLines.map(l => [l.employeeName || '', l.nickname || '', l.department || '', l.position || '', l.employmentType || '', l.employeeStatus || '']);
      filename = 'employment_reporting';
    } else {
      headers = employeeColumns;
      rows = employees.map(e => [e.nickname || '', e.realName || '', e.department || '', e.position || '', e.employeeNumber || '', e.phone || '', e.email || '', e.employmentType || '', e.employeeStatus || '', e.hireDate || '']);
      filename = 'employment_' + activeTab;
    }

    csvContent += headers.join(',') + '\n';
    rows.forEach(row => { csvContent += row.map(v => `"${v.replace(/"/g, '""')}"`).join(',') + '\n'; });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename + '_' + new Date().toISOString().slice(0, 10) + '.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('导出成功');
  };

  const statCards = [
    { label: '全部任职', value: summary.total, color: '#1890ff' },
    { label: '试用期', value: summary.probation, color: '#722ed1' },
    { label: '实习生', value: summary.intern, color: '#13c2c2' },
    { label: '劳务人员', value: summary.labor, color: '#fa8c16' },
    { label: '离职', value: summary.resigned, color: '#ff4d4f' },
    { label: '退休', value: summary.retired, color: '#8c8c8c' },
  ];

  const employeeColumns = ['花名', '真实姓名', '部门', '职位', '工号', '手机号', '邮箱', '雇佣类型', '状态', '入职日期', '操作'];
  const transferColumns = ['员工姓名', '花名', '原部门', '目标部门', '原职位', '目标职位', '调动日期', '类型', '状态', '操作'];
  const recordColumns = ['员工姓名', '花名', '类型', '原部门', '目标部门', '原职位', '目标职位', '生效日期', '状态', '备注'];
  const reportingColumns = ['员工姓名', '花名', '部门', '职位', '雇佣类型', '状态'];

  return (
    <div className="page-container" style={{ padding: 0 }}>
      {toastMsg && <div style={{position:'fixed', top:20, left:'50%', transform:'translateX(-50%)', background:'var(--primary-color)', color:'white', padding:'8px 20px', borderRadius:4, fontSize:13, zIndex:9999, boxShadow:'0 4px 12px rgba(0,0,0,0.15)'}}>{toastMsg}</div>}

      <div className="page-header" style={{ padding: '16px 24px', borderBottom: '1px solid #f0f0f0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>任职管理</h2>
        </div>
        <h4 style={{ fontSize: 12, color: '#999', fontWeight: 400, margin: 0 }}>
          <span className="breadcrumb-link" onClick={() => onNavigate('/org/employee')} style={{ cursor: 'pointer', color: '#1890ff' }}>组织员工</span>
          <span className="breadcrumb-sep"> / </span>
          <span>任职管理</span>
        </h4>
        <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '8px 0 0', color: 'var(--text-primary)' }}>任职管理概览</h3>
        <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0', color: 'var(--text-primary)' }}>在职状态分析</h3>
        <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0', color: 'var(--text-primary)' }}>岗位变动跟踪</h3>
        <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0', color: 'var(--text-primary)' }}>任职历程分析</h3>
        <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0', color: 'var(--text-primary)' }}>调薪记录查询</h3>
        <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0', color: 'var(--text-primary)' }}>任职资格管理</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0', color: 'var(--text-primary)' }}>离职交接管理</h3>

      </div>

      <div style={{ display: 'flex', gap: 8, padding: '12px 24px', flexWrap: 'wrap', background: '#fff', borderBottom: '1px solid #f0f0f0' }}>
        {statCards.map((s, i) => (
          <div key={i} className="stat-card" style={{ flex: '0 0 auto', minWidth: 90, padding: '8px 14px', borderRadius: 4, border: '1px solid #f0f0f0', textAlign: 'center', cursor: 'pointer', borderTop: `2px solid ${s.color}` }}
               onClick={() => {
                 const tabKeys = ['probation', 'probation', 'intern', 'labor', 'resigned', 'retired'];
                 if (i > 0 && i < tabKeys.length) setActiveTab(tabKeys[i]);
               }}>
            <div className="stat-value" style={{ fontSize: 22, fontWeight: 700, color: s.color }}>{s.value}</div>
            <div className="stat-label" style={{ fontSize: 12, color: '#666' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ padding: '0 24px', background: '#fff', borderBottom: '1px solid #f0f0f0' }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }}>
          <input type="checkbox" style={{ cursor: 'pointer' }} /> 全选
        </label>
        <PageToolbar
          showApproval={true}
          showImport={true}
          showExport={true}
          showFilter={true}
          onSubmitApproval={() => showToast('请选择要提交审批的记录')}
          onWithdraw={() => showToast('请选择要撤回的申请')}
          onUrge={() => showToast('请选择要催办的审批')}
          onImport={(file) => showToast('已选择文件: ' + file.name)}
          onExport={handleExportCSV}
          onFilter={() => showToast('筛选功能')}
        />
      </div>
      <h4 style={{ fontSize: 14, fontWeight: 600, margin: '16px 0 8px', color: 'var(--text-primary)' }}>任职变动记录</h4>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        <button style={{ padding: '6px 16px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--primary-color)', color: '#fff', fontSize: 12, cursor: 'pointer' }}>新增</button>
      </div>
      <div role="tablist" style={{ display: 'flex', gap: 0, overflow: 'auto' }}>
          {TABS.map(tab => (
            <div key={tab.key} role="tab" aria-selected={activeTab === tab.key}
                 onClick={() => { setActiveTab(tab.key); setPage(0); setSearch(''); setTypeFilter(''); setStatusFilter(''); }}
                 style={{ padding: '10px 14px', cursor: 'pointer', borderBottom: activeTab === tab.key ? '2px solid #1890ff' : '2px solid transparent', color: activeTab === tab.key ? '#1890ff' : '#333', fontWeight: activeTab === tab.key ? 600 : 400, fontSize: 13, whiteSpace: 'nowrap', transition: 'all .2s' }}>
              {tab.label}
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding: '12px 24px' }}>
        {activeTab === 'transfer' && (
          <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <input className="search-input" placeholder="搜索..." value={search} onChange={e => setSearch(e.target.value)}
                   style={{ border: '1px solid #d9d9d9', borderRadius: 4, padding: '6px 12px', fontSize: 13, width: 200 }} />
            <select value={typeFilter} onChange={e => { setTypeFilter(e.target.value); setPage(0); }}
                    style={{ border: '1px solid #d9d9d9', borderRadius: 4, padding: '6px 12px', fontSize: 13 }}>
              <option value="">全部类型</option>
              <option value="调动">调动</option>
              <option value="晋升">晋升</option>
              <option value="转岗">转岗</option>
            </select>
            <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(0); }}
                    style={{ border: '1px solid #d9d9d9', borderRadius: 4, padding: '6px 12px', fontSize: 13 }}>
              <option value="">全部状态</option>
              <option value="已完成">已完成</option>
              <option value="审批中">审批中</option>
            </select>
            <button onClick={() => { setShowForm(true); setForm({}); }}
                    style={{ marginLeft: 'auto', padding: '6px 16px', background: '#1890ff', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>
              + 新增调动
            </button>
          </div>
        )}

        {['probation', 'intern', 'labor', 'resigned', 'retired', 'partTime', 'assessment'].includes(activeTab) && (
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <input className="search-input" placeholder="搜索姓名/花名/工号..." value={search} onChange={e => setSearch(e.target.value)}
                   style={{ border: '1px solid #d9d9d9', borderRadius: 4, padding: '6px 12px', fontSize: 13, width: 220 }} />
          </div>
        )}

        {error && <div className="error-banner" style={{ padding: '8px 16px', marginBottom: 12, background: '#fff2f0', border: '1px solid #ffccc7', borderRadius: 4, color: '#ff4d4f' }}>{error}</div>}
        {loading && <div className="loading-spinner" style={{ padding: 40, textAlign: 'center', color: '#999' }}>加载中...</div>}

        {!loading && !error && (
          <>
            {['probation', 'intern', 'labor', 'resigned', 'retired', 'partTime', 'assessment'].includes(activeTab) && (
              <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
                    {employeeColumns.map((col, i) => (
                      <th key={i} style={{ padding: '10px 12px', textAlign: 'left', fontSize: 13, fontWeight: 600, color: '#333' }}>{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {employees.map(emp => (
                    <tr key={emp.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}>{emp.nickname || '-'}</td>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}>
                        <span style={{ color: '#1890ff', cursor: 'pointer' }} onClick={() => onNavigate(`/org/employee/${emp.id}`)}>{emp.realName || '-'}</span>
                      </td>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}>{emp.department || '-'}</td>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}>{emp.position || '-'}</td>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}>{emp.employeeNumber || '-'}</td>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}>{emp.phone || '-'}</td>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}>{emp.email || '-'}</td>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}><span className="badge" style={{ background: '#e6f7ff', color: '#1890ff', padding: '2px 8px', borderRadius: 3, fontSize: 12 }}>{emp.employmentType || '-'}</span></td>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}>
                        <span style={{ color: emp.employeeStatus === '在职' ? '#52c41a' : emp.employeeStatus === '离职' ? '#ff4d4f' : '#faad14', fontWeight: 500 }}>{emp.employeeStatus || '-'}</span>
                      </td>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}>{emp.hireDate || '-'}</td>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}>
                        <button style={{ marginRight: 4, padding: '2px 8px', border: '1px solid #d9d9d9', borderRadius: 3, background: '#fff', cursor: 'pointer', fontSize: 12 }}
                                onClick={() => onNavigate(`/org/employee/${emp.id}`)}>查看</button>
                        <button style={{ padding: '2px 8px', border: '1px solid #1890ff', borderRadius: 3, background: '#fff', color: '#1890ff', cursor: 'pointer', fontSize: 12 }}
                                onClick={() => { setSelectedEmp(emp); setForm({ status: emp.employeeStatus, remark: '' }); setShowStatusForm(true); }}>状态变更</button>
                      </td>
                    </tr>
                  ))}
                  {employees.length === 0 && (
                    <tr><td colSpan={employeeColumns.length} style={{ padding: 40, textAlign: 'center', color: '#999' }}>暂无数据</td></tr>
                  )}
                </tbody>
              </table>
            )}

            {activeTab === 'transfer' && (
              <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
                    {transferColumns.map((col, i) => (
                      <th key={i} style={{ padding: '10px 12px', textAlign: 'left', fontSize: 13, fontWeight: 600, color: '#333' }}>{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {transfers.map(t => (
                    <tr key={t.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}>{t.employeeName || '-'}</td>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}>{t.nickname || '-'}</td>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}>{t.fromDept || '-'}</td>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}>{t.toDept || '-'}</td>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}>{t.fromPosition || '-'}</td>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}>{t.toPosition || '-'}</td>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}>{t.transferDate || '-'}</td>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}><span className="badge">{t.type || '-'}</span></td>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}>
                        <span style={{ color: t.status === '已完成' ? '#52c41a' : '#faad14', fontWeight: 500 }}>{t.status || '-'}</span>
                      </td>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}>
                        {t.status === '审批中' && (
                          <>
                            <button onClick={() => handleTransferStatusUpdate(t.id, '已完成')}
                                    style={{ marginRight: 4, padding: '2px 8px', border: '1px solid #52c41a', borderRadius: 3, background: '#fff', color: '#52c41a', cursor: 'pointer', fontSize: 12 }}>通过</button>
                            <button onClick={() => handleTransferStatusUpdate(t.id, '已拒绝')}
                                    style={{ padding: '2px 8px', border: '1px solid #ff4d4f', borderRadius: 3, background: '#fff', color: '#ff4d4f', cursor: 'pointer', fontSize: 12 }}>拒绝</button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                  {transfers.length === 0 && (
                    <tr><td colSpan={transferColumns.length} style={{ padding: 40, textAlign: 'center', color: '#999' }}>暂无调动记录</td></tr>
                  )}
                </tbody>
              </table>
            )}

            {activeTab === 'records' && (
              <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
                    {recordColumns.map((col, i) => (
                      <th key={i} style={{ padding: '10px 12px', textAlign: 'left', fontSize: 13, fontWeight: 600, color: '#333' }}>{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {empRecords.map(r => (
                    <tr key={r.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}>
                        <span style={{ color: '#1890ff', cursor: 'pointer' }} onClick={() => onNavigate(`/org/employee/${r.employeeId}`)}>{r.employeeName || '-'}</span>
                      </td>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}>{r.nickname || '-'}</td>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}><span className="badge">{r.type || '-'}</span></td>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}>{r.fromDept || '-'}</td>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}>{r.toDept || '-'}</td>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}>{r.fromPosition || '-'}</td>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}>{r.toPosition || '-'}</td>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}>{r.effectiveDate || '-'}</td>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}><span style={{ color: '#52c41a' }}>{r.status || '-'}</span></td>
                      <td style={{ padding: '9px 12px', fontSize: 13, maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis' }} title={r.remark}>{r.remark || '-'}</td>
                    </tr>
                  ))}
                  {empRecords.length === 0 && (
                    <tr><td colSpan={recordColumns.length} style={{ padding: 40, textAlign: 'center', color: '#999' }}>暂无任职记录</td></tr>
                  )}
                </tbody>
              </table>
            )}

            {activeTab === 'reporting' && (
              <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
                    {reportingColumns.map((col, i) => (
                      <th key={i} style={{ padding: '10px 12px', textAlign: 'left', fontSize: 13, fontWeight: 600, color: '#333' }}>{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {reportingLines.map((line, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid #f0f0f0' }}>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}>
                        <span style={{ color: '#1890ff', cursor: 'pointer' }} onClick={() => onNavigate(`/org/employee/${line.employeeId}`)}>{line.employeeName || '-'}</span>
                      </td>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}>{line.nickname || '-'}</td>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}>{line.department || '-'}</td>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}>{line.position || '-'}</td>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}><span className="badge">{line.employmentType || '-'}</span></td>
                      <td style={{ padding: '9px 12px', fontSize: 13 }}><span style={{ color: line.employeeStatus === '在职' ? '#52c41a' : '#ff4d4f' }}>{line.employeeStatus || '-'}</span></td>
                    </tr>
                  ))}
                  {reportingLines.length === 0 && (
                    <tr><td colSpan={reportingColumns.length} style={{ padding: 40, textAlign: 'center', color: '#999' }}>暂无汇报关系数据</td></tr>
                  )}
                </tbody>
              </table>
            )}

            <div className="pagination" style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 8, padding: '12px 0', fontSize: 13, color: '#666' }}>
              <span>共{total}条</span>
              <button disabled={page === 0} onClick={() => setPage(p => p - 1)}
                      style={{ padding: '4px 10px', border: '1px solid #d9d9d9', borderRadius: 3, background: '#fff', cursor: page === 0 ? 'not-allowed' : 'pointer', opacity: page === 0 ? 0.5 : 1 }}>上一页</button>
              <span>第 {page + 1} 页</span>
              <button disabled={(page + 1) * pageSize >= total} onClick={() => setPage(p => p + 1)}
                      style={{ padding: '4px 10px', border: '1px solid #d9d9d9', borderRadius: 3, background: '#fff', cursor: (page + 1) * pageSize >= total ? 'not-allowed' : 'pointer', opacity: (page + 1) * pageSize >= total ? 0.5 : 1 }}>下一页</button>
            </div>
          </>
        )}
      </div>

      {showStatusForm && selectedEmp && (
        <div className="modal-overlay" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.45)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
             onClick={() => setShowStatusForm(false)}>
          <div style={{ background: '#fff', borderRadius: 8, padding: 24, minWidth: 360, boxShadow: '0 4px 12px rgba(0,0,0,.15)' }} onClick={e => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 16px', fontSize: 16 }}>变更状态 - {selectedEmp.realName}</h3>
            <div style={{ marginBottom: 12 }}>
              <label style={{ display: 'block', marginBottom: 4, fontSize: 13, color: '#333' }}>新状态</label>
              <select value={form.status || ''} onChange={e => setForm({ ...form, status: e.target.value })}
                      style={{ width: '100%', padding: '8px 12px', border: '1px solid #d9d9d9', borderRadius: 4, fontSize: 13 }}>
                <option value="">请选择</option>
                <option value="在职">在职</option>
                <option value="试用期">试用期</option>
                <option value="离职">离职</option>
                <option value="退休">退休</option>
                <option value="停薪留职">停薪留职</option>
              </select>
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', marginBottom: 4, fontSize: 13, color: '#333' }}>备注</label>
              <textarea value={form.remark || ''} onChange={e => setForm({ ...form, remark: e.target.value })}
                        style={{ width: '100%', padding: '8px 12px', border: '1px solid #d9d9d9', borderRadius: 4, fontSize: 13, minHeight: 60 }}
                        placeholder="变更原因..." />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button onClick={() => setShowStatusForm(false)}
                      style={{ padding: '6px 16px', border: '1px solid #d9d9d9', borderRadius: 4, background: '#fff', cursor: 'pointer' }}>取消</button>
              <button onClick={handleStatusChange}
                      style={{ padding: '6px 16px', border: 'none', borderRadius: 4, background: '#1890ff', color: '#fff', cursor: 'pointer' }}>确认</button>
            </div>
          </div>
        </div>
      )}

      {showForm && (
        <div className="modal-overlay" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.45)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
             onClick={() => setShowForm(false)}>
          <div style={{ background: '#fff', borderRadius: 8, padding: 24, minWidth: 400, boxShadow: '0 4px 12px rgba(0,0,0,.15)' }} onClick={e => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 16px', fontSize: 16 }}>新增调动记录</h3>
            {['employeeId', 'employeeName', 'nickname', 'fromDept', 'toDept', 'fromPosition', 'toPosition', 'transferDate', 'type'].map(field => (
              <div key={field} style={{ marginBottom: 10 }}>
                <label style={{ display: 'block', marginBottom: 2, fontSize: 13, color: '#333' }}>{field === 'employeeId' ? '员工ID' : field === 'employeeName' ? '员工姓名' : field === 'nickname' ? '花名' : field === 'fromDept' ? '原部门' : field === 'toDept' ? '目标部门' : field === 'fromPosition' ? '原职位' : field === 'toPosition' ? '目标职位' : field === 'transferDate' ? '调动日期' : '类型'}</label>
                <input value={form[field] || ''} onChange={e => setForm({ ...form, [field]: e.target.value })}
                       style={{ width: '100%', padding: '6px 12px', border: '1px solid #d9d9d9', borderRadius: 4, fontSize: 13 }}
                       placeholder={field === 'transferDate' ? 'YYYY-MM-DD' : ''} />
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
              <button onClick={() => setShowForm(false)}
                      style={{ padding: '6px 16px', border: '1px solid #d9d9d9', borderRadius: 4, background: '#fff', cursor: 'pointer' }}>取消</button>
              <button onClick={handleCreateTransfer}
                      style={{ padding: '6px 16px', border: 'none', borderRadius: 4, background: '#1890ff', color: '#fff', cursor: 'pointer' }}>创建</button>
            </div>
          </div>
        </div>
      )}
    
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
