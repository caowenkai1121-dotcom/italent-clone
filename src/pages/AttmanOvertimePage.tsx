import { useState, useEffect, useMemo } from 'react';
import { overtimeApi, employeeApi, type OvertimeRecord } from '../api/client';

interface Props { onNavigate: (path: string) => void; }

const TABS = [
  { key: 'records', label: '加班记录' },
  { key: 'apply', label: '加班申请' },
  { key: 'stats', label: '加班统计' },
];

const STATUS_OPTIONS = [
  { value: '', label: '全部状态' }, { value: '待审批', label: '待审批' },
  { value: '已通过', label: '已通过' }, { value: '已拒绝', label: '已拒绝' },
];

const TYPE_OPTIONS = [
  { value: '', label: '全部类型' }, { value: '工作日加班', label: '工作日加班' },
  { value: '休息日加班', label: '休息日加班' }, { value: '节假日加班', label: '节假日加班' },
];

const TYPE_COLORS: Record<string, string> = { '工作日加班': '#3370ff', '休息日加班': '#f7ba1e', '节假日加班': '#ff7d00' };

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  '待审批': { bg: '#fff7e6', text: '#fa8c16' },
  '已通过': { bg: '#e8ffea', text: 'var(--success)' },
  '已拒绝': { bg: '#fff2f0', text: 'var(--danger)' },
};

const emptyForm = { employeeId: '', overtimeDate: '', startTime: '18:00', endTime: '21:00', hours: '3', overtimeType: '工作日加班', reason: '' };

