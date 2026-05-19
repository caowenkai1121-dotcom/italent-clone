import { useState, useEffect, useMemo, useCallback } from 'react';
import { leaveBalanceExtApi, type LeaveBalanceRecord, type LeaveBalanceSummary } from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';
import PageToolbar from '../components/PageToolbar';

// --- Constants ---

const LEAVE_COLORS: Record<string, string> = {
  annualLeave: 'var(--primary-color)', compensatoryLeave: 'var(--success)',
  sickLeave: '#ff7d00', personalLeave: '#722ed1',
};
const LEAVE_LABELS: Record<string, string> = {
  annualLeave: '年假', compensatoryLeave: '调休', sickLeave: '病假', personalLeave: '事假',
};
const LEAVE_TYPES = ['annualLeave', 'compensatoryLeave', 'sickLeave', 'personalLeave'] as const;

interface QuickFilter { key: string; label: string; predicate: (r: LeaveBalanceRecord) => boolean; }
const QUICK_FILTERS: QuickFilter[] = [
  { key: 'annualLow5', label: '年假不足5天', predicate: r => r.annualLeave < 5 },
  { key: 'compensatoryLow3', label: '调休不足3天', predicate: r => r.compensatoryLeave < 3 },
  { key: 'sickLow2', label: '病假不足2天', predicate: r => r.sickLeave < 2 },
  { key: 'personalLow2', label: '事假不足2天', predicate: r => r.personalLeave < 2 },
];

interface DeptAggregate {
  dept?: string;
  annualLeave: number;
  compensatoryLeave: number;
  sickLeave: number;
  personalLeave: number;
  count: number;
}

// --- Shared styles ---

const thStyle: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12, borderBottom: '1px solid var(--border-color)' };
const tdStyle: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' };
const cardBox: React.CSSProperties = { background: 'var(--white)', borderRadius: 6, border: '1px solid var(--border-color)' };
const inputStyle: React.CSSProperties = { border: '1px solid var(--border-color)', borderRadius: 4, padding: '5px 10px', fontSize: 12, outline: 'none' };
const linkBtn: React.CSSProperties = { background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, padding: 0 };
const tagBtn: React.CSSProperties = { padding: '4px 12px', borderRadius: 4, fontSize: 12, cursor: 'pointer', border: '1px solid var(--border-color)', background: 'var(--white)', color: 'var(--text-secondary)' };
const centerCell: React.CSSProperties = { textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 13 };

// --- Component ---

interface Props { onNavigate: (path: string) => void; }

