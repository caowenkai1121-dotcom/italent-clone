import { useState, useEffect, useMemo, useCallback } from 'react';
import { workHourApi, orgApi, type WorkHourRecord, type Department } from '../api/client';

interface Props {
  onNavigate: (path: string) => void;
}

interface WorkHourSummary {
  expectedTotal: number;
  actualTotal: number;
  overtimeTotal: number;
}

interface OvertimeDistItem {
  dept: string;
  hours: number;
  pct: number;
}

interface EmployeeOvertimeRank {
  employeeId: number;
  employeeName: string;
  departmentName: string;
  overtimeHours: number;
}

/* ── shared inline style objects ── */

const th: React.CSSProperties = {
  padding: '10px 12px',
  textAlign: 'left',
  fontWeight: 500,
  color: 'var(--text-secondary)',
  whiteSpace: 'nowrap',
  fontSize: 12,
};

const td: React.CSSProperties = {
  padding: '10px 12px',
  color: 'var(--text-primary)',
  fontSize: 12,
  whiteSpace: 'nowrap',
};

function pageBtn(disabled: boolean): React.CSSProperties {
  return {
    padding: '4px 10px',
    border: '1px solid var(--border-color)',
    borderRadius: 4,
    background: disabled ? 'var(--content-bg)' : '#fff',
    cursor: disabled ? 'not-allowed' : 'pointer',
    fontSize: 12,
    color: disabled ? 'var(--text-muted)' : 'var(--text-primary)',
    opacity: disabled ? 0.5 : 1,
  };
}

const filterInput: React.CSSProperties = {
  border: '1px solid var(--border-color)',
  borderRadius: 4,
  padding: '5px 10px',
  fontSize: 12,
  outline: 'none',
};

const cardBox: React.CSSProperties = {
  background: 'var(--white)',
  borderRadius: 8,
  padding: '14px 16px',
  border: '1px solid var(--content-bg)',
};

const panelBox: React.CSSProperties = {
  background: 'var(--white)',
  borderRadius: 8,
  padding: '16px 20px',
  border: '1px solid var(--content-bg)',
};

const sectionTitle: React.CSSProperties = {
  margin: '0 0 14px',
  fontSize: 14,
  fontWeight: 500,
  color: 'var(--text-primary)',
};

const mutedText: React.CSSProperties = {
  textAlign: 'center',
  padding: 20,
  color: 'var(--text-muted)',
  fontSize: 12,
};

/* ── component ── */

