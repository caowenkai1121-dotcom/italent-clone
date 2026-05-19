import { useState, useEffect, useCallback, useMemo } from 'react';
import { punchApi, type PunchRecord } from '../api/client';

interface Props {
  onNavigate: (path: string) => void;
}

interface StatCardData {
  label: string;
  value: string | number;
  color: string;
  unit?: string;
}

interface StatusDistItem {
  status: string;
  count: number;
  color: string;
  bg: string;
  pct: string;
}

interface DeptSummary {
  dept: string;
  total: number;
  normal: number;
  late: number;
  early: number;
  absent: number;
  rate: string;
}

interface DailyTrend {
  date: string;
  count: number;
}

interface TimeBucket {
  label: string;
  count: number;
  color: string;
}

const STATUS_MAP: Record<string, { bg: string; color: string }> = {
  '正常': { bg: '#f0fff4', color: '#00b42a' },
  '迟到': { bg: '#fff7e6', color: '#ff7d00' },
  '早退': { bg: '#fff0f0', color: '#f53f3f' },
  '缺勤': { bg: '#fff0f0', color: '#f53f3f' },
  '外勤': { bg: '#f5f0ff', color: '#722ed1' },
  '加班': { bg: '#f0f4ff', color: '#3370ff' },
};

const STATUS_LIST = ['正常', '迟到', '早退', '缺勤', '外勤', '加班'] as const;

const STYLE_th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12 };
const STYLE_td: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' };

const filterInputStyle: React.CSSProperties = { padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, outline: 'none' };
const filterSelectStyle: React.CSSProperties = { padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, background: 'var(--white)' };

function pageBtn(disabled: boolean): React.CSSProperties {
  return {
    padding: '4px 10px', border: '1px solid var(--border-color)', borderRadius: 4,
    background: disabled ? 'var(--content-bg)' : '#fff',
    cursor: disabled ? 'not-allowed' : 'pointer',
    fontSize: 12, color: disabled ? 'var(--text-muted)' : 'var(--text-primary)',
    opacity: disabled ? 0.5 : 1,
  };
}

