import { useState, useEffect, useMemo } from 'react';
import { request } from '../api/client';

interface Props {
  onNavigate: (path: string) => void;
}

interface Row {
  name: string;
  dept: string;
  shouldDays: number;
  actualDays: number;
  overtime: number;
  leaveDays: number;
  bizTravel: number;
  errand: number;
}

interface StatCard {
  label: string;
  value: number;
  color: string;
  unit: string;
}

interface DeptBar {
  name: string;
  count: number;
  totalShould: number;
  totalOvertime: number;
  totalLeave: number;
  totalActual: number;
}

const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12 };
const td: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' };

function pageBtn(disabled: boolean): React.CSSProperties {
  return {
    padding: '4px 10px', border: '1px solid var(--border-color)', borderRadius: 4,
    background: disabled ? 'var(--content-bg)' : '#fff',
    cursor: disabled ? 'not-allowed' : 'pointer',
    fontSize: 12, color: disabled ? 'var(--text-muted)' : 'var(--text-primary)',
    opacity: disabled ? 0.5 : 1,
  };
}

export default function AttmanMonthlyDetailPage({ onNavigate }: Props) {
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<Row[]>([]);
  const [month, setMonth] = useState('2026-05');
  const [dept, setDept] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 20;

  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);

  useEffect(() => {
    setLoading(true);
    setPage(1);
    const qs = new URLSearchParams({ month });
    if (dept) qs.set('dept', dept);
    request<{ data: Row[] }>(`/attman/stats/monthly-detail?${qs}`)
      .then((r) => { setRows(r.data || []); setLoading(false); })
      .catch(() => { setError('月报明细加载失败'); setLoading(false); });
  }, [month, dept]);

  const totalShould = useMemo(() => rows.reduce((s, r) => s + r.shouldDays, 0), [rows]);
  const totalActual = useMemo(() => rows.reduce((s, r) => s + r.actualDays, 0), [rows]);
  const totalOvertime = useMemo(() => rows.reduce((s, r) => s + r.overtime, 0), [rows]);
  const totalLeave = useMemo(() => rows.reduce((s, r) => s + r.leaveDays, 0), [rows]);
  const totalBizTravel = useMemo(() => rows.reduce((s, r) => s + r.bizTravel, 0), [rows]);
  const totalErrand = useMemo(() => rows.reduce((s, r) => s + r.errand, 0), [rows]);

  const deptCount = useMemo(() => new Set(rows.map((r) => r.dept)).size, [rows]);

  const absentDays = useMemo(() => {
    return rows.reduce((s, r) => s + Math.max(0, r.shouldDays - r.actualDays), 0);
  }, [rows]);

  const attendanceRate = useMemo(() => {
    if (totalShould === 0) return 0;
    return (totalActual / totalShould) * 100;
  }, [totalActual, totalShould]);

  const avgOvertime = useMemo(() => {
    if (rows.length === 0) return 0;
    return totalOvertime / rows.length;
  }, [rows.length, totalOvertime]);

  const avgLeave = useMemo(() => {
    if (rows.length === 0) return 0;
    return totalLeave / rows.length;
  }, [rows.length, totalLeave]);

  const deptBars: DeptBar[] = useMemo(() => {
    const agg: Record<string, { count: number; totalShould: number; totalOvertime: number; totalLeave: number; totalActual: number }> = {};
    rows.forEach((r) => {
      if (!agg[r.dept]) agg[r.dept] = { count: 0, totalShould: 0, totalOvertime: 0, totalLeave: 0, totalActual: 0 };
      agg[r.dept].count++;
      agg[r.dept].totalShould += r.shouldDays;
      agg[r.dept].totalOvertime += r.overtime;
      agg[r.dept].totalLeave += r.leaveDays;
      agg[r.dept].totalActual += r.actualDays;
    });
    return Object.entries(agg).map(([name, d]) => ({ name, ...d })).sort((a, b) => b.totalShould - a.totalShould);
  }, [rows]);

  const deptMaxShould = Math.max(...deptBars.map((d) => d.totalShould), 1);
  const deptMaxOvertime = Math.max(...deptBars.map((d) => d.totalOvertime), 1);

  const rateColor = attendanceRate >= 95 ? 'var(--success)' : attendanceRate >= 85 ? '#f7ba1e' : 'var(--danger)';

  const cards: StatCard[] = [
    { label: '总应出勤天数', value: totalShould, color: '#3370ff', unit: '天' },
    { label: '总实际天数', value: totalActual, color: '#00b42a', unit: '天' },
    { label: '总加班时数', value: totalOvertime, color: '#ff7d00', unit: 'h' },
    { label: '总请假天数', value: totalLeave, color: '#f53f3f', unit: '天' },
  ];

  const secondaryCards: StatCard[] = [
    { label: '出勤率', value: parseFloat(attendanceRate.toFixed(1)), color: rateColor, unit: '%' },
    { label: '人均加班时数', value: parseFloat(avgOvertime.toFixed(1)), color: '#722ed1', unit: 'h' },
    { label: '总出差天数', value: totalBizTravel, color: '#14c9c9', unit: '天' },
    { label: '总公出天数', value: totalErrand, color: '#00b42a', unit: '天' },
  ];

  const tertiaryCards: StatCard[] = [
    { label: '覆盖部门数', value: deptCount, color: '#3370ff', unit: '个' },
    { label: '总人数', value: rows.length, color: '#14c9c9', unit: '人' },
    { label: '缺勤天数', value: absentDays, color: '#f53f3f', unit: '天' },
    { label: '人均请假天数', value: parseFloat(avgLeave.toFixed(1)), color: '#ff7d00', unit: '天' },
  ];

  const paged = rows.slice((page - 1) * pageSize, page * pageSize);
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const safePage = Math.min(page, totalPages);

  const handleExport = () => {
    setExporting(true);
    if (rows.length === 0) { setExporting(false); return; }
    const head = '﻿姓名,部门,应出勤,实际,加班时数,请假天,出差天,公出天\n';
    const body = rows.map((r) => [r.name, r.dept, r.shouldDays, r.actualDays, r.overtime, r.leaveDays, r.bizTravel, r.errand].join(',')).join('\n');
    const blob = new Blob([head + body], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `月报明细_${month}.csv`; a.click();
    setExporting(false);
  };

  return (
    <div style={{ padding: '20px 24px', minHeight: '100%' }}>
      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>考勤管理 / 月报明细</div>
      <h2 style={{ margin: '0 0 16px', fontSize: 18, fontWeight: 600 }}>月报明细</h2>

      {error && <div style={{ marginBottom: 12, padding: '8px 14px', background: '#fff2f0', border: '1px solid #ffccc7', borderRadius: 6, color: '#f53f3f', fontSize: 12 }}>{error}</div>}

      <div style={{ display: 'flex', gap: 12, marginBottom: 20, alignItems: 'center', flexWrap: 'wrap' }}>
        <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} style={{ padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, outline: 'none' }} />
        <input placeholder="部门筛选" value={dept} onChange={(e) => setDept(e.target.value)} style={{ padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, width: 160, outline: 'none' }} />
        {dept && <button onClick={() => setDept('')} style={{ padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 12, color: 'var(--text-secondary)' }}>清除</button>}
        <button onClick={handleExport} disabled={exporting} style={{ padding: '6px 14px', background: 'var(--primary-color)', color: '#fff', border: 'none', borderRadius: 4, cursor: exporting ? 'not-allowed' : 'pointer', fontSize: 12, opacity: exporting ? 0.7 : 1 }}>{exporting ? '导出中...' : '导出CSV'}</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 12 }}>
        {cards.map((c) => (
          <div key={c.label} style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)', textAlign: 'center' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{c.label}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: c.color }}>{c.value}<span style={{ fontSize: 12, fontWeight: 400 }}> {c.unit}</span></div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 12 }}>
        {secondaryCards.map((c) => (
          <div key={c.label} style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)', textAlign: 'center' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{c.label}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: c.color }}>{c.value}<span style={{ fontSize: 12, fontWeight: 400 }}> {c.unit}</span></div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {tertiaryCards.map((c) => (
          <div key={c.label} style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)', textAlign: 'center' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{c.label}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: c.color }}>{c.value}<span style={{ fontSize: 12, fontWeight: 400 }}> {c.unit}</span></div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        <div style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
          <h4 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 500 }}>出勤率概览</h4>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 12 }}>加载中...</div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
              <div style={{ width: 96, height: 96, borderRadius: '50%', border: `6px solid ${rateColor}`, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-subtle)' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 18, fontWeight: 700, color: rateColor }}>{attendanceRate.toFixed(1)}%</div>
                </div>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                <div style={{ marginBottom: 6 }}>应出勤: {totalShould} 天</div>
                <div style={{ marginBottom: 6 }}>实际出勤: {totalActual} 天</div>
                <div style={{ marginBottom: 6 }}>缺勤: {absentDays} 天</div>
                <div>总人数: {rows.length} 人</div>
              </div>
            </div>
          )}
        </div>

        <div style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
          <h4 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 500 }}>部门应出勤分布</h4>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 12 }}>加载中...</div>
          ) : deptBars.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {deptBars.slice(0, 6).map((d) => {
                const deptRate = d.totalShould > 0 ? (d.totalActual / d.totalShould * 100) : 0;
                const deptRateColor = deptRate >= 95 ? 'var(--success)' : deptRate >= 85 ? '#f7ba1e' : 'var(--danger)';
                return (
                  <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                    <span style={{ width: 72, color: 'var(--text-secondary)', flexShrink: 0 }}>{d.name}</span>
                    <div style={{ flex: 1, height: 6, background: 'var(--content-bg)', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${(d.totalShould / deptMaxShould) * 100}%`, background: 'var(--primary-color)', borderRadius: 3 }} />
                    </div>
                    <span style={{ minWidth: 52, textAlign: 'right', fontWeight: 500 }}>{d.totalShould}天</span>
                    <span style={{ minWidth: 40, textAlign: 'right', color: deptRateColor, fontWeight: 500 }}>{deptRate.toFixed(1)}%</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 12 }}>暂无数据</div>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        <div style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
          <h4 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 500 }}>部门加班时数对比</h4>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 12 }}>加载中...</div>
          ) : deptBars.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {deptBars.map((d) => (
                <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                  <span style={{ width: 72, color: 'var(--text-secondary)', flexShrink: 0 }}>{d.name}</span>
                  <div style={{ flex: 1, height: 6, background: 'var(--content-bg)', borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${deptMaxOvertime > 0 ? (d.totalOvertime / deptMaxOvertime) * 100 : 0}%`, background: '#ff7d00', borderRadius: 3 }} />
                  </div>
                  <span style={{ minWidth: 50, textAlign: 'right', fontWeight: 500 }}>{d.totalOvertime}h</span>
                  <span style={{ minWidth: 36, textAlign: 'right', color: 'var(--text-muted)' }}>{d.count}人</span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 12 }}>暂无数据</div>
          )}
        </div>

        <div style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
          <h4 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 500 }}>部门请假天数对比</h4>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 12 }}>加载中...</div>
          ) : deptBars.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {deptBars.map((d) => {
                const deptMaxLeave = Math.max(...deptBars.map((x) => x.totalLeave), 1);
                return (
                  <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                    <span style={{ width: 72, color: 'var(--text-secondary)', flexShrink: 0 }}>{d.name}</span>
                    <div style={{ flex: 1, height: 6, background: 'var(--content-bg)', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${(d.totalLeave / deptMaxLeave) * 100}%`, background: '#f53f3f', borderRadius: 3 }} />
                    </div>
                    <span style={{ minWidth: 48, textAlign: 'right', fontWeight: 500 }}>{d.totalLeave}天</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 12 }}>暂无数据</div>
          )}
        </div>
      </div>

      <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
        <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--content-bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 14, fontWeight: 500 }}>员工月报明细</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共 {rows.length} 条</span>
        </div>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 12 }}>加载中...</div>
        ) : rows.length > 0 ? (
          <>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--bg-subtle)' }}>
                  <th style={th}>姓名</th>
                  <th style={th}>部门</th>
                  <th style={th}>应出勤</th>
                  <th style={th}>实际</th>
                  <th style={th}>加班时数</th>
                  <th style={th}>请假天</th>
                  <th style={th}>出差天</th>
                  <th style={th}>公出天</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((r, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--content-bg)' }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLTableRowElement).style.background = 'var(--bg-hover)'; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLTableRowElement).style.background = ''; }}>
                    <td style={{ ...td, fontWeight: 500, color: 'var(--primary-color)', cursor: 'pointer' }} onClick={() => onNavigate(`/org/employee/${i + 1}`)}>{r.name}</td>
                    <td style={td}>{r.dept}</td>
                    <td style={td}>{r.shouldDays}</td>
                    <td style={td}>{r.actualDays}</td>
                    <td style={{ ...td, color: r.overtime > 0 ? '#ff7d00' : td.color }}>{r.overtime}h</td>
                    <td style={td}>{r.leaveDays}</td>
                    <td style={td}>{r.bizTravel}</td>
                    <td style={td}>{r.errand}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ background: 'var(--bg-subtle)', borderTop: '2px solid var(--border-color)' }}>
                  <td style={{ ...td, fontWeight: 600 }}>合计</td>
                  <td style={td}></td>
                  <td style={{ ...td, fontWeight: 600 }}>{totalShould}</td>
                  <td style={{ ...td, fontWeight: 600 }}>{totalActual}</td>
                  <td style={{ ...td, fontWeight: 600 }}>{totalOvertime}h</td>
                  <td style={{ ...td, fontWeight: 600 }}>{totalLeave}</td>
                  <td style={{ ...td, fontWeight: 600 }}>{totalBizTravel}</td>
                  <td style={{ ...td, fontWeight: 600 }}>{totalErrand}</td>
                </tr>
              </tfoot>
            </table>
            <div style={{ display: 'flex', justifyContent: 'center', padding: '12px 20px', borderTop: '1px solid var(--content-bg)', gap: 6, alignItems: 'center' }}>
              <button disabled={safePage <= 1} onClick={() => setPage((p) => p - 1)} style={pageBtn(safePage <= 1)}>上一页</button>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>第 {safePage}/{totalPages} 页</span>
              <button disabled={safePage >= totalPages} onClick={() => setPage((p) => p + 1)} style={pageBtn(safePage >= totalPages)}>下一页</button>
            </div>
          </>
        ) : (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 12 }}>暂无数据</div>
        )}
      </div>
    </div>
  );
}
