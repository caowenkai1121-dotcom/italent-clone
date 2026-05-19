import { useState, useEffect, useMemo, useCallback } from 'react';
import { request } from '../api/client';
import FormModal from '../components/shared/FormModal';
import type { FormField } from '../components/shared/FormModal';

interface CompLeaveApp {
  id: number; applicantName: string; department: string;
  applyDate: string; compLeaveDate: string; hours: number;
  status: string; createdAt: string;
}

interface Props { onNavigate: (path: string) => void; }

interface StatCard { label: string; value: number; color: string; suffix?: string; }

interface MonthlyEntry { month: string; hours: number; count: number; }

const STATUS_MAP: Record<string, { bg: string; color: string }> = {
  '待审批': { bg: '#fff7e6', color: '#fa8c16' },
  '已通过': { bg: '#e8ffea', color: 'var(--success)' },
  '已拒绝': { bg: '#fff2f0', color: 'var(--danger)' },
};

const EMPTY_FORM: Record<string, string> = {
  applicantName: '', department: '', applyDate: '', compLeaveDate: '', hours: '',
};

const FORM_FIELDS: FormField[] = [
  { key: 'applicantName', label: '申请人', type: 'text', required: true },
  { key: 'department', label: '部门', type: 'text' },
  { key: 'applyDate', label: '申请日期', type: 'date' },
  { key: 'compLeaveDate', label: '调休日期', type: 'date', required: true },
  { key: 'hours', label: '时长(小时)', type: 'number', required: true, placeholder: '小时数' },
];

