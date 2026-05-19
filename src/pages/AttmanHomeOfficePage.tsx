import { useState, useEffect, useCallback, useMemo } from 'react';
import { request } from '../api/client';
import FormModal from '../components/shared/FormModal';
import type { FormField } from '../components/shared/FormModal';

interface HomeOfficeRecord {
  id: number;
  applicantName: string;
  department: string;
  startDate: string;
  endDate: string;
  location: string;
  reason: string;
  status: string;
  createdAt: string;
}

interface Props {
  onNavigate: (path: string) => void;
}

const PAGE_SIZES = [10, 20, 50];
const MONTHS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];

const STATUS_COLORS: Record<string, { bg: string; color: string }> = {
  '待审批': { bg: '#fff7e6', color: '#fa8c16' },
  '已通过': { bg: '#e8ffea', color: 'var(--success)' },
  '已拒绝': { bg: '#fff2f0', color: 'var(--danger)' },
};

const TH: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12 };
const TD: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' };

const baseInput: React.CSSProperties = { border: '1px solid var(--border-color)', borderRadius: 4, padding: '5px 10px', fontSize: 12, background: 'var(--white)' };

function emptyForm(): Record<string, string> {
  return { applicantName: '', department: '', startDate: '', endDate: '', location: '', reason: '' };
}

