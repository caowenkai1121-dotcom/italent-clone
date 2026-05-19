import { useState, useEffect } from 'react';
import { attendanceApi } from '../api/client';

interface Props { onNavigate: (path: string) => void; }

interface AttendanceRecord {
  id: string | number; date: string; realName: string; employeeName: string;
  department: string; departmentName: string; checkIn: string; checkOut: string;
  status: string; type: string;
}

const th: React.CSSProperties = {
  padding: '10px 12px', textAlign: 'left', fontWeight: 500,
  color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12,
};

const td: React.CSSProperties = {
  padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap',
};

function pageBtn(disabled: boolean): React.CSSProperties {
  return {
    padding: '4px 10px', border: '1px solid var(--border-color)', borderRadius: 4,
    background: disabled ? 'var(--content-bg)' : '#fff',
    cursor: disabled ? 'not-allowed' : 'pointer', fontSize: 12,
    color: disabled ? 'var(--text-muted)' : 'var(--text-primary)', opacity: disabled ? 0.5 : 1,
  };
}

const STATUS_OPTIONS = ['全部', '正常', '迟到', '早退', '缺勤', '请假'];

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  '正常': { bg: 'var(--success)', text: '#fff' },
  '迟到': { bg: '#fa8c16', text: '#fff' },
  '早退': { bg: '#ff7d00', text: '#fff' },
  '缺勤': { bg: 'var(--danger)', text: '#fff' },
  '请假': { bg: '#722ed1', text: '#fff' },
};

const DIST_COLORS: Record<string, string> = {
  '正常': '#00b42a', '迟到': '#fa8c16', '早退': '#ff7d00', '缺勤': '#f53f3f', '请假': '#722ed1',
};

const inputS: React.CSSProperties = {
  border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 10px',
  fontSize: 12, outline: 'none',
};

const selectS: React.CSSProperties = {
  border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 10px',
  fontSize: 12, outline: 'none', background: 'var(--white)',
};

const statCardS: React.CSSProperties = {
  background: 'var(--white)', borderRadius: 8, padding: '14px 16px',
  border: '1px solid var(--content-bg)', textAlign: 'center',
};

const panelS: React.CSSProperties = {
  background: 'var(--white)', borderRadius: 8, border: '1px solid var(--content-bg)',
};

