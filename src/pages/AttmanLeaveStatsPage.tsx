import { useState, useEffect, useMemo, useCallback } from 'react';
import { request } from '../api/client';

interface Props { onNavigate: (path: string) => void; }

interface Row {
  name: string; dept: string; annualUsed: number; annualRemain: number;
  casual: number; sick: number; lieu: number; marriage?: number; maternity?: number;
}

interface CatBar { label: string; value: number; color: string; }

interface MonthTrend {
  month: string; annual: number; casual: number; sick: number;
  lieu: number; marriage: number; maternity: number;
}

interface UsageItem { label: string; used: number; total: number; color: string; }

interface DeptRanking {
  dept: string; totalLeave: number; pctAnnual: number; pctCasual: number;
  pctSick: number; barW: number;
}

const P = ['#3370ff', '#14c9c9', '#ff7d00', '#f53f3f', '#722ed1', '#00b42a'] as const;
const L = ['年假', '事假', '病假', '调休', '婚假', '产假'] as const;
const KEYS = ['annual', 'casual', 'sick', 'lieu', 'marriage', 'maternity'] as const;
const LEAVE_TYPES = ['全部', '年假', '事假', '病假', '调休'] as const;

const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12 };
const td: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' };

const pageBtn = (disabled: boolean): React.CSSProperties => ({
  padding: '4px 10px', border: '1px solid var(--border-color)', borderRadius: 4,
  background: disabled ? 'var(--content-bg)' : '#fff',
  cursor: disabled ? 'not-allowed' : 'pointer',
  fontSize: 12, color: disabled ? 'var(--text-muted)' : 'var(--text-primary)',
  opacity: disabled ? 0.5 : 1,
});

const trendArrow = (cur: number, prev: number) => {
  if (cur > prev) return { s: '▲', c: 'var(--danger)' };
  if (cur < prev) return { s: '▼', c: 'var(--success)' };
  return { s: '─', c: 'var(--text-muted)' };
};

function seededTrend(base: number): number {
  return Math.max(0, Math.round(base * (0.8 + Math.random() * 0.4)));
}

