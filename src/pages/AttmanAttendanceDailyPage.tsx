import { useState, useEffect, useMemo, useCallback } from 'react';
import { attmanDailyStatsApi, orgApi, type AttendanceDailyStat } from '../api/client';

interface Props {
  onNavigate: (path: string) => void;
}

function fmtDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function getMonday(d: Date): Date {
  const dt = new Date(d);
  const day = dt.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  dt.setDate(dt.getDate() + diff);
  return dt;
}

export default function AttmanAttendanceDailyPage({ onNavigate }: Props) {
  const now = new Date();
  const defaultDateFrom = fmtDate(new Date(now.getFullYear(), now.getMonth(), 1));
  const defaultDateTo = fmtDate(now);

  const [dateFrom, setDateFrom] = useState(defaultDateFrom);
  const [dateTo, setDateTo] = useState(defaultDateTo);
  const [department, setDepartment] = useState('');
  const [departments, setDepartments] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<AttendanceDailyStat[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // Auto-dismiss error after 5 seconds
  useEffect(() => {
    if (!error) return;
    const t = setTimeout(() => setError(null), 5000);
    return () => clearTimeout(t);
  }, [error]);

  // Load department list
  useEffect(() => {
    orgApi.departments().then(res => {
      setDepartments([...new Set(res.map(d => d.name))]);
    }).catch(() => {});
  }, []);

  // Load daily stats
  useEffect(() => {
    setLoading(true);
    setPage(1);
    const dept = department || undefined;
    attmanDailyStatsApi.list(dateFrom, dateTo, dept)
      .then(res => { setRecords(res.data ?? []); setLoading(false); })
      .catch(() => { setError('日报数据加载失败'); setLoading(false); });
  }, [dateFrom, dateTo, department]);

  // Full-period totals across all filtered records
  const totals = useMemo(() => records.reduce((acc, r) => ({
    totalHeadcount: acc.totalHeadcount + r.totalHeadcount,
    presentCount: acc.presentCount + r.presentCount,
    lateCount: acc.lateCount + r.lateCount,
    earlyCount: acc.earlyCount + r.earlyCount,
    absentCount: acc.absentCount + r.absentCount,
    leaveCount: acc.leaveCount + r.leaveCount,
    overtimeTotal: acc.overtimeTotal + r.overtimeTotal,
  }), { totalHeadcount: 0, presentCount: 0, lateCount: 0, earlyCount: 0, absentCount: 0, leaveCount: 0, overtimeTotal: 0 }), [records]);

  const overallRate = totals.totalHeadcount > 0
    ? Math.round(totals.presentCount / totals.totalHeadcount * 100)
    : 0;

  // Trend: compare second half of records vs first half for directional arrows
  const trend = useMemo(() => {
    if (records.length < 4) return { rate: 0, late: 0, early: 0, absent: 0, leave: 0 };
    const mid = Math.floor(records.length / 2);
    const avg = (arr: AttendanceDailyStat[], k: keyof Pick<AttendanceDailyStat, 'attendanceRate' | 'lateCount' | 'earlyCount' | 'absentCount' | 'leaveCount'>) =>
      arr.reduce((s, r) => s + Number(r[k]), 0) / arr.length;
    const first = records.slice(0, mid);
    const second = records.slice(mid);
    return {
      rate: avg(second, 'attendanceRate') - avg(first, 'attendanceRate'),
      late: avg(second, 'lateCount') - avg(first, 'lateCount'),
      early: avg(second, 'earlyCount') - avg(first, 'earlyCount'),
      absent: avg(second, 'absentCount') - avg(first, 'absentCount'),
      leave: avg(second, 'leaveCount') - avg(first, 'leaveCount'),
    };
  }, [records]);

  const trendArrow = (val: number, positiveIsGood: boolean) => {
    if (Math.abs(val) < 0.5) return { char: '▬', color: 'var(--text-muted)' };
    const up = val > 0;
    if (positiveIsGood) return { char: up ? '▲' : '▼', color: up ? 'var(--success)' : 'var(--danger)' };
    return { char: up ? '▲' : '▼', color: up ? 'var(--danger)' : 'var(--success)' };
  };

  const rateTrend = trendArrow(trend.rate, true);
  const lateTrend = trendArrow(trend.late, false);
  const earlyTrend = trendArrow(trend.early, false);
  const absentTrend = trendArrow(trend.absent, false);
  const leaveTrend = trendArrow(trend.leave, false);

  // Sparkline: last 14 days
  const sparkData = useMemo(() => records.slice(-14), [records]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(records.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRecords = records.slice((safePage - 1) * pageSize, safePage * pageSize);

  // Page-level summary totals
  const pageTotals = useMemo(() => pageRecords.reduce((acc, r) => ({
    totalHeadcount: acc.totalHeadcount + r.totalHeadcount,
    presentCount: acc.presentCount + r.presentCount,
    lateCount: acc.lateCount + r.lateCount,
    earlyCount: acc.earlyCount + r.earlyCount,
    absentCount: acc.absentCount + r.absentCount,
    leaveCount: acc.leaveCount + r.leaveCount,
    overtimeTotal: acc.overtimeTotal + r.overtimeTotal,
  }), { totalHeadcount: 0, presentCount: 0, lateCount: 0, earlyCount: 0, absentCount: 0, leaveCount: 0, overtimeTotal: 0 }), [pageRecords]);

  const pageRate = pageTotals.totalHeadcount > 0
    ? Math.round(pageTotals.presentCount / pageTotals.totalHeadcount * 100)
    : 0;

  // ---- Quick-date actions ----

  const setThisWeek = useCallback(() => {
    setDateFrom(fmtDate(getMonday(new Date())));
    setDateTo(fmtDate(new Date()));
  }, []);

  const setThisMonth = useCallback(() => {
    const d = new Date();
    setDateFrom(fmtDate(new Date(d.getFullYear(), d.getMonth(), 1)));
    setDateTo(fmtDate(d));
  }, []);

  const setLastMonth = useCallback(() => {
    const d = new Date();
    setDateFrom(fmtDate(new Date(d.getFullYear(), d.getMonth() - 1, 1)));
    setDateTo(fmtDate(new Date(d.getFullYear(), d.getMonth(), 0)));
  }, []);

  const clearFilters = useCallback(() => {
    setDateFrom(defaultDateFrom);
    setDateTo(defaultDateTo);
    setDepartment('');
  }, [defaultDateFrom, defaultDateTo]);

  const hasFilters = dateFrom !== defaultDateFrom || dateTo !== defaultDateTo || department !== '';

  // Export CSV
  const exportCSV = useCallback(() => {
    const header = '日期,应到人数,实到人数,迟到,早退,缺勤,请假,加班总时长(h),出勤率(%)';
    const rows = records.map(r =>
      `${r.date},${r.totalHeadcount},${r.presentCount},${r.lateCount},${r.earlyCount},${r.absentCount},${r.leaveCount},${r.overtimeTotal},${r.attendanceRate}`);
    const csv = '﻿' + header + '\n' + rows.join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `考勤日报_${dateFrom}_${dateTo}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [records, dateFrom, dateTo]);

  const pageBtn = (target: number, label: string, disabled: boolean) => (
    <button disabled={disabled} onClick={() => setPage(target)}
      style={{ padding: '4px 10px', border: '1px solid var(--border-color)', borderRadius: 4, background: disabled ? 'var(--bg-subtle)' : 'var(--white)', cursor: disabled ? 'not-allowed' : 'pointer', fontSize: 12, color: disabled ? 'var(--text-muted)' : 'var(--text-primary)', whiteSpace: 'nowrap' }}>
      {label}
    </button>
  );

  // Stat card definitions
  const statCards = [
    { label: '出勤率', value: records.length > 0 ? `${overallRate}%` : '-', color: 'var(--success)', trend: rateTrend },
    { label: '迟到总人次', value: `${totals.lateCount}`, color: '#fa8c16', trend: lateTrend },
    { label: '早退总人次', value: `${totals.earlyCount}`, color: '#ff7d00', trend: earlyTrend },
    { label: '缺勤总人次', value: `${totals.absentCount}`, color: 'var(--danger)', trend: absentTrend },
    { label: '请假总人次', value: `${totals.leaveCount}`, color: '#722ed1', trend: leaveTrend },
  ];

  // ---- Render ----

  return (
    <div style={{ padding: 16, backgroundColor: 'var(--bg-hover)', minHeight: '100%', fontSize: 13 }}>
      {/* Breadcrumb */}
      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>
        <span style={{ cursor: 'pointer', color: 'var(--text-muted)' }} onClick={() => onNavigate('/attendance')}>考勤管理</span>
        <span style={{ margin: '0 6px' }}>/</span>
        <span style={{ color: 'var(--text-primary)' }}>考勤日报</span>
      </div>

      {/* Title */}
      <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 600, color: 'var(--text-primary)' }}>考勤日报</h2>
      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16 }}>
        每日考勤数据统计与分析，支持按日期范围和部门筛选
      </div>

      {/* Error Banner (inline, no CSS class dependency) */}
      {error && (
        <div style={{ background: '#fff2f0', border: '1px solid #ffccc7', borderRadius: 6, padding: '10px 16px', marginBottom: 12, fontSize: 12, color: 'var(--danger)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>{error}</span>
          <span style={{ cursor: 'pointer', fontWeight: 600, marginLeft: 12, fontSize: 14 }} onClick={() => setError(null)}>&times;</span>
        </div>
      )}

      {/* Stat Cards (5-col, white bg, borderRadius 8, padding 16px 20px) */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 12, flexWrap: 'wrap' }}>
        {statCards.map((c, i) => (
          <div key={i} style={{ flex: '1 1 160px', minWidth: 140, maxWidth: 220, background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{c.label}</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span style={{ fontSize: 28, fontWeight: 700, color: c.color }}>{c.value}</span>
              <span style={{ fontSize: 13, color: c.trend.color, fontWeight: 600 }}>{c.trend.char}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Sparkline: attendance rate trend (last 7–14 days) */}
      {sparkData.length > 0 && (
        <div style={{ background: 'var(--white)', borderRadius: 8, border: '1px solid var(--border-color)', padding: '16px 20px', marginBottom: 12 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 12 }}>出勤率趋势（近{sparkData.length}天）</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 80, padding: '0 4px' }}>
            {sparkData.map((r, i) => {
              const barH = Math.max(4, (r.attendanceRate / 100) * 80);
              const barC = r.attendanceRate >= 95 ? 'var(--success)' : r.attendanceRate >= 90 ? 'var(--primary-color)' : r.attendanceRate >= 80 ? 'var(--warning)' : 'var(--danger)';
              return (
                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                  <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{r.attendanceRate}%</span>
                  <div style={{ width: '100%', maxWidth: 32, height: barH, borderRadius: '3px 3px 0 0', background: barC, transition: 'height 0.3s ease' }} />
                  <span style={{ fontSize: 9, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{r.date.slice(5)}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filter Bar: date range, quick-date buttons, department, clear, export */}
      <div style={{ background: 'var(--white)', borderRadius: 8, padding: '12px 16px', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 12, border: '1px solid var(--border-color)', flexWrap: 'wrap' }}>
        <span style={{ fontSize: 12, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>日期范围:</span>
        <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} style={inputStyle} />
        <span style={{ color: 'var(--text-muted)' }}>~</span>
        <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} style={inputStyle} />

        <button onClick={setThisWeek} style={quickBtnStyle}>本周</button>
        <button onClick={setThisMonth} style={quickBtnStyle}>本月</button>
        <button onClick={setLastMonth} style={quickBtnStyle}>上月</button>

        <div style={{ width: 1, height: 18, background: 'var(--border-color)' }} />

        <span style={{ fontSize: 12, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>部门:</span>
        <select value={department} onChange={e => setDepartment(e.target.value)} style={{ ...selectStyle, minWidth: 130 }}>
          <option value="">全部部门</option>
          {departments.map(d => <option key={d} value={d}>{d}</option>)}
        </select>

        {hasFilters && <button onClick={clearFilters} style={clearBtnStyle}>清除筛选</button>}

        <div style={{ flex: 1 }} />

        <button onClick={exportCSV} style={exportBtnStyle}>
          <span style={{ fontSize: 13 }}>&#8615;</span>
          <span>导出日报</span>
        </button>
      </div>

      {/* Data Table */}
      <div style={{ background: 'var(--white)', borderRadius: 8, border: '1px solid var(--border-color)', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                <th style={thStyle}>日期</th>
                <th style={thStyle}>应到人数</th>
                <th style={thStyle}>实到人数</th>
                <th style={thStyle}>迟到</th>
                <th style={thStyle}>早退</th>
                <th style={thStyle}>缺勤</th>
                <th style={thStyle}>请假</th>
                <th style={thStyle}>加班总时长</th>
                <th style={thStyle}>出勤率</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={9} style={emptyCellStyle}>加载中...</td></tr>
              ) : pageRecords.length === 0 ? (
                <tr><td colSpan={9} style={emptyCellStyle}>暂无日报数据</td></tr>
              ) : (
                <>
                  {pageRecords.map(r => (
                    <tr key={r.id ?? r.date} style={{ borderBottom: '1px solid var(--bg-hover)' }}>
                      <td style={{ ...tdStyle, fontWeight: 500 }}>{r.date}</td>
                      <td style={tdStyle}>{r.totalHeadcount}</td>
                      <td style={{ ...tdStyle, color: 'var(--success)', fontWeight: 500 }}>{r.presentCount}</td>
                      <td style={{ ...tdStyle, color: r.lateCount > 0 ? '#fa8c16' : 'var(--text-muted)' }}>{r.lateCount}</td>
                      <td style={{ ...tdStyle, color: r.earlyCount > 0 ? '#ff7d00' : 'var(--text-muted)' }}>{r.earlyCount}</td>
                      <td style={{ ...tdStyle, color: r.absentCount > 0 ? 'var(--danger)' : 'var(--text-muted)' }}>{r.absentCount}</td>
                      <td style={{ ...tdStyle, color: r.leaveCount > 0 ? '#722ed1' : 'var(--text-muted)' }}>{r.leaveCount}</td>
                      <td style={tdStyle}>{r.overtimeTotal}h</td>
                      <td style={{ ...tdStyle, fontWeight: 600, color: r.attendanceRate >= 95 ? 'var(--success)' : r.attendanceRate >= 90 ? 'var(--warning)' : 'var(--danger)' }}>
                        {r.attendanceRate}%
                      </td>
                    </tr>
                  ))}
                  {/* Summary Row */}
                  <tr style={{ background: 'var(--bg-subtle)', borderTop: '2px solid var(--border-color)' }}>
                    <td style={{ ...tdStyle, fontWeight: 600 }}>本页合计</td>
                    <td style={{ ...tdStyle, fontWeight: 600 }}>{pageTotals.totalHeadcount}</td>
                    <td style={{ ...tdStyle, color: 'var(--success)', fontWeight: 600 }}>{pageTotals.presentCount}</td>
                    <td style={{ ...tdStyle, color: '#fa8c16', fontWeight: 600 }}>{pageTotals.lateCount}</td>
                    <td style={{ ...tdStyle, color: '#ff7d00', fontWeight: 600 }}>{pageTotals.earlyCount}</td>
                    <td style={{ ...tdStyle, color: 'var(--danger)', fontWeight: 600 }}>{pageTotals.absentCount}</td>
                    <td style={{ ...tdStyle, color: '#722ed1', fontWeight: 600 }}>{pageTotals.leaveCount}</td>
                    <td style={{ ...tdStyle, fontWeight: 600 }}>{pageTotals.overtimeTotal}h</td>
                    <td style={{ ...tdStyle, fontWeight: 600, color: pageRate >= 95 ? 'var(--success)' : pageRate >= 90 ? 'var(--warning)' : 'var(--danger)' }}>
                      {pageRate}%
                    </td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {records.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, padding: '10px 16px', background: 'var(--white)', borderRadius: 8, border: '1px solid var(--border-color)' }}>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>共 {records.length} 条</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {pageBtn(1, '首页', safePage <= 1)}
            {pageBtn(safePage - 1, '上一页', safePage <= 1)}
            <span style={{ fontSize: 12, color: 'var(--text-primary)', minWidth: 80, textAlign: 'center' as const }}>第 {safePage}/{totalPages} 页</span>
            {pageBtn(safePage + 1, '下一页', safePage >= totalPages)}
            {pageBtn(totalPages, '末页', safePage >= totalPages)}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>每页</span>
            <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }} style={selectStyle}>
              <option value={10}>10条</option>
              <option value={20}>20条</option>
              <option value={50}>50条</option>
            </select>
          </div>
        </div>
      )}
    </div>
  );
}

// ---- Inline style constants ----

const inputStyle: React.CSSProperties = {
  border: '1px solid var(--border-color)', borderRadius: 4, padding: '5px 10px',
  fontSize: 12, background: 'var(--white)', outline: 'none',
};

const selectStyle: React.CSSProperties = {
  border: '1px solid var(--border-color)', borderRadius: 4, padding: '5px 10px',
  fontSize: 12, background: 'var(--white)', outline: 'none', cursor: 'pointer',
};

const quickBtnStyle: React.CSSProperties = {
  padding: '4px 12px', border: '1px solid var(--border-color)', borderRadius: 4,
  background: 'var(--white)', cursor: 'pointer', fontSize: 12,
  color: 'var(--text-secondary)', whiteSpace: 'nowrap',
};

const clearBtnStyle: React.CSSProperties = {
  padding: '4px 12px', border: '1px solid var(--danger)', borderRadius: 4,
  background: 'var(--white)', cursor: 'pointer', fontSize: 12,
  color: 'var(--danger)', whiteSpace: 'nowrap',
};

const exportBtnStyle: React.CSSProperties = {
  padding: '6px 14px', background: 'var(--primary-color)', color: '#fff',
  border: '1px solid var(--primary-color)', borderRadius: 4, fontSize: 12,
  cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap',
};

const thStyle: React.CSSProperties = {
  padding: '10px 12px', textAlign: 'left', fontWeight: 500,
  color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12,
};

const tdStyle: React.CSSProperties = {
  padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap',
};

const emptyCellStyle: React.CSSProperties = {
  textAlign: 'center', padding: 40, color: 'var(--text-muted)',
};
