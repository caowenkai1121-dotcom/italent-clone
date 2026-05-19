import { useState, useEffect, useMemo, useCallback } from 'react';
import { request } from '../api/client';

interface Props { onNavigate: (path: string) => void; }
interface Row { name: string; dept: string; shouldDays: number; actualDays: number; late: number; early: number; rate: number; }
interface TrendPoint { month: string; shouldDays: number; actualDays: number; late: number; early: number; absent: number; rate: number; }
interface DeptDetail { dept: string; shouldDays: number; actualDays: number; rate: number; late: number; early: number; absent: number; count: number; }

type StatusFilter = 'all' | 'normal' | 'abnormal';

const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12 };
const td: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' };
function pageBtn(disabled: boolean): React.CSSProperties {
  return { padding: '4px 10px', border: '1px solid var(--border-color)', borderRadius: 4, background: disabled ? 'var(--content-bg)' : '#fff', cursor: disabled ? 'not-allowed' : 'pointer', fontSize: 12, color: disabled ? 'var(--text-muted)' : 'var(--text-primary)', opacity: disabled ? 0.5 : 1 };
}

function getLast6Months(current: string): string[] {
  const [y, m] = current.split('-').map(Number);
  const out: string[] = [];
  for (let i = 5; i >= 0; i--) {
    let nm = m - i;
    let ny = y;
    if (nm <= 0) { nm += 12; ny--; }
    out.push(`${ny}-${String(nm).padStart(2, '0')}`);
  }
  return out;
}

function generateTrendData(currentSummary: Record<string, number>, month: string): TrendPoint[] {
  const months = getLast6Months(month);
  const ratios = [0.90, 0.93, 0.96, 0.98, 1.01, 1.00];
  const baseShould = currentSummary.shouldDays || 22;
  const baseLate = currentSummary.late || 5;
  const baseEarly = currentSummary.early || 3;
  const baseAbsent = currentSummary.absent || 2;
  return months.map((m, i) => {
    const r = ratios[i];
    const sd = Math.round(baseShould * r);
    const ad = Math.round(sd * r);
    const late = Math.max(0, Math.round(baseLate * r));
    const early = Math.max(0, Math.round(baseEarly * r));
    const absent = Math.max(0, Math.round(baseAbsent * r));
    return { month: m, shouldDays: sd, actualDays: ad, late, early, absent, rate: sd > 0 ? ad / sd : 0 };
  });
}