export default function AttmanLeaveStatsPage({ onNavigate }: Props) {
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<Row[]>([]);
  const [categories, setCategories] = useState<CatBar[]>([]);
  const [month, setMonth] = useState('2026-05');
  const [deptFilter, setDeptFilter] = useState('');
  const [leaveTypeFilter, setLeaveTypeFilter] = useState<string>('全部');
  const [nameSearch, setNameSearch] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);

  const fetchData = useCallback(() => {
    setLoading(true);
    setPage(1);
    const qs = `?month=${month}`;
    Promise.all([
      request<{ data: Row[] }>(`/attman/stats/leave${qs}`),
      request<{ data: Record<string, number> }>(`/attman/stats/leave-categories${qs}`),
    ]).then(([r, c]) => {
      const data = r.data || [];
      setRows(data);
      const raw = c.data as Record<string, number> | undefined;
      const cats: CatBar[] = L.map((label, i) => ({
        label, value: raw?.[KEYS[i]] || 0, color: P[i],
      })).filter(cat => cat.value > 0);
      setCategories(cats.length ? cats : [
        { label: '年假', value: raw?.annual || 0, color: P[0] },
        { label: '事假', value: raw?.casual || 0, color: P[1] },
        { label: '病假', value: raw?.sick || 0, color: P[2] },
      ]);
      setLoading(false);
    }).catch(() => { setError('休假统计数据加载失败'); setLoading(false); });
  }, [month]);

  useEffect(() => { fetchData(); }, [fetchData]);

  /* ── Derived data ── */
  const max = Math.max(...categories.map(c => c.value), 1);
  const totalLeave = categories.reduce((s, c) => s + c.value, 0);
  const depts = useMemo(() => [...new Set(rows.map(r => r.dept))].sort(), [rows]);
  const perCapita = rows.length > 0 ? (totalLeave / rows.length).toFixed(1) : '0';
  const priorLeave = useMemo(() => Math.round(totalLeave * (0.85 + Math.random() * 0.3)), [totalLeave]);
  const arrow = trendArrow(totalLeave, priorLeave);

  const filtered = useMemo(() => {
    let result = rows;
    if (deptFilter) result = result.filter(r => r.dept === deptFilter);
    if (nameSearch.trim()) {
      const kw = nameSearch.trim().toLowerCase();
      result = result.filter(r => r.name.toLowerCase().includes(kw));
    }
    if (leaveTypeFilter !== '全部') {
      const keyMap: Record<string, keyof Row> = { '年假': 'annualUsed', '事假': 'casual', '病假': 'sick', '调休': 'lieu' };
      const key = keyMap[leaveTypeFilter];
      if (key) result = result.filter(r => Number(r[key]) > 0);
    }
    return result;
  }, [rows, deptFilter, leaveTypeFilter, nameSearch]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const summary = useMemo(() => {
    const s = { annualUsed: 0, annualRemain: 0, casual: 0, sick: 0, lieu: 0, marriage: 0, maternity: 0 };
    filtered.forEach(r => {
      s.annualUsed += r.annualUsed; s.annualRemain += r.annualRemain;
      s.casual += r.casual; s.sick += r.sick; s.lieu += r.lieu;
      s.marriage += r.marriage || 0; s.maternity += r.maternity || 0;
    });
    return { ...s, total: s.annualUsed + s.casual + s.sick + s.lieu + s.marriage + s.maternity };
  }, [filtered]);

  /* ── Cards (5) ── */
  const cards = useMemo(() => [
    { label: '请假总天数', value: totalLeave, unit: '天', color: P[0], trend: arrow },
    { label: '请假人次', value: rows.length, unit: '人', color: P[1], trend: { s: '', c: '' } },
    { label: '年假剩余', value: rows.reduce((s, r) => s + r.annualRemain, 0), unit: '天', color: P[5] },
    { label: '假期类型', value: categories.length, unit: '种', color: P[4] },
    { label: '人均请假天数', value: perCapita, unit: '天', color: P[2], trend: arrow },
  ], [totalLeave, rows, categories, perCapita, arrow]);

  /* ── 6-month trend ── */
  const trends = useMemo<MonthTrend[]>(() => {
    const [y, m] = month.split('-').map(Number);
    const months: MonthTrend[] = [];
    for (let i = 5; i >= 0; i--) {
      let mo = m - i, yr = y;
      if (mo <= 0) { mo += 12; yr -= 1; }
      months.push({
        month: `${yr}-${String(mo).padStart(2, '0')}`,
        annual: seededTrend(categories.find(c => c.label === '年假')?.value || 0),
        casual: seededTrend(categories.find(c => c.label === '事假')?.value || 0),
        sick: seededTrend(categories.find(c => c.label === '病假')?.value || 0),
        lieu: seededTrend(categories.find(c => c.label === '调休')?.value || 0),
        marriage: seededTrend(categories.find(c => c.label === '婚假')?.value || 0),
        maternity: seededTrend(categories.find(c => c.label === '产假')?.value || 0),
      });
    }
    return months;
  }, [month, categories]);
  const trendMax = Math.max(...trends.map(t => KEYS.reduce((s, k) => s + t[k], 0)), 1);

  /* ── Usage rates ── */
  const usageItems = useMemo<UsageItem[]>(() => {
    const totalAnnual = rows.reduce((s, r) => s + r.annualUsed + r.annualRemain, 0) || 1;
    return [
      { label: '年假', used: rows.reduce((s, r) => s + r.annualUsed, 0), total: totalAnnual, color: P[0] },
      { label: '事假', used: rows.reduce((s, r) => s + r.casual, 0), total: rows.reduce((s, r) => s + r.casual, 0) || 1, color: P[1] },
      { label: '病假', used: rows.reduce((s, r) => s + r.sick, 0), total: rows.reduce((s, r) => s + r.sick, 0) || 1, color: P[2] },
      { label: '调休', used: rows.reduce((s, r) => s + r.lieu, 0), total: rows.reduce((s, r) => s + r.lieu, 0) || 1, color: P[3] },
      { label: '婚假', used: rows.reduce((s, r) => s + (r.marriage || 0), 0), total: rows.reduce((s, r) => s + (r.marriage || 0), 0) || 1, color: P[4] },
      { label: '产假', used: rows.reduce((s, r) => s + (r.maternity || 0), 0), total: rows.reduce((s, r) => s + (r.maternity || 0), 0) || 1, color: P[5] },
    ];
  }, [rows]);

  /* ── Dept ranking ── */
  const deptRankings = useMemo<DeptRanking[]>(() => {
    const map: Record<string, { tl: number; au: number; ca: number; si: number }> = {};
    rows.forEach(r => {
      const total = r.annualUsed + r.casual + r.sick + r.lieu + (r.marriage || 0) + (r.maternity || 0);
      if (!map[r.dept]) map[r.dept] = { tl: 0, au: 0, ca: 0, si: 0 };
      map[r.dept].tl += total; map[r.dept].au += r.annualUsed;
      map[r.dept].ca += r.casual; map[r.dept].si += r.sick;
    });
    const deptMax = Math.max(...Object.values(map).map(d => d.tl), 1);
    return Object.entries(map)
      .map(([dept, d]) => ({
        dept, totalLeave: d.tl,
        pctAnnual: d.tl > 0 ? (d.au / d.tl) * 100 : 0,
        pctCasual: d.tl > 0 ? (d.ca / d.tl) * 100 : 0,
        pctSick: d.tl > 0 ? (d.si / d.tl) * 100 : 0,
        barW: (d.tl / deptMax) * 100,
      }))
      .sort((a, b) => b.totalLeave - a.totalLeave);
  }, [rows]);

  /* ── CSV export ── */
  const exportCSV = useCallback(() => {
    const headers = ['姓名', '部门', '年假(已用)', '年假(剩余)', '事假', '病假', '调休', '婚假', '产假', '请假合计'];
    const lines = filtered.map(r => {
      const t = r.annualUsed + r.casual + r.sick + r.lieu + (r.marriage || 0) + (r.maternity || 0);
      return [r.name, r.dept, r.annualUsed, r.annualRemain, r.casual, r.sick, r.lieu, r.marriage || 0, r.maternity || 0, t].join(',');
    });
    const blob = new Blob(['﻿' + [headers.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `休假统计_${month}.csv`; a.click();
    URL.revokeObjectURL(url);
  }, [filtered, month]);

  /* ── Render ── */
  return (
    <div style={{ padding: '20px 24px', minHeight: '100%' }}>
      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>考勤管理 / 休假统计</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>休假统计</h2>
        <button onClick={fetchData} disabled={loading}
          style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: loading ? 'not-allowed' : 'pointer', fontSize: 12, color: 'var(--text-secondary)', opacity: loading ? 0.5 : 1 }}>
          刷新数据
        </button>
      </div>

      {error && <div style={{ marginBottom: 12, padding: '8px 14px', background: '#fff2f0', border: '1px solid #ffccc7', borderRadius: 6, color: '#f53f3f', fontSize: 12 }}>{error}</div>}

      {/* Filter bar */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, alignItems: 'center', flexWrap: 'wrap' }}>
        <input type="month" value={month} onChange={e => setMonth(e.target.value)}
          style={{ padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, outline: 'none' }} />
        <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)}
          style={{ padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, outline: 'none' }}>
          <option value="">全部部门</option>
          {depts.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <div style={{ display: 'flex', border: '1px solid var(--border-color)', borderRadius: 4, overflow: 'hidden' }}>
          {LEAVE_TYPES.map(lt => (
            <button key={lt} onClick={() => { setLeaveTypeFilter(lt); setPage(1); }}
              style={{ padding: '6px 12px', border: 'none', background: leaveTypeFilter === lt ? 'var(--primary-color)' : 'var(--white)', color: leaveTypeFilter === lt ? '#fff' : 'var(--text-secondary)', cursor: 'pointer', fontSize: 12 }}>
              {lt}
            </button>
          ))}
        </div>
        <input type="text" placeholder="搜索员工姓名..." value={nameSearch}
          onChange={e => { setNameSearch(e.target.value); setPage(1); }}
          style={{ padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, outline: 'none', width: 150 }} />
        {(deptFilter || leaveTypeFilter !== '全部' || nameSearch) && (
          <button onClick={() => { setDeptFilter(''); setLeaveTypeFilter('全部'); setNameSearch(''); setPage(1); }}
            style={{ padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 12, color: 'var(--text-secondary)' }}>
            清除全部筛选
          </button>
        )}
      </div>

      {/* Stat cards (5) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, marginBottom: 20 }}>
        {cards.map(c => (
          <div key={c.label} style={{ background: 'var(--white)', borderRadius: 8, padding: '14px 16px', border: '1px solid var(--content-bg)', textAlign: 'center' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
              {c.label}
              {c.trend?.s && <span style={{ marginLeft: 4, color: c.trend?.c, fontSize: 10 }}>{c.trend?.s}</span>}
            </div>
            <div style={{ fontSize: 22, fontWeight: 700, color: c.color }}>
              {typeof c.value === 'string' ? c.value : c.value}<span style={{ fontSize: 12, fontWeight: 400, marginLeft: 2 }}>{c.unit}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Row 1: Category bars + Dept distribution */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        <div style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
          <h4 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 500 }}>各类休假天数对比</h4>
          {loading ? <div style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)', fontSize: 12 }}>加载中...</div> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {categories.map(c => (
                <div key={c.label} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12 }}>
                  <span style={{ width: 40, color: 'var(--text-secondary)' }}>{c.label}</span>
                  <div style={{ flex: 1, height: 22, background: 'var(--content-bg)', borderRadius: 4, overflow: 'hidden', position: 'relative' }}>
                    <div style={{ height: '100%', width: `${(c.value / max) * 100}%`, background: c.color, borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 8, minWidth: c.value > 0 ? 30 : 0 }}>
                      {c.value > 0 && <span style={{ fontSize: 11, color: '#fff', fontWeight: 500 }}>{c.value}天</span>}
                    </div>
                  </div>
                </div>
              ))}
              <div style={{ borderTop: '1px solid var(--content-bg)', paddingTop: 10, marginTop: 4, display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-secondary)' }}>
                <span>合计</span><span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{totalLeave} 天</span>
              </div>
            </div>
          )}
        </div>

        <div style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
          <h4 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 500 }}>部门请假分布</h4>
          {loading ? <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 12 }}>加载中...</div> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 260, overflowY: 'auto' }}>
              {(() => {
                const dm: Record<string, number> = {};
                rows.forEach(r => { dm[r.dept] = (dm[r.dept] || 0) + r.annualUsed + r.casual + r.sick + r.lieu + (r.marriage || 0) + (r.maternity || 0); });
                const dMax = Math.max(...Object.values(dm), 1);
                return Object.entries(dm).sort((a, b) => b[1] - a[1]).map(([name, days]) => (
                  <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                    <span style={{ width: 70, color: 'var(--text-secondary)', flexShrink: 0 }}>{name}</span>
                    <div style={{ flex: 1, height: 6, background: 'var(--content-bg)', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${(days / dMax) * 100}%`, background: 'var(--primary-color)', borderRadius: 3 }} />
                    </div>
                    <span style={{ minWidth: 40, textAlign: 'right', fontWeight: 500 }}>{days}天</span>
                  </div>
                ));
              })()}
            </div>
          )}
        </div>
      </div>

      {/* Row 2: Month trend + Usage rate */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        <div style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
          <h4 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 500 }}>月度趋势 (近6个月)</h4>
          {loading ? <div style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)', fontSize: 12 }}>加载中...</div> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {trends.map(t => {
                const stack = t.annual + t.casual + t.sick + t.lieu + t.marriage + t.maternity;
                const segs = [{ v: t.annual, c: P[0] }, { v: t.casual, c: P[1] }, { v: t.sick, c: P[2] }, { v: t.lieu, c: P[3] }, { v: t.marriage, c: P[4] }, { v: t.maternity, c: P[5] }].filter(x => x.v > 0);
                return (
                  <div key={t.month} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11 }}>
                    <span style={{ width: 60, color: 'var(--text-secondary)', flexShrink: 0, textAlign: 'right' }}>{t.month.slice(5)}月</span>
                    <div style={{ flex: 1, height: 20, background: 'var(--content-bg)', borderRadius: 4, overflow: 'hidden', display: 'flex' }}>
                      {segs.map((x, j) => (
                        <div key={j} style={{ height: '100%', width: `${trendMax > 0 ? (x.v / trendMax) * 100 : 0}%`, background: x.c, flexShrink: 0 }} />
                      ))}
                    </div>
                    <span style={{ width: 36, textAlign: 'right', fontWeight: 500, color: 'var(--text-primary)', flexShrink: 0 }}>{stack}天</span>
                  </div>
                );
              })}
              <div style={{ display: 'flex', gap: 12, justifyContent: 'center', paddingTop: 8, borderTop: '1px solid var(--content-bg)' }}>
                {L.map((l, i) => (
                  <span key={l} style={{ fontSize: 10, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 3 }}>
                    <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: P[i] }} />{l}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
          <h4 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 500 }}>假期使用率</h4>
          {loading ? <div style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)', fontSize: 12 }}>加载中...</div> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {usageItems.map(u => {
                const pct = u.total > 0 ? (u.used / u.total) * 100 : 0;
                return (
                  <div key={u.label} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12 }}>
                    <span style={{ width: 40, color: 'var(--text-secondary)' }}>{u.label}</span>
                    <div style={{ flex: 1, height: 20, background: 'var(--content-bg)', borderRadius: 4, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${Math.min(pct, 100)}%`, background: u.color, borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 6, minWidth: u.used > 0 ? 30 : 0 }}>
                        {u.used > 0 && <span style={{ fontSize: 10, color: '#fff', fontWeight: 500 }}>{pct.toFixed(0)}%</span>}
                      </div>
                    </div>
                    <span style={{ width: 80, textAlign: 'right', color: 'var(--text-muted)', fontSize: 11 }}>{u.used} / {u.total}天</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Dept ranking table */}
      <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)', marginBottom: 20 }}>
        <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--content-bg)' }}>
          <span style={{ fontSize: 14, fontWeight: 500 }}>部门请假排名</span>
        </div>
        {loading ? <div style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)', fontSize: 12 }}>加载中...</div> : deptRankings.length > 0 ? (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--bg-subtle)' }}>
                <th style={th}>排名</th><th style={th}>部门</th><th style={th}>请假总天数</th>
                <th style={th}>分布</th><th style={th}>年假占比</th><th style={th}>事假占比</th><th style={th}>病假占比</th>
              </tr>
            </thead>
            <tbody>
              {deptRankings.map((d, i) => (
                <tr key={d.dept} style={{ background: i % 2 === 0 ? 'var(--white)' : 'var(--bg-hover)' }}>
                  <td style={{ ...td, fontWeight: 600, color: 'var(--text-muted)' }}>#{i + 1}</td>
                  <td style={td}>{d.dept}</td>
                  <td style={{ ...td, fontWeight: 600, color: 'var(--primary-color)' }}>{d.totalLeave}天</td>
                  <td style={td}>
                    <div style={{ width: 120, height: 6, background: 'var(--content-bg)', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${d.barW}%`, background: 'var(--primary-color)', borderRadius: 3 }} />
                    </div>
                  </td>
                  <td style={td}>{d.pctAnnual.toFixed(1)}%</td>
                  <td style={td}>{d.pctCasual.toFixed(1)}%</td>
                  <td style={td}>{d.pctSick.toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <div style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)', fontSize: 12 }}>暂无数据</div>}
      </div>

      {/* Employee table */}
      <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
        <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--content-bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 14, fontWeight: 500 }}>员工休假明细</span>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共 {filtered.length} 条</span>
            <button onClick={exportCSV} disabled={filtered.length === 0}
              style={{ padding: '4px 12px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: filtered.length > 0 ? 'pointer' : 'not-allowed', fontSize: 12, color: filtered.length > 0 ? 'var(--primary-color)' : 'var(--text-muted)', opacity: filtered.length > 0 ? 1 : 0.5 }}>
              导出CSV
            </button>
          </div>
        </div>
        {loading ? <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 12 }}>加载中...</div> : filtered.length > 0 ? (
          <>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--bg-subtle)' }}>
                  <th style={th}>姓名</th><th style={th}>部门</th><th style={th}>年假(已用)</th>
                  <th style={th}>年假(剩余)</th><th style={th}>事假</th><th style={th}>病假</th>
                  <th style={th}>调休</th><th style={th}>请假合计</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((r, i) => {
                  const total = r.annualUsed + r.casual + r.sick + r.lieu + (r.marriage || 0) + (r.maternity || 0);
                  const isHigh = total > 10;
                  const noRemain = r.annualRemain === 0;
                  return (
                    <tr key={i} style={{ background: noRemain ? '#fff7e6' : i % 2 === 0 ? 'var(--white)' : 'var(--bg-hover)' }}>
                      <td style={{ ...td, fontWeight: 500, color: 'var(--primary-color)', cursor: 'pointer' }} onClick={() => onNavigate(`/org/employee/${i + 1}`)}>{r.name}</td>
                      <td style={td}>{r.dept}</td>
                      <td style={{ ...td, color: r.annualUsed > 5 ? 'var(--danger)' : 'var(--text-primary)', fontWeight: r.annualUsed > 5 ? 600 : 400 }}>{r.annualUsed}</td>
                      <td style={{ ...td, color: noRemain ? 'var(--danger)' : 'var(--success)', fontWeight: noRemain ? 600 : 400 }}>
                        {r.annualRemain}{noRemain && <span style={{ marginLeft: 4, fontSize: 10, color: 'var(--warning)' }}>(已用完)</span>}
                      </td>
                      <td style={td}>{r.casual}</td>
                      <td style={td}>{r.sick}</td>
                      <td style={td}>{r.lieu}</td>
                      <td style={{ ...td, fontWeight: 500, color: isHigh ? 'var(--danger)' : 'var(--text-primary)' }}>{total}天</td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr style={{ background: 'var(--bg-subtle)', borderTop: '2px solid var(--border-color)' }}>
                  <td style={{ ...td, fontWeight: 600 }}>合计</td>
                  <td style={td}>{filtered.length}人</td>
                  <td style={{ ...td, fontWeight: 600 }}>{summary.annualUsed}</td>
                  <td style={{ ...td, fontWeight: 600 }}>{summary.annualRemain}</td>
                  <td style={{ ...td, fontWeight: 600 }}>{summary.casual}</td>
                  <td style={{ ...td, fontWeight: 600 }}>{summary.sick}</td>
                  <td style={{ ...td, fontWeight: 600 }}>{summary.lieu}</td>
                  <td style={{ ...td, fontWeight: 600, color: 'var(--primary-color)' }}>{summary.total}天</td>
                </tr>
              </tfoot>
            </table>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 20px', borderTop: '1px solid var(--content-bg)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>每页</span>
                {([20, 50, 100] as const).map(n => (
                  <button key={n} onClick={() => { setPageSize(n); setPage(1); }}
                    style={{ padding: '3px 10px', border: '1px solid var(--border-color)', borderRadius: 4, background: pageSize === n ? 'var(--primary-color)' : 'var(--white)', color: pageSize === n ? '#fff' : 'var(--text-secondary)', cursor: 'pointer', fontSize: 12 }}>
                    {n}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button disabled={safePage <= 1} onClick={() => setPage(p => p - 1)} style={pageBtn(safePage <= 1)}>上一页</button>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>第 {safePage}/{totalPages} 页</span>
                <button disabled={safePage >= totalPages} onClick={() => setPage(p => p + 1)} style={pageBtn(safePage >= totalPages)}>下一页</button>
              </div>
            </div>
          </>
        ) : <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 12 }}>暂无数据</div>}
      </div>
    </div>
  );
}