const cardStyle: React.CSSProperties = { flex: 1, background: 'var(--white)', borderRadius: 6, padding: '16px 20px' };
const chartCardStyle: React.CSSProperties = { background: 'var(--white)', borderRadius: 6, padding: '20px 24px' };
const sectionTitle: React.CSSProperties = { fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 16px 0', paddingBottom: 10, borderBottom: '1px solid var(--content-bg)' };
const thStyle: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12 };
const tdStyle: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' };
const inputBase: React.CSSProperties = { padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, color: 'var(--text-primary)', background: 'var(--white)' };
const filterInput: React.CSSProperties = { border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 10px', fontSize: 12, color: 'var(--text-primary)', background: 'var(--white)' };
const emptyCell: React.CSSProperties = { textAlign: 'center', padding: 48, color: 'var(--text-muted)', fontSize: 13 };
const noData: React.CSSProperties = { textAlign: 'center', padding: 30, color: 'var(--text-muted)', fontSize: 13 };
const linkBtn: React.CSSProperties = { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: 0 };
const pageBtn: React.CSSProperties = { padding: '4px 10px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 12 };
const chartLabel: React.CSSProperties = { fontSize: 12, color: 'var(--text-muted)', minWidth: 70, whiteSpace: 'nowrap' };
const chartValue: React.CSSProperties = { fontSize: 12, color: 'var(--text-secondary)', minWidth: 50, textAlign: 'right', fontWeight: 500 };

export default function AttmanOvertimePage({ onNavigate }: Props) {
  const [activeTab, setActiveTab] = useState('records');
  const [records, setRecords] = useState<OvertimeRecord[]>([]);
  const [allRecords, setAllRecords] = useState<OvertimeRecord[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ ...emptyForm });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);
  useEffect(() => { if (success) { const t = setTimeout(() => setSuccess(null), 3000); return () => clearTimeout(t); } }, [success]);

  useEffect(() => {
    employeeApi.list({ pageSize: '500' }).then(res => {
      setEmployees(res.data || []);
      setDepartments([...new Set((res.data || []).map((e: any) => e.department).filter(Boolean))] as string[]);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (activeTab !== 'records') return;
    setLoading(true);
    const p: Record<string, string> = { page: String(page), pageSize: String(pageSize) };
    if (statusFilter) p.status = statusFilter;
    if (typeFilter) p.overtimeType = typeFilter;
    if (search) p.search = search;
    overtimeApi.list(p).then(res => { setRecords(res.data); setTotal(res.total); setLoading(false); })
      .catch(() => { setError('加班数据加载失败'); setLoading(false); });
  }, [activeTab, page, pageSize, statusFilter, typeFilter, search, refreshTick]);

  useEffect(() => {
    if (activeTab !== 'stats') return;
    overtimeApi.list({ pageSize: '5000' }).then(res => setAllRecords(res.data || [])).catch(() => {});
  }, [activeTab, refreshTick]);

  const stats = useMemo(() => {
    const now = new Date(); const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const month = allRecords.filter(r => (r.overtimeDate || '').startsWith(ym));
    const hours = month.reduce((s, r) => s + (r.hours || 0), 0);
    const people = new Set(month.map(r => r.employeeId)).size;
    const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const pending = allRecords.filter(r => r.status === '待审批').length;
    return { totalHours: hours, people, avgDaily: days > 0 ? hours / days : 0, pending };
  }, [allRecords]);

  const monthlyTrend = useMemo(() => {
    const map: Record<string, number> = {};
    allRecords.forEach(r => { const m = (r.overtimeDate || '').slice(0, 7); if (m) map[m] = (map[m] || 0) + (r.hours || 0); });
    return Object.entries(map).sort(([a], [b]) => a.localeCompare(b)).slice(-12);
  }, [allRecords]);
  const maxM = Math.max(1, ...monthlyTrend.map(([, v]) => v));

  const deptRanking = useMemo(() => {
    const map: Record<string, number> = {};
    allRecords.forEach(r => { const d = r.departmentName || '未知部门'; map[d] = (map[d] || 0) + (r.hours || 0); });
    return Object.entries(map).sort(([, a], [, b]) => b - a).slice(0, 8);
  }, [allRecords]);
  const maxD = Math.max(1, ...deptRanking.map(([, v]) => v));

  const typeDist = useMemo(() => {
    const map: Record<string, number> = {};
    allRecords.forEach(r => { const t = r.overtimeType || '其他'; map[t] = (map[t] || 0) + 1; });
    const tot = Object.values(map).reduce((s, v) => s + v, 0);
    return Object.entries(map).sort(([, a], [, b]) => b - a).map(([k, v]) => ({ type: k, count: v, pct: tot > 0 ? Math.round(v / tot * 100) : 0 }));
  }, [allRecords]);

  const filtered = useMemo(() => {
    let r = records;
    if (dateFrom) r = r.filter(x => (x.overtimeDate || '') >= dateFrom);
    if (dateTo) r = r.filter(x => (x.overtimeDate || '') <= dateTo);
    if (deptFilter) r = r.filter(x => (x.departmentName || '') === deptFilter);
    return r;
  }, [records, dateFrom, dateTo, deptFilter]);

  const statusBadge = (s: string) => {
    const c = STATUS_COLORS[s] || { bg: 'var(--content-bg)', text: 'var(--text-muted)' };
    return <span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 11, background: c.bg, color: c.text, whiteSpace: 'nowrap' }}>{s}</span>;
  };
  const typeBadge = (t: string) => {
    const c = TYPE_COLORS[t] || 'var(--text-muted)';
    return <span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 11, background: c + '18', color: c, whiteSpace: 'nowrap', fontWeight: 500 }}>{t}</span>;
  };

  const approve = async (id: number) => {
    try { await overtimeApi.update(id, { status: '已通过' }); setRefreshTick(t => t + 1); setSuccess('已通过审批'); }
    catch { setError('审批失败'); }
  };
  const reject = async (id: number) => {
    try { await overtimeApi.update(id, { status: '已拒绝' }); setRefreshTick(t => t + 1); setSuccess('已拒绝'); }
    catch { setError('拒绝失败'); }
  };
  const del = async (id: number) => {
    if (!confirm('确认删除？')) return;
    try { await overtimeApi.delete(id); setRefreshTick(t => t + 1); setSuccess('已删除'); }
    catch { setError('删除失败'); }
  };

  const validateForm = (): boolean => {
    const e: Record<string, string> = {};
    if (!form.employeeId) e.employeeId = '请选择申请人';
    if (!form.overtimeDate) e.overtimeDate = '请选择加班日期';
    if (!form.startTime) e.startTime = '请填写开始时间';
    if (!form.endTime) e.endTime = '请填写结束时间';
    setFormErrors(e); return Object.keys(e).length === 0;
  };

  const submitApply = async () => {
    if (!validateForm()) return;
    setSubmitting(true);
    try {
      const emp = employees.find(x => String(x.id) === form.employeeId);
      await overtimeApi.create({
        employeeId: Number(form.employeeId), overtimeDate: form.overtimeDate,
        startTime: form.startTime, endTime: form.endTime, hours: Number(form.hours) || 3,
        overtimeType: form.overtimeType, reason: form.reason || '',
        applicantName: emp?.realName || '', departmentName: emp?.department || '',
      });
      setForm({ ...emptyForm }); setFormErrors({});
      setSuccess('加班申请已提交'); setRefreshTick(t => t + 1);
    } catch { setError('创建加班申请失败'); } finally { setSubmitting(false); }
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const sel = (value: string, onChange: (v: string) => void, opts: { value: string; label: string }[]) => (
    <select value={value} onChange={e => onChange(e.target.value)} style={filterInput}>
      {opts.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );

  const cardData = [
    { label: '加班总时长(本月)', value: `${stats.totalHours.toFixed(1)}h`, color: 'var(--primary-color)' },
    { label: '加班人次', value: `${stats.people}人`, color: '#3370ff' },
    { label: '日均加班', value: `${stats.avgDaily.toFixed(1)}h`, color: '#00b42a' },
    { label: '待审批', value: `${stats.pending}条`, color: '#fa8c16' },
  ];

  return (
    <div style={{ padding: 16, backgroundColor: 'var(--bg-hover)', minHeight: '100%', fontSize: 13 }}>
      {error && <div className="error-banner">{error}</div>}
      {success && <div className="success-banner">{success}</div>}

      {/* Breadcrumb */}
      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
        <span style={{ color: 'var(--text-muted)', cursor: 'pointer' }} onClick={() => onNavigate('/attendance')}>考勤管理</span>
        <span style={{ margin: '0 6px', color: 'var(--text-muted)' }}>/</span>
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>加班管理</span>
      </div>

      {/* Page title */}
      <h2 style={{ fontSize: 20, fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 16px 0' }}>加班管理</h2>

      {/* Stat cards */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
        {cardData.map((c, i) => (
          <div key={i} style={cardStyle}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{c.label}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: c.color }}>{c.value}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', borderBottom: '2px solid var(--content-bg)', marginBottom: 12 }}>
        {TABS.map(t => {
          const act = activeTab === t.key;
          return (
            <button key={t.key} onClick={() => { setActiveTab(t.key); setError(null); if (t.key === 'records') { setPage(1); setPageSize(20); } }}
              style={{ padding: '10px 20px', fontSize: 13, background: 'none', border: 'none', cursor: 'pointer',
                borderBottom: act ? '2px solid var(--primary-color)' : '2px solid transparent',
                color: act ? 'var(--primary-color)' : 'var(--text-muted)', fontWeight: act ? 500 : 400 }}>
              {t.label}
            </button>
          );
        })}
      </div>

      {/* RECORDS TAB */}
      {activeTab === 'records' && (<>
        <div style={{ background: 'var(--white)', borderRadius: 6, padding: '12px 16px', marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <input type="text" placeholder="搜索申请人/部门" value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }} style={{ ...filterInput, width: 170 }} />
            {sel(statusFilter, v => { setStatusFilter(v); setPage(1); }, STATUS_OPTIONS)}
            {sel(typeFilter, v => { setTypeFilter(v); setPage(1); }, TYPE_OPTIONS)}
            <select value={deptFilter} onChange={e => { setDeptFilter(e.target.value); setPage(1); }} style={filterInput}>
              <option value="">全部部门</option>
              {departments.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <input type="date" value={dateFrom} onChange={e => { setDateFrom(e.target.value); setPage(1); }}
              style={{ ...filterInput, width: 130 }} title="开始日期" />
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>至</span>
            <input type="date" value={dateTo} onChange={e => { setDateTo(e.target.value); setPage(1); }}
              style={{ ...filterInput, width: 130 }} title="结束日期" />
          </div>
          <button style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12, whiteSpace: 'nowrap' }}
            onClick={() => setActiveTab('apply')}>+ 申请加班</button>
        </div>

        <div style={{ background: 'var(--white)', borderRadius: 6, overflow: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, minWidth: 1050 }}>
            <thead>
              <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                <th style={thStyle}>员工姓名</th><th style={thStyle}>部门</th><th style={thStyle}>加班日期</th>
                <th style={thStyle}>开始时间</th><th style={thStyle}>结束时间</th><th style={thStyle}>加班时长</th>
                <th style={thStyle}>加班类型</th><th style={thStyle}>状态</th><th style={{ ...thStyle, minWidth: 180 }}>操作</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={9} style={emptyCell}>加载中...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={9} style={emptyCell}>暂无加班记录</td></tr>
              ) : filtered.map(r => (
                <tr key={r.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                  <td style={{ ...tdStyle, fontWeight: 500, color: 'var(--primary-color)', cursor: 'pointer' }}
                    onClick={() => onNavigate('/org/employee/' + r.employeeId)}>{r.applicantName}</td>
                  <td style={tdStyle}>{r.departmentName || '-'}</td>
                  <td style={tdStyle}>{r.overtimeDate || '-'}</td>
                  <td style={tdStyle}>{r.startTime || '-'}</td>
                  <td style={tdStyle}>{r.endTime || '-'}</td>
                  <td style={tdStyle}>{r.hours ?? '-'}h</td>
                  <td style={tdStyle}>{typeBadge(r.overtimeType)}</td>
                  <td style={tdStyle}>{statusBadge(r.status)}</td>
                  <td style={tdStyle}>
                    {r.status === '待审批' ? (<>
                      <button style={{ ...linkBtn, color: 'var(--success)' }} onClick={() => approve(r.id)}>通过</button>
                      <span style={{ color: 'var(--border-color)', margin: '0 6px' }}>|</span>
                      <button style={{ ...linkBtn, color: 'var(--danger)' }} onClick={() => reject(r.id)}>拒绝</button>
                    </>) : <button style={linkBtn} onClick={() => onNavigate('/org/employee/' + r.employeeId)}>查看</button>}
                    <span style={{ color: 'var(--border-color)', margin: '0 6px' }}>|</span>
                    <button style={{ ...linkBtn, color: 'var(--danger)' }} onClick={() => del(r.id)}>删除</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderTop: '1px solid var(--content-bg)' }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共 {total} 条</span>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }} style={filterInput}>
                <option value={10}>10条/页</option><option value={20}>20条/页</option><option value={50}>50条/页</option>
              </select>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{page}/{totalPages}</span>
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} style={pageBtn}>&lt;</button>
              <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} style={pageBtn}>&gt;</button>
            </div>
          </div>
        </div>
      </>)}

      {/* APPLY TAB */}
      {activeTab === 'apply' && (
        <div style={{ background: 'var(--white)', borderRadius: 6, padding: '20px 24px' }}>
          <h3 style={sectionTitle}>加班申请</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
            {[
              ['申请人', true, (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <select value={form.employeeId} onChange={e => setForm({ ...form, employeeId: e.target.value })}
                    style={{ ...inputBase, borderColor: formErrors.employeeId ? 'var(--danger)' : 'var(--border-color)' }}>
                    <option value="">请选择申请人</option>
                    {employees.map(e => <option key={e.id} value={String(e.id)}>{e.realName} ({e.nickname || e.id})</option>)}
                  </select>
                  {formErrors.employeeId && <span style={{ fontSize: 11, color: 'var(--danger)' }}>{formErrors.employeeId}</span>}
                </div>
              )],
              ['部门', false, (
                <input readOnly value={employees.find(e => String(e.id) === form.employeeId)?.department || ''}
                  style={{ ...inputBase, color: 'var(--text-muted)', background: 'var(--content-bg)' }} placeholder="选择申请人后自动填充" />
              )],
              ['加班日期', true, (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <input type="date" value={form.overtimeDate} onChange={e => setForm({ ...form, overtimeDate: e.target.value })}
                    style={{ ...inputBase, borderColor: formErrors.overtimeDate ? 'var(--danger)' : 'var(--border-color)' }} />
                  {formErrors.overtimeDate && <span style={{ fontSize: 11, color: 'var(--danger)' }}>{formErrors.overtimeDate}</span>}
                </div>
              )],
              ['开始时间', true, (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <input type="time" value={form.startTime} onChange={e => setForm({ ...form, startTime: e.target.value })}
                    style={{ ...inputBase, borderColor: formErrors.startTime ? 'var(--danger)' : 'var(--border-color)' }} />
                  {formErrors.startTime && <span style={{ fontSize: 11, color: 'var(--danger)' }}>{formErrors.startTime}</span>}
                </div>
              )],
              ['结束时间', true, (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <input type="time" value={form.endTime} onChange={e => setForm({ ...form, endTime: e.target.value })}
                    style={{ ...inputBase, borderColor: formErrors.endTime ? 'var(--danger)' : 'var(--border-color)' }} />
                  {formErrors.endTime && <span style={{ fontSize: 11, color: 'var(--danger)' }}>{formErrors.endTime}</span>}
                </div>
              )],
              ['加班时长(h)', false, <input type="number" min="0" step="0.5" value={form.hours}
                onChange={e => setForm({ ...form, hours: e.target.value })} style={inputBase} placeholder="3" />],
              ['加班类型', false, <select value={form.overtimeType} onChange={e => setForm({ ...form, overtimeType: e.target.value })} style={inputBase}>
                {TYPE_OPTIONS.slice(1).map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>],
            ].map(([label, required, element], i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>
                  {required && <span style={{ color: 'var(--danger)' }}>*</span>} {label}
                </label>
                {element}
              </div>
            ))}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, gridColumn: '1 / -1' }}>
              <label style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>加班原因</label>
              <textarea rows={3} value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })}
                style={{ ...inputBase, resize: 'vertical', minHeight: 80 }} placeholder="请输入加班原因..." />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--content-bg)' }}>
            <button style={{ padding: '8px 20px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 13 }}
              onClick={() => { setForm({ ...emptyForm }); setFormErrors({}); }}>重置</button>
            <button style={{ padding: '8px 24px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13, fontWeight: 500 }}
              onClick={submitApply} disabled={submitting}>{submitting ? '提交中...' : '提交申请'}</button>
          </div>
        </div>
      )}

      {/* STATS TAB */}
      {activeTab === 'stats' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={chartCardStyle}>
            <h3 style={sectionTitle}>月度加班趋势</h3>
            {monthlyTrend.length === 0 ? <div style={noData}>暂无数据</div> : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {monthlyTrend.map(([month, hours]) => (
                  <div key={month} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={chartLabel}>{month}</span>
                    <div style={{ flex: 1, height: 20, background: 'var(--content-bg)', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ height: '100%', borderRadius: 3, minWidth: 3,
                        width: `${Math.max(3, (hours / maxM) * 100)}%`, background: 'var(--primary-color)', transition: 'width 0.5s ease' }} />
                    </div>
                    <span style={chartValue}>{hours.toFixed(1)}h</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
            <div style={chartCardStyle}>
              <h3 style={sectionTitle}>部门加班排名</h3>
              {deptRanking.length === 0 ? <div style={noData}>暂无数据</div> : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {deptRanking.map(([dept, hours], idx) => {
                    const top = idx < 3;
                    return (
                      <div key={dept} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 20, height: 20, borderRadius: 4, color: 'var(--white)', fontSize: 11, fontWeight: 600, flexShrink: 0, background: top ? 'var(--primary-color)' : 'var(--text-muted)' }}>{idx + 1}</span>
                        <span style={chartLabel}>{dept.length > 8 ? dept.slice(0, 8) + '...' : dept}</span>
                        <div style={{ flex: 1, height: 20, background: 'var(--content-bg)', borderRadius: 3, overflow: 'hidden' }}>
                          <div style={{ height: '100%', borderRadius: 3, minWidth: 3,
                            width: `${Math.max(3, (hours / maxD) * 100)}%`, background: top ? 'var(--primary-color)' : '#c2c8d0', transition: 'width 0.5s ease' }} />
                        </div>
                        <span style={chartValue}>{hours.toFixed(1)}h</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div style={chartCardStyle}>
              <h3 style={sectionTitle}>加班类型分布</h3>
              {typeDist.length === 0 ? <div style={noData}>暂无数据</div> : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 8 }}>
                  {typeDist.map(item => (
                    <div key={item.type} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span style={{ width: 10, height: 10, borderRadius: '50%', flexShrink: 0, background: TYPE_COLORS[item.type] || 'var(--text-muted)' }} />
                      <span style={{ flex: 1, fontSize: 13, color: 'var(--text-primary)' }}>{item.type}</span>
                      <div style={{ flex: 2, height: 8, background: 'var(--content-bg)', borderRadius: 4, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${item.pct}%`, borderRadius: 4,
                          background: TYPE_COLORS[item.type] || 'var(--text-muted)', transition: 'width 0.4s ease' }} />
                      </div>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)', minWidth: 60, textAlign: 'right' }}>{item.count}次 ({item.pct}%)</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