export default function PunchDataPage({ onNavigate }: Props) {
  const [records, setRecords] = useState<PunchRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [filters, setFilters] = useState({
    dateStart: '',
    dateEnd: '',
    status: '',
    department: '',
    employeeName: '',
  });

  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);

  const load = useCallback(() => {
    setLoading(true);
    const params: Record<string, string> = {};
    if (filters.dateStart) params.start = filters.dateStart;
    if (filters.dateEnd) params.end = filters.dateEnd;
    if (filters.status) params.status = filters.status;
    if (filters.department) params.department = filters.department;
    if (filters.employeeName) params.employeeName = filters.employeeName;
    params.page = String(page);
    params.size = String(pageSize);
    punchApi.list(params)
      .then(res => {
        const data = Array.isArray(res) ? res : ((res as { content?: PunchRecord[] }).content || (res as { data?: PunchRecord[] }).data || []);
        setRecords(data);
        const totalVal = (res as { totalElements?: number }).totalElements ?? (res as { total?: number }).total ?? data.length;
        setTotal(totalVal);
        setLoading(false);
      })
      .catch(() => { setError('打卡数据加载失败'); setLoading(false); });
  }, [page, pageSize, filters]);

  useEffect(() => { load(); }, [load]);

  const hasActiveFilters = filters.dateStart !== '' || filters.dateEnd !== '' || filters.status !== '' || filters.department !== '' || filters.employeeName !== '';

  const clearFilters = () => {
    setFilters({ dateStart: '', dateEnd: '', status: '', department: '', employeeName: '' });
    setPage(0);
  };

  // -- Computed stats --
  const stats = useMemo<StatCardData[]>(() => {
    const totalRecords = records.length;
    const normalCount = records.filter(r => r.status === '正常').length;
    const lateCount = records.filter(r => r.status === '迟到').length;
    const earlyCount = records.filter(r => r.status === '早退').length;
    const absentCount = records.filter(r => r.status === '缺勤').length;
    const rate = totalRecords > 0 ? Math.round((normalCount / totalRecords) * 100) : 0;
    return [
      { label: '总打卡记录', value: totalRecords, color: '#3370ff', unit: '条' },
      { label: '正常打卡', value: normalCount, color: '#00b42a', unit: '条' },
      { label: '迟到人次', value: lateCount, color: '#ff7d00', unit: '次' },
      { label: '早退人次', value: earlyCount, color: '#722ed1', unit: '次' },
      { label: '缺勤人次', value: absentCount, color: '#f53f3f', unit: '次' },
      { label: '出勤率', value: rate, color: rate >= 95 ? 'var(--success)' : rate >= 85 ? '#f7ba1e' : 'var(--danger)', unit: '%' },
    ];
  }, [records]);

  // -- Status distribution for bar chart --
  const statusDist = useMemo<StatusDistItem[]>(() => {
    const totalRecords = records.length || 1;
    return STATUS_LIST.map(status => {
      const count = records.filter(r => r.status === status).length;
      const style = STATUS_MAP[status] || { bg: '#f5f6f7', color: '#86909c' };
      return {
        status,
        count,
        color: style.color,
        bg: style.bg,
        pct: ((count / totalRecords) * 100).toFixed(1),
      };
    });
  }, [records]);

  // -- Department attendance summary --
  const deptSummary = useMemo<DeptSummary[]>(() => {
    const depts = new Map<string, { total: number; normal: number; late: number; early: number; absent: number }>();
    for (const r of records) {
      const entry = depts.get(r.departmentName) || { total: 0, normal: 0, late: 0, early: 0, absent: 0 };
      entry.total++;
      if (r.status === '正常') entry.normal++;
      else if (r.status === '迟到') entry.late++;
      else if (r.status === '早退') entry.early++;
      else if (r.status === '缺勤') entry.absent++;
      depts.set(r.departmentName, entry);
    }
    return Array.from(depts.entries())
      .map(([dept, d]) => ({
        dept,
        ...d,
        rate: d.total > 0 ? ((d.normal / d.total) * 100).toFixed(1) : '0.0',
      }))
      .sort((a, b) => b.total - a.total);
  }, [records]);

  // -- Daily trend (last 14 days) --
  const dailyTrend = useMemo<DailyTrend[]>(() => {
    const days: DailyTrend[] = [];
    const today = new Date();
    const counts = new Map<string, number>();
    for (const r of records) {
      const key = r.punchDate;
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    for (let i = 13; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      days.push({ date: key, count: counts.get(key) || 0 });
    }
    return days;
  }, [records]);

  // -- Time distribution analysis --
  const timeDist = useMemo<TimeBucket[]>(() => {
    const buckets: TimeBucket[] = [
      { label: '上午通勤 (6-9)', count: 0, color: '#3370ff' },
      { label: '上午工作 (9-12)', count: 0, color: '#00b42a' },
      { label: '午休 (12-14)', count: 0, color: '#ff7d00' },
      { label: '下午工作 (14-18)', count: 0, color: '#722ed1' },
      { label: '晚间 (18-21)', count: 0, color: '#f53f3f' },
    ];
    for (const r of records) {
      if (!r.timeIn) continue;
      const hour = parseInt(r.timeIn.split(':')[0], 10);
      if (isNaN(hour)) continue;
      if (hour >= 6 && hour < 9) buckets[0].count++;
      else if (hour >= 9 && hour < 12) buckets[1].count++;
      else if (hour >= 12 && hour < 14) buckets[2].count++;
      else if (hour >= 14 && hour < 18) buckets[3].count++;
      else if (hour >= 18 && hour < 21) buckets[4].count++;
    }
    return buckets;
  }, [records]);

  const getStatusBadge = (status: string) => {
    const style = STATUS_MAP[status] || { bg: '#f5f6f7', color: '#86909c' };
    return <span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 11, background: style.bg, color: style.color, fontWeight: 500 }}>{status}</span>;
  };

  const exportCSV = () => {
    const header = '员工姓名,部门,日期,签到,签退,状态,来源,地点,备注';
    const rows = records.map(r => `"${r.employeeName}","${r.departmentName}","${r.punchDate}","${r.timeIn || ''}","${r.timeOut || ''}","${r.status}","${r.source || ''}","${r.location || ''}","${r.remark || ''}"`).join('\n');
    const csv = header + '\n' + rows;
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `打卡数据_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div style={{ padding: '20px 24px', minHeight: '100%' }}>
      {/* Breadcrumb + Title */}
      <h4 style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400, margin: '0 0 8px' }}>考勤管理 / 打卡数据</h4>
      <h2 style={{ margin: '0 0 12px', fontSize: 18, fontWeight: 600 }}>打卡数据</h2>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>打卡记录概览</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>异常打卡分析</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>打卡设备管理</h3>


      <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }}>
          <input type="checkbox" style={{ cursor: 'pointer' }} /> 全选
        </label>
        <button style={{ padding: '6px 16px', border: '1px solid #f53f3f', borderRadius: 4, background: 'var(--white)', color: '#f53f3f', fontSize: 12, cursor: 'pointer' }}>提交审批</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--primary-color)', fontSize: 12, cursor: 'pointer' }}>撤回申请</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>催办处理</button>
      </div>
      <h4 style={{ fontSize: 14, fontWeight: 600, margin: '16px 0 8px', color: 'var(--text-primary)' }}>打卡数据明细</h4>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        <button style={{ padding: '6px 16px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--primary-color)', color: '#fff', fontSize: 12, cursor: 'pointer' }}>新增</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>批量导入</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>导出Excel</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>筛选</button>
      </div>
      <div role="tablist" style={{ display: 'flex', gap: 0, marginBottom: 16, background: 'var(--white)', borderRadius: 6, border: '1px solid var(--border-color)' }}>
        {['打卡记录', '统计分析', '异常打卡', '打卡汇总', '月度报表', '年度报表', '部门对比', '异常标记' ].map((t, i) => (
          <button key={t} role="tab" aria-selected={i === 0} style={{
            padding: '8px 18px', border: 'none', background: i === 0 ? 'var(--primary-color)' : 'transparent',
            color: i === 0 ? 'var(--white)' : 'var(--text-secondary)', fontSize: 12,
            fontWeight: i === 0 ? 600 : 400, cursor: 'pointer', borderRadius: i === 0 ? '4px' : '0',
          }}>{t}</button>
        ))}
      </div>

      {/* Error banner */}
      {error && (
        <div style={{ marginBottom: 12, padding: '8px 14px', background: '#fff2f0', border: '1px solid #ffccc7', borderRadius: 6, color: '#f53f3f', fontSize: 12 }}>
          {error}
        </div>
      )}

      {/* Stat Cards (6 cards grid) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 12, marginBottom: 20 }}>
        {stats.map(c => (
          <div key={c.label} style={{ background: 'var(--white)', borderRadius: 8, padding: '14px 16px', border: '1px solid var(--content-bg)', textAlign: 'center' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{c.label}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: c.color }}>
              {c.value}
              {c.unit && c.unit !== '%' ? <span style={{ fontSize: 12, fontWeight: 400, marginLeft: 2 }}>{c.unit}</span> : c.unit === '%' ? <span style={{ fontSize: 14, marginLeft: 1 }}>%</span> : null}
            </div>
          </div>
        ))}
      </div>

      {/* Filter bar */}
      <div style={{ background: 'var(--white)', borderRadius: 6, padding: '12px 16px', marginBottom: 12, display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <input type="date" value={filters.dateStart} onChange={e => { setFilters(f => ({ ...f, dateStart: e.target.value })); setPage(0); }} style={filterInputStyle} placeholder="开始日期" />
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>至</span>
        <input type="date" value={filters.dateEnd} onChange={e => { setFilters(f => ({ ...f, dateEnd: e.target.value })); setPage(0); }} style={filterInputStyle} placeholder="结束日期" />
        <select value={filters.status} onChange={e => { setFilters(f => ({ ...f, status: e.target.value })); setPage(0); }} style={filterSelectStyle}>
          <option value="">全部状态</option>
          {STATUS_LIST.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <input placeholder="部门名称" value={filters.department} onChange={e => { setFilters(f => ({ ...f, department: e.target.value })); setPage(0); }} style={{ ...filterInputStyle, width: 140 }} />
        <input placeholder="员工姓名" value={filters.employeeName} onChange={e => { setFilters(f => ({ ...f, employeeName: e.target.value })); setPage(0); }} style={{ ...filterInputStyle, width: 120 }} />
        <div style={{ flex: 1 }} />
        {hasActiveFilters && (
          <button onClick={clearFilters} style={{ padding: '5px 12px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 12 }}>
            清除筛选
          </button>
        )}
        <button onClick={exportCSV} style={{ padding: '5px 12px', border: 'none', borderRadius: 4, background: '#00b42a', color: '#fff', cursor: 'pointer', fontSize: 12 }}>导出CSV</button>
        <button onClick={load} style={{ padding: '5px 12px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 12 }}>刷新</button>
      </div>

      {/* Status distribution bar chart */}
      <div style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', marginBottom: 12, border: '1px solid var(--content-bg)' }}>
        <h4 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>打卡状态分布</h4>
        {records.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 12 }}>暂无数据</div>
        ) : (
          statusDist.map(item => (
            <div key={item.status} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, fontSize: 12 }}>
              <span style={{ width: 48, textAlign: 'right', color: 'var(--text-secondary)', flexShrink: 0 }}>{item.status}</span>
              <div style={{ flex: 1, height: 14, background: 'var(--content-bg)', borderRadius: 7, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${item.pct}%`, background: item.color, borderRadius: 7, minWidth: item.count > 0 ? 2 : 0, transition: 'width 0.3s' }} />
              </div>
              <span style={{ width: 44, textAlign: 'right', color: 'var(--text-primary)', fontWeight: 500, flexShrink: 0 }}>{item.count}</span>
              <span style={{ width: 42, textAlign: 'right', color: 'var(--text-muted)', flexShrink: 0 }}>{item.pct}%</span>
            </div>
          ))
        )}
      </div>

      {/* Department summary + Daily trend + Time distribution row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 12 }}>
        {/* Department attendance summary */}
        <div style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
          <h4 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>部门出勤汇总</h4>
          {deptSummary.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 16, color: 'var(--text-muted)', fontSize: 12 }}>暂无数据</div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--content-bg)' }}>
                  <th style={{ padding: '4px 6px', textAlign: 'left', color: 'var(--text-muted)', fontWeight: 400, whiteSpace: 'nowrap' }}>部门</th>
                  <th style={{ padding: '4px 6px', textAlign: 'right', color: 'var(--text-muted)', fontWeight: 400, whiteSpace: 'nowrap' }}>正常</th>
                  <th style={{ padding: '4px 6px', textAlign: 'right', color: 'var(--text-muted)', fontWeight: 400, whiteSpace: 'nowrap' }}>迟到</th>
                  <th style={{ padding: '4px 6px', textAlign: 'right', color: 'var(--text-muted)', fontWeight: 400, whiteSpace: 'nowrap' }}>早退</th>
                  <th style={{ padding: '4px 6px', textAlign: 'right', color: 'var(--text-muted)', fontWeight: 400, whiteSpace: 'nowrap' }}>缺勤</th>
                  <th style={{ padding: '4px 6px', textAlign: 'right', color: 'var(--text-muted)', fontWeight: 400, whiteSpace: 'nowrap' }}>出勤率</th><th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>打卡设备</th>
              </tr></thead>
              <tbody>
                {deptSummary.slice(0, 8).map(d => (
                  <tr key={d.dept} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                    <td style={{ padding: '4px 6px', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 80 }}>{d.dept}</td>
                    <td style={{ padding: '4px 6px', textAlign: 'right', color: 'var(--success)' }}>{d.normal}</td>
                    <td style={{ padding: '4px 6px', textAlign: 'right', color: '#ff7d00' }}>{d.late}</td>
                    <td style={{ padding: '4px 6px', textAlign: 'right', color: '#722ed1' }}>{d.early}</td>
                    <td style={{ padding: '4px 6px', textAlign: 'right', color: '#f53f3f' }}>{d.absent}</td>
                    <td style={{ padding: '4px 6px', textAlign: 'right', fontWeight: 500, color: parseFloat(d.rate) >= 95 ? 'var(--success)' : '#f7ba1e' }}>{d.rate}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Daily trend sparkline */}
        <div style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
          <h4 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>近14天打卡趋势</h4>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 120, padding: '0 2px' }}>
            {dailyTrend.map((d, i) => {
              const maxCount = Math.max(...dailyTrend.map(t => t.count), 1);
              const h = (d.count / maxCount) * 100;
              return (
                <div key={d.date} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
                  <div style={{ width: '100%', height: `${h}%`, background: 'var(--primary-color)', borderRadius: '2px 2px 0 0', opacity: 0.75, minHeight: d.count > 0 ? 3 : 0 }} title={`${d.date}: ${d.count} 条`} />
                  {i % 3 === 0 && <span style={{ fontSize: 9, color: 'var(--text-muted)', marginTop: 4, whiteSpace: 'nowrap' }}>{d.date.slice(5)}</span>}
                </div>
              );
            })}
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 8, gap: 12, fontSize: 11 }}>
            <span style={{ color: 'var(--primary-color)' }}>■ 打卡数</span>
            <span style={{ color: 'var(--text-muted)' }}>总计: {dailyTrend.reduce((a, d) => a + d.count, 0)} 条</span>
          </div>
        </div>

        {/* Time distribution analysis */}
        <div style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
          <h4 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>签到时段分布</h4>
          {timeDist.every(t => t.count === 0) ? (
            <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 12 }}>暂无数据</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {timeDist.map(t => {
                const totalTime = timeDist.reduce((a, b) => a + b.count, 0) || 1;
                const pct = ((t.count / totalTime) * 100).toFixed(1);
                return (
                  <div key={t.label} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11 }}>
                    <span style={{ width: 86, color: 'var(--text-secondary)', flexShrink: 0, textAlign: 'right', fontSize: 10 }}>{t.label}</span>
                    <div style={{ flex: 1, height: 10, background: 'var(--content-bg)', borderRadius: 5, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: t.color, borderRadius: 5, minWidth: t.count > 0 ? 2 : 0 }} />
                    </div>
                    <span style={{ width: 32, textAlign: 'right', color: 'var(--text-primary)', fontWeight: 500, flexShrink: 0 }}>{t.count}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Data Table */}
      <div style={{ background: 'var(--white)', borderRadius: 6, overflow: 'auto', border: '1px solid var(--content-bg)' }}>
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 60, gap: 8 }}>
            <div style={{ width: 20, height: 20, border: '2px solid var(--content-bg)', borderTopColor: '#3370ff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>加载中...</span>
          </div>
        ) : records.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)', fontSize: 13 }}>
            <div style={{ fontSize: 40, marginBottom: 12, opacity: 0.4 }}>&#128203;</div>
            <div>暂无打卡记录</div>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                <th style={STYLE_th}>员工</th>
                <th style={STYLE_th}>部门</th>
                <th style={STYLE_th}>日期</th>
                <th style={STYLE_th}>签到</th>
                <th style={STYLE_th}>签退</th>
                <th style={STYLE_th}>状态</th>
                <th style={STYLE_th}>来源</th>
                <th style={STYLE_th}>地点</th>
                <th style={STYLE_th}>备注</th><th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>打卡设备</th>
              </tr></thead>
            <tbody>
              {records.map(r => (
                <tr key={r.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                  <td
                    style={{ ...STYLE_td, fontWeight: 500, color: 'var(--primary-color)', cursor: 'pointer' }}
                    onClick={() => onNavigate(`/org/employee/${r.employeeId}`)}
                  >
                    {r.employeeName}
                  </td>
                  <td style={STYLE_td}>{r.departmentName}</td>
                  <td style={STYLE_td}>{r.punchDate}</td>
                  <td style={STYLE_td}>{r.timeIn || '-'}</td>
                  <td style={STYLE_td}>{r.timeOut || '-'}</td>
                  <td style={STYLE_td}>{getStatusBadge(r.status)}</td>
                  <td style={STYLE_td}>{r.source || '-'}</td>
                  <td style={STYLE_td}>{r.location || '-'}</td>
                  <td style={{ ...STYLE_td, maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis' }} title={r.remark}>{r.remark || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Enhanced Pagination */}
      {total > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'var(--white)', borderRadius: '0 0 6px 6px', border: '1px solid var(--content-bg)', borderTop: 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--text-muted)' }}>
            <span>共 {total} 条</span>
            <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(0); }} style={{ padding: '3px 6px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, color: 'var(--text-secondary)' }}>
              <option value={10}>10条/页</option>
              <option value={20}>20条/页</option>
              <option value={50}>50条/页</option>
              <option value={100}>100条/页</option>
            </select>
          </div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <button disabled={page === 0} onClick={() => setPage(0)} style={pageBtn(page === 0)}>首页</button>
            <button disabled={page === 0} onClick={() => setPage(p => p - 1)} style={pageBtn(page === 0)}>上一页</button>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>第 {page + 1} / {totalPages} 页</span>
            <button disabled={(page + 1) * pageSize >= total} onClick={() => setPage(p => p + 1)} style={pageBtn((page + 1) * pageSize >= total)}>下一页</button>
            <button disabled={(page + 1) * pageSize >= total} onClick={() => setPage(totalPages - 1)} style={pageBtn((page + 1) * pageSize >= total)}>末页</button>
          </div>
        </div>
      )}
    
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border-color)' }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>刷新</button>
          <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>打印</button>
        </div>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共 0 条记录</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button style={{ padding: '6px 16px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--primary-color)', color: '#fff', fontSize: 12, cursor: 'pointer' }}>确认</button>
          <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>取消</button>
        </div>
      </div>
    </div>
  );
}
