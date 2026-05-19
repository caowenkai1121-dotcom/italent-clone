import { useState, useEffect, useMemo } from 'react';
import { swapRequestApi, scheduleApi, employeeApi, type SwapRequest } from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';

interface Props {
  onNavigate: (path: string) => void;
}

const STATUS_ALL = '';
const STATUS_PENDING = '待审批';
const STATUS_APPROVED = '已通过';
const STATUS_REJECTED = '已拒绝';

const STATUS_TABS = [
  { label: '全部', value: STATUS_ALL },
  { label: '待审批', value: STATUS_PENDING },
  { label: '已通过', value: STATUS_APPROVED },
  { label: '已拒绝', value: STATUS_REJECTED },
];

const DEFAULT_PAGE_SIZE = 10;

export default function AttmanScheduleSwapPage({ onNavigate }: Props) {
  // ---- state --------------------------------------------------------------
  const [swaps, setSwaps] = useState<SwapRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const [statusFilter, setStatusFilter] = useState(STATUS_ALL);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [mySwapsOnly, setMySwapsOnly] = useState(false);
  const [myName, setMyName] = useState('');

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<Record<string, string>>({});

  const [schedules, setSchedules] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);

  // ---- effects ------------------------------------------------------------
  useEffect(() => {
    if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); }
  }, [error]);

  useEffect(() => {
    scheduleApi.list({ pageSize: '500' }).then(res => setSchedules(res.data || [])).catch(() => {});
    employeeApi.list({ pageSize: '500' }).then(res => setEmployees(res.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem('currentUserName');
    if (stored) setMyName(stored);
  }, []);

  useEffect(() => {
    setLoading(true);
    swapRequestApi.list().then(res => { setSwaps(res); setLoading(false); })
      .catch(() => { setError('调班数据加载失败'); setLoading(false); });
  }, [refreshTick]);

  // ---- derived data -------------------------------------------------------
  const statCounts = useMemo(() => {
    const total = swaps.length;
    const pending = swaps.filter(s => s.status === STATUS_PENDING).length;
    const approved = swaps.filter(s => s.status === STATUS_APPROVED).length;
    const rejected = swaps.filter(s => s.status === STATUS_REJECTED).length;
    return { total, pending, approved, rejected };
  }, [swaps]);

  const filtered = useMemo(() => {
    let result = [...swaps];
    if (statusFilter) result = result.filter(s => s.status === statusFilter);
    if (dateRange.start) result = result.filter(s => s.swapDate >= dateRange.start);
    if (dateRange.end) result = result.filter(s => s.swapDate <= dateRange.end);
    if (mySwapsOnly && myName) {
      result = result.filter(s => s.applicantName === myName || (s as any).swapPartner === myName);
    }
    return result;
  }, [swaps, statusFilter, dateRange, mySwapsOnly, myName]);

  const totalPages = useMemo(() => Math.max(1, Math.ceil(filtered.length / pageSize)), [filtered, pageSize]);
  const paged = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  useEffect(() => { setPage(1); }, [statusFilter, dateRange.start, dateRange.end, mySwapsOnly, pageSize]);

  // ---- handlers -----------------------------------------------------------
  const handleSave = async () => {
    if (!form.applicantName || !form.originalSchedule || !form.targetSchedule || !form.swapDate) {
      setError('请填写必填字段：申请人、原班次、目标班次、调班日期'); return;
    }
    try {
      await swapRequestApi.create({
        applicantName: form.applicantName, originalSchedule: form.originalSchedule,
        targetSchedule: form.targetSchedule, swapDate: form.swapDate,
        swapPartner: form.swapPartner || '', reason: form.reason || '', status: STATUS_PENDING,
      } as any);
      setShowModal(false); setForm({}); setRefreshTick(t => t + 1);
    } catch { setError('创建调班申请失败'); }
  };

  const handleApprove = async (id: number) => {
    try { await swapRequestApi.update(id, { status: STATUS_APPROVED }); setRefreshTick(t => t + 1); }
    catch { setError('审批失败'); }
  };
  const handleReject = async (id: number) => {
    try { await swapRequestApi.update(id, { status: STATUS_REJECTED }); setRefreshTick(t => t + 1); }
    catch { setError('拒绝失败'); }
  };
  const handleDelete = async (id: number) => {
    if (!confirm('确认删除该调班记录？')) return;
    try { await swapRequestApi.delete(id); setRefreshTick(t => t + 1); }
    catch { setError('删除失败'); }
  };

  const toggleMySwaps = () => {
    if (!mySwapsOnly && !myName) {
      const name = prompt('请输入您的姓名以筛选个人相关调班：');
      if (!name) return;
      setMyName(name);
      localStorage.setItem('currentUserName', name);
    }
    setMySwapsOnly(v => !v);
  };

  // ---- render helpers -----------------------------------------------------
  const statusBadge = (s: string) => {
    const map: Record<string, { bg: string; color: string }> = {
      [STATUS_PENDING]: { bg: '#fff7e6', color: '#fa8c16' },
      [STATUS_APPROVED]: { bg: '#e8ffea', color: 'var(--success)' },
      [STATUS_REJECTED]: { bg: '#fff2f0', color: 'var(--danger)' },
    };
    const m = map[s] || { bg: 'var(--content-bg)', color: 'var(--text-muted)' };
    return <span style={{ display: 'inline-block', padding: '2px 10px', borderRadius: 3, fontSize: 11, fontWeight: 500, background: m.bg, color: m.color }}>{s}</span>;
  };

  const statCards = [
    { label: '换班申请总数', value: statCounts.total, color: 'var(--primary-color)' },
    { label: '待审批', value: statCounts.pending, color: '#fa8c16' },
    { label: '已通过', value: statCounts.approved, color: 'var(--success)' },
    { label: '已拒绝', value: statCounts.rejected, color: 'var(--danger)' },
  ];

  // ---- build form fields --------------------------------------------------
  const formFields: FormField[] = [
    { key: 'applicantName', label: '申请人', type: 'select', required: true,
      options: employees.map(e => ({ label: `${e.realName} (${e.nickname || e.id})`, value: e.realName })) },
    { key: 'originalSchedule', label: '原班次', type: 'select', required: true,
      options: schedules.map(s => ({ label: `${s.name} (${s.scheduleType || ''})`, value: s.name })), placeholder: '请选择原班次' },
    { key: 'targetSchedule', label: '目标班次', type: 'select', required: true,
      options: schedules.map(s => ({ label: `${s.name} (${s.scheduleType || ''})`, value: s.name })), placeholder: '请选择目标班次' },
    { key: 'swapDate', label: '换班日期', type: 'date', required: true },
    { key: 'swapPartner', label: '交换人', type: 'select',
      options: employees.map(e => ({ label: `${e.realName} (${e.nickname || e.id})`, value: e.realName })), placeholder: '请选择交换人' },
    { key: 'reason', label: '调班原因', placeholder: '请输入调班原因' },
  ];

  const isEmpty = !loading && swaps.length === 0;
  const isFilteredEmpty = !loading && filtered.length === 0 && swaps.length > 0;

  // ---- JSX ----------------------------------------------------------------
  return (
    <div style={S.page}>
      {/* Breadcrumb */}
      <div style={S.breadcrumb}>
        <span style={{ color: 'var(--primary-color)', cursor: 'pointer' }} onClick={() => onNavigate('/attendance')}>考勤管理</span>
        <span style={{ color: 'var(--text-muted)', margin: '0 6px' }}>/</span>
        <span style={{ color: 'var(--text-secondary)' }}>换班管理</span>
      </div>

      {/* Title */}
      <h2 style={S.title}>换班管理</h2>

      {/* Error */}
      {error && <div className="error-banner">{error}</div>}

      {/* Stat Cards */}
      <div style={S.statRow}>
        {statCards.map((c, i) => (
          <div key={i} style={S.statCard}>
            <div style={S.statLabel}>{c.label}</div>
            <div style={{ ...S.statValue, color: c.color }}>{c.value}</div>
          </div>
        ))}
      </div>

      {/* Filter Bar */}
      <div style={S.filterBar}>
        <div style={{ display: 'flex', gap: 4 }}>
          {STATUS_TABS.map(tab => (
            <button key={tab.value} onClick={() => setStatusFilter(tab.value)}
              style={{ ...S.statusTab, ...(statusFilter === tab.value ? S.statusTabActive : {}) }}>
              {tab.label}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <input type="date" value={dateRange.start} onChange={e => setDateRange(d => ({ ...d, start: e.target.value }))} style={S.dateInput} title="开始日期" />
          <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>至</span>
          <input type="date" value={dateRange.end} onChange={e => setDateRange(d => ({ ...d, end: e.target.value }))} style={S.dateInput} title="结束日期" />
          <label style={{ ...S.mySwapsToggle, background: mySwapsOnly ? 'var(--primary-color)' : 'var(--content-bg)', color: mySwapsOnly ? 'var(--white)' : 'var(--text-muted)' }}>
            <input type="checkbox" checked={mySwapsOnly} onChange={toggleMySwaps} style={{ display: 'none' }} />
            {mySwapsOnly ? '我的换班 ✓' : '我的换班'}
          </label>
          <button style={S.btnPrimary} onClick={() => { setForm({}); setShowModal(true); }}>+ 申请调班</button>
        </div>
      </div>

      {/* Table */}
      <div style={S.tableCard}>
        <table style={S.table}>
          <thead>
            <tr style={S.theadRow}>
              <th style={S.th}>申请人</th>
              <th style={S.th}>原班次</th>
              <th style={S.th}>目标班次</th>
              <th style={S.th}>换班日期</th>
              <th style={S.th}>交换人</th>
              <th style={S.th}>原因</th>
              <th style={S.th}>状态</th>
              <th style={S.th}>操作</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} style={S.emptyCell}>加载中...</td></tr>
            ) : isEmpty ? (
              <tr><td colSpan={8} style={S.emptyCell}>暂无调班记录</td></tr>
            ) : isFilteredEmpty ? (
              <tr><td colSpan={8} style={S.emptyCell}>没有符合条件的调班记录，请调整筛选条件</td></tr>
            ) : (
              paged.map(s => (
                <tr key={s.id} style={S.tbodyRow}>
                  <td style={{ ...S.td, fontWeight: 500 }}>{s.applicantName}</td>
                  <td style={S.td}>{s.originalSchedule}</td>
                  <td style={S.td}>{s.targetSchedule}</td>
                  <td style={S.td}>{s.swapDate}</td>
                  <td style={S.td}>{(s as any).swapPartner || '-'}</td>
                  <td style={{ ...S.td, maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.reason || '-'}</td>
                  <td style={S.td}>{statusBadge(s.status)}</td>
                  <td style={S.td}>
                    {s.status === STATUS_PENDING ? (<>
                      <button style={{ ...S.link, color: 'var(--success)' }} onClick={() => handleApprove(s.id)}>通过</button>
                      <span style={S.linkSep}>|</span>
                      <button style={{ ...S.link, color: 'var(--danger)' }} onClick={() => handleReject(s.id)}>拒绝</button>
                    </>) : (
                      <button style={S.link}>查看</button>
                    )}
                    <span style={S.linkSep}>|</span>
                    <button style={{ ...S.link, color: 'var(--danger)' }} onClick={() => handleDelete(s.id)}>删除</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Pagination */}
        <div style={S.paginationBar}>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            共 {filtered.length} 条记录{swaps.length !== filtered.length ? ` (筛选自 ${swaps.length} 条)` : ''}
          </span>
          <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
            <select style={S.pageSizeSelect} value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); }}>
              <option value={10}>10条/页</option>
              <option value={20}>20条/页</option>
              <option value={50}>50条/页</option>
            </select>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{page} / {totalPages}</span>
            <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} style={S.pageBtn(page <= 1)}>&lt;</button>
            <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} style={S.pageBtn(page >= totalPages)}>&gt;</button>
          </div>
        </div>
      </div>

      {/* Modal */}
      <FormModal visible={showModal} title="申请调班" fields={formFields} form={form} setForm={setForm}
        onClose={() => setShowModal(false)} onConfirm={handleSave} confirmText="提交申请" />
    </div>
  );
}