export default function AttmanLeaveBalancePage({ onNavigate }: Props) {
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<LeaveBalanceRecord[]>([]);
  const [summary, setSummary] = useState<LeaveBalanceSummary | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [departments, setDepartments] = useState<string[]>([]);
  const [activeQuickFilter, setActiveQuickFilter] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => { setToastMsg(msg); setTimeout(() => setToastMsg(null), 2000); };

  const [adjustVisible, setAdjustVisible] = useState(false);
  const [adjustLoading, setAdjustLoading] = useState(false);
  const [adjustRecord, setAdjustRecord] = useState<LeaveBalanceRecord | null>(null);
  const [adjustForm, setAdjustForm] = useState<Record<string, string>>({});

  // Error auto-dismiss after 5 seconds
  useEffect(() => {
    if (!error) return;
    const t = setTimeout(() => setError(null), 5000);
    return () => clearTimeout(t);
  }, [error]);

  // Fetch leave balance data
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    leaveBalanceExtApi.list()
      .then(res => {
        if (cancelled) return;
        setRecords(res.data || []);
        setSummary(res.summary || null);
        const depts = [...new Set((res.data || []).map(r => r.departmentName || r.department || '').filter(Boolean))] as string[];
        depts.sort((a, b) => a.localeCompare(b, 'zh'));
        setDepartments(depts);
        setLoading(false);
      })
      .catch(() => { if (!cancelled) { setError('假期余额数据加载失败，请稍后重试'); setLoading(false); } });
    return () => { cancelled = true; };
  }, []);

  // --- Derived data ---

  const filtered = useMemo(() => {
    let result = records;
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(r =>
        (r.employeeName || r.realName || '').toLowerCase().includes(q) ||
        (r.departmentName || r.department || '').toLowerCase().includes(q));
    }
    if (departmentFilter) result = result.filter(r => (r.departmentName || r.department || '') === departmentFilter);
    if (activeQuickFilter) { const qf = QUICK_FILTERS.find(f => f.key === activeQuickFilter); if (qf) result = result.filter(qf.predicate); }
    return result;
  }, [records, search, departmentFilter, activeQuickFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);
  const hasActiveFilters = search !== '' || departmentFilter !== '' || activeQuickFilter !== null;
  const isFilterEmpty = filtered.length === 0 && records.length > 0 && hasActiveFilters;

  // Department aggregates for horizontal bar chart
  const departmentAggregates = useMemo(() => {
    const map = new Map<string, DeptAggregate>();
    for (const r of records) {
      const dept = r.departmentName || r.department || '未知';
      const entry = map.get(dept) || { annualLeave: 0, compensatoryLeave: 0, sickLeave: 0, personalLeave: 0, count: 0 };
      entry.annualLeave += r.annualLeave; entry.compensatoryLeave += r.compensatoryLeave;
      entry.sickLeave += r.sickLeave; entry.personalLeave += r.personalLeave; entry.count += 1;
      map.set(dept, entry);
    }
    return Array.from(map.entries()).map(([dept, totals]) => ({ ...totals, dept }))
      .sort((a, b) => (b.annualLeave + b.compensatoryLeave + b.sickLeave + b.personalLeave) - (a.annualLeave + a.compensatoryLeave + a.sickLeave + a.personalLeave));
  }, [records]);
  const maxDeptTotal = departmentAggregates.reduce((max, d) => Math.max(max, d.annualLeave + d.compensatoryLeave + d.sickLeave + d.personalLeave), 1);

  // --- Handlers ---

  const clearAllFilters = useCallback(() => { setSearch(''); setDepartmentFilter(''); setActiveQuickFilter(null); setPage(1); }, []);
  const handleQuickFilter = useCallback((key: string) => { setActiveQuickFilter(prev => prev === key ? null : key); setPage(1); }, []);

  const openAdjustModal = useCallback((record: LeaveBalanceRecord) => {
    setAdjustRecord(record);
    setAdjustForm({ employeeName: record.employeeName || record.realName || '', leaveType: '', amount: '', reason: '' });
    setAdjustVisible(true);
  }, []);

  const refreshData = useCallback(() => {
    setLoading(true);
    leaveBalanceExtApi.list().then(res => { setRecords(res.data || []); setSummary(res.summary || null); setLoading(false); });
  }, []);

  const handleAdjustConfirm = useCallback(() => {
    if (!adjustRecord) return;
    const { leaveType, amount, reason } = adjustForm;
    if (!leaveType) { setError('请选择假期类型'); return; }
    if (!amount || isNaN(Number(amount))) { setError('请输入有效的调整天数'); return; }
    if (!reason.trim()) { setError('请输入调整原因'); return; }
    setAdjustLoading(true);
    leaveBalanceExtApi.update(adjustRecord.id, { leaveType, amount: Number(amount), reason: reason.trim() })
      .then(() => { setAdjustLoading(false); setAdjustVisible(false); setAdjustRecord(null); setError(null); refreshData(); })
      .catch((err: Error) => { setAdjustLoading(false); setError(err.message || '调整失败，请稍后重试'); });
  }, [adjustRecord, adjustForm, refreshData]);

  // --- Modal field & card definitions ---

  const adjustFields: FormField[] = [
    { key: 'employeeName', label: '员工', type: 'text' },
    { key: 'leaveType', label: '假期类型', type: 'select', options: LEAVE_TYPES.map(t => ({ label: LEAVE_LABELS[t], value: t })), required: true },
    { key: 'amount', label: '调整天数', type: 'number', placeholder: '正数增加，负数减少', required: true },
    { key: 'reason', label: '调整原因', type: 'textarea', placeholder: '请输入调整原因', required: true },
  ];

  const statCards = [
    { label: '年假总余额', value: summary ? `${summary.annualLeaveTotal}天` : '-', color: LEAVE_COLORS.annualLeave },
    { label: '调休总余额', value: summary ? `${summary.compensatoryTotal}天` : '-', color: LEAVE_COLORS.compensatoryLeave },
    { label: '病假总余额', value: summary ? `${summary.sickLeaveTotal}天` : '-', color: LEAVE_COLORS.sickLeave },
    { label: '事假总余额', value: summary ? `${summary.personalLeaveTotal}天` : '-', color: LEAVE_COLORS.personalLeave },
    { label: '总人数', value: `${filtered.length}人`, color: 'var(--text-primary)' },
  ];

  const renderLeaveValue = (value: number, color: string) => <span style={{ color, fontWeight: 500 }}>{value}天</span>;

  const handleExportCSV = useCallback(() => {
    const dataToExport = filtered.length > 0 ? filtered : records;
    const header = ['员工', '部门', '年假额度', '调休额度', '病假额度', '事假额度'];
    const csvContent = header.join(',') + '\n' + dataToExport.map(r =>
      [r.employeeName || r.realName || '', r.departmentName || r.department || '', r.annualLeave, r.compensatoryLeave, r.sickLeave, r.personalLeave].join(',')
    ).join('\n');
    const blob = new Blob(['﻿' + csvContent], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `假期余额_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [filtered, records]);

  // --- Page render ---

  return (
    <div style={{ padding: 16, backgroundColor: 'var(--bg-hover)', minHeight: '100%', fontSize: 13 }}>

      {toastMsg && (
        <div style={{
          position: 'fixed', top: 20, left: '50%', transform: 'translateX(-50%)',
          background: 'var(--primary-color)', color: '#fff', padding: '8px 20px',
          borderRadius: 4, fontSize: 13, zIndex: 9999, boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        }}>
          {toastMsg}
        </div>
      )}

      {/* Error banner (inline, auto-dismiss 5s) */}
      {error && (
        <div style={{ background: '#fff2f0', border: '1px solid #ffccc7', borderRadius: 6, padding: '10px 16px', marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13, color: 'var(--danger)' }}>
          <span>{error}</span>
          <button onClick={() => setError(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, color: 'var(--danger)', lineHeight: 1, padding: 0 }}>&times;</button>
        </div>
      )}

      {/* Breadcrumb + Title */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>考勤管理 / 假期余额</div>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600, color: 'var(--text-primary)' }}>假期余额</h2>
      </div>

      {/* 5 Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, marginBottom: 16 }}>
        {statCards.map((card, i) => (
          <div key={i} style={{ ...cardBox, padding: '16px 20px' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{card.label}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: card.color }}>{card.value}</div>
          </div>
        ))}
      </div>

      {/* Leave Type Color Legend */}
      <div style={{ ...cardBox, padding: '10px 16px', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 20 }}>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>图例：</span>
        {LEAVE_TYPES.map(t => (
          <span key={t} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
            <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, backgroundColor: LEAVE_COLORS[t] }} />
            <span style={{ color: 'var(--text-secondary)' }}>{LEAVE_LABELS[t]}</span>
          </span>
        ))}
      </div>

      {/* PageToolbar */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, alignItems: 'center' }}>
        <PageToolbar showApproval={false} showImport={false} showExport showFilter={false}
          onExport={handleExportCSV}
        />
      </div>

      {/* Enhanced Filter Bar */}
      <div style={{ ...cardBox, padding: '12px 16px', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <span style={{ color: 'var(--text-muted)', fontSize: 12, fontWeight: 500 }}>筛选</span>
          <input type="text" placeholder="搜索员工/部门" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} style={{ ...inputStyle, width: 200 }} />
          <select value={departmentFilter} onChange={e => { setDepartmentFilter(e.target.value); setPage(1); }} style={{ ...inputStyle, color: 'var(--text-primary)', background: 'var(--white)', cursor: 'pointer' }}>
            <option value="">全部部门</option>
            {departments.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          {QUICK_FILTERS.map(qf => {
            const active = activeQuickFilter === qf.key;
            return (
              <button key={qf.key} onClick={() => handleQuickFilter(qf.key)} style={{
                ...tagBtn, border: `1px solid ${active ? 'var(--primary-color)' : 'var(--border-color)'}`,
                background: active ? 'var(--primary-light)' : 'var(--white)',
                color: active ? 'var(--primary-color)' : 'var(--text-secondary)',
              }}>{qf.label}</button>
            );
          })}
          {hasActiveFilters && <button onClick={clearAllFilters} style={tagBtn}>清除筛选</button>}
        </div>
      </div>

      {/* Department Aggregate Bars */}
      {departmentAggregates.length > 0 && !loading && (
        <div style={{ ...cardBox, padding: '16px 20px', marginBottom: 12 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 12 }}>各部门假期余额分布</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {departmentAggregates.map(d => {
              const total = d.annualLeave + d.compensatoryLeave + d.sickLeave + d.personalLeave;
              const pct = (total / maxDeptTotal) * 100;
              return (
                <div key={d.dept} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ width: 100, fontSize: 12, color: 'var(--text-secondary)', textAlign: 'right', flexShrink: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.dept}</span>
                  <div style={{ flex: 1, height: 22, borderRadius: 4, overflow: 'hidden', display: 'flex', backgroundColor: 'var(--bg-subtle)' }}>
                    {LEAVE_TYPES.map(t => { const val = d[t] || 0; const sp = total > 0 ? (val / total) * pct : 0; if (sp <= 0) return null; return <div key={t} title={`${LEAVE_LABELS[t]}: ${val}天`} style={{ width: `${sp}%`, height: '100%', backgroundColor: LEAVE_COLORS[t], transition: 'width 0.3s' }} />; })}
                  </div>
                  <span style={{ width: 56, fontSize: 12, color: 'var(--text-primary)', fontWeight: 500, flexShrink: 0 }}>{total}天</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Data Table */}
      <div style={{ background: 'var(--white)', borderRadius: 6, overflow: 'auto', border: '1px solid var(--border-color)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, tableLayout: 'auto' }}>
          <thead>
            <tr style={{ background: 'var(--bg-subtle)' }}>
              <th style={thStyle}>员工</th><th style={thStyle}>部门</th><th style={thStyle}>年假额度</th>
              <th style={thStyle}>调休额度</th><th style={thStyle}>病假额度</th><th style={thStyle}>事假额度</th>
              <th style={thStyle}>操作</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} style={centerCell}>加载中...</td></tr>
            ) : isFilterEmpty ? (
              <tr><td colSpan={7} style={centerCell}>未找到匹配的假期余额记录，请调整筛选条件</td></tr>
            ) : paged.length === 0 ? (
              <tr><td colSpan={7} style={centerCell}>暂无假期余额记录</td></tr>
            ) : (
              paged.map(r => (
                <tr key={r.id} style={{ borderBottom: '1px solid var(--content-bg)', transition: 'background 0.15s' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-hover)')}
                  onMouseLeave={e => (e.currentTarget.style.background = '')}>
                  <td style={{ ...tdStyle, fontWeight: 500, color: 'var(--primary-color)', cursor: 'pointer' }} onClick={() => onNavigate(`/org/employee/${r.employeeId}`)}>
                    {r.employeeName || r.realName || '-'}
                  </td>
                  <td style={tdStyle}>{r.departmentName || r.department || '-'}</td>
                  <td style={tdStyle}>{renderLeaveValue(r.annualLeave, LEAVE_COLORS.annualLeave)}</td>
                  <td style={tdStyle}>{renderLeaveValue(r.compensatoryLeave, LEAVE_COLORS.compensatoryLeave)}</td>
                  <td style={tdStyle}>{renderLeaveValue(r.sickLeave, LEAVE_COLORS.sickLeave)}</td>
                  <td style={tdStyle}>{renderLeaveValue(r.personalLeave, LEAVE_COLORS.personalLeave)}</td>
                  <td style={tdStyle}>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <button onClick={() => onNavigate('/attman/leave')} style={{ ...linkBtn, color: 'var(--primary-color)' }}>查看详情</button>
                      <button onClick={() => openAdjustModal(r)} style={{ ...linkBtn, color: 'var(--success)' }}>调整</button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Enhanced Pagination */}
        {!loading && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderTop: '1px solid var(--content-bg)' }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共 {filtered.length} 条</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12 }}>
              <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }}
                style={{ padding: '4px 8px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, background: 'var(--white)', cursor: 'pointer' }}>
                <option value={10}>10条/页</option><option value={20}>20条/页</option><option value={50}>50条/页</option>
              </select>
              <span style={{ color: 'var(--text-muted)' }}>第 {safePage}/{totalPages} 页</span>
              <button disabled={safePage <= 1} onClick={() => setPage(p => Math.max(1, p - 1))} style={{
                padding: '3px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12,
                background: safePage <= 1 ? 'var(--bg-disabled)' : 'var(--white)',
                cursor: safePage <= 1 ? 'not-allowed' : 'pointer',
                color: safePage <= 1 ? 'var(--text-muted)' : 'var(--text-primary)',
              }}>&lt; 上一页</button>
              <button disabled={safePage >= totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))} style={{
                padding: '3px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12,
                background: safePage >= totalPages ? 'var(--bg-disabled)' : 'var(--white)',
                cursor: safePage >= totalPages ? 'not-allowed' : 'pointer',
                color: safePage >= totalPages ? 'var(--text-muted)' : 'var(--text-primary)',
              }}>下一页 &gt;</button>
            </div>
          </div>
        )}
      </div>

      {/* Leave Adjustment Modal */}
      {adjustRecord && (
        <FormModal visible={adjustVisible} title={`调整假期余额 - ${adjustRecord.employeeName || adjustRecord.realName || ''}`}
          onClose={() => { setAdjustVisible(false); setAdjustRecord(null); }}
          fields={adjustFields} form={adjustForm} setForm={setAdjustForm}
          onConfirm={handleAdjustConfirm} confirmText={adjustLoading ? '提交中...' : '确认调整'} />
      )}
    </div>
  );
}