function btnStyle(color: string, border?: string): React.CSSProperties {
  return { padding: '3px 10px', border: border ? `1px solid ${border}` : '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color, fontSize: 11, cursor: 'pointer', whiteSpace: 'nowrap' };
}

export default function AttmanHomeOfficePage({ onNavigate }: Props) {
  const [records, setRecords] = useState<HomeOfficeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [statusFilter, setStatusFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<HomeOfficeRecord | null>(null);
  const [form, setForm] = useState<Record<string, string>>(emptyForm());
  const [submitting, setSubmitting] = useState(false);

  // Auto-dismiss messages
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);
  useEffect(() => { if (successMsg) { const t = setTimeout(() => setSuccessMsg(null), 3000); return () => clearTimeout(t); } }, [successMsg]);

  // Fetch records
  const fetchRecords = useCallback(() => {
    setLoading(true);
    const p = new URLSearchParams();
    if (statusFilter) p.set('status', statusFilter);
    if (dateFrom) p.set('dateFrom', dateFrom);
    if (dateTo) p.set('dateTo', dateTo);
    if (search) p.set('search', search);
    request<{ data: HomeOfficeRecord[] }>(`/attendance/home-office?${p.toString()}`)
      .then((res) => { setRecords(res.data || []); setLoading(false); })
      .catch(() => { setError('居家办公数据加载失败'); setLoading(false); });
  }, [statusFilter, dateFrom, dateTo, search]);

  useEffect(() => { fetchRecords(); }, [fetchRecords]);

  // Derived data
  const departments = useMemo(() => { const set = new Set(records.map((r) => r.department)); return Array.from(set).sort(); }, [records]);
  const hasFilters = statusFilter || dateFrom || dateTo || search || departmentFilter;

  const clearFilters = useCallback(() => {
    setStatusFilter(''); setDateFrom(''); setDateTo(''); setSearch(''); setDepartmentFilter(''); setPage(1);
  }, []);

  const filtered = useMemo(() => {
    if (!departmentFilter) return records;
    return records.filter((r) => r.department === departmentFilter);
  }, [records, departmentFilter]);

  const total = records.length;
  const filteredTotal = filtered.length;
  const totalPages = Math.max(1, Math.ceil(filteredTotal / pageSize));
  const paged = useMemo(() => filtered.slice((page - 1) * pageSize, page * pageSize), [filtered, page, pageSize]);

  // Stat counts
  const stats = useMemo(() => ({
    total,
    pending: records.filter((r) => r.status === '待审批').length,
    approved: records.filter((r) => r.status === '已通过').length,
    rejected: records.filter((r) => r.status === '已拒绝').length,
  }), [records, total]);

  // Monthly trend (last 6 months)
  const monthlyTrend = useMemo(() => {
    const now = new Date();
    const months: { label: string; count: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const label = MONTHS[d.getMonth()];
      const count = records.filter((r) => { if (!r.startDate) return false; const sd = new Date(r.startDate); return sd.getFullYear() === d.getFullYear() && sd.getMonth() === d.getMonth(); }).length;
      months.push({ label, count });
    }
    const maxCount = Math.max(1, ...months.map((m) => m.count));
    return { months, maxCount };
  }, [records]);

  // Clamp page if out of range
  useEffect(() => { if (page > totalPages && totalPages > 0) setPage(totalPages); }, [page, totalPages]);

  const statusBadge = useCallback((s: string) => {
    const m = STATUS_COLORS[s] || { bg: 'var(--content-bg)', color: 'var(--text-muted)' };
    return <span style={{ display: 'inline-block', padding: '2px 10px', borderRadius: 3, fontSize: 11, background: m.bg, color: m.color, whiteSpace: 'nowrap' }}>{s}</span>;
  }, []);

  // Modal actions
  const openCreateModal = useCallback(() => { setEditingRecord(null); setForm(emptyForm()); setModalVisible(true); }, []);
  const openEditModal = useCallback((r: HomeOfficeRecord) => {
    setEditingRecord(r);
    setForm({ applicantName: r.applicantName, department: r.department, startDate: r.startDate, endDate: r.endDate, location: r.location, reason: r.reason });
    setModalVisible(true);
  }, []);

  const handleSubmit = useCallback(async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      if (editingRecord) {
        await request(`/attendance/home-office/${editingRecord.id}`, { method: 'PUT', body: JSON.stringify(form) });
        setSuccessMsg('居家办公记录已更新');
      } else {
        await request('/attendance/home-office', { method: 'POST', body: JSON.stringify(form) });
        setSuccessMsg('居家办公申请已提交');
      }
      setModalVisible(false);
      fetchRecords();
    } catch (e: unknown) { setError(e instanceof Error ? e.message : '操作失败'); }
    finally { setSubmitting(false); }
  }, [form, editingRecord, submitting, fetchRecords]);

  const handleDelete = useCallback(async (r: HomeOfficeRecord) => {
    if (!window.confirm(`确认删除 ${r.applicantName} 的居家办公记录？`)) return;
    try { await request(`/attendance/home-office/${r.id}`, { method: 'DELETE' }); setSuccessMsg('记录已删除'); fetchRecords(); }
    catch (e: unknown) { setError(e instanceof Error ? e.message : '删除失败'); }
  }, [fetchRecords]);

  const handleApprove = useCallback(async (id: number) => {
    try { await request(`/attendance/home-office/${id}`, { method: 'PATCH', body: JSON.stringify({ status: '已通过' }) }); setSuccessMsg('已审批通过'); fetchRecords(); }
    catch (e: unknown) { setError(e instanceof Error ? e.message : '操作失败'); }
  }, [fetchRecords]);

  const handleReject = useCallback(async (id: number) => {
    try { await request(`/attendance/home-office/${id}`, { method: 'PATCH', body: JSON.stringify({ status: '已拒绝' }) }); setSuccessMsg('已拒绝'); fetchRecords(); }
    catch (e: unknown) { setError(e instanceof Error ? e.message : '操作失败'); }
  }, [fetchRecords]);

  const pageBtnStyle = (disabled: boolean): React.CSSProperties => ({
    padding: '4px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12,
    background: disabled ? 'var(--content-bg)' : 'var(--white)',
    cursor: disabled ? 'not-allowed' : 'pointer',
    color: disabled ? 'var(--text-muted)' : 'var(--text-primary)',
  });

  const formFields: FormField[] = useMemo(() => [
    { key: 'applicantName', label: '申请人', type: 'text', placeholder: '请输入申请人姓名', required: true },
    { key: 'department', label: '部门', type: 'text', placeholder: '请输入部门' },
    { key: 'startDate', label: '开始日期', type: 'date', required: true },
    { key: 'endDate', label: '结束日期', type: 'date', required: true },
    { key: 'location', label: '办公地点', type: 'text', placeholder: '请输入办公地点' },
    { key: 'reason', label: '事由', type: 'textarea', placeholder: '请输入事由' },
  ], []);

  const renderStatCard = (label: string, value: number, color: string) => (
    <div key={label} style={{ flex: 1, background: 'var(--white)', borderRadius: 8, padding: '16px 20px', minWidth: 0 }}>
      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: 700, color }}>{value}</div>
    </div>
  );

  const bann = (bg: string, border: string, col: string) =>
    ({ marginBottom: 12, padding: '10px 16px', background: bg, border: `1px solid ${border}`, borderRadius: 6, color: col, fontSize: 13, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }) as React.CSSProperties;

  return (
    <div style={{ padding: 16, backgroundColor: 'var(--bg-hover)', minHeight: '100%', fontSize: 13 }}>
      {/* Error banner */}
      {error && (
        <div style={bann('#fff2f0', 'var(--danger)', 'var(--danger)')}>
          <span>{error}</span>
          <button onClick={() => setError(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)', fontSize: 16, padding: 0, lineHeight: 1 }}>&times;</button>
        </div>
      )}

      {/* Success banner */}
      {successMsg && (
        <div style={{ marginBottom: 12, padding: '10px 16px', background: '#e8ffea', border: '1px solid var(--success)', borderRadius: 6, color: 'var(--success)', fontSize: 13 }}>
          {successMsg}
        </div>
      )}

      {/* Breadcrumb + Title */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>考勤管理 / 居家办公</div>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: 'var(--text-primary)' }}>居家办公</h2>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
        {renderStatCard('总申请数', stats.total, 'var(--primary-color)')}
        {renderStatCard('待审批', stats.pending, '#fa8c16')}
        {renderStatCard('已通过', stats.approved, 'var(--success)')}
        {renderStatCard('已拒绝', stats.rejected, 'var(--danger)')}
      </div>

      {/* Monthly Trend */}
      <div style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', marginBottom: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 12 }}>近6个月居家办公趋势</div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, height: 80 }}>
          {monthlyTrend.months.map((m) => {
            const h = m.count > 0 ? `${Math.max(8, (m.count / monthlyTrend.maxCount) * 52)}px` : '0px';
            return (
              <div key={m.label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
                <span style={{ fontSize: 11, color: 'var(--primary-color)', fontWeight: 500, marginBottom: 4 }}>{m.count}</span>
                <div style={{ width: '100%', maxWidth: 48, height: h, background: m.count > 0 ? 'var(--primary-color)' : 'transparent', borderRadius: '4px 4px 0 0', minHeight: m.count > 0 ? 4 : 0, transition: 'height 0.3s ease' }} />
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6 }}>{m.label}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filter Bar */}
      <div style={{ background: 'var(--white)', borderRadius: 8, padding: '12px 16px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <input type="text" placeholder="搜索申请人" value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          style={{ ...baseInput, width: 170 }} />
        <input type="date" value={dateFrom} onChange={(e) => { setDateFrom(e.target.value); setPage(1); }} style={baseInput} />
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>至</span>
        <input type="date" value={dateTo} onChange={(e) => { setDateTo(e.target.value); setPage(1); }} style={baseInput} />
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} style={baseInput}>
          <option value="">全部状态</option>
          <option value="待审批">待审批</option>
          <option value="已通过">已通过</option>
          <option value="已拒绝">已拒绝</option>
        </select>
        <select value={departmentFilter} onChange={(e) => { setDepartmentFilter(e.target.value); setPage(1); }} style={baseInput}>
          <option value="">全部部门</option>
          {departments.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        {hasFilters && (
          <button onClick={clearFilters} style={{ padding: '5px 14px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', fontSize: 12, cursor: 'pointer', color: 'var(--text-muted)' }}>
            清除筛选
          </button>
        )}
        <div style={{ flex: 1 }} />
        <button onClick={openCreateModal} style={{ padding: '7px 16px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 6, fontSize: 12, fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap' }}>
          + 申请居家办公
        </button>
      </div>

      {/* Table */}
      <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
              <th style={TH}>申请人</th><th style={TH}>部门</th><th style={TH}>开始日期</th><th style={TH}>结束日期</th>
              <th style={TH}>办公地点</th><th style={TH}>事由</th><th style={TH}>状态</th><th style={TH}>操作</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>加载中...</td></tr>
            ) : paged.length === 0 ? (
              <tr><td colSpan={8} style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>{hasFilters ? '没有匹配的记录' : '暂无居家办公记录'}</td></tr>
            ) : (
              paged.map((r) => (
                <tr key={r.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                  <td style={{ ...TD, fontWeight: 500, color: 'var(--primary-color)', cursor: 'pointer' }}
                    onClick={() => onNavigate(`/attendance/home-office/${r.id}`)}>{r.applicantName}</td>
                  <td style={TD}>{r.department}</td>
                  <td style={TD}>{r.startDate}</td>
                  <td style={TD}>{r.endDate}</td>
                  <td style={TD}>{r.location}</td>
                  <td style={TD}>{r.reason}</td>
                  <td style={TD}>{statusBadge(r.status)}</td>
                  <td style={TD}>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      {r.status === '待审批' && (
                        <>
                          <button onClick={() => handleApprove(r.id)} style={btnStyle('var(--success)', 'var(--success)')}>通过</button>
                          <button onClick={() => handleReject(r.id)} style={btnStyle('var(--danger)', 'var(--danger)')}>拒绝</button>
                        </>
                      )}
                      <button onClick={() => openEditModal(r)} style={btnStyle('var(--text-secondary)')}>编辑</button>
                      <button onClick={() => handleDelete(r)} style={btnStyle('var(--danger)', 'var(--danger)')}>删除</button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Pagination */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderTop: '1px solid var(--content-bg)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              共 {filteredTotal} 条{filteredTotal !== total ? ` (筛选前 ${total} 条)` : ''}
            </span>
            <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
              style={{ padding: '4px 8px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, background: 'var(--white)' }}>
              {PAGE_SIZES.map((ps) => <option key={ps} value={ps}>{ps}条/页</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', gap: 4, alignItems: 'center', fontSize: 12 }}>
            <span style={{ color: 'var(--text-muted)', marginRight: 4 }}>第 {page}/{totalPages} 页</span>
            <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} style={pageBtnStyle(page <= 1)}>上一页</button>
            <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} style={pageBtnStyle(page >= totalPages)}>下一页</button>
          </div>
        </div>
      </div>

      {/* Form Modal */}
      <FormModal
        visible={modalVisible}
        title={editingRecord ? '编辑居家办公' : '申请居家办公'}
        onClose={() => setModalVisible(false)}
        fields={formFields}
        form={form}
        setForm={setForm}
        onConfirm={handleSubmit}
        confirmText={editingRecord ? '保存修改' : '提交申请'}
      />
    </div>
  );
}