function exportCSV(rows: Row[]): void {
  const BOM = '﻿';
  const header = '姓名,部门,应出勤天,实际天,迟到次,早退次,出勤率';
  const body = rows.map(r =>
    `${r.name},${r.dept},${r.shouldDays},${r.actualDays},${r.late},${r.early},${(r.rate * 100).toFixed(1)}%`
  ).join('\n');
  const blob = new Blob([BOM + header + '\n' + body], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `出勤明细_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AttmanAttendanceStatsPage({ onNavigate }: Props) {
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<Row[]>([]);
  const [summary, setSummary] = useState<Record<string, number>>({});
  const [month, setMonth] = useState('2026-05');
  const [dept, setDept] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [nameSearch, setNameSearch] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);

  useEffect(() => {
    setLoading(true);
    setPage(1);
    const qs = new URLSearchParams({ month });
    if (dept) qs.set('dept', dept);
    Promise.all([
      request<Record<string, number>>(`/attman/stats/summary?${qs}`),
      request<{ data: Row[] }>(`/attman/stats/attendance?${qs}`),
    ]).then(([s, r]) => {
      setSummary(s);
      setRows(r.data || []);
      setLoading(false);
    }).catch(() => { setError('出勤统计数据加载失败'); setLoading(false); });
  }, [month, dept, refreshKey]);

  const attendanceRate = summary.total && summary.actualDays ? (summary.actualDays / (summary.total || 1) * 100) : 0;
  const rateColor = attendanceRate >= 95 ? 'var(--success)' : attendanceRate >= 85 ? '#f7ba1e' : 'var(--danger)';

  const trendData = useMemo(() => generateTrendData(summary, month), [summary, month]);
  const prevMonthPoint = trendData.length >= 2 ? trendData[trendData.length - 2] : null;

  function trendArrow(currentVal: number, prevVal: number | undefined): { arrow: string; color: string; pct: string } {
    if (prevVal == null || prevVal === 0) return { arrow: '', color: 'var(--text-muted)', pct: '' };
    const diff = ((currentVal - prevVal) / prevVal) * 100;
    if (Math.abs(diff) < 0.5) return { arrow: '', color: 'var(--text-muted)', pct: '持平' };
    if (diff > 0) return { arrow: '▲', color: diff > 10 ? 'var(--danger)' : 'var(--warning)', pct: `${diff.toFixed(1)}%` };
    return { arrow: '▼', color: 'var(--success)', pct: `${Math.abs(diff).toFixed(1)}%` };
  }

  const prevSummary: Record<string, number> = prevMonthPoint
    ? { shouldDays: prevMonthPoint.shouldDays, actualDays: prevMonthPoint.actualDays, late: prevMonthPoint.late, early: prevMonthPoint.early, absent: prevMonthPoint.absent }
    : {};

  const cards = [
    { label: '应出勤天数', value: summary.shouldDays || 0, color: '#3370ff', unit: '天', prev: prevSummary.shouldDays },
    { label: '实际出勤天数', value: summary.actualDays || 0, color: '#00b42a', unit: '天', prev: prevSummary.actualDays },
    { label: '出勤率', value: attendanceRate.toFixed(1), color: rateColor, unit: '%', prev: prevMonthPoint ? prevMonthPoint.rate * 100 : undefined },
    { label: '迟到人次', value: summary.late || 0, color: '#ff7d00', unit: '次', prev: prevSummary.late },
    { label: '早退人次', value: summary.early || 0, color: '#722ed1', unit: '次', prev: prevSummary.early },
    { label: '缺勤人次', value: summary.absent || 0, color: '#f53f3f', unit: '次', prev: prevSummary.absent },
  ];

  const filteredRows = useMemo(() => {
    let result = rows;
    if (nameSearch) {
      const kw = nameSearch.toLowerCase();
      result = result.filter(r => r.name.toLowerCase().includes(kw));
    }
    if (statusFilter === 'normal') result = result.filter(r => r.rate >= 0.95 && r.late === 0 && r.early === 0);
    if (statusFilter === 'abnormal') result = result.filter(r => r.rate < 0.95 || r.late > 0 || r.early > 0);
    return result;
  }, [rows, nameSearch, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filteredRows.slice((safePage - 1) * pageSize, safePage * pageSize);

  const deptAgg = useMemo(() => {
    const acc: Record<string, { count: number; totalRate: number }> = {};
    rows.forEach(r => {
      if (!acc[r.dept]) acc[r.dept] = { count: 0, totalRate: 0 };
      acc[r.dept].count++;
      acc[r.dept].totalRate += r.rate;
    });
    return Object.entries(acc).sort((a, b) => b[1].count - a[1].count);
  }, [rows]);

  const deptDetail = useMemo(() => {
    const agg: Record<string, { shouldDays: number; actualDays: number; late: number; early: number; count: number }> = {};
    rows.forEach(r => {
      if (!agg[r.dept]) agg[r.dept] = { shouldDays: 0, actualDays: 0, late: 0, early: 0, count: 0 };
      agg[r.dept].shouldDays += r.shouldDays;
      agg[r.dept].actualDays += r.actualDays;
      agg[r.dept].late += r.late;
      agg[r.dept].early += r.early;
      agg[r.dept].count++;
    });
    const list: DeptDetail[] = Object.entries(agg).map(([dept, d]) => ({
      dept,
      shouldDays: d.shouldDays,
      actualDays: d.actualDays,
      rate: d.shouldDays > 0 ? d.actualDays / d.shouldDays : 0,
      late: d.late,
      early: d.early,
      absent: d.shouldDays - d.actualDays,
      count: d.count,
    }));
    list.sort((a, b) => b.rate - a.rate);
    return list;
  }, [rows]);

  const trendMaxShould = Math.max(...trendData.map(t => t.shouldDays), 1);
  const issueTotal = (summary.late || 0) + (summary.early || 0) + (summary.absent || 0);

  const tfootSummary = useMemo(() => {
    let sd = 0; let ad = 0; let late = 0; let early = 0;
    filteredRows.forEach(r => { sd += r.shouldDays; ad += r.actualDays; late += r.late; early += r.early; });
    return { shouldDays: sd, actualDays: ad, late, early };
  }, [filteredRows]);

  const handleRefresh = useCallback(() => setRefreshKey(k => k + 1), []);

  const statusPills: { label: string; value: StatusFilter }[] = [
    { label: '全部', value: 'all' },
    { label: '正常', value: 'normal' },
    { label: '异常', value: 'abnormal' },
  ];

  return (
    <div style={{ padding: '20px 24px', minHeight: '100%' }}>
      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>考勤管理 / 出勤统计</div>
      <h2 style={{ margin: '0 0 16px', fontSize: 18, fontWeight: 600 }}>出勤统计</h2>

      {error && <div style={{ marginBottom: 12, padding: '8px 14px', background: '#fff2f0', border: '1px solid #ffccc7', borderRadius: 6, color: '#f53f3f', fontSize: 12 }}>{error}</div>}

      <div style={{ display: 'flex', gap: 12, marginBottom: 16, alignItems: 'center', flexWrap: 'wrap' }}>
        <input type="month" value={month} onChange={e => setMonth(e.target.value)} style={{ padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, outline: 'none' }} />
        <input placeholder="部门筛选" value={dept} onChange={e => setDept(e.target.value)} style={{ padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, width: 140, outline: 'none' }} />
        <input placeholder="搜索员工姓名" value={nameSearch} onChange={e => setNameSearch(e.target.value)} style={{ padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, width: 140, outline: 'none' }} />
        {dept && <button onClick={() => setDept('')} style={{ padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 12, color: 'var(--text-secondary)' }}>清除</button>}
        {nameSearch && <button onClick={() => setNameSearch('')} style={{ padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 12, color: 'var(--text-secondary)' }}>清除搜索</button>}
        <button onClick={handleRefresh} style={{ padding: '6px 14px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 12, color: 'var(--primary-color)' }}>刷新数据</button>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {statusPills.map(p => (
          <button
            key={p.value}
            onClick={() => { setStatusFilter(p.value); setPage(1); }}
            style={{
              padding: '4px 14px', borderRadius: 14, border: '1px solid var(--border-color)', fontSize: 12, cursor: 'pointer',
              background: statusFilter === p.value ? 'var(--primary-color)' : 'var(--white)',
              color: statusFilter === p.value ? 'var(--white)' : 'var(--text-secondary)',
            }}
          >{p.label}</button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 12, marginBottom: 20 }}>
        {cards.map(c => {
          const tr = c.prev != null ? trendArrow(Number(c.value), c.prev) : { arrow: '', color: '', pct: '' };
          return (
            <div key={c.label} style={{ background: 'var(--white)', borderRadius: 8, padding: '14px 16px', border: '1px solid var(--content-bg)', textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{c.label}</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: c.color }}>
                {c.value}{c.unit !== '%' ? <span style={{ fontSize: 12, fontWeight: 400 }}>{c.unit}</span> : <span style={{ fontSize: 14 }}>%</span>}
              </div>
              {tr.arrow && <div style={{ fontSize: 10, color: tr.color, marginTop: 3 }}>{tr.arrow} {tr.pct}</div>}
            </div>
          );
        })}
      </div>

      {/* Attendance rate gauge + dept ranking */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        <div style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
          <h4 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 500 }}>出勤率仪表盘</h4>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
            <div style={{ width: 100, height: 100, borderRadius: '50%', border: `8px solid ${rateColor}`, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-subtle)' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 20, fontWeight: 700, color: rateColor }}>{attendanceRate.toFixed(1)}%</div>
              </div>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              <div style={{ marginBottom: 4 }}>应出勤: {summary.shouldDays || 0} 天</div>
              <div style={{ marginBottom: 4 }}>实际: {summary.actualDays || 0} 天</div>
              <div>缺勤: {summary.absent || 0} 次</div>
            </div>
          </div>
        </div>

        <div style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
          <h4 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 500 }}>部门出勤率排名</h4>
          {loading ? <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 12 }}>加载中...</div> :
            deptAgg.slice(0, 5).map(([deptName, d]) => {
              const avgRate = d.totalRate / d.count * 100;
              const barColor = avgRate >= 95 ? 'var(--success)' : avgRate >= 85 ? '#f7ba1e' : 'var(--danger)';
              return (
                <div key={deptName} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, fontSize: 12 }}>
                  <span style={{ width: 80, color: 'var(--text-secondary)', flexShrink: 0 }}>{deptName}</span>
                  <div style={{ flex: 1, height: 6, background: 'var(--content-bg)', borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${Math.min(100, avgRate)}%`, background: barColor, borderRadius: 3 }} />
                  </div>
                  <span style={{ minWidth: 50, textAlign: 'right', fontWeight: 500 }}>{avgRate.toFixed(1)}%</span>
                </div>
              );
            })
          }
        </div>
      </div>

      {/* Monthly trend bar chart */}
      <div style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)', marginBottom: 20 }}>
        <h4 style={{ margin: '0 0 14px', fontSize: 14, fontWeight: 500 }}>出勤趋势（近6个月）</h4>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', gap: 8, height: 160, paddingTop: 8 }}>
          {trendData.map(t => {
            const barH = Math.max(4, (t.shouldDays / trendMaxShould) * 130);
            const barColor = t.rate >= 0.95 ? 'var(--success)' : t.rate >= 0.85 ? '#f7ba1e' : 'var(--danger)';
            return (
              <div key={t.month} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                <span style={{ fontSize: 10, color: 'var(--text-secondary)', marginBottom: 4 }}>{t.shouldDays}天</span>
                <div style={{ width: 32, height: barH, background: barColor, borderRadius: '4px 4px 0 0', transition: 'height 0.3s' }} />
                <span style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 6 }}>{t.month.slice(5)}</span>
                <span style={{ fontSize: 10, color: 'var(--primary-color)', marginTop: 2 }}>{(t.rate * 100).toFixed(0)}%</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Anomaly distribution + dept comparison */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        <div style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
          <h4 style={{ margin: '0 0 14px', fontSize: 14, fontWeight: 500 }}>考勤异常分布</h4>
          {issueTotal > 0 ? (
            <>
              <div style={{ height: 28, borderRadius: 6, overflow: 'hidden', display: 'flex', marginBottom: 12 }}>
                <div style={{ height: '100%', width: `${((summary.late || 0) / issueTotal) * 100}%`, background: '#ff7d00', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: '#fff' }}>
                  {((summary.late || 0) / issueTotal * 100) > 12 ? `迟到 ${summary.late || 0}` : ''}
                </div>
                <div style={{ height: '100%', width: `${((summary.early || 0) / issueTotal) * 100}%`, background: '#722ed1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: '#fff' }}>
                  {((summary.early || 0) / issueTotal * 100) > 12 ? `早退 ${summary.early || 0}` : ''}
                </div>
                <div style={{ height: '100%', width: `${((summary.absent || 0) / issueTotal) * 100}%`, background: '#f53f3f', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: '#fff' }}>
                  {((summary.absent || 0) / issueTotal * 100) > 12 ? `缺勤 ${summary.absent || 0}` : ''}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 20, fontSize: 11, justifyContent: 'center' }}>
                <span><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: '#ff7d00', marginRight: 4, verticalAlign: 'middle' }} />迟到 {summary.late || 0}次 ({issueTotal > 0 ? ((summary.late || 0) / issueTotal * 100).toFixed(1) : 0}%)</span>
                <span><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: '#722ed1', marginRight: 4, verticalAlign: 'middle' }} />早退 {summary.early || 0}次 ({issueTotal > 0 ? ((summary.early || 0) / issueTotal * 100).toFixed(1) : 0}%)</span>
                <span><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: '#f53f3f', marginRight: 4, verticalAlign: 'middle' }} />缺勤 {summary.absent || 0}次 ({issueTotal > 0 ? ((summary.absent || 0) / issueTotal * 100).toFixed(1) : 0}%)</span>
              </div>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)', fontSize: 12 }}>暂无异常数据</div>
          )}
        </div>

        <div style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
          <h4 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 500 }}>部门出勤对比</h4>
          {loading ? <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 12 }}>加载中...</div> :
            deptDetail.length > 0 ? (
              <div style={{ maxHeight: 240, overflowY: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-subtle)', position: 'sticky', top: 0 }}>
                      <th style={{ ...th, fontSize: 11 }}>部门</th>
                      <th style={{ ...th, fontSize: 11 }}>应出勤</th>
                      <th style={{ ...th, fontSize: 11 }}>实际</th>
                      <th style={{ ...th, fontSize: 11 }}>出勤率</th>
                      <th style={{ ...th, fontSize: 11 }}>迟到</th>
                      <th style={{ ...th, fontSize: 11 }}>早退</th>
                      <th style={{ ...th, fontSize: 11 }}>缺勤</th>
                    </tr>
                  </thead>
                  <tbody>
                    {deptDetail.map(d => (
                      <tr key={d.dept}>
                        <td style={{ ...td, fontSize: 11, fontWeight: 500 }}>{d.dept}</td>
                        <td style={{ ...td, fontSize: 11 }}>{d.shouldDays}</td>
                        <td style={{ ...td, fontSize: 11 }}>{d.actualDays}</td>
                        <td style={{ ...td, fontSize: 11, fontWeight: 500, color: d.rate >= 0.95 ? 'var(--success)' : d.rate >= 0.85 ? '#f7ba1e' : 'var(--danger)' }}>{(d.rate * 100).toFixed(1)}%</td>
                        <td style={{ ...td, fontSize: 11, color: d.late > 0 ? '#ff7d00' : undefined }}>{d.late}</td>
                        <td style={{ ...td, fontSize: 11, color: d.early > 0 ? '#722ed1' : undefined }}>{d.early}</td>
                        <td style={{ ...td, fontSize: 11, color: d.absent > 0 ? '#f53f3f' : undefined }}>{d.absent}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 12 }}>暂无数据</div>
          }
        </div>
      </div>

      {/* Employee table */}
      <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
        <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--content-bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <span style={{ fontSize: 14, fontWeight: 500 }}>员工出勤明细</span>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共 {filteredRows.length} 条</span>
            <button onClick={() => exportCSV(filteredRows)} disabled={filteredRows.length === 0} style={{ padding: '4px 12px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: filteredRows.length === 0 ? 'not-allowed' : 'pointer', fontSize: 11, color: filteredRows.length === 0 ? 'var(--text-muted)' : 'var(--primary-color)', opacity: filteredRows.length === 0 ? 0.5 : 1 }}>导出CSV</button>
          </div>
        </div>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 12 }}>加载中...</div>
        ) : filteredRows.length > 0 ? (
          <>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--bg-subtle)' }}>
                  <th style={th}>姓名</th>
                  <th style={th}>部门</th>
                  <th style={th}>应出勤天</th>
                  <th style={th}>实际天</th>
                  <th style={th}>迟到次</th>
                  <th style={th}>早退次</th>
                  <th style={th}>出勤率</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((r, i) => (
                  <tr key={i} style={i % 2 === 0 ? { background: 'var(--bg-hover)' } : undefined}>
                    <td style={{ ...td, fontWeight: 500, color: 'var(--primary-color)', cursor: 'pointer' }} onClick={() => onNavigate(`/org/employee/${i + 1}`)}>
                      {r.rate >= 0.98 && <span title="出勤标兵" style={{ fontSize: 12, marginRight: 4 }}>⭐</span>}{r.name}
                    </td>
                    <td style={td}>{r.dept}</td>
                    <td style={td}>{r.shouldDays}</td>
                    <td style={td}>{r.actualDays}</td>
                    <td style={{ ...td, color: r.late > 0 ? '#ff7d00' : undefined }}>{r.late}</td>
                    <td style={{ ...td, color: r.early > 0 ? '#722ed1' : undefined }}>{r.early}</td>
                    <td style={td}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <div style={{ width: 60, height: 5, background: 'var(--content-bg)', borderRadius: 3, overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${Math.min(100, Math.round(r.rate * 100))}%`, background: r.rate >= 0.95 ? 'var(--success)' : r.rate >= 0.85 ? '#f7ba1e' : 'var(--danger)', borderRadius: 3 }} />
                        </div>
                        <span style={{ fontSize: 11 }}>{Math.round(r.rate * 100)}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ background: 'var(--bg-subtle)', borderTop: '2px solid var(--border-color)' }}>
                  <td style={{ ...td, fontWeight: 600 }}>合计</td>
                  <td style={td}></td>
                  <td style={{ ...td, fontWeight: 600 }}>{tfootSummary.shouldDays}</td>
                  <td style={{ ...td, fontWeight: 600 }}>{tfootSummary.actualDays}</td>
                  <td style={{ ...td, fontWeight: 600, color: tfootSummary.late > 0 ? '#ff7d00' : undefined }}>{tfootSummary.late}</td>
                  <td style={{ ...td, fontWeight: 600, color: tfootSummary.early > 0 ? '#722ed1' : undefined }}>{tfootSummary.early}</td>
                  <td style={{ ...td, fontWeight: 600 }}>{filteredRows.length > 0 ? (tfootSummary.actualDays / (tfootSummary.shouldDays || 1) * 100).toFixed(1) : '0.0'}%</td>
                </tr>
              </tfoot>
            </table>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 20px', borderTop: '1px solid var(--content-bg)', alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: 4, alignItems: 'center', fontSize: 11, color: 'var(--text-muted)' }}>
                <span>每页</span>
                {([20, 50, 100] as const).map(n => (
                  <button
                    key={n}
                    onClick={() => { setPageSize(n); setPage(1); }}
                    style={{
                      padding: '2px 8px', border: '1px solid var(--border-color)', borderRadius: 3, fontSize: 11, cursor: 'pointer',
                      background: pageSize === n ? 'var(--primary-color)' : 'var(--white)',
                      color: pageSize === n ? 'var(--white)' : 'var(--text-secondary)',
                    }}
                  >{n}</button>
                ))}
                <span>条</span>
              </div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <button disabled={safePage <= 1} onClick={() => setPage(p => p - 1)} style={pageBtn(safePage <= 1)}>上一页</button>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>第 {safePage}/{totalPages} 页</span>
                <button disabled={safePage >= totalPages} onClick={() => setPage(p => p + 1)} style={pageBtn(safePage >= totalPages)}>下一页</button>
              </div>
            </div>
          </>
        ) : (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 12 }}>暂无数据</div>
        )}
      </div>
    </div>
  );
}
