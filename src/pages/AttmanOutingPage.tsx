import { useState, useEffect, useCallback, useMemo } from 'react';
import { request } from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';

interface Props { onNavigate: (path: string) => void; }

interface OutingRecord {
  id: number; employeeId: number; applicant: string; department: string;
  outingDate: string; timeSlot: string; destination: string; reason: string; status: string;
}

const STATUS_TABS = ['全部', '待审批', '已通过', '已拒绝'] as const;
const PAGE_SIZES = [10, 20, 50] as const;
type StatusFilter = (typeof STATUS_TABS)[number];

const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12 };
const td: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' };

function pageBtn(disabled: boolean): React.CSSProperties {
  return {
    padding: '4px 10px', border: '1px solid var(--border-color)', borderRadius: 4,
    background: disabled ? 'var(--content-bg)' : '#fff',
    cursor: disabled ? 'not-allowed' : 'pointer', fontSize: 12,
    color: disabled ? 'var(--text-muted)' : 'var(--text-primary)', opacity: disabled ? 0.5 : 1,
  };
}

const EMPTY_FORM: Record<string, string> = { applicant: '', department: '', outingDate: '', timeSlot: '上午', destination: '', reason: '' };

const FORM_FIELDS: FormField[] = [
  { key: 'applicant', label: '申请人', type: 'text', required: true },
  { key: 'department', label: '部门', type: 'text' },
  { key: 'outingDate', label: '公出日期', type: 'date', required: true },
  { key: 'timeSlot', label: '时间段', type: 'select', options: ['上午', '下午', '全天'] },
  { key: 'destination', label: '目的地', type: 'text', required: true },
  { key: 'reason', label: '事由', type: 'textarea' },
];

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  '已通过': { bg: '#e8ffea', text: '#00b42a' },
  '已拒绝': { bg: '#fff2f0', text: '#f53f3f' },
  '待审批': { bg: '#fff7e6', text: '#ff7d00' },
};

const TIME_SLOT_ITEMS = [
  { slot: '上午', color: '#3370ff' },
  { slot: '下午', color: '#ff7d00' },
  { slot: '全天', color: '#00b42a' },
] as const;

