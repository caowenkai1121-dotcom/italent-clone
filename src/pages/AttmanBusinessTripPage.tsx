import { useState, useEffect } from 'react';
import { businessTripApi, employeeApi, type BusinessTrip } from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';

interface Props {
  onNavigate: (path: string) => void;
}

export default function AttmanBusinessTripPage({ onNavigate }: Props) {
  const [records, setRecords] = useState<BusinessTrip[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<Record<string, string>>({});
  const [employees, setEmployees] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);
  useEffect(() => { employeeApi.list({ pageSize: '500' }).then(res => setEmployees(res.data || [])).catch(() => {}); }, []);

  useEffect(() => {
    setLoading(true);
    const params: Record<string, string> = { page: String(page), pageSize: String(pageSize) };
    if (statusFilter) params.status = statusFilter;
    if (search) params.search = search;
    businessTripApi.list(params).then(res => {
      setRecords(res.data);
      setTotal(res.total);
      setLoading(false);
    }).catch(() => { setError('出差数据加载失败'); setLoading(false); });
  }, [page, pageSize, statusFilter, search, refreshTick]);

  const statusBadge = (s: string) => {
    const map: Record<string, { bg: string; color: string }> = {
      '待审批': { bg: '#fff7e6', color: '#fa8c16' },
      '已通过': { bg: '#e8ffea', color: 'var(--success)' },
      '已拒绝': { bg: '#fff2f0', color: 'var(--danger)' },
    };
    const m = map[s] || { bg: 'var(--content-bg)', color: 'var(--text-muted)' };
    return <span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 11, background: m.bg, color: m.color }}>{s}</span>;
  };

  const handleSave = async () => {
    if (!form.employeeId || !form.destination || !form.startDate) return;
    try {
      await businessTripApi.create({
        employeeId: Number(form.employeeId),
        destination: form.destination,
        startDate: form.startDate,
        endDate: form.endDate || form.startDate,
        days: Number(form.days) || 1,
        purpose: form.purpose || '',
        applicantName: employees.find(e => String(e.id) === form.employeeId)?.realName || '',
        departmentName: employees.find(e => String(e.id) === form.employeeId)?.department || '',
      });
      setShowModal(false);
      setForm({});
      setRefreshTick(t => t + 1);
    } catch { setError('创建出差申请失败'); }
  };

  const handleApprove = async (id: number) => {
    try { await businessTripApi.update(id, { status: '已通过' }); setRefreshTick(t => t + 1); }
    catch { setError('审批失败'); }
  };
  const handleReject = async (id: number) => {
    try { await businessTripApi.update(id, { status: '已拒绝' }); setRefreshTick(t => t + 1); }
    catch { setError('拒绝失败'); }
  };
  const handleDelete = async (id: number) => {
    if (!confirm('确认删除？')) return;
    try { await businessTripApi.delete(id); setRefreshTick(t => t + 1); }
    catch { setError('删除失败'); }
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div style={{ padding: 16, backgroundColor: 'var(--bg-hover)', minHeight: '100%', fontSize: 13 }}>
      {error && <div className="error-banner">{error}</div>}

      {/* Summary Cards */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
        {[
          { label: '待审批', value: records.filter(r => r.status === '待审批').length, color: '#fa8c16' },
          { label: '总出差记录', value: total, color: 'var(--primary-color)' },
          { label: '已通过', value: records.filter(r => r.status === '已通过').length, color: 'var(--success)' },
          { label: '总出差天数', value: records.filter(r => r.status === '已通过').reduce((a, r) => a + r.days, 0) + '天', color: '#722ed1' },
        ].map((c, i) => (
          <div key={i} style={{ flex: 1, background: 'var(--white)', borderRadius: 6, padding: '16px 20px' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{c.label}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: c.color }}>{c.value}</div>
          </div>
        ))}
      </div>

      {/* Filter Bar */}
      <div style={{ background: 'var(--white)', borderRadius: 6, padding: '12px 16px', marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>出差管理</span>
          <input type="text" placeholder="搜索申请人/目的地" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            style={filterInputStyle} />
          <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} style={filterSelectStyle}>
            <option value="">全部状态</option>
            <option value="待审批">待审批</option>
            <option value="已通过">已通过</option>
            <option value="已拒绝">已拒绝</option>
          </select>
        </div>
        <button style={btnPrimaryStyle} onClick={() => { setForm({}); setShowModal(true); }}>+ 申请出差</button>
      </div>

      {/* Data Table */}
      <div style={{ background: 'var(--white)', borderRadius: 6, overflow: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, minWidth: 1000 }}>
          <thead>
            <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
              <th style={thStyle}>申请人</th>
              <th style={thStyle}>部门</th>
              <th style={thStyle}>目的地</th>
              <th style={thStyle}>开始日期</th>
              <th style={thStyle}>结束日期</th>
              <th style={thStyle}>天数</th>
              <th style={thStyle}>事由</th>
              <th style={thStyle}>状态</th>
              <th style={thStyle}>操作</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={9} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>加载中...</td></tr>
            ) : records.length === 0 ? (
              <tr><td colSpan={9} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>暂无出差记录</td></tr>
            ) : (
              records.map(r => (
                <tr key={r.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                  <td style={{ ...tdStyle, fontWeight: 500, color: 'var(--primary-color)', cursor: 'pointer' }}
                    onClick={() => onNavigate('/org/employee/' + r.employeeId)}>{r.applicantName}</td>
                  <td style={tdStyle}>{r.departmentName}</td>
                  <td style={tdStyle}>{r.destination}</td>
                  <td style={tdStyle}>{r.startDate}</td>
                  <td style={tdStyle}>{r.endDate}</td>
                  <td style={tdStyle}>{r.days}天</td>
                  <td style={tdStyle}>{r.purpose}</td>
                  <td style={tdStyle}>{statusBadge(r.status)}</td>
                  <td style={tdStyle}>
                    {r.status === '待审批' ? (<>
                      <button style={{ ...linkStyle, color: 'var(--success)' }} onClick={() => handleApprove(r.id)}>通过</button>
                      <span style={{ color: 'var(--border-color)', margin: '0 4px' }}>|</span>
                      <button style={{ ...linkStyle, color: 'var(--danger)' }} onClick={() => handleReject(r.id)}>拒绝</button>
                    </>) : (
                      <button style={linkStyle} onClick={() => onNavigate('/org/employee/' + r.employeeId)}>查看</button>
                    )}
                    <span style={{ color: 'var(--border-color)', margin: '0 4px' }}>|</span>
                    <button style={{ ...linkStyle, color: 'var(--danger)' }} onClick={() => handleDelete(r.id)}>删除</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderTop: '1px solid var(--content-bg)' }}>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共{total}条</span>
          <div style={{ display: 'flex', gap: 4, alignItems: 'center', fontSize: 12 }}>
            <select style={{ padding: '4px 8px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12 }} value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }}>
              <option value={20}>20条/页</option><option value={50}>50条/页</option>
            </select>
            <span style={{ color: 'var(--text-muted)' }}>{page}/{totalPages}</span>
            <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} style={pageBtnStyle}>&lt;</button>
            <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} style={pageBtnStyle}>&gt;</button>
          </div>
        </div>
      </div>

      <FormModal visible={showModal} title="申请出差" fields={[
        { key: 'employeeId', label: '申请人', type: 'select', required: true, options: employees.map(e => ({ label: `${e.realName} (${e.nickname || e.id})`, value: String(e.id) })) },
        { key: 'destination', label: '目的地', required: true, placeholder: '目的地' },
        { key: 'startDate', label: '开始日期', type: 'date', required: true },
        { key: 'endDate', label: '结束日期', type: 'date' },
        { key: 'days', label: '天数', placeholder: '1' },
        { key: 'purpose', label: '出差事由', placeholder: '出差事由' },
      ] as FormField[]} form={form} setForm={setForm}
        onClose={() => setShowModal(false)}
        onConfirm={handleSave}
        confirmText="提交申请"
      />
    </div>
  );
}

const thStyle: React.CSSProperties = { padding: '8px 10px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12 };
const tdStyle: React.CSSProperties = { padding: '8px 10px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' };
const btnPrimaryStyle: React.CSSProperties = { padding: '5px 14px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 };
const linkStyle: React.CSSProperties = { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: 0 };
const pageBtnStyle: React.CSSProperties = { padding: '3px 10px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 12 };
const filterInputStyle: React.CSSProperties = { border: '1px solid var(--border-color)', borderRadius: 4, padding: '5px 10px', fontSize: 12, width: 200 };
const filterSelectStyle: React.CSSProperties = { border: '1px solid var(--border-color)', borderRadius: 4, padding: '5px 10px', fontSize: 12, color: 'var(--text-primary)' };
