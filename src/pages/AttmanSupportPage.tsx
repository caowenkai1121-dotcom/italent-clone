import { useState, useEffect, useMemo } from 'react';
import { request } from '../api/client';

interface Props { onNavigate: (path: string) => void; }

interface SupportRecord {
  id: number;
  employeeId: number;
  applicant: string;
  originalDept: string;
  targetDept: string;
  startDate: string;
  endDate: string;
  content: string;
  status: string;
}

const emptyForm = {
  applicant: '',
  originalDept: '',
  targetDept: '',
  startDate: '',
  endDate: '',
  content: '',
};

export default function AttmanSupportPage({ onNavigate }: Props) {
  // ── State ──
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<SupportRecord[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState('');
  const [deptSearch, setDeptSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);
  useEffect(() => { if (successMsg) { const t = setTimeout(() => setSuccessMsg(null), 3000); return () => clearTimeout(t); } }, [successMsg]);

  // ── Data Loading ──
  const load = () => {
    setLoading(true);
    request<{ data: SupportRecord[] }>('/attendance/supports')
      .then(res => { setRecords(res.data || []); setLoading(false); })
      .catch(() => { setError('支援记录加载失败，请检查网络连接'); setLoading(false); });
  };
  useEffect(() => { load(); }, [refreshTick]);

  // ── Client‑side Filtering ──
  const filtered = useMemo(() => {
    let result = [...records];
    if (statusFilter) result = result.filter(r => r.status === statusFilter);
    if (deptSearch.trim()) {
      const q = deptSearch.trim().toLowerCase();
      result = result.filter(r =>
        r.originalDept.toLowerCase().includes(q) ||
        r.targetDept.toLowerCase().includes(q) ||
        r.applicant.toLowerCase().includes(q)
      );
    }
    if (dateFrom) result = result.filter(r => r.startDate >= dateFrom);
    if (dateTo) result = result.filter(r => r.endDate <= dateTo);
    return result;
  }, [records, statusFilter, deptSearch, dateFrom, dateTo]);

  // Reset page on filter change; clamp page if beyond bounds
  useEffect(() => { setPage(1); }, [statusFilter, deptSearch, dateFrom, dateTo]);
  const totalFiltered = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);
  useEffect(() => { if (page > totalPages && totalPages > 0) setPage(totalPages); }, [totalPages, page]);

  // ── Summary Statistics (computed from all records) ──
  const stats = useMemo(() => ({
    total: records.length,
    pending: records.filter(r => r.status === '待审批').length,
    approved: records.filter(r => r.status === '已通过').length,
    rejected: records.filter(r => r.status === '已拒绝').length,
  }), [records]);

  const statCards = [
    { label: '总申请数', value: stats.total, color: 'var(--primary-color)', bg: '#e8f0ff' },
    { label: '待审批', value: stats.pending, color: '#fa8c16', bg: '#fff7e6' },
    { label: '已通过', value: stats.approved, color: 'var(--success)', bg: '#e8ffea' },
    { label: '已拒绝', value: stats.rejected, color: 'var(--danger)', bg: '#fff2f0' },
  ];

  // ── Actions ──
  const handleSubmit = async () => {
    if (!form.applicant || !form.originalDept || !form.targetDept || !form.startDate || !form.endDate) { setError('请填写所有必填项（申请人、原部门、支援部门、开始日期、结束日期）'); return; }
    if (form.startDate > form.endDate) { setError('开始日期不能晚于结束日期'); return; }
    setSubmitting(true);
    try {
      await request('/attendance/supports', { method: 'POST', body: JSON.stringify({ ...form, status: '待审批' }) });
      setForm(emptyForm); setShowForm(false); setRefreshTick(t => t + 1); setSuccessMsg('支援申请已成功提交');
    } catch { setError('提交失败，请稍后重试'); } finally { setSubmitting(false); }
  };

  const handleApprove = async (id: number) => {
    try { await request(`/attendance/supports/${id}`, { method: 'PUT', body: JSON.stringify({ status: '已通过' }) }); setRefreshTick(t => t + 1); setSuccessMsg('已审批通过'); }
    catch { setError('审批失败，请稍后重试'); }
  };

  const handleReject = async (id: number) => {
    try { await request(`/attendance/supports/${id}`, { method: 'PUT', body: JSON.stringify({ status: '已拒绝' }) }); setRefreshTick(t => t + 1); setSuccessMsg('已拒绝该申请'); }
    catch { setError('拒绝失败，请稍后重试'); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确认删除该支援记录？删除后不可恢复。')) return;
    try { await request(`/attendance/supports/${id}`, { method: 'DELETE' }); setRefreshTick(t => t + 1); setSuccessMsg('记录已删除'); }
    catch { setError('删除失败，请稍后重试'); }
  };

  // ── Helpers ──
  const statusBadge = (status: string) => {
    const cls = status === '已通过' ? 'success' : status === '已拒绝' ? 'danger' : status === '待审批' ? 'warning' : 'info';
    return <span className={`status-badge ${cls}`}>{status}</span>;
  };
  const truncate = (text: string, max = 25) => text.length > max ? text.slice(0, max) + '...' : text;
  const clearFilters = () => { setStatusFilter(''); setDeptSearch(''); setDateFrom(''); setDateTo(''); };

  const hasActiveFilters = statusFilter || deptSearch || dateFrom || dateTo;

  // ── Render ──
  return (
    <div style={s.page}>
      {/* Breadcrumb */}
      <div style={s.breadcrumb}>
        <span style={{ color: 'var(--text-muted)', cursor: 'pointer' }} onClick={() => onNavigate('/attman')}>考勤管理</span>
        <span style={{ color: 'var(--text-muted)', margin: '0 6px' }}>/</span>
        <span style={{ color: 'var(--text-primary)' }}>支援管理</span>
      </div>
      <h2 style={s.pageTitle}>支援管理</h2>

      {/* Error Banner */}
      {error && <div className="error-banner">{error}</div>}

      {/* Success Toast */}
      {successMsg && <div style={s.successToast}>{successMsg}</div>}

      {/* ── Summary Cards ── */}
      <div style={s.cardsRow}>
        {statCards.map((c, i) => (
          <div key={i} style={s.summaryCard}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={s.cardLabel}>{c.label}</div>
                <div style={{ fontSize: 28, fontWeight: 700, color: c.color }}>{c.value}</div>
              </div>
              <div style={{ ...s.cardIcon, background: c.bg, color: c.color }}>
                {c.value}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Filter Bar ── */}
      <div style={s.filterBar}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={s.filterSelect}>
            <option value="">全部状态</option>
            <option value="待审批">待审批</option>
            <option value="已通过">已通过</option>
            <option value="已拒绝">已拒绝</option>
          </select>
          <input
            type="text"
            placeholder="搜索部门 / 申请人"
            value={deptSearch}
            onChange={e => setDeptSearch(e.target.value)}
            style={s.filterInput}
          />
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} style={s.filterDate} title="开始日期起" />
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>至</span>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} style={s.filterDate} title="结束日期止" />
          {hasActiveFilters && (
            <button style={s.clearFilterBtn} onClick={clearFilters}>
              清除筛选
            </button>
          )}
        </div>
        <button style={s.btnPrimary} onClick={() => { setForm(emptyForm); setShowForm(!showForm); }}>
          {showForm ? '收起表单' : '+ 新建支援申请'}
        </button>
      </div>

      {/* ── Create Form ── */}
      {showForm && (
        <div style={s.formCard}>
          <div style={s.formTitle}>申请信息</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px 16px', marginBottom: 14 }}>
            <div><label style={s.label}>申请人 <span style={{ color: 'var(--danger)' }}>*</span></label><input style={s.input} placeholder="请输入申请人姓名" value={form.applicant} onChange={e => setForm({ ...form, applicant: e.target.value })} /></div>
            <div><label style={s.label}>原部门 <span style={{ color: 'var(--danger)' }}>*</span></label><input style={s.input} placeholder="请输入原部门" value={form.originalDept} onChange={e => setForm({ ...form, originalDept: e.target.value })} /></div>
            <div><label style={s.label}>支援部门 <span style={{ color: 'var(--danger)' }}>*</span></label><input style={s.input} placeholder="请输入支援部门" value={form.targetDept} onChange={e => setForm({ ...form, targetDept: e.target.value })} /></div>
            <div><label style={s.label}>开始日期 <span style={{ color: 'var(--danger)' }}>*</span></label><input type="date" style={s.input} value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} /></div>
            <div><label style={s.label}>结束日期 <span style={{ color: 'var(--danger)' }}>*</span></label><input type="date" style={s.input} value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} /></div>
          </div>
          <div style={{ marginBottom: 14 }}><label style={s.label}>支援内容</label><textarea style={{ ...s.input, width: '100%', minHeight: 70, resize: 'vertical' }} placeholder="请描述支援的具体内容、工作安排及注意事项" value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} /></div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button disabled={submitting} onClick={handleSubmit} style={s.btnPrimary}>{submitting ? '提交中...' : '提交申请'}</button>
            <button style={s.btnCancel} onClick={() => { setForm(emptyForm); setShowForm(false); }}>取消</button>
          </div>
        </div>
      )}

      {/* ── Data Table ── */}
      <div style={s.tableCard}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, minWidth: 960 }}>
          <thead>
            <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
              <th style={s.th}>申请人</th>
              <th style={s.th}>原部门</th>
              <th style={s.th}>支援部门</th>
              <th style={s.th}>开始日期</th>
              <th style={s.th}>结束日期</th>
              <th style={{ ...s.th, maxWidth: 160 }}>支援内容</th>
              <th style={s.th}>状态</th>
              <th style={s.th}>操作</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} style={s.emptyCell}>加载中...</td>
              </tr>
            ) : paged.length === 0 ? (
              <tr><td colSpan={8} style={s.emptyCell}>
                {hasActiveFilters ? '没有匹配的支援记录，请调整筛选条件' : records.length === 0 ? '暂无支援记录，点击「+ 新建支援申请」创建第一条记录' : '当前页无数据'}
              </td></tr>
            ) : (
              paged.map(r => (
                <tr key={r.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                  <td
                    style={{ ...s.td, fontWeight: 500, color: 'var(--primary-color)', cursor: 'pointer' }}
                    onClick={() => onNavigate('/org/employee/' + r.employeeId)}
                    title="点击查看员工详情"
                  >
                    {r.applicant}
                  </td>
                  <td style={s.td}>{r.originalDept}</td>
                  <td style={s.td}>{r.targetDept}</td>
                  <td style={s.td}>{r.startDate}</td>
                  <td style={s.td}>{r.endDate}</td>
                  <td style={{ ...s.td, maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis' }} title={r.content}>
                    {truncate(r.content)}
                  </td>
                  <td style={s.td}>{statusBadge(r.status)}</td>
                  <td style={s.td}>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      {r.status === '待审批' ? (<>
                        <button style={{ ...s.actionLink, color: 'var(--success)' }} onClick={() => handleApprove(r.id)}>通过</button>
                        <span style={{ color: 'var(--border-color)' }}>|</span>
                        <button style={{ ...s.actionLink, color: 'var(--danger)' }} onClick={() => handleReject(r.id)}>拒绝</button>
                      </>) : (<button style={s.actionLink} onClick={() => onNavigate('/org/employee/' + r.employeeId)}>查看</button>)}
                      <span style={{ color: 'var(--border-color)' }}>|</span>
                      <button style={{ ...s.actionLink, color: 'var(--danger)' }} onClick={() => handleDelete(r.id)}>删除</button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* ── Pagination ── */}
        <div style={s.paginationBar}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              共 {totalFiltered} 条
              {hasActiveFilters && `（已筛选，全部 ${records.length} 条）`}
            </span>
            <select
              style={s.pageSizeSelect}
              value={pageSize}
              onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }}
            >
              <option value={10}>10条/页</option>
              <option value={20}>20条/页</option>
              <option value={50}>50条/页</option>
            </select>
          </div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 12 }}>
            <span style={{ color: 'var(--text-muted)' }}>第 {page}/{totalPages} 页</span>
            <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} style={s.pageBtn}>
              &lt;
            </button>
            <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} style={s.pageBtn}>
              &gt;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Styles (namespaced under `s`) ──