const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12 };
const td: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' };
const card: React.CSSProperties = { flex: 1, background: 'var(--white)', borderRadius: 6, padding: '16px 20px' };
const finp: React.CSSProperties = { border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 10px', fontSize: 12, color: 'var(--text-primary)', background: 'var(--white)' };
const pBtn: React.CSSProperties = { padding: '4px 12px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 12, color: 'var(--text-primary)', minWidth: 32, textAlign: 'center' };
const pBtnOff: React.CSSProperties = { ...pBtn, color: 'var(--text-muted)', cursor: 'not-allowed', opacity: 0.5 };
const errBanner: React.CSSProperties = { background: '#fff2f0', border: '1px solid #ffccc7', borderRadius: 6, color: 'var(--danger)', padding: '10px 16px', marginBottom: 16, fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 };
const okBanner: React.CSSProperties = { background: '#e8ffea', border: '1px solid #b7eb8f', borderRadius: 6, color: 'var(--success)', padding: '10px 16px', marginBottom: 16, fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 };
const dot = (bg: string): React.CSSProperties => ({ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 18, height: 18, borderRadius: '50%', background: bg, color: '#fff', fontSize: 11, fontWeight: 700, flexShrink: 0 });
const actBtn = (bg: string): React.CSSProperties => ({ padding: '3px 12px', background: bg, color: '#fff', border: 'none', borderRadius: 3, fontSize: 11, cursor: 'pointer' });
const nameTd: React.CSSProperties = { ...td, fontWeight: 500, color: 'var(--primary-color)', cursor: 'pointer' };

export default function AttmanCompLeaveMgmtPage({ onNavigate }: Props) {
  const [records, setRecords] = useState<CompLeaveApp[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Record<string, string>>({ ...EMPTY_FORM });
  const [submitting, setSubmitting] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);
  useEffect(() => { if (success) { const t = setTimeout(() => setSuccess(null), 3000); return () => clearTimeout(t); } }, [success]);

  const fetchData = useCallback(() => {
    setLoading(true); setError(null);
    request<{ data: CompLeaveApp[] }>('/attendance/comp-leave-app')
      .then(res => { setRecords(res.data || []); setLoading(false); })
      .catch(() => { setError('调休假管理数据加载失败'); setLoading(false); });
  }, []);

  useEffect(() => { fetchData(); }, [fetchData, refreshKey]);

  const refresh = () => { setRefreshKey(k => k + 1); setSelectedIds(new Set()); };

  // Client-side filtering
  const filtered = useMemo(() => records.filter(r => {
    if (statusFilter && r.status !== statusFilter) return false;
    if (dateFrom && r.applyDate < dateFrom) return false;
    if (dateTo && r.applyDate > dateTo) return false;
    if (searchInput && !r.applicantName.includes(searchInput) && !r.department.includes(searchInput)) return false;
    return true;
  }), [records, statusFilter, dateFrom, dateTo, searchInput]);

  useEffect(() => { setPage(1); setSelectedIds(new Set()); }, [statusFilter, dateFrom, dateTo, searchInput]);

  // Summary stat cards
  const statCards: StatCard[] = useMemo(() => {
    const pending = records.filter(r => r.status === '待审批').length;
    const approved = records.filter(r => r.status === '已通过').length;
    const rejected = records.filter(r => r.status === '已拒绝').length;
    const totalHours = records.reduce((s, r) => s + r.hours, 0);
    return [
      { label: '待审批', value: pending, color: '#fa8c16' },
      { label: '已通过', value: approved, color: 'var(--success)' },
      { label: '已拒绝', value: rejected, color: 'var(--danger)' },
      { label: '总调休时长', value: totalHours, color: 'var(--primary-color)', suffix: 'h' },
    ];
  }, [records]);

  // Monthly summary
  const monthlySummary: MonthlyEntry[] = useMemo(() => {
    const map = new Map<string, { hours: number; count: number }>();
    records.forEach(r => {
      const mo = r.compLeaveDate?.substring(0, 7) || '';
      if (!mo) return;
      const e = map.get(mo) || { hours: 0, count: 0 };
      e.hours += r.hours; e.count += 1;
      map.set(mo, e);
    });
    return [...map.entries()].map(([month, v]) => ({ month, hours: v.hours, count: v.count })).sort((a, b) => b.month.localeCompare(a.month));
  }, [records]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);
  const pendingOnPage = useMemo(() => paged.filter(r => r.status === '待审批'), [paged]);
  const filterActive = !!(statusFilter || dateFrom || dateTo || searchInput);

  // Selection
  const toggleSelect = (id: number) => {
    const n = new Set(selectedIds); n.has(id) ? n.delete(id) : n.add(id); setSelectedIds(n);
  };
  const toggleAll = () => {
    const all = pendingOnPage.every(r => selectedIds.has(r.id));
    const n = new Set(selectedIds);
    pendingOnPage.forEach(r => all ? n.delete(r.id) : n.add(r.id));
    setSelectedIds(n);
  };
  const clearFilters = () => { setStatusFilter(''); setDateFrom(''); setDateTo(''); setSearchInput(''); };

  // Single approve / reject
  const handleApprove = async (id: number) => {
    try { await request(`/attendance/comp-leave-app/${id}`, { method: 'PATCH', body: JSON.stringify({ status: '已通过' }) }); fetchData(); }
    catch { setError('审批失败'); }
  };
  const handleReject = async (id: number) => {
    try { await request(`/attendance/comp-leave-app/${id}`, { method: 'PATCH', body: JSON.stringify({ status: '已拒绝' }) }); fetchData(); }
    catch { setError('拒绝失败'); }
  };

  // Batch approve
  const handleBatchApprove = async () => {
    if (selectedIds.size === 0) return; setSubmitting(true);
    try {
      await request('/attendance/comp-leave-app/batch-approve', { method: 'POST', body: JSON.stringify({ ids: [...selectedIds] }) });
      const n = selectedIds.size; setSelectedIds(new Set()); setSuccess(`成功批量通过 ${n} 条申请`); fetchData();
    } catch { setError('批量审批失败'); } finally { setSubmitting(false); }
  };

  // Create application
  const handleCreate = async () => {
    setSubmitting(true);
    try {
      await request('/attendance/comp-leave-app', {
        method: 'POST',
        body: JSON.stringify({ applicantName: form.applicantName, department: form.department, applyDate: form.applyDate, compLeaveDate: form.compLeaveDate, hours: Number(form.hours) }),
      });
      setShowForm(false); setForm({ ...EMPTY_FORM }); setSuccess('调休申请提交成功'); fetchData();
    } catch { setError('提交失败'); } finally { setSubmitting(false); }
  };

  // Status badge
  const statusBadge = (status: string) => {
    const m = STATUS_MAP[status] || { bg: 'var(--content-bg)', color: 'var(--text-muted)' };
    return <span style={{ display: 'inline-block', padding: '2px 10px', borderRadius: 10, fontSize: 11, fontWeight: 500, background: m.bg, color: m.color, whiteSpace: 'nowrap' }}>{status}</span>;
  };

  return (
    <div style={{ padding: 16, backgroundColor: 'var(--bg-hover)', minHeight: '100%', fontSize: 13 }}>
      {/* Inline error banner — auto-dismiss after 5s */}
      {error && <div style={errBanner}><span style={dot('var(--danger)')}>!</span>{error}</div>}

      {/* Inline success banner — auto-dismiss after 3s */}
      {success && <div style={okBanner}><span style={dot('var(--success)')}>✓</span>{success}</div>}

      {/* Breadcrumb */}
      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
        <span style={{ cursor: 'pointer' }} onClick={() => onNavigate('/attendance')}>考勤管理</span>
        <span style={{ margin: '0 6px' }}>/</span>
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>调休管理</span>
      </div>

      {/* Page title */}
      <h2 style={{ fontSize: 20, fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 16px 0' }}>调休管理</h2>

      {/* Stat cards */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
        {statCards.map((c, i) => (
          <div key={i} style={card}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{c.label}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: c.color }}>
              {c.value}{c.suffix && <span style={{ fontSize: 14, fontWeight: 500, marginLeft: 2 }}>{c.suffix}</span>}
            </div>
          </div>
        ))}
      </div>

      {/* Monthly summary */}
      {monthlySummary.length > 0 && (
        <div style={{ background: 'var(--white)', borderRadius: 6, padding: '10px 20px', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500, whiteSpace: 'nowrap' }}>月度调休汇总</span>
          {monthlySummary.slice(0, 6).map(m => (
            <span key={m.month} style={{ fontSize: 12, color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
              <span style={{ color: 'var(--text-muted)' }}>{m.month}</span>{' '}
              <span style={{ fontWeight: 600, color: 'var(--primary-color)' }}>{m.hours}h</span>
              <span style={{ color: 'var(--text-muted)', fontSize: 10 }}>（{m.count}条）</span>
            </span>
          ))}
        </div>
      )}

      {/* Filter bar + actions */}
      <div style={{ background: 'var(--white)', borderRadius: 6, padding: '10px 16px', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <span style={{ color: 'var(--text-secondary)', fontSize: 12, fontWeight: 500 }}>筛选条件</span>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={{ ...finp, minWidth: 110 }}>
          <option value="">全部状态</option>
          <option value="待审批">待审批</option><option value="已通过">已通过</option><option value="已拒绝">已拒绝</option>
        </select>
        <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} style={finp} title="申请日期从" aria-label="申请日期从" />
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>至</span>
        <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} style={finp} title="申请日期至" aria-label="申请日期至" />
        <input type="text" placeholder="搜索申请人/部门" value={searchInput} onChange={e => setSearchInput(e.target.value)} style={{ ...finp, width: 160 }} />
        {filterActive && <button onClick={clearFilters} style={{ padding: '6px 14px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>清除筛选</button>}
        <div style={{ flex: 1 }} />
        <button onClick={refresh} style={{ padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }} title="刷新数据">刷新</button>
        <button onClick={() => { setForm({ ...EMPTY_FORM }); setShowForm(true); }} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: '#fff', border: 'none', borderRadius: 4, fontSize: 12, cursor: 'pointer', fontWeight: 500 }}>+ 申请调休</button>
        {selectedIds.size > 0 && (
          <button onClick={handleBatchApprove} disabled={submitting}
            style={{ padding: '6px 14px', background: submitting ? 'var(--text-muted)' : 'var(--success)', color: '#fff', border: 'none', borderRadius: 4, fontSize: 12, cursor: submitting ? 'not-allowed' : 'pointer' }}>
            批量通过({selectedIds.size})
          </button>
        )}
      </div>

      {/* Table */}
      <div style={{ background: 'var(--white)', borderRadius: 6, overflow: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
              <th style={{ ...th, width: 44 }}>
                <input type="checkbox" checked={pendingOnPage.length > 0 && pendingOnPage.every(r => selectedIds.has(r.id))} onChange={toggleAll} />
              </th>
              <th style={th}>申请人</th><th style={th}>部门</th><th style={th}>申请日期</th><th style={th}>调休日期</th><th style={th}>时长</th><th style={th}>审批状态</th><th style={th}>操作</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)', fontSize: 13 }}>加载中...</td></tr>
            ) : paged.length === 0 ? (
              <tr><td colSpan={8} style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)', fontSize: 13 }}>
                {filterActive ? (
                  <div>
                    <div style={{ marginBottom: 8 }}>未找到匹配的调休申请</div>
                    <button onClick={clearFilters} style={{ padding: '4px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--primary-color)', fontSize: 12, cursor: 'pointer' }}>清除筛选条件</button>
                  </div>
                ) : (
                  <div>
                    <div style={{ marginBottom: 8 }}>暂无调休申请</div>
                    <button onClick={() => { setForm({ ...EMPTY_FORM }); setShowForm(true); }} style={{ padding: '4px 16px', background: 'var(--primary-color)', color: '#fff', border: 'none', borderRadius: 4, fontSize: 12, cursor: 'pointer' }}>+ 新建调休申请</button>
                  </div>
                )}
              </td></tr>
            ) : (
              paged.map(r => (
                <tr key={r.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                  <td style={{ ...td, width: 44 }}>
                    {r.status === '待审批' && <input type="checkbox" checked={selectedIds.has(r.id)} onChange={() => toggleSelect(r.id)} />}
                  </td>
                  <td style={nameTd} onClick={() => onNavigate(`/employee/${r.applicantName}`)} title={r.applicantName}>{r.applicantName}</td>
                  <td style={td}>{r.department}</td>
                  <td style={td}>{r.applyDate}</td>
                  <td style={td}>{r.compLeaveDate}</td>
                  <td style={{ ...td, fontWeight: 500 }}>{r.hours}h</td>
                  <td style={td}>{statusBadge(r.status)}</td>
                  <td style={td}>
                    {r.status === '待审批' ? (
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button onClick={() => handleApprove(r.id)} style={actBtn('var(--success)')}>通过</button>
                        <button onClick={() => handleReject(r.id)} style={actBtn('var(--danger)')}>拒绝</button>
                      </div>
                    ) : <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>已处理</span>}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Enhanced pagination */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderTop: '1px solid var(--content-bg)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共 {filtered.length} 条</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>每页</span>
              <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }}
                style={{ padding: '3px 6px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, background: 'var(--white)', color: 'var(--text-primary)' }}>
                {[10, 20, 50].map(n => <option key={n} value={n}>{n} 条/页</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
            <span style={{ color: 'var(--text-muted)' }}>第 {filtered.length === 0 ? 0 : page}/{totalPages} 页</span>
            <div style={{ display: 'flex', gap: 4 }}>
              <button disabled={page <= 1} onClick={() => setPage(1)} style={page <= 1 ? pBtnOff : pBtn}>&laquo;</button>
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} style={page <= 1 ? pBtnOff : pBtn}>&lt;</button>
              <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} style={page >= totalPages ? pBtnOff : pBtn}>&gt;</button>
              <button disabled={page >= totalPages} onClick={() => setPage(totalPages)} style={page >= totalPages ? pBtnOff : pBtn}>&raquo;</button>
            </div>
          </div>
        </div>
      </div>

      {/* Create application modal */}
      <FormModal visible={showForm} title="申请调休" onClose={() => setShowForm(false)}
        fields={FORM_FIELDS} form={form} setForm={setForm}
        onConfirm={handleCreate} confirmText={submitting ? '提交中...' : '提交申请'} />
    </div>
  );
}
