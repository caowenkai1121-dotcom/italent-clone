import { useState, useEffect, useMemo } from 'react';
import { attendanceApi, employeeApi } from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';
import './Placeholder.css';

interface Props {
  onNavigate: (path: string) => void;
}

// Status and department constants
const STATUS_OPTIONS = ['全部', '审批中', '进行中', '已通过', '已完成', '已拒绝'];
const DEPARTMENTS = ['技术部', '产品部', '市场部', '运营部', '人事部', '财务部', '行政部'];

// Inline record type -- matches AttendanceRecord fields from the API
interface OutgoingRecord {
  id?: number;
  realName?: string;
  employeeName?: string;
  applicant?: string;
  department?: string;
  departmentName?: string;
  date?: string;
  outDate?: string;
  destination?: string;
  reason?: string;
  status?: string;
  employeeId?: number;
}

export default function AttmanOutgoingPage({ onNavigate }: Props) {
  // ---- state ----
  const [records, setRecords] = useState<OutgoingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [employees, setEmployees] = useState<any[]>([]);

  // Pagination
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // Filters
  const [statusFilter, setStatusFilter] = useState('全部');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [deptFilter, setDeptFilter] = useState('全部');
  const [search, setSearch] = useState('');

  // Form modal
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  // Refresh trigger
  const [refreshTick, setRefreshTick] = useState(0);
  const doRefresh = () => setRefreshTick(t => t + 1);

  useEffect(() => {
    if (!error) return;
    const t = setTimeout(() => setError(null), 5000);
    return () => clearTimeout(t);
  }, [error]);

  useEffect(() => {
    employeeApi.list({ pageSize: '500' }).then(res => setEmployees(res.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    attendanceApi.list({ type: '外出', page: '0', size: '500' })
      .then(res => { setRecords(Array.isArray(res) ? res : (res.data || [])); setLoading(false); })
      .catch(() => { setError('外勤记录加载失败'); setLoading(false); });
  }, [refreshTick]);

  const getName = (r: any) => r.realName || r.employeeName || r.applicant || '-';
  const getDept = (r: any) => r.department || r.departmentName || '-';
  const getDate = (r: any) => r.date || r.outDate || '-';
  const getStatus = (r: any) => r.status || '审批中';

  const filtered = useMemo(() => {
    let result = records;
    if (statusFilter !== '全部') {
      result = result.filter(r => {
        const s = r.status || '';
        if (statusFilter === '审批中' || statusFilter === '进行中') return s === '审批中' || s === '进行中';
        if (statusFilter === '已通过' || statusFilter === '已完成') return s === '已通过' || s === '已完成';
        return s === statusFilter;
      });
    }
    if (dateFrom) result = result.filter(r => getDate(r) >= dateFrom);
    if (dateTo) result = result.filter(r => getDate(r) <= dateTo);
    if (deptFilter !== '全部') result = result.filter(r => getDept(r) === deptFilter);
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(r => getName(r).toLowerCase().includes(q)
        || (r.destination || '').toLowerCase().includes(q)
        || (r.reason || '').toLowerCase().includes(q));
    }
    return result;
  }, [records, statusFilter, dateFrom, dateTo, deptFilter, search]);

  const stats = useMemo(() => {
    const total = records.length;
    const inProgress = records.filter(r => { const s = r.status || ''; return s === '审批中' || s === '进行中'; }).length;
    const completed = records.filter(r => { const s = r.status || ''; return s === '已通过' || s === '已完成'; }).length;
    const now = new Date();
    const thisMonth = records.filter(r => {
      const d = new Date(getDate(r));
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    }).length;
    return { total, inProgress, completed, thisMonth };
  }, [records]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const statusBadge = (s: string) => {
    const m: Record<string, { bg: string; c: string }> = {
      '已通过': { bg: '#e8ffea', c: 'var(--success)' }, '已完成': { bg: '#e8ffea', c: 'var(--success)' },
      '审批中': { bg: '#fff7e6', c: '#fa8c16' }, '进行中': { bg: '#fff7e6', c: '#fa8c16' },
      '已拒绝': { bg: '#fff2f0', c: 'var(--danger)' }, '已撤销': { bg: '#f2f3f5', c: '#86909c' },
    };
    const x = m[s] || { bg: '#f2f3f5', c: '#86909c' };
    return <span className="status-badge" style={{ background: x.bg, color: x.c }}>{s}</span>;
  };

  const formFields: FormField[] = [
    { key: 'employeeName', label: '员工姓名', type: 'text', placeholder: '请输入姓名', required: true },
    { key: 'department', label: '部门', type: 'select', options: DEPARTMENTS, required: true },
    { key: 'date', label: '外勤日期', type: 'date', required: true },
    { key: 'destination', label: '目的地', type: 'text', placeholder: '请输入目的地', required: true },
    { key: 'reason', label: '事由', type: 'textarea', placeholder: '请输入外出事由', required: true },
    { key: 'status', label: '状态', type: 'select', options: ['审批中', '进行中', '已完成', '已拒绝'] },
  ];

  const openAdd = () => {
    setEditingId(null);
    setForm({ employeeName: '', department: '技术部', date: '', destination: '', reason: '', status: '审批中' });
    setShowModal(true);
  };

  const openEdit = (r: any) => {
    setEditingId(r.id || null);
    setForm({ employeeName: getName(r), department: getDept(r), date: getDate(r), destination: r.destination || '', reason: r.reason || '', status: getStatus(r) });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.employeeName || !form.department || !form.date || !form.destination || !form.reason) {
      setError('请填写所有必填字段'); return;
    }
    setSubmitting(true);
    try {
      const payload = { applicant: form.employeeName, realName: form.employeeName, employeeName: form.employeeName, department: form.department, departmentName: form.department, date: form.date, outDate: form.date, destination: form.destination, reason: form.reason, status: form.status || '审批中', type: '外出' };
      if (editingId) { await attendanceApi.update(editingId, payload as any); }
      else { await attendanceApi.create(payload as any); }
      setShowModal(false); setError(null); doRefresh();
    } catch { setError(editingId ? '更新失败' : '提交失败'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('确定要删除此条外勤记录吗？')) return;
    try { await attendanceApi.delete(id); doRefresh(); } catch { setError('删除失败'); }
  };

  const handleApprove = async (id: number) => {
    try { await attendanceApi.update(id, { status: '已通过' } as any); doRefresh(); } catch { setError('审批失败'); }
  };

  const handleReject = async (id: number) => {
    try { await attendanceApi.update(id, { status: '已拒绝' } as any); doRefresh(); } catch { setError('驳回失败'); }
  };

  return (
    <div className="placeholder-page">
      <div className="placeholder-content">
        {error && <div className="error-banner">{error}</div>}

        {/* breadcrumb */}
        <div style={brd}>
          <span style={{ color: 'var(--text-muted)' }}>考勤管理 / </span>
          <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>外勤管理</span>
        </div>

        {/* title + add */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: 'var(--text-primary)' }}>外勤管理</h2>
          <button onClick={openAdd} className="btn-primary">+ 新增外勤</button>
        </div>

        {/* stat cards */}
        <div className="summary-cards">
          <StatCard label="外勤总数" value={stats.total} color="#3370ff" />
          <StatCard label="进行中" value={stats.inProgress} color="#fa8c16" />
          <StatCard label="已完成" value={stats.completed} color="var(--success)" />
          <StatCard label="本月新增" value={stats.thisMonth} color="#722ed1" />
        </div>

        {/* filter bar */}
        <div className="filter-bar">
          <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
            {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s === '全部' ? '全部状态' : s}</option>)}
          </select>
          <input type="date" value={dateFrom} onChange={e => { setDateFrom(e.target.value); setPage(1); }} title="开始日期" />
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>至</span>
          <input type="date" value={dateTo} onChange={e => { setDateTo(e.target.value); setPage(1); }} title="结束日期" />
          <select value={deptFilter} onChange={e => { setDeptFilter(e.target.value); setPage(1); }}>
            <option value="全部">全部部门</option>
            {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          <input type="text" placeholder="搜索姓名/目的地/事由" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} style={{ width: 200 }} />
        </div>

        {/* table */}
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th style={th}>员工姓名</th>
                <th style={th}>部门</th>
                <th style={th}>外勤日期</th>
                <th style={th}>目的地</th>
                <th style={th}>事由</th>
                <th style={th}>状态</th>
                <th style={{ ...th, width: 200 }}>操作</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} style={empty}>加载中...</td></tr>
              ) : error && records.length === 0 ? (
                <tr><td colSpan={7} style={{ ...empty, color: 'var(--danger)' }}>加载失败，请刷新重试</td></tr>
              ) : paged.length === 0 ? (
                <tr><td colSpan={7} style={empty}>暂无外勤记录</td></tr>
              ) : (
                paged.map(r => {
                  const stat = getStatus(r);
                  const isPending = stat === '审批中' || stat === '进行中';
                  return (
                    <tr key={r.id || `${r.date}-${r.employeeName}`}>
                      <td style={td}>
                        <span style={{ color: 'var(--primary-color)', cursor: 'pointer', fontWeight: 500 }}
                          onClick={() => { const eid = (r as any).employeeId || r.id; if (eid) onNavigate('/org/employee/' + eid); }}>
                          {getName(r)}
                        </span>
                      </td>
                      <td style={td}>{getDept(r)}</td>
                      <td style={td}>{getDate(r)}</td>
                      <td style={td}>{r.destination || '-'}</td>
                      <td style={{ ...td, maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.reason || '-'}</td>
                      <td style={td}>{statusBadge(stat)}</td>
                      <td style={td}>
                        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                          <button onClick={() => openEdit(r)} style={btnEdit}>编辑</button>
                          {isPending && <>
                            <button onClick={() => handleApprove(r.id!)} style={btnApprove}>通过</button>
                            <button onClick={() => handleReject(r.id!)} style={btnReject}>驳回</button>
                          </>}
                          <button onClick={() => handleDelete(r.id!)} style={btnDelete}>删除</button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>

          {/* pagination */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderTop: '1px solid var(--content-bg)' }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共 {filtered.length} 条</span>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 12 }}>
              <select style={sel} value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }}>
                <option value={10}>10条/页</option><option value={20}>20条/页</option><option value={50}>50条/页</option>
              </select>
              <span style={{ color: 'var(--text-muted)' }}>{page} / {totalPages}</span>
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} style={pgBtn}>&lsaquo;</button>
              <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} style={pgBtn}>&rsaquo;</button>
            </div>
          </div>
        </div>
      </div>

      {/* CRUD FormModal */}
      <FormModal
        visible={showModal}
        title={editingId ? '编辑外勤记录' : '新增外勤记录'}
        fields={formFields}
        form={form}
        setForm={setForm}
        onClose={() => setShowModal(false)}
        onConfirm={handleSave}
        confirmText={submitting ? '保存中...' : '保存'}
      />
    </div>
  );
}