export default function AttmanWorkHourPage({ onNavigate }: Props) {
  /* state */
  const [records, setRecords] = useState<WorkHourRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [monthFilter, setMonthFilter] = useState(new Date().toISOString().slice(0, 7));
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [nameFilter, setNameFilter] = useState('');
  const [departments, setDepartments] = useState<Department[]>([]);
  const [summary, setSummary] = useState<WorkHourSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  /* auto-dismiss error after 5 s */
  useEffect(() => {
    if (!error) return;
    const t = setTimeout(() => setError(null), 5000);
    return () => clearTimeout(t);
  }, [error]);

  /* load departments once */
  useEffect(() => {
    orgApi.departments().then(res => setDepartments(res || [])).catch(() => {});
  }, []);

  /* fetch work-hour data */
  useEffect(() => {
    setLoading(true);
    const params: Record<string, string> = { month: monthFilter, page: String(page), pageSize: String(pageSize) };
    if (departmentFilter) params.department = departmentFilter;
    workHourApi.list(params).then(res => {
      const data: WorkHourRecord[] = res.data || [];
      setRecords(data);
      setTotal(res.total || data.length);
      setSummary(res.summary || null);
      setLoading(false);
    }).catch(() => { setError('工时数据加载失败'); setLoading(false); });
  }, [monthFilter, departmentFilter, page, pageSize]);

  /* ── derived data ── */

  const filteredRecords = useMemo(() => {
    if (!nameFilter.trim()) return records;
    const kw = nameFilter.trim().toLowerCase();
    return records.filter(r => r.employeeName.toLowerCase().includes(kw));
  }, [records, nameFilter]);

  const overtimeDistribution: OvertimeDistItem[] = useMemo(() => {
    const map: Record<string, number> = {};
    for (const r of records) {
      const dept = r.departmentName || '未分配';
      map[dept] = (map[dept] || 0) + r.overtimeHours;
    }
    const entries = Object.entries(map).sort((a, b) => b[1] - a[1]);
    const maxVal = Math.max(1, entries.length > 0 ? entries[0][1] : 1);
    return entries.map(([dept, hours]) => ({ dept, hours, pct: Math.round((hours / maxVal) * 100) }));
  }, [records]);

  const employeeOvertimeRank: EmployeeOvertimeRank[] = useMemo(() => {
    return records
      .filter(r => r.overtimeHours > 0)
      .sort((a, b) => b.overtimeHours - a.overtimeHours)
      .slice(0, 5)
      .map(r => ({
        employeeId: r.employeeId,
        employeeName: r.employeeName,
        departmentName: r.departmentName,
        overtimeHours: r.overtimeHours,
      }));
  }, [records]);

  const columnTotals = useMemo(() =>
  records.reduce(
    (acc, r) => ({
      expected: acc.expected + r.expectedHours,
      actual: acc.actual + r.actualHours,
      overtime: acc.overtime + r.overtimeHours,
    }),
    { expected: 0, actual: 0, overtime: 0 },
  ),
[records]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const hasActiveFilters = departmentFilter !== '' || nameFilter.trim() !== '';

  /* ── handlers ── */

  const handleMonthChange = useCallback((value: string) => { setMonthFilter(value); setPage(1); }, []);
  const handleDepartmentChange = useCallback((value: string) => { setDepartmentFilter(value); setPage(1); }, []);
  const handleClearFilters = useCallback(() => { setDepartmentFilter(''); setNameFilter(''); setPage(1); }, []);

  const handleExport = useCallback(async () => {
    try {
      setExporting(true);
      const params: Record<string, string> = { month: monthFilter, page: '1', pageSize: String(Math.max(total, 10000)) };
      if (departmentFilter) params.department = departmentFilter;
      const res = await workHourApi.list(params);
      const allData: WorkHourRecord[] = res.data || [];
      const BOM = '﻿';
      const headers = ['员工', '部门', '日期', '应出勤工时', '实际工时', '加班工时', '差异'];
      const rows = allData.map(r => [r.employeeName, r.departmentName, r.date, String(r.expectedHours), String(r.actualHours), String(r.overtimeHours), String(r.difference)]);
      const csv = BOM + [headers, ...rows].map(row => row.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `工时月报_${monthFilter}.csv`;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setExporting(false);
    } catch { setError('导出失败'); setExporting(false); }
  }, [monthFilter, departmentFilter, total]);

  /* stat card values */
  const diff = summary ? summary.actualTotal - summary.expectedTotal : 0;
  const overtimeEmpCount = records.filter(r => r.overtimeHours > 0).length;
  const cards = [
    { label: '应出勤总工时', value: summary ? `${summary.expectedTotal}h` : '-', subtitle: summary ? '本月标准工时' : null, trend: null as (string | null), color: 'var(--primary-color)' },
    { label: '实际总工时', value: summary ? `${summary.actualTotal}h` : '-', subtitle: summary ? (summary.actualTotal >= summary.expectedTotal ? '超出标准工时' : '低于标准工时') : null, trend: summary ? (summary.actualTotal >= summary.expectedTotal ? '▲' : '▼') : null, color: 'var(--success)' },
    { label: '加班总工时', value: summary ? `${summary.overtimeTotal}h` : '-', subtitle: summary ? (summary.overtimeTotal > 0 ? `${overtimeEmpCount} 人有加班` : '本月无加班') : null, trend: summary && summary.overtimeTotal > 0 ? '▲' : null, color: '#fa8c16' },
    { label: '差异', value: summary ? `${diff >= 0 ? '+' : ''}${diff}h` : '-', subtitle: summary ? (diff > 0 ? '工时盈余' : diff < 0 ? '工时不足' : '完全匹配') : null, trend: diff > 0 ? '▲' : diff < 0 ? '▼' : null, color: '#722ed1' },
  ];

  /* rank badge colors */
  const rankColors = ['#fa8c16', '#ffc53d', '#ffd591'];

  /* ── JSX ── */

  return (
    <div style={{ padding: '20px 24px', minHeight: '100%' }}>
      {/* Breadcrumb + title */}
      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>考勤管理 / 工时管理</div>
      <h2 style={{ margin: '0 0 16px', fontSize: 18, fontWeight: 600, color: 'var(--text-primary)' }}>工时管理</h2>

      {/* Error banner — inline, auto-dismiss */}
      {error && <div style={{ marginBottom: 12, padding: '8px 14px', background: '#fff2f0', border: '1px solid #ffccc7', borderRadius: 6, color: '#f53f3f', fontSize: 12 }}>{error}</div>}

      {/* Filter bar */}
      <div style={{ background: 'var(--white)', borderRadius: 8, padding: '12px 16px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', border: '1px solid var(--content-bg)' }}>
        <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>月份:</span>
        <input type="month" value={monthFilter} onChange={e => handleMonthChange(e.target.value)} style={filterInput} />

        <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>部门:</span>
        <select value={departmentFilter} onChange={e => handleDepartmentChange(e.target.value)} style={filterInput}>
          <option value="">全部部门</option>
          {departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
        </select>

        <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>员工:</span>
        <input type="text" placeholder="搜索员工姓名" value={nameFilter}
          onChange={e => { setNameFilter(e.target.value); setPage(1); }}
          style={{ ...filterInput, width: 140 }} />

        {hasActiveFilters && <button onClick={handleClearFilters} style={{ padding: '5px 12px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 12, color: 'var(--text-secondary)' }}>清除筛选</button>}

        <div style={{ flex: 1 }} />

        <button onClick={handleExport} disabled={exporting}
          style={{ padding: '5px 14px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--white)', cursor: exporting ? 'not-allowed' : 'pointer', fontSize: 12, color: 'var(--primary-color)', opacity: exporting ? 0.6 : 1 }}>
          {exporting ? '导出中...' : '导出月报'}
        </button>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
        {cards.map(c => (
          <div key={c.label} style={cardBox}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>{c.label}</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
              <span style={{ fontSize: 22, fontWeight: 700, color: c.color }}>{c.value}</span>
              {c.trend && <span style={{ fontSize: 13, color: c.trend === '▲' ? 'var(--success)' : 'var(--danger)' }}>{c.trend}</span>}
            </div>
            {c.subtitle && <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>{c.subtitle}</div>}
          </div>
        ))}
      </div>

      {/* Overtime distribution + Top employees (side by side) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
        {/* Overtime by department */}
        <div style={panelBox}>
          <h4 style={sectionTitle}>各部门加班工时分布</h4>
          {overtimeDistribution.length === 0 ? (
            <div style={mutedText}>暂无数据</div>
          ) : (
            overtimeDistribution.map(item => (
              <div key={item.dept} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, fontSize: 12 }}>
                <span style={{ width: 80, color: 'var(--text-secondary)', flexShrink: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.dept}</span>
                <div style={{ flex: 1, height: 8, background: 'var(--content-bg)', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${item.pct}%`, background: item.pct >= 80 ? '#fa8c16' : item.pct >= 40 ? '#ffc53d' : '#ffd591', borderRadius: 4, minWidth: item.hours > 0 ? 4 : 0 }} />
                </div>
                <span style={{ minWidth: 48, textAlign: 'right', fontWeight: 500, color: 'var(--text-primary)' }}>{item.hours}h</span>
              </div>
            ))
          )}
        </div>

        {/* Top overtime employees */}
        <div style={panelBox}>
          <h4 style={sectionTitle}>加班时长排名 (Top 5)</h4>
          {employeeOvertimeRank.length === 0 ? (
            <div style={mutedText}>暂无加班数据</div>
          ) : (
            employeeOvertimeRank.map((e, i) => (
              <div key={e.employeeId} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, fontSize: 12 }}>
                <span style={{ width: 20, height: 20, borderRadius: '50%', background: i < 3 ? rankColors[i] : 'var(--content-bg)', color: i < 3 ? '#fff' : 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>{i + 1}</span>
                <span style={{ fontWeight: 500, color: 'var(--primary-color)', cursor: 'pointer', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}
                  onClick={() => onNavigate(`/org/employee/${e.employeeId}`)}>{e.employeeName}</span>
                <span style={{ color: 'var(--text-secondary)', fontSize: 11, width: 60, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.departmentName}</span>
                <span style={{ fontWeight: 500, color: '#fa8c16', minWidth: 42, textAlign: 'right' }}>+{e.overtimeHours}h</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Data table */}
      <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
        <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--content-bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 14, fontWeight: 500 }}>工时明细</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共 {total} 条记录</span>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)', fontSize: 13 }}>加载中...</div>
        ) : filteredRecords.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)', fontSize: 13 }}>暂无工时记录</div>
        ) : (
          <>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--bg-subtle)' }}>
                  <th style={th}>员工</th><th style={th}>部门</th><th style={th}>日期</th>
                  <th style={th}>应出勤工时</th><th style={th}>实际工时</th><th style={th}>加班工时</th><th style={th}>差异</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map(r => (
                  <tr key={r.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                    <td style={{ ...td, fontWeight: 500, color: 'var(--primary-color)', cursor: 'pointer' }}
                      onClick={() => onNavigate(`/org/employee/${r.employeeId}`)}>{r.employeeName}</td>
                    <td style={td}>{r.departmentName}</td>
                    <td style={td}>{r.date}</td>
                    <td style={td}>{r.expectedHours}h</td>
                    <td style={td}>{r.actualHours}h</td>
                    <td style={{ ...td, color: r.overtimeHours > 0 ? 'var(--warning)' : 'var(--text-muted)' }}>
                      {r.overtimeHours > 0 ? `+${r.overtimeHours}h` : '0h'}</td>
                    <td style={{ ...td, color: r.difference > 0 ? 'var(--success)' : r.difference < 0 ? 'var(--danger)' : 'var(--text-muted)', fontWeight: 500 }}>
                      {r.difference > 0 ? `+${r.difference}h` : r.difference < 0 ? `${r.difference}h` : '0h'}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ background: 'var(--bg-subtle)', borderTop: '2px solid var(--border-color)' }}>
                  <td style={{ ...td, fontWeight: 500 }} colSpan={3}>合计</td>
                  <td style={{ ...td, fontWeight: 500 }}>{columnTotals.expected}h</td>
                  <td style={{ ...td, fontWeight: 500 }}>{columnTotals.actual}h</td>
                  <td style={{ ...td, fontWeight: 500 }}>{columnTotals.overtime}h</td>
                  <td style={{ ...td, fontWeight: 500 }}>
                    {columnTotals.actual - columnTotals.expected >= 0 ? '+' : ''}{columnTotals.actual - columnTotals.expected}h</td>
                </tr>
              </tfoot>
            </table>

            {/* Pagination */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 20px', borderTop: '1px solid var(--content-bg)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                <span style={{ color: 'var(--text-muted)' }}>共 {total} 条</span>
                <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }}
                  style={{ padding: '4px 8px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, outline: 'none', color: 'var(--text-primary)', background: 'var(--white)' }}>
                  <option value={10}>10条/页</option><option value={20}>20条/页</option><option value={50}>50条/页</option>
                </select>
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
    </div>
  );
}