// ===========================================================================
// Styles (namespace S to keep JSX compact)
// ===========================================================================
const S = {
  page: { padding: 16, backgroundColor: 'var(--bg-hover)', minHeight: '100%', fontSize: 13 } as React.CSSProperties,
  breadcrumb: { fontSize: 12, marginBottom: 8, color: 'var(--text-muted)' } as React.CSSProperties,
  title: { fontSize: 18, fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 16px 0' } as React.CSSProperties,

  statRow: { display: 'flex', gap: 12, marginBottom: 12 } as React.CSSProperties,
  statCard: { flex: 1, background: 'var(--white)', borderRadius: 6, padding: '16px 20px', border: '1px solid var(--border-color)' } as React.CSSProperties,
  statLabel: { fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 } as React.CSSProperties,
  statValue: { fontSize: 28, fontWeight: 700 } as React.CSSProperties,

  filterBar: { background: 'var(--white)', borderRadius: 6, padding: '12px 16px', marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid var(--border-color)', flexWrap: 'wrap', gap: 10 } as React.CSSProperties,
  statusTab: { padding: '4px 14px', borderRadius: 4, border: '1px solid var(--border-color)', background: 'var(--white)', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 12, whiteSpace: 'nowrap' } as React.CSSProperties,
  statusTabActive: { background: 'var(--primary-color)', color: 'var(--white)', borderColor: 'var(--primary-color)' } as React.CSSProperties,
  dateInput: { border: '1px solid var(--border-color)', borderRadius: 4, padding: '4px 8px', fontSize: 12, color: 'var(--text-primary)', background: 'var(--white)' } as React.CSSProperties,
  mySwapsToggle: { display: 'inline-flex', alignItems: 'center', padding: '4px 12px', borderRadius: 4, border: '1px solid var(--border-color)', cursor: 'pointer', fontSize: 12, whiteSpace: 'nowrap', userSelect: 'none' } as React.CSSProperties,

  tableCard: { background: 'var(--white)', borderRadius: 6, overflow: 'auto', border: '1px solid var(--border-color)' } as React.CSSProperties,
  table: { width: '100%', borderCollapse: 'collapse' as const, fontSize: 12, minWidth: 1000 },
  theadRow: { background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' } as React.CSSProperties,
  th: { padding: '10px 12px', textAlign: 'left' as const, fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12 } as React.CSSProperties,
  tbodyRow: { borderBottom: '1px solid var(--content-bg)' } as React.CSSProperties,
  td: { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' } as React.CSSProperties,
  emptyCell: { textAlign: 'center' as const, padding: 48, color: 'var(--text-muted)', fontSize: 13 } as React.CSSProperties,

  paginationBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderTop: '1px solid var(--content-bg)' } as React.CSSProperties,
  pageSizeSelect: { padding: '4px 8px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, color: 'var(--text-primary)', background: 'var(--white)' } as React.CSSProperties,
  pageBtn: (disabled: boolean): React.CSSProperties => ({ padding: '4px 11px', border: '1px solid var(--border-color)', borderRadius: 4, background: disabled ? 'var(--content-bg)' : 'var(--white)', color: disabled ? 'var(--text-muted)' : 'var(--text-primary)', cursor: disabled ? 'not-allowed' : 'pointer', fontSize: 12 }),

  btnPrimary: { padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12, fontWeight: 500, whiteSpace: 'nowrap' } as React.CSSProperties,
  link: { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: 0 } as React.CSSProperties,
  linkSep: { color: 'var(--border-color)', margin: '0 6px' } as React.CSSProperties,
};