const StatCard = ({ label, value, color }: { label: string; value: number; color: string }) => (
  <div className="summary-card">
    <div className="summary-card-value" style={{ color }}>{value}</div>
    <div className="summary-card-label">{label}</div>
  </div>
);

const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12, background: 'var(--bg-subtle)' };
const td: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' };
const empty: React.CSSProperties = { textAlign: 'center', padding: 48, color: 'var(--text-muted)', fontSize: 13 };
const brd: React.CSSProperties = { fontSize: 12, marginBottom: 12, display: 'flex', alignItems: 'center' };
const pgBtn: React.CSSProperties = { width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 14, color: 'var(--text-primary)' };
const sel: React.CSSProperties = { padding: '4px 8px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, background: 'var(--white)' };
const btnEdit: React.CSSProperties = { padding: '3px 10px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 11, color: 'var(--text-primary)', whiteSpace: 'nowrap' };
const btnApprove: React.CSSProperties = { padding: '3px 10px', border: '1px solid var(--success)', borderRadius: 4, background: '#e8ffea', cursor: 'pointer', fontSize: 11, color: 'var(--success)', whiteSpace: 'nowrap' };
const btnReject: React.CSSProperties = { padding: '3px 10px', border: '1px solid var(--danger)', borderRadius: 4, background: '#fff2f0', cursor: 'pointer', fontSize: 11, color: 'var(--danger)', whiteSpace: 'nowrap' };
const btnDelete: React.CSSProperties = { padding: '3px 10px', border: '1px solid var(--danger)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 11, color: 'var(--danger)', whiteSpace: 'nowrap' };
