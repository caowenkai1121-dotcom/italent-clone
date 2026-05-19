import { useState, useEffect, useMemo } from 'react';
import { request } from '../api/client';

interface SettlementRecord {
  id: number; settleMonth: string; employeeName: string;
  totalCompLeave: number; settled: number; remaining: number;
  operator: string; operatedAt: string;
}

interface Props { onNavigate: (path: string) => void; }

const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12 };
const td: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' };

function pageBtn(disabled: boolean): React.CSSProperties {
  return { padding: '4px 10px', border: '1px solid var(--border-color)', borderRadius: 4, background: disabled ? 'var(--content-bg)' : '#fff', cursor: disabled ? 'not-allowed' : 'pointer', fontSize: 12, color: disabled ? 'var(--text-muted)' : 'var(--text-primary)', opacity: disabled ? 0.5 : 1 };
}

function extractDept(employeeName: string): string {
  const m = employeeName.match(/\((.+?)\)/);
  if (m) return m[1];
  const d = employeeName.match(/-(.+)/);
  return d ? d[1] : '';
}

function getLast6Months(): string[] {
  const months: string[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }
  return months;
}

const currentMonth = new Date().toISOString().slice(0, 7);

export default function AttmanCompSettlementPage({ onNavigate }: Props) {
  const [records, setRecords] = useState<SettlementRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [monthFilter, setMonthFilter] = useState('');
  const [nameFilter, setNameFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [showSettleConfirm, setShowSettleConfirm] = useState(false);
  const [settleLoading, setSettleLoading] = useState(false);
  const [settleSuccess, setSettleSuccess] = useState<string | null>(null);

  // Auto-dismiss error after 5 seconds
  useEffect(() => {
    if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); }
  }, [error]);

  // Auto-dismiss success after 5 seconds
  useEffect(() => {
    if (settleSuccess) { const t = setTimeout(() => setSettleSuccess(null), 5000); return () => clearTimeout(t); }
  }, [settleSuccess]);

  // Fetch records when month filter changes
  useEffect(() => {
    setLoading(true); setError(null);
    const p = new URLSearchParams();
    if (monthFilter) p.set('month', monthFilter);
    request<{ data: SettlementRecord[] }>(`/attendance/comp-settlement?${p}`)
      .then(res => { setRecords(res.data || []); setLoading(false); })
      .catch(() => { setError('结算记录加载失败'); setLoading(false); });
  }, [monthFilter]);

  // Handle settlement action
  const handleSettle = async () => {
    setSettleLoading(true);
    const settleMonth = monthFilter || currentMonth;
    try {
      await request('/attendance/comp-settlement', { method: 'POST', body: JSON.stringify({ settleMonth }) });
      setSettleSuccess('结算成功'); setShowSettleConfirm(false);
      // Refresh records after settlement
      const p = new URLSearchParams();
      if (monthFilter) p.set('month', monthFilter);
      const res = await request<{ data: SettlementRecord[] }>(`/attendance/comp-settlement?${p}`);
      setRecords(res.data || []);
    } catch { setError('结算失败，请重试'); } finally { setSettleLoading(false); }
  };

  // Handle CSV export with UTF-8 BOM
  const handleExport = () => {
    if (filteredRecords.length === 0) { setError('没有可导出的数据'); return; }
    const headers = ['结算月份', '姓名', '累计调休(天)', '已结算(天)', '剩余(天)', '操作人', '操作时间'];
    const rows = filteredRecords.map(r => [r.settleMonth, r.employeeName, r.totalCompLeave, r.settled, r.remaining, r.operator, r.operatedAt].join(','));
    const csv = '﻿' + headers.join(',') + '\n' + rows.join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `调休结算_${monthFilter || '全部'}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  // Derive department list from employee names
  const departments = useMemo(() => {
    const deptSet = new Set<string>();
    records.forEach(r => { const d = extractDept(r.employeeName); if (d) deptSet.add(d); });
    return Array.from(deptSet).sort();
  }, [records]);

  // Apply name and department filters on top of records
  const filteredRecords = useMemo(() => {
    return records.filter(r => {
      if (nameFilter && !r.employeeName.includes(nameFilter)) return false;
      if (deptFilter && !r.employeeName.includes(deptFilter)) return false;
      return true;
    });
  }, [records, nameFilter, deptFilter]);

  const hasFilters = nameFilter !== '' || deptFilter !== '';

  const clearFilters = () => {
    setNameFilter(''); setDeptFilter(''); setPage(1);
  };

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filteredRecords.slice((safePage - 1) * pageSize, safePage * pageSize);

  // Stat computations
  const settlePeopleCount = records.length;
  const totalSettledDays = records.reduce((s, r) => s + r.settled, 0);
  const pendingCount = records.filter(r => r.remaining > 0).length;
  const totalRemainingDays = records.reduce((s, r) => s + r.remaining, 0);

  const cards = [
    { label: '本月结算人次', value: settlePeopleCount, color: '#3370ff', unit: '人' },
    { label: '累计结算天数', value: totalSettledDays.toFixed(1), color: '#00b42a', unit: '天' },
    { label: '待结算人次', value: pendingCount, color: '#ff7d00', unit: '人' },
    { label: '剩余调休总天数', value: totalRemainingDays.toFixed(1), color: '#722ed1', unit: '天' },
  ];

  // Monthly trend: last 6 months
  const trend = useMemo(() => {
    const months = getLast6Months();
    const agg: Record<string, { count: number; totalSettled: number }> = {};
    records.forEach(r => {
      const m = r.settleMonth ? r.settleMonth.slice(0, 7) : '';
      if (!agg[m]) agg[m] = { count: 0, totalSettled: 0 };
      agg[m].count++; agg[m].totalSettled += r.settled;
    });
    return months.map(m => ({ month: m, count: agg[m]?.count || 0, totalSettled: agg[m]?.totalSettled || 0 }));
  }, [records]);

  const maxTrendCount = Math.max(...trend.map(t => t.count), 1);
  const totalTrendPeople = trend.reduce((s, t) => s + t.count, 0);
  const totalTrendDays = trend.reduce((s, t) => s + t.totalSettled, 0);

  return (
    <div style={{ padding: '20px 24px', minHeight: '100%' }}>
      {/* Breadcrumb */}
      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
        考勤管理 / 调休结算
      </div>
      {/* Title */}
      <h2 style={{ margin: '0 0 16px', fontSize: 18, fontWeight: 600 }}>调休结算</h2>

      {/* Error Banner (auto-dismiss in 5s) */}
      {error && <div style={{ marginBottom: 12, padding: '8px 14px', background: '#fff2f0', border: '1px solid #ffccc7', borderRadius: 6, color: '#f53f3f', fontSize: 12 }}>{error}</div>}

      {/* Success Banner (auto-dismiss in 5s) */}
      {settleSuccess && <div style={{ marginBottom: 12, padding: '8px 14px', background: '#f6ffed', border: '1px solid #b7eb8f', borderRadius: 6, color: '#52c41a', fontSize: 12 }}>{settleSuccess}</div>}

      {/* 4 Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {cards.map(c => (
          <div key={c.label} style={{ background: 'var(--white)', borderRadius: 8, padding: '14px 16px', border: '1px solid var(--content-bg)', textAlign: 'center' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{c.label}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: c.color }}>{c.value}<span style={{ fontSize: 12, fontWeight: 400, marginLeft: 2 }}>{c.unit}</span></div>
          </div>
        ))}
      </div>

      {/* Monthly Trend */}
      <div style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)', marginBottom: 20 }}>
        <h4 style={{ margin: '0 0 4px', fontSize: 14, fontWeight: 500 }}>近6个月结算趋势</h4>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 16 }}>
          近6个月共结算 {totalTrendPeople} 人次，累计 {totalTrendDays.toFixed(1)} 天
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, height: 130, padding: '0 8px' }}>
          {trend.map(t => {
            const barHeight = maxTrendCount > 0 ? (t.count / maxTrendCount) * 100 : 0;
            const isCurrent = t.month === currentMonth;
            return (
              <div key={t.month} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
                <div style={{ fontSize: 11, color: isCurrent ? '#3370ff' : 'var(--text-muted)', marginBottom: 4, fontWeight: 600 }}>{t.count}人</div>
                <div style={{ width: 36, height: `${Math.max(barHeight, 2)}%`, background: isCurrent ? 'linear-gradient(180deg, #3370ff 0%, #6690ff 100%)' : 'linear-gradient(180deg, #dee0e5 0%, #f0f1f4 100%)', borderRadius: '4px 4px 0 0', minHeight: 4 }} />
                <div style={{ fontSize: 10, color: isCurrent ? '#3370ff' : 'var(--text-muted)', marginTop: 6, whiteSpace: 'nowrap', fontWeight: isCurrent ? 600 : 400 }}>{t.month.slice(5)}月</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filter Bar */}
      <div style={{ background: 'var(--white)', borderRadius: 8, padding: '12px 20px', marginBottom: 12, border: '1px solid var(--content-bg)', display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>结算记录</span>
        <input type="month" value={monthFilter} onChange={e => { setMonthFilter(e.target.value); setPage(1); }} style={{ padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, outline: 'none' }} />
        <input placeholder="员工姓名搜索" value={nameFilter} onChange={e => { setNameFilter(e.target.value); setPage(1); }} style={{ padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, width: 160, outline: 'none' }} />
        <select value={deptFilter} onChange={e => { setDeptFilter(e.target.value); setPage(1); }} style={{ padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, outline: 'none', color: deptFilter ? 'var(--text-primary)' : 'var(--text-muted)' }}>
          <option value="">部门筛选</option>
          {departments.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        {hasFilters && <button onClick={clearFilters} style={{ padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 12, color: 'var(--text-secondary)' }}>清除筛选</button>}
        <div style={{ flex: 1 }} />
        <button onClick={() => setShowSettleConfirm(true)} style={{ padding: '6px 16px', background: '#3370ff', color: '#fff', border: 'none', borderRadius: 4, fontSize: 12, cursor: 'pointer', fontWeight: 500 }}>结算</button>
        <button onClick={handleExport} style={{ padding: '6px 16px', background: 'var(--white)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, cursor: 'pointer' }}>导出</button>
      </div>

      {/* Table */}
      <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
        {/* Table Section Header */}
        <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--content-bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 14, fontWeight: 500 }}>结算明细</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共 {filteredRecords.length} 条</span>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)', fontSize: 13 }}>
            <div style={{ width: 32, height: 32, border: '3px solid var(--content-bg)', borderTopColor: '#3370ff', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
            加载中...
          </div>
        ) : paged.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)', fontSize: 13 }}>暂无结算记录</div>
        ) : (
          <>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--bg-subtle)' }}>
                  <th style={th}>结算月份</th>
                  <th style={th}>姓名</th>
                  <th style={th}>累计调休(天)</th>
                  <th style={th}>已结算(天)</th>
                  <th style={th}>剩余(天)</th>
                  <th style={th}>操作人</th>
                  <th style={th}>操作时间</th>
                </tr>
              </thead>
              <tbody>
                {paged.map(r => (
                  <tr key={r.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                    <td style={{ ...td, fontWeight: 500 }}>{r.settleMonth}</td>
                    <td style={{ ...td, fontWeight: 500, color: 'var(--primary-color)', cursor: 'pointer' }} onClick={() => onNavigate(`/org/employee/${r.id}`)}>{r.employeeName}</td>
                    <td style={{ ...td, color: '#3370ff', fontWeight: 500 }}>{r.totalCompLeave}</td>
                    <td style={{ ...td, color: '#ff7d00', fontWeight: 500 }}>{r.settled}</td>
                    <td style={{ ...td, color: '#00b42a', fontWeight: 500 }}>{r.remaining}</td>
                    <td style={td}>{r.operator}</td>
                    <td style={td}>{r.operatedAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 20px', borderTop: '1px solid var(--content-bg)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }} style={{ padding: '4px 8px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, outline: 'none' }}>
                  <option value={10}>10条/页</option><option value={20}>20条/页</option><option value={50}>50条/页</option>
                </select>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共 {filteredRecords.length} 条</span>
              </div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <button disabled={safePage <= 1} onClick={() => setPage(p => p - 1)} style={pageBtn(safePage <= 1)}>上一页</button>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>第 {safePage}/{totalPages} 页</span>
                <button disabled={safePage >= totalPages} onClick={() => setPage(p => p + 1)} style={pageBtn(safePage >= totalPages)}>下一页</button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Settlement Confirmation Dialog */}
      {showSettleConfirm && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => setShowSettleConfirm(false)}>
          <div style={{ background: '#fff', borderRadius: 8, padding: '24px 28px', minWidth: 400, boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }} onClick={e => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 600 }}>确认结算</h3>
            <p style={{ margin: '0 0 8px', fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              结算月份：<strong>{monthFilter || currentMonth}</strong>
            </p>
            <p style={{ margin: '0 0 20px', fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              系统将根据当前员工的调休余额生成结算记录，确认继续？
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button onClick={() => setShowSettleConfirm(false)} disabled={settleLoading} style={{ padding: '7px 18px', border: '1px solid var(--border-color)', borderRadius: 4, background: '#fff', cursor: settleLoading ? 'not-allowed' : 'pointer', fontSize: 12, color: 'var(--text-secondary)' }}>取消</button>
              <button onClick={handleSettle} disabled={settleLoading} style={{ padding: '7px 18px', border: 'none', borderRadius: 4, background: settleLoading ? '#85a5ff' : '#3370ff', color: '#fff', cursor: settleLoading ? 'not-allowed' : 'pointer', fontSize: 12, fontWeight: 500 }}>{settleLoading ? '结算中...' : '确认结算'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Spinner animation keyframes */}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