function exportCSV(records: AttendanceRecord[]): void {
  const BOM = '﻿';
  const headers = ['日期', '姓名', '部门', '打卡时间', '打卡状态', '异常类型'];
  const rows = records.map((r) => [
    r.date || '',
    r.realName || r.employeeName || '',
    r.department || r.departmentName || '',
    `${r.checkIn || ''} ~ ${r.checkOut || ''}`,
    r.status || '正常',
    r.type || '无',
  ]);
  const csv = BOM + [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `考勤记录_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AttmanMgmtRecordsPage({ onNavigate }: Props) {
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFrom, setDateFrom] = useState(() => {
    const d = new Date(); d.setDate(1); return d.toISOString().slice(0, 10);
  });
  const [dateTo, setDateTo] = useState(new Date().toISOString().slice(0, 10));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); }
  }, [error]);

  useEffect(() => {
    let cancelled = false;
    attendanceApi.list({ page: '0', size: '500' }).then((res: any) => {
      if (cancelled) return;
      const data: AttendanceRecord[] = res.data || [];
      setRecords(data);
      setLoading(false);
    }).catch(() => { if (!cancelled) { setError('考勤记录加载失败'); setLoading(false); } });
    return () => { cancelled = true; };
  }, []);

  const getStatus = (r: AttendanceRecord): string => r.status || '正常';

  const filtered = records.filter((r) => {
    if (search) {
      const q = search.toLowerCase();
      if (!(r.realName || r.employeeName || '').toLowerCase().includes(q) &&
          !(r.department || r.departmentName || '').toLowerCase().includes(q)) return false;
    }
    if (dateFrom && r.date < dateFrom) return false;
    if (dateTo && r.date > dateTo) return false;
    if (statusFilter && getStatus(r) !== statusFilter) return false;
    return true;
  });

  const totalRecords = filtered.length;
  const normalCount = filtered.filter((r) => getStatus(r) === '正常').length;
  const lateCount = filtered.filter((r) => r.status === '迟到').length;
  const earlyCount = filtered.filter((r) => r.status === '早退').length;
  const absentCount = filtered.filter((r) => r.status === '缺勤').length;
  const leaveCount = filtered.filter((r) => r.status === '请假').length;

  const attendanceRate = totalRecords > 0 ? (normalCount / totalRecords) * 100 : 0;
  const rateColor = attendanceRate >= 95 ? 'var(--success)'
    : attendanceRate >= 85 ? '#f7ba1e' : 'var(--danger)';

  const statCards = [
    { label: '总记录数', value: totalRecords, color: '#3370ff', unit: '条' },
    { label: '正常打卡', value: normalCount, color: '#00b42a', unit: '次' },
    { label: '迟到人次', value: lateCount, color: '#fa8c16', unit: '次' },
    { label: '早退人次', value: earlyCount, color: '#ff7d00', unit: '次' },
    { label: '缺勤人次', value: absentCount, color: '#f53f3f', unit: '次' },
  ];

  const distribution = [
    { label: '正常', count: normalCount },
    { label: '迟到', count: lateCount },
    { label: '早退', count: earlyCount },
    { label: '缺勤', count: absentCount },
    { label: '请假', count: leaveCount },
  ];
  const maxDistCount = Math.max(...distribution.map((d) => d.count), 1);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const hasActiveFilter = !!(search || statusFilter);
  const showFilteredEmpty = !loading && records.length > 0 && filtered.length === 0;
  const showEmpty = !loading && records.length === 0;

  return (
    <div style={{ padding: '20px 24px', minHeight: '100%' }}>
      <h4 style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400, margin: '0 0 4px' }}>考勤管理 / 考勤记录</h4>
      <h2 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 600 }}>考勤记录</h2>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>考勤记录概览</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>考勤统计分析</h3>

      <div role="tablist" style={{ display: 'flex', gap: 0, marginBottom: 16, background: 'var(--white)', borderRadius: 6, border: '1px solid var(--border-color)' }}>
        {['考勤记录', '工时管理', '外出管理'].map((t, i) => (
          <button key={t} role="tab" aria-selected={i === 0} style={{
            padding: '8px 18px', border: 'none', background: i === 0 ? 'var(--primary-color)' : 'transparent',
            color: i === 0 ? 'var(--white)' : 'var(--text-secondary)', fontSize: 12,
            fontWeight: i === 0 ? 600 : 400, cursor: 'pointer', borderRadius: i === 0 ? '4px' : '0',
          }}>{t}</button>
        ))}
      </div>

      {error && (
        <div style={{ marginBottom: 12, padding: '8px 14px', background: '#fff2f0',
          border: '1px solid #ffccc7', borderRadius: 6, color: '#f53f3f', fontSize: 12 }}>
          {error}
        </div>
      )}

      {/* 5 Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, marginBottom: 20 }}>
        {statCards.map((c) => (
          <div key={c.label} style={statCardS}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{c.label}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: c.color }}>
              {c.value}<span style={{ fontSize: 12, fontWeight: 400 }}>{c.unit}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Gauge + Distribution */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
        <div style={{ ...panelS, padding: '16px 20px' }}>
          <h4 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 500 }}>出勤率仪表盘</h4>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
            <div style={{ width: 100, height: 100, borderRadius: '50%',
              border: `8px solid ${rateColor}`, display: 'flex', alignItems: 'center',
              justifyContent: 'center', background: 'var(--bg-subtle)' }}>
              <div style={{ fontSize: 20, fontWeight: 700, color: rateColor }}>
                {attendanceRate.toFixed(1)}%
              </div>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              <div style={{ marginBottom: 4 }}>总记录: {totalRecords} 条</div>
              <div style={{ marginBottom: 4 }}>正常: {normalCount} 次</div>
              <div>异常: {totalRecords - normalCount} 次</div>
            </div>
          </div>
        </div>

        <div style={{ ...panelS, padding: '16px 20px' }}>
          <h4 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 500 }}>打卡状态分布</h4>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 12 }}>加载中...</div>
          ) : (
            distribution.map((d) => {
              const widthPct = maxDistCount > 0 ? (d.count / maxDistCount) * 100 : 0;
              return (
                <div key={d.label} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, fontSize: 12 }}>
                  <span style={{ width: 36, color: 'var(--text-secondary)', flexShrink: 0 }}>{d.label}</span>
                  <div style={{ flex: 1, height: 8, background: 'var(--content-bg)', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${widthPct}%`,
                      background: DIST_COLORS[d.label] || 'var(--text-muted)',
                      borderRadius: 4, minWidth: d.count > 0 ? 4 : 0 }} />
                  </div>
                  <span style={{ minWidth: 32, textAlign: 'right', fontWeight: 500 }}>{d.count}</span>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div style={{ ...panelS, padding: '12px 16px', marginBottom: 16,
        display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>筛选条件</span>
        <input type="text" placeholder="搜索姓名/部门" value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          style={{ ...inputS, width: 180 }} />
        <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>日期:</span>
        <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} style={inputS} />
        <span style={{ color: 'var(--text-muted)' }}>~</span>
        <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} style={inputS} />
        <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>状态:</span>
        <select value={statusFilter || '全部'} onChange={(e) => {
          setStatusFilter(e.target.value === '全部' ? '' : e.target.value); setPage(1);
        }} style={selectS}>
          {STATUS_OPTIONS.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
        </select>
        {hasActiveFilter && (
          <button onClick={() => { setSearch(''); setStatusFilter(''); setPage(1); }}
            style={{ padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4,
              background: 'var(--white)', cursor: 'pointer', fontSize: 12,
              color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
            清除筛选
          </button>
        )}
        <div style={{ flex: 1 }} />
        <button onClick={() => exportCSV(filtered)}
          style={{ padding: '6px 14px', border: '1px solid var(--border-color)', borderRadius: 4,
            background: 'var(--white)', cursor: 'pointer', fontSize: 12,
            color: 'var(--primary-color)', fontWeight: 500, whiteSpace: 'nowrap' }}>
          导出 CSV
        </button>
      </div>

      {/* Table */}
      <div style={{ ...panelS, overflow: 'hidden' }}>
        <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--content-bg)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 14, fontWeight: 500 }}>考勤明细</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共 {filtered.length} 条</span>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)', fontSize: 13 }}>
            加载中...
          </div>
        ) : showEmpty ? (
          <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)', fontSize: 13 }}>
            暂无考勤记录
          </div>
        ) : showFilteredEmpty ? (
          <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)', fontSize: 13 }}>
            没有匹配的考勤记录
          </div>
        ) : (
          <>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--bg-subtle)' }}>
                  <th style={th}>日期</th>
                  <th style={th}>姓名</th>
                  <th style={th}>部门</th>
                  <th style={th}>打卡时间</th>
                  <th style={th}>打卡状态</th>
                  <th style={th}>异常类型</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((r, i) => {
                  const status = getStatus(r);
                  const sc = STATUS_COLORS[status] || { bg: 'var(--bg-subtle)', text: 'var(--text-muted)' };
                  const timeDisplay = r.checkIn && r.checkOut
                    ? `${r.checkIn} ~ ${r.checkOut}`
                    : r.checkIn || r.checkOut || '-';
                  return (
                    <tr key={r.id || i} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                      <td style={td}>{r.date || '-'}</td>
                      <td style={{ ...td, fontWeight: 500, color: 'var(--primary-color)', cursor: 'pointer' }}
                        onClick={() => onNavigate(`/org/employee/${r.id}`)}>
                        {r.realName || r.employeeName || '-'}
                      </td>
                      <td style={td}>{r.department || r.departmentName || '-'}</td>
                      <td style={td}>{timeDisplay}</td>
                      <td style={td}>
                        <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 3,
                          fontSize: 11, background: sc.bg, color: sc.text }}>
                          {status}
                        </span>
                      </td>
                      <td style={{ ...td, color: r.type ? 'var(--danger)' : 'var(--text-muted)' }}>
                        {r.type || '无'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Pagination */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '12px 20px', borderTop: '1px solid var(--content-bg)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共 {filtered.length} 条</span>
                <select value={pageSize} onChange={(e) => {
                  setPageSize(Number(e.target.value)); setPage(1);
                }} style={{ padding: '4px 8px', border: '1px solid var(--border-color)',
                  borderRadius: 4, fontSize: 12, outline: 'none', background: 'var(--white)' }}>
                  <option value={10}>10条/页</option>
                  <option value={20}>20条/页</option>
                  <option value={50}>50条/页</option>
                </select>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button disabled={safePage <= 1} onClick={() => setPage((p) => p - 1)}
                  style={pageBtn(safePage <= 1)}>上一页</button>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  第 {safePage}/{totalPages} 页
                </span>
                <button disabled={safePage >= totalPages} onClick={() => setPage((p) => p + 1)}
                  style={pageBtn(safePage >= totalPages)}>下一页</button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