export default function AttmanOutingPage({ onNavigate }: Props) {
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<OutingRecord[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('全部');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [deptSearch, setDeptSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(20);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalForm, setModalForm] = useState<Record<string, string>>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); }
  }, [error]);

  const load = useCallback(() => {
    setLoading(true);
    request<{ data: OutingRecord[] }>('/attendance/outings')
      .then(res => { setRecords(res.data || []); setLoading(false); })
      .catch(() => { setError('公出记录加载失败'); setLoading(false); });
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setPage(1); }, [statusFilter, dateRange, deptSearch, pageSize]);

  const filtered = useMemo(() => {
    return records.filter(r => {
      if (statusFilter !== '全部' && r.status !== statusFilter) return false;
      if (dateRange.start && r.outingDate < dateRange.start) return false;
      if (dateRange.end && r.outingDate > dateRange.end) return false;
      if (deptSearch && !r.department.toLowerCase().includes(deptSearch.toLowerCase())) return false;
      return true;
    });
  }, [records, statusFilter, dateRange, deptSearch]);

  const stats = useMemo(() => {
    const now = new Date();
    const m = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    return {
      total: records.length,
      monthCount: records.filter(r => r.outingDate.startsWith(m)).length,
      pending: records.filter(r => r.status === '待审批').length,
      approved: records.filter(r => r.status === '已通过').length,
    };
  }, [records]);

  const timeSlotDist = useMemo(() => {
    const morning = records.filter(r => r.timeSlot === '上午').length;
    const afternoon = records.filter(r => r.timeSlot === '下午').length;
    const fullDay = records.filter(r => r.timeSlot === '全天').length;
    const total = records.length || 1;
    return { morning, afternoon, fullDay, morningPct: morning / total, afternoonPct: afternoon / total, fullDayPct: fullDay / total };
  }, [records]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = useMemo(() => filtered.slice((safePage - 1) * pageSize, safePage * pageSize), [filtered, safePage, pageSize]);

  const hasActiveFilters = statusFilter !== '全部' || dateRange.start !== '' || dateRange.end !== '' || deptSearch !== '';

  const clearFilters = () => { setStatusFilter('全部'); setDateRange({ start: '', end: '' }); setDeptSearch(''); };

  const openCreate = () => { setEditingId(null); setModalForm({ ...EMPTY_FORM }); setModalVisible(true); };

  const openEdit = (r: OutingRecord) => {
    setEditingId(r.id);
    setModalForm({ applicant: r.applicant, department: r.department, outingDate: r.outingDate, timeSlot: r.timeSlot, destination: r.destination, reason: r.reason });
    setModalVisible(true);
  };

  const handleConfirm = async () => {
    if (submitting) return;
    if (!modalForm.applicant.trim() || !modalForm.outingDate || !modalForm.destination.trim()) { setError('请填写必填项'); return; }
    setSubmitting(true);
    try {
      const body = JSON.stringify({ ...modalForm, status: editingId !== null ? undefined : '待审批' });
      if (editingId !== null) {
        await request(`/attendance/outings/${editingId}`, { method: 'PUT', body });
      } else {
        await request('/attendance/outings', { method: 'POST', body: JSON.stringify({ ...modalForm, status: '待审批' }) });
      }
      setModalVisible(false); load();
    } catch { setError(editingId !== null ? '更新失败' : '提交失败'); }
    finally { setSubmitting(false); }
  };

  const handleApprove = async (id: number) => {
    try { await request(`/attendance/outings/${id}`, { method: 'PUT', body: JSON.stringify({ status: '已通过' }) }); load(); }
    catch { setError('审批操作失败'); }
  };

  const handleReject = async (id: number) => {
    try { await request(`/attendance/outings/${id}`, { method: 'PUT', body: JSON.stringify({ status: '已拒绝' }) }); load(); }
    catch { setError('拒绝操作失败'); }
  };

  const handleDelete = async (id: number) => {
    if (deletingId === id) {
      try { await request(`/attendance/outings/${id}`, { method: 'DELETE' }); setDeletingId(null); load(); }
      catch { setError('删除失败'); }
    } else { setDeletingId(id); }
  };

  const renderStatusBadge = (status: string) => {
    const c = STATUS_COLORS[status] || { bg: 'var(--bg-subtle)', text: 'var(--text-secondary)' };
    return <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 4, background: c.bg, color: c.text, fontSize: 12, fontWeight: 500 }}>{status}</span>;
  };

  const statCards = [
    { label: '公出总人次', value: stats.total, color: '#3370ff' },
    { label: '本月公出', value: stats.monthCount, color: '#00b42a' },
    { label: '待审批', value: stats.pending, color: '#ff7d00' },
    { label: '已通过', value: stats.approved, color: '#722ed1' },
  ];

  return (
    <div style={{ padding: '20px 24px', minHeight: '100%' }}>
      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>考勤管理 / 公出管理</div>
      <h2 style={{ margin: '0 0 16px', fontSize: 18, fontWeight: 600 }}>公出管理</h2>

      {error && <div style={{ marginBottom: 12, padding: '8px 14px', background: '#fff2f0', border: '1px solid #ffccc7', borderRadius: 6, color: '#f53f3f', fontSize: 12 }}>{error}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {statCards.map(c => (
          <div key={c.label} style={{ background: 'var(--white)', borderRadius: 8, padding: '14px 16px', border: '1px solid var(--content-bg)', textAlign: 'center' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{c.label}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: c.color }}>{c.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 16, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 0, border: '1px solid var(--border-color)', borderRadius: 4, overflow: 'hidden' }}>
          {STATUS_TABS.map((tab, idx) => (
            <button key={tab} onClick={() => setStatusFilter(tab)}
              style={{ padding: '6px 14px', border: 'none', borderRight: idx < STATUS_TABS.length - 1 ? '1px solid var(--border-color)' : 'none', background: statusFilter === tab ? 'var(--primary-color)' : 'var(--white)', color: statusFilter === tab ? '#fff' : 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>
              {tab}
            </button>
          ))}
        </div>
        <input type="date" value={dateRange.start} onChange={e => setDateRange(p => ({ ...p, start: e.target.value }))}
          style={{ padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, outline: 'none' }} aria-label="开始日期" />
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>至</span>
        <input type="date" value={dateRange.end} onChange={e => setDateRange(p => ({ ...p, end: e.target.value }))}
          style={{ padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, outline: 'none' }} aria-label="结束日期" />
        <input placeholder="部门搜索" value={deptSearch} onChange={e => setDeptSearch(e.target.value)}
          style={{ padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, width: 160, outline: 'none' }} />
        {hasActiveFilters && (
          <button onClick={clearFilters} style={{ padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 12, color: 'var(--text-secondary)' }}>清除筛选</button>
        )}
        <div style={{ flex: 1 }} />
        <button onClick={openCreate} style={{ padding: '7px 16px', background: 'var(--primary-color)', color: '#fff', border: 'none', borderRadius: 4, fontSize: 12, cursor: 'pointer' }}>+ 新建公出</button>
      </div>

      {records.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
          {TIME_SLOT_ITEMS.map(item => {
            const count = item.slot === '上午' ? timeSlotDist.morning : item.slot === '下午' ? timeSlotDist.afternoon : timeSlotDist.fullDay;
            const pct = item.slot === '上午' ? timeSlotDist.morningPct : item.slot === '下午' ? timeSlotDist.afternoonPct : timeSlotDist.fullDayPct;
            return (
              <div key={item.slot} style={{ background: 'var(--white)', borderRadius: 8, padding: '12px 16px', border: '1px solid var(--content-bg)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{item.slot}</span>
                  <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-primary)' }}>{count} 次</span>
                </div>
                <div style={{ height: 6, background: 'var(--content-bg)', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${Math.round(pct * 100)}%`, background: item.color, borderRadius: 3 }} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
        <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--content-bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 14, fontWeight: 500 }}>公出记录</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共 {filtered.length} 条</span>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 12 }}>加载中...</div>
        ) : paged.length > 0 ? (
          <>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--bg-subtle)' }}>
                  <th style={th}>申请人</th><th style={th}>部门</th><th style={th}>公出日期</th><th style={th}>时间段</th><th style={th}>目的地</th><th style={th}>事由</th><th style={th}>状态</th><th style={{ ...th, textAlign: 'center' }}>操作</th>
                </tr>
              </thead>
              <tbody>
                {paged.map(r => (
                  <tr key={r.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                    <td style={{ ...td, fontWeight: 500, color: 'var(--primary-color)', cursor: 'pointer' }} onClick={() => onNavigate(`/org/employee/${r.employeeId}`)}>{r.applicant}</td>
                    <td style={td}>{r.department}</td>
                    <td style={td}>{r.outingDate}</td>
                    <td style={td}>{r.timeSlot}</td>
                    <td style={td}>{r.destination}</td>
                    <td style={{ ...td, maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.reason}</td>
                    <td style={td}>{renderStatusBadge(r.status)}</td>
                    <td style={{ ...td, textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: 4, justifyContent: 'center' }}>
                        <button onClick={() => openEdit(r)} style={{ padding: '2px 8px', border: '1px solid var(--border-color)', borderRadius: 3, background: 'var(--white)', cursor: 'pointer', fontSize: 11, color: 'var(--text-secondary)' }}>编辑</button>
                        {r.status === '待审批' && (
                          <>
                            <button onClick={() => handleApprove(r.id)} style={{ padding: '2px 8px', border: '1px solid #00b42a', borderRadius: 3, background: '#e8ffea', cursor: 'pointer', fontSize: 11, color: '#00b42a' }}>通过</button>
                            <button onClick={() => handleReject(r.id)} style={{ padding: '2px 8px', border: '1px solid #ffccc7', borderRadius: 3, background: '#fff2f0', cursor: 'pointer', fontSize: 11, color: '#f53f3f' }}>拒绝</button>
                          </>
                        )}
                        <button onClick={() => handleDelete(r.id)}
                          style={{ padding: '2px 8px', border: '1px solid var(--border-color)', borderRadius: 3, background: deletingId === r.id ? '#fff2f0' : 'var(--white)', cursor: 'pointer', fontSize: 11, color: deletingId === r.id ? '#f53f3f' : 'var(--text-muted)' }}>
                          {deletingId === r.id ? '确认删除' : '删除'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 20px', borderTop: '1px solid var(--content-bg)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共 {filtered.length} 条</span>
                <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }}
                  style={{ padding: '3px 6px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, background: 'var(--white)', outline: 'none' }}>
                  {PAGE_SIZES.map(s => <option key={s} value={s}>{s} 条/页</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>第 {safePage}/{totalPages} 页</span>
                <button disabled={safePage <= 1} onClick={() => setPage(p => p - 1)} style={pageBtn(safePage <= 1)}>上一页</button>
                <button disabled={safePage >= totalPages} onClick={() => setPage(p => p + 1)} style={pageBtn(safePage >= totalPages)}>下一页</button>
              </div>
            </div>
          </>
        ) : (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 12 }}>暂无公出记录</div>
        )}
      </div>

      <FormModal
        visible={modalVisible}
        title={editingId !== null ? '编辑公出' : '新建公出'}
        onClose={() => setModalVisible(false)}
        fields={FORM_FIELDS}
        form={modalForm}
        setForm={setModalForm}
        onConfirm={handleConfirm}
        confirmText={submitting ? '提交中...' : editingId !== null ? '保存' : '提交申请'}
      />
    </div>
  );
}