const s: Record<string, React.CSSProperties> = {
  page: { padding: 20, backgroundColor: 'var(--bg-hover)', minHeight: '100%', fontSize: 13 },
  breadcrumb: { fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 },
  pageTitle: { fontSize: 18, fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 16px' },
  successToast: { padding: '8px 16px', marginBottom: 12, background: '#e8ffea', color: 'var(--success)', borderRadius: 6, fontSize: 13, border: '1px solid #b7eb8f' },
  cardsRow: { display: 'flex', gap: 14, marginBottom: 14 },
  summaryCard: { flex: 1, background: 'var(--white)', borderRadius: 8, padding: '18px 22px' },
  cardLabel: { fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 },
  cardIcon: { width: 44, height: 44, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 600 },
  filterBar: { background: 'var(--white)', borderRadius: 8, padding: '12px 18px', marginBottom: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
  formCard: { background: 'var(--white)', borderRadius: 8, padding: '18px 22px', marginBottom: 14 },
  formTitle: { fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 14, paddingBottom: 10, borderBottom: '1px solid var(--content-bg)' },
  tableCard: { background: 'var(--white)', borderRadius: 8, overflow: 'auto' },
  paginationBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 18px', borderTop: '1px solid var(--content-bg)' },
  // Reusable element styles
  th: { padding: '9px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12 },
  td: { padding: '9px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' },
  label: { display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 5 },
  input: { width: '100%', border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 10px', fontSize: 12, color: 'var(--text-primary)', backgroundColor: 'var(--white)', boxSizing: 'border-box' },
  emptyCell: { textAlign: 'center', padding: 48, color: 'var(--text-muted)', fontSize: 13 },
  btnPrimary: { padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12, fontWeight: 500, whiteSpace: 'nowrap' },
  btnCancel: { padding: '6px 16px', background: 'var(--white)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 4, cursor: 'pointer', fontSize: 12, whiteSpace: 'nowrap' },
  pageBtn: { padding: '4px 12px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 12, color: 'var(--text-primary)' },
  filterSelect: { border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 10px', fontSize: 12, color: 'var(--text-primary)', backgroundColor: 'var(--white)' },
  filterInput: { border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 10px', fontSize: 12, width: 180, color: 'var(--text-primary)' },
  filterDate: { border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 10px', fontSize: 12, color: 'var(--text-primary)' },
  clearFilterBtn: { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: '4px 6px' },
  actionLink: { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: 0 },
  pageSizeSelect: { padding: '4px 8px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, color: 'var(--text-primary)', backgroundColor: 'var(--white)' },
};
