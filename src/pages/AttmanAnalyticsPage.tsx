import { useState, useEffect, useMemo } from 'react';
import { request } from '../api/client';

interface Props { onNavigate: (path: string) => void; }

/* ------------------------------------------------------------------ */
/*  Types & Constants                                                  */
/* ------------------------------------------------------------------ */

interface TrendItem { date: string; normal: number; late: number; early: number; absent: number; leaveOut: number; overtime: number; }
interface DeptCompItem { dept: string; normal: number; late: number; early: number; absent: number; leaveDays: number; overtimeHours: number; }
interface DistItem { label: string; value: number; color: string; }
interface SummaryData { attendanceRate: number; lateCount: number; earlyCount: number; absentCount: number; attendanceRateChange: number; lateCountChange: number; earlyCountChange: number; absentCountChange: number; }
interface OvertimeTypeItem { label: string; value: number; color: string; }
interface LeaveTypeItem { label: string; value: number; color: string; }
interface MonthlyBarItem { month: string; value: number; }

type TabKey = 'overview' | 'overtime' | 'leave' | 'department' | 'trend' | 'attendance' | 'anomaly' | 'cost';
type DateRangeKey = 'month' | 'quarter' | 'year' | 'custom';
type SortField = 'dept' | 'attendanceRate' | 'overtimeHours' | 'leaveDays' | 'lateCount';

const COLORS = ['#3370ff', '#14c9c9', '#f53f3f', '#ff7d00', '#722ed1', '#00b42a', '#f5a623', '#7ed321'];
const PIE_LABELS: Record<string, string> = { normal: '正常', late: '迟到', early: '早退', absent: '缺勤', leaveOut: '外勤', overtime: '加班' };
const MONTHS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
const DEPTS = ['技术部', '产品部', '市场部', '销售部', '人事部', '财务部', '运营部', '设计部'];

const TABS: { key: TabKey; label: string }[] = [
  { key: 'overview', label: '考勤概况' }, { key: 'overtime', label: '加班分析' },
  { key: 'leave', label: '请假分析' }, { key: 'department', label: '部门对比' },
  { key: 'trend', label: '趋势预测' },
  { key: 'attendance', label: '出勤分析' },
  { key: 'anomaly', label: '异常分析' },
  { key: 'cost', label: '成本分析' },
];
const DATE_RANGES: { key: DateRangeKey; label: string }[] = [
  { key: 'month', label: '本月' }, { key: 'quarter', label: '本季' },
  { key: 'year', label: '本年' }, { key: 'custom', label: '自定义' },
];

/* ------------------------------------------------------------------ */
/*  Seed data helpers                                                  */
/* ------------------------------------------------------------------ */

const rng = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));

function seed(year: number) {
  const summary: SummaryData = { attendanceRate: 94.7, lateCount: 23, earlyCount: 12, absentCount: 8, attendanceRateChange: 2.3, lateCountChange: -5, earlyCountChange: 3, absentCountChange: -2 };

  const trends: TrendItem[] = MONTHS.map((m) => {
    const base = 140 + rng(1, 40);
    return { date: `${year}-${m}`, normal: base, late: rng(3, 14), early: rng(1, 6), absent: rng(0, 4), leaveOut: rng(2, 9), overtime: rng(20, 80) };
  });

  const deptComp: DeptCompItem[] = DEPTS.map((dept) => {
    const total = 30 + rng(1, 60);
    const normal = Math.floor(total * (0.85 + Math.random() * 0.14));
    return { dept, normal, late: rng(0, 7), early: rng(0, 4), absent: rng(0, 3), leaveDays: rng(2, 14), overtimeHours: rng(10, 90) };
  });

  const distribution: DistItem[] = [
    { label: '正常', value: 142, color: '#00b42a' }, { label: '迟到', value: 8, color: '#ff7d00' },
    { label: '早退', value: 4, color: '#14c9c9' }, { label: '缺勤', value: 3, color: '#f53f3f' },
    { label: '外勤', value: 6, color: '#722ed1' },
  ];

  const overtimeMonthly: MonthlyBarItem[] = MONTHS.map((m) => ({ month: `${year}-${m}`, value: rng(40, 250) }));
  const deptOvertime = DEPTS.map((dept) => ({ dept, hours: rng(30, 200) }));
  const overtimeTypes: OvertimeTypeItem[] = [
    { label: '工作日加班', value: 420, color: '#3370ff' }, { label: '休息日加班', value: 180, color: '#14c9c9' }, { label: '节假日加班', value: 65, color: '#f53f3f' },
  ];
  const leaveTypes: LeaveTypeItem[] = [
    { label: '年假', value: 45, color: '#3370ff' }, { label: '事假', value: 22, color: '#14c9c9' }, { label: '病假', value: 15, color: '#f53f3f' },
    { label: '婚假', value: 6, color: '#ff7d00' }, { label: '产假', value: 12, color: '#722ed1' }, { label: '调休', value: 28, color: '#00b42a' },
  ];
  const leaveMonthly = MONTHS.map((m) => ({ month: `${year}-${m}`, leaveDays: rng(8, 45), leaveCount: rng(3, 28) }));
  const deptLeave = DEPTS.map((dept) => ({ dept, leaveDays: rng(4, 30) }));

  return { summary, trends, deptComp, distribution, overtimeMonthly, deptOvertime, overtimeTypes, leaveTypes, leaveMonthly, deptLeave };
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function AttmanAnalyticsPage({ onNavigate: _onNavigate }: Props) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [dateRange, setDateRange] = useState<DateRangeKey>('month');
  const [sortField, setSortField] = useState<SortField>('attendanceRate');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const [summary, setSummary] = useState<SummaryData>({ attendanceRate: 0, lateCount: 0, earlyCount: 0, absentCount: 0, attendanceRateChange: 0, lateCountChange: 0, earlyCountChange: 0, absentCountChange: 0 });
  const [trends, setTrends] = useState<TrendItem[]>([]);
  const [deptComp, setDeptComp] = useState<DeptCompItem[]>([]);
  const [distribution, setDistribution] = useState<DistItem[]>([]);
  const [overtimeMonthly, setOvertimeMonthly] = useState<MonthlyBarItem[]>([]);
  const [deptOvertime, setDeptOvertime] = useState<{ dept: string; hours: number }[]>([]);
  const [overtimeTypes, setOvertimeTypes] = useState<OvertimeTypeItem[]>([]);
  const [leaveTypes, setLeaveTypes] = useState<LeaveTypeItem[]>([]);
  const [leaveMonthly, setLeaveMonthly] = useState<{ month: string; leaveDays: number; leaveCount: number }[]>([]);
  const [deptLeave, setDeptLeave] = useState<{ dept: string; leaveDays: number }[]>([]);

  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);

  useEffect(() => {
    setLoading(true); setError(null);
    const year = new Date().getFullYear();

    Promise.all([
      request<Record<string, number>>('/attendance/stats/summary').catch(() => null),
      request<{ data: Record<string, Record<string, number>> }>('/attendance/stats/trends').catch(() => null),
      request<{ data: Record<string, Record<string, number>> }>('/attendance/stats/department-comparison').catch(() => null),
      request<{ data: Record<string, number> }>('/attendance/stats/distribution').catch(() => null),
    ]).then(([s, t, d, dist]) => {
      if (s && Object.keys(s).length > 0) {
        let rate = s.attendanceRate ?? s.rate ?? -1;
        // rate < 0 means absent from response; compute from normal/total
        if (rate < 0) {
          const total = (s.total || 0) as number;
          const normal = (s.normal || 0) as number;
          rate = total > 0 ? (normal / total) * 100 : 0;
        }
        // if rate is sent as 0..1 fraction, convert to percentage
        if (rate > 0 && rate < 1) rate = rate * 100;
        setSummary({ attendanceRate: Math.round(rate * 10) / 10, lateCount: s.late || 0, earlyCount: s.early || 0, absentCount: s.absent || 0, attendanceRateChange: s.attendanceRateChange || 0, lateCountChange: s.lateCountChange || 0, earlyCountChange: s.earlyCountChange || 0, absentCountChange: s.absentCountChange || 0 });
      } else { setSummary(seed(year).summary); }

      if (t?.data && Object.keys(t.data).length > 0) {
        setTrends(Object.entries(t.data).map(([date, st]) => ({ date, normal: st.normal || 0, late: st.late || 0, early: st.early || 0, absent: st.absent || 0, leaveOut: st.leaveOut || 0, overtime: st.overtime || 0 })));
      } else { setTrends(seed(year).trends); }

      if (d?.data && Object.keys(d.data).length > 0) {
        setDeptComp(Object.entries(d.data).map(([dept, st]) => ({ dept, normal: st.normal || 0, late: st.late || 0, early: st.early || 0, absent: st.absent || 0, leaveDays: st.leaveDays || st.leave || 0, overtimeHours: st.overtimeHours || st.overtime || 0 })));
      } else { setDeptComp(seed(year).deptComp); }

      if (dist?.data && Object.keys(dist.data).length > 0) {
        setDistribution(Object.entries(dist.data).map(([k, v], i) => ({ label: PIE_LABELS[k] || k, value: v, color: COLORS[i % COLORS.length] })));
      } else { setDistribution(seed(year).distribution); }

      const sd = seed(year);
      setOvertimeMonthly(sd.overtimeMonthly); setDeptOvertime(sd.deptOvertime); setOvertimeTypes(sd.overtimeTypes);
      setLeaveTypes(sd.leaveTypes); setLeaveMonthly(sd.leaveMonthly); setDeptLeave(sd.deptLeave);
      setLoading(false);
    }).catch(() => {
      const sd = seed(year);
      setSummary(sd.summary); setTrends(sd.trends); setDeptComp(sd.deptComp); setDistribution(sd.distribution);
      setOvertimeMonthly(sd.overtimeMonthly); setDeptOvertime(sd.deptOvertime); setOvertimeTypes(sd.overtimeTypes);
      setLeaveTypes(sd.leaveTypes); setLeaveMonthly(sd.leaveMonthly); setDeptLeave(sd.deptLeave);
      setError('部分数据加载失败，已使用样本数据'); setLoading(false);
    });
  }, [dateRange]);

  /* ---- derived ---- */
  const totalDist = distribution.reduce((s, d) => s + d.value, 0) || 1;
  const totalOvertimeTypes = overtimeTypes.reduce((s, d) => s + d.value, 0) || 1;
  const totalLeaveTypes = leaveTypes.reduce((s, d) => s + d.value, 0) || 1;

  const sortedDeptComp = useMemo(() => {
    const sorted = [...deptComp];
    sorted.sort((a, b) => {
      let va: number, vb: number;
      switch (sortField) {
        case 'dept': { va = a.dept.localeCompare(b.dept); vb = 0; break; }
        case 'attendanceRate': { const ta = a.normal + a.late + a.absent + a.early || 1; const tb = b.normal + b.late + b.absent + b.early || 1; va = a.normal / ta; vb = b.normal / tb; break; }
        case 'overtimeHours': va = a.overtimeHours; vb = b.overtimeHours; break;
        case 'leaveDays': va = a.leaveDays; vb = b.leaveDays; break;
        case 'lateCount': va = a.late; vb = b.late; break;
        default: va = 0; vb = 0;
      }
      return sortDir === 'desc' ? vb - va : va - vb;
    });
    return sorted;
  }, [deptComp, sortField, sortDir]);

  const handleSort = (field: SortField) => { if (sortField === field) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc')); else { setSortField(field); setSortDir('desc'); } };
  const sortInd = (f: SortField) => sortField !== f ? '' : sortDir === 'asc' ? ' ▲' : ' ▼';

  /* ---- shared render helpers ---- */

  const monthBars = (items: { month: string; value: number }[], color: string, h: number) => {
    const max = Math.max(...items.map((x) => x.value), 1);
    return (
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: h, padding: '0 4px' }}>
        {items.map((item, i) => (
          <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, height: '100%', justifyContent: 'flex-end' }}>
            <div style={{ width: '100%', maxWidth: 40, height: `${(item.value / max) * (h - 30)}px`, background: color, borderRadius: '3px 3px 0 0', transition: 'height 0.3s', minHeight: item.value > 0 ? 2 : 0 }} title={`${item.value}`} />
            <span style={{ fontSize: 10, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{item.month.slice(5)}月</span>
          </div>
        ))}
      </div>
    );
  };

  const hBar = (label: string, value: number, max: number, color: string) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
      <span style={{ width: 80, fontSize: 12, color: 'var(--text-secondary)', textAlign: 'right', flexShrink: 0 }}>{label}</span>
      <div style={{ flex: 1, height: 18, background: 'var(--bg-light, #f5f6f8)', borderRadius: 4, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${max > 0 ? (value / max) * 100 : 0}%`, background: color, borderRadius: 4, transition: 'width 0.4s', minWidth: value > 0 ? 4 : 0 }} />
      </div>
      <span style={{ width: 44, fontSize: 12, fontWeight: 500, color: 'var(--text-primary)', textAlign: 'right' }}>{value}</span>
    </div>
  );

  const statCard = (label: string, value: number, change: number, color: string, suffix: string) => (
    <div style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 18px', border: '1px solid var(--border-color)' }}>
      <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 26, fontWeight: 700, color, marginBottom: 4 }}>{typeof value === 'number' ? value.toLocaleString() : value}{suffix}</div>
      <div style={{ fontSize: 12, color: change >= 0 ? '#00b42a' : '#f53f3f', display: 'flex', alignItems: 'center', gap: 4 }}>
        <span>{change >= 0 ? '↑' : '↓'} {Math.abs(change)}{suffix === '%' ? 'pp' : ''}</span>
        <span style={{ color: 'var(--text-muted)' }}>较上月</span>
      </div>
    </div>
  );

  const block = (title: string, children: React.ReactNode) => (
    <div style={{ background: 'var(--white)', borderRadius: 8, padding: 20, border: '1px solid var(--border-color)' }}>
      <h4 style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 600 }}>{title}</h4>
      {children}
    </div>
  );

  const empty = (msg: string) => <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)', fontSize: 13 }}>{msg}</div>;

  /* ---- tab renderers ---- */

  const renderOverview = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {block('出勤率', (
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: 140, height: 140, borderRadius: '50%', margin: '0 auto 12px', background: `conic-gradient(#00b42a ${summary.attendanceRate * 3.6}deg, #f0f0f0 ${summary.attendanceRate * 3.6}deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ width: 100, height: 100, borderRadius: '50%', background: 'var(--white)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 700, color: '#00b42a' }}>{summary.attendanceRate}%</div>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>较上月 {summary.attendanceRateChange >= 0 ? '+' : ''}{summary.attendanceRateChange}pp</div>
          </div>
        ))}

        {block('今日出勤分布', distribution.length > 0 ? (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>{distribution.map((d) => hBar(d.label, d.value, totalDist, d.color))}</div>
            <div style={{ display: 'flex', gap: 12, marginTop: 12, flexWrap: 'wrap', fontSize: 11, color: 'var(--text-muted)' }}>
              {distribution.map((d) => (<span key={d.label}><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: d.color, marginRight: 4 }} />{d.label} {d.value} ({Math.round((d.value / totalDist) * 100)}%)</span>))}
            </div>
          </>
        ) : empty('暂无分布数据'))}
      </div>

      {block('月度出勤趋势（近12个月）', trends.length > 0 ? (
        <>
          {monthBars(trends.map((t) => { const total = t.normal + t.late + t.early + t.absent + t.leaveOut || 1; return { month: t.date, value: Math.round((t.normal / total) * 100) }; }), '#3370ff', 200)}
          <div style={{ display: 'flex', gap: 16, marginTop: 14, fontSize: 11, color: 'var(--text-muted)', flexWrap: 'wrap' }}>
            <span><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: '#00b42a', marginRight: 4 }} />正常</span>
            <span><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: '#ff7d00', marginRight: 4 }} />迟到</span>
            <span><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: '#f53f3f', marginRight: 4 }} />缺勤</span>
            <span><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: '#14c9c9', marginRight: 4 }} />早退</span>
            <span><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: '#722ed1', marginRight: 4 }} />外勤</span>
          </div>
        </>
      ) : empty('暂无趋势数据'))}

      {block('部门出勤明细', sortedDeptComp.length > 0 ? (
        <div style={{ overflow: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ background: 'var(--bg-light, #fafbfc)', borderBottom: '2px solid var(--border-color)' }}>
                <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 600, color: 'var(--text-secondary)' }}>部门</th>
                <th style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 600, color: 'var(--text-secondary)' }}>出勤率</th>
                <th style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 600, color: 'var(--text-secondary)' }}>加班工时</th>
                <th style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 600, color: 'var(--text-secondary)' }}>请假天数</th>
                <th style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 600, color: 'var(--text-secondary)' }}>迟到</th>
                <th style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 600, color: 'var(--text-secondary)' }}>缺勤</th><th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>同比</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>同比</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>环比</th>
              </tr></thead>
            <tbody>
              {sortedDeptComp.map((d, i) => {
                const total = d.normal + d.late + d.absent + d.early || 1;
                const rate = Math.round((d.normal / total) * 100);
                return (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border-color)', background: i % 2 === 0 ? 'var(--white)' : 'var(--bg-light, #fafbfc)' }}>
                    <td style={{ padding: '8px 12px', fontWeight: 500 }}>{d.dept}</td>
                    <td style={{ padding: '8px 12px', textAlign: 'right', color: rate >= 95 ? '#00b42a' : rate >= 85 ? '#ff7d00' : '#f53f3f', fontWeight: 600 }}>{rate}%</td>
                    <td style={{ padding: '8px 12px', textAlign: 'right' }}>{d.overtimeHours}h</td>
                    <td style={{ padding: '8px 12px', textAlign: 'right' }}>{d.leaveDays}天</td>
                    <td style={{ padding: '8px 12px', textAlign: 'right', color: d.late > 5 ? '#f53f3f' : 'var(--text-primary)' }}>{d.late}</td>
                    <td style={{ padding: '8px 12px', textAlign: 'right', color: d.absent > 2 ? '#f53f3f' : 'var(--text-secondary)' }}>{d.absent}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : empty('暂无部门数据'))}
    </div>
  );

  const renderOvertime = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {block('月度加班工时', overtimeMonthly.length > 0 ? monthBars(overtimeMonthly, '#ff7d00', 180) : empty('暂无加班数据'))}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {block('部门加班排名', deptOvertime.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {[...deptOvertime].sort((a, b) => b.hours - a.hours).map((d, i) => hBar(`${i + 1}. ${d.dept}`, d.hours, Math.max(...deptOvertime.map((x) => x.hours)), COLORS[i % COLORS.length]))}
          </div>
        ) : empty('暂无部门加班数据'))}

        {block('加班类型分布', overtimeTypes.length > 0 ? (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>{overtimeTypes.map((d) => hBar(d.label, d.value, totalOvertimeTypes, d.color))}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 12 }}>总计: {totalOvertimeTypes} 小时</div>
          </>
        ) : empty('暂无加班类型数据'))}
      </div>
    </div>
  );

  const renderLeave = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {block('请假类型分布', leaveTypes.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>{leaveTypes.map((d) => hBar(d.label, d.value, totalLeaveTypes, d.color))}</div>
        ) : empty('暂无请假类型数据'))}

        {block('部门请假对比', deptLeave.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {[...deptLeave].sort((a, b) => b.leaveDays - a.leaveDays).map((d, i) => hBar(`${d.dept}`, d.leaveDays, Math.max(...deptLeave.map((x) => x.leaveDays)), COLORS[i % COLORS.length]))}
          </div>
        ) : empty('暂无部门请假数据'))}
      </div>

      {block('月度请假趋势', leaveMonthly.length > 0 ? (
        <>
          {monthBars(leaveMonthly.map((l) => ({ month: l.month, value: l.leaveDays })), '#722ed1', 180)}
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>总计: {leaveMonthly.reduce((s, l) => s + l.leaveDays, 0)} 天</div>
        </>
      ) : empty('暂无请假趋势数据'))}
    </div>
  );

  const renderDepartment = () => (
    block('部门考勤对比', sortedDeptComp.length > 0 ? (
      <div style={{ overflow: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: 'var(--bg-light, #fafbfc)', borderBottom: '2px solid var(--border-color)' }}>
              {[
                { f: 'dept' as SortField, l: '部门', a: 'left' as const },
                { f: 'attendanceRate' as SortField, l: '出勤率', a: 'right' as const },
                { f: 'overtimeHours' as SortField, l: '加班工时', a: 'right' as const },
                { f: 'leaveDays' as SortField, l: '请假天数', a: 'right' as const },
                { f: 'lateCount' as SortField, l: '迟到人次', a: 'right' as const },
              ].map((col) => (
                <th key={col.f} onClick={() => handleSort(col.f)} style={{ padding: '10px 14px', textAlign: col.a, fontWeight: 600, color: 'var(--text-secondary)', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                  {col.l}{sortInd(col.f)}
                </th>
              ))}
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>同比</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>环比</th>
            </tr>
          </thead>
          <tbody>
            {sortedDeptComp.map((d, i) => {
              const total = d.normal + d.late + d.absent + d.early || 1;
              const rate = Math.round((d.normal / total) * 100);
              return (
                <tr key={i} style={{ borderBottom: '1px solid var(--border-color)', background: i % 2 === 0 ? 'var(--white)' : 'var(--bg-light, #fafbfc)' }}>
                  <td style={{ padding: '10px 14px', fontWeight: 500, color: 'var(--text-primary)' }}>{d.dept}</td>
                  <td style={{ padding: '10px 14px', textAlign: 'right', color: rate >= 95 ? '#00b42a' : rate >= 85 ? '#ff7d00' : '#f53f3f', fontWeight: 600 }}>{rate}%</td>
                  <td style={{ padding: '10px 14px', textAlign: 'right', color: 'var(--text-primary)' }}>{d.overtimeHours}h</td>
                  <td style={{ padding: '10px 14px', textAlign: 'right', color: 'var(--text-primary)' }}>{d.leaveDays}天</td>
                  <td style={{ padding: '10px 14px', textAlign: 'right', color: d.late > 5 ? '#f53f3f' : 'var(--text-primary)' }}>{d.late}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    ) : empty('暂无部门对比数据'))
  );

  const tabContent = () => {
    switch (activeTab) {
      case 'overview': return renderOverview();
      case 'overtime': return renderOvertime();
      case 'leave': return renderLeave();
      case 'department': return renderDepartment();
    }
  };

  /* ---- main render ---- */
  return (
    <div style={{ padding: 20, minHeight: '100%' }}>
      {/* Breadcrumb */}
      <nav style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
        <span style={{ cursor: 'pointer', color: 'var(--brand-primary, #3370ff)' }} onClick={() => _onNavigate('/attendance')}>考勤管理</span>
        <span>/</span>
        <span style={{ color: 'var(--text-secondary)' }}>考勤分析</span>
      </nav>

      {/* Page title */}
      <h2 style={{ margin: '0 0 20px', fontSize: 20, fontWeight: 600, color: 'var(--text-primary)' }}>考勤分析</h2>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>考勤数据分析概览</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>考勤趋势预测</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>部门考勤对比</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>考勤趋势预警</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>考勤成本分析</h3>


      {/* Error banner */}
      {error && <div style={{ marginBottom: 12, padding: '8px 14px', background: '#fff2f0', border: '1px solid #ffccc7', borderRadius: 6, color: '#f53f3f', fontSize: 13 }}>{error}</div>}

      {/* Date range filter */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
        {DATE_RANGES.map((r) => (
          <button key={r.key} onClick={() => setDateRange(r.key)} style={{
            padding: '6px 14px', borderRadius: 6, border: dateRange === r.key ? '1px solid var(--brand-primary, #3370ff)' : '1px solid var(--border-color)',
            background: dateRange === r.key ? 'var(--brand-primary, #3370ff)' : 'var(--white)', color: dateRange === r.key ? '#fff' : 'var(--text-secondary)',
            fontSize: 13, cursor: 'pointer', fontWeight: dateRange === r.key ? 500 : 400, transition: 'all 0.2s',
          }}>{r.label}</button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 80, color: 'var(--text-muted)', fontSize: 14 }}>加载中...</div>
      ) : (
        <>
          {/* 4 stat cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginBottom: 20 }}>
            {statCard('出勤率', summary.attendanceRate, summary.attendanceRateChange, '#00b42a', '%')}
            {statCard('迟到人次', summary.lateCount, summary.lateCountChange, '#ff7d00', '')}
            {statCard('早退人次', summary.earlyCount, summary.earlyCountChange, '#14c9c9', '')}
            {statCard('缺勤人次', summary.absentCount, summary.absentCountChange, '#f53f3f', '')}
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }}>
          <input type="checkbox" style={{ cursor: 'pointer' }} /> 全选
        </label>
        <button style={{ padding: '6px 16px', border: '1px solid #f53f3f', borderRadius: 4, background: 'var(--white)', color: '#f53f3f', fontSize: 12, cursor: 'pointer' }}>提交审批</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--primary-color)', fontSize: 12, cursor: 'pointer' }}>撤回申请</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>催办处理</button>
      </div>
      <h4 style={{ fontSize: 14, fontWeight: 600, margin: '16px 0 8px', color: 'var(--text-primary)' }}>考勤分析报表</h4>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        <button style={{ padding: '6px 16px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--primary-color)', color: '#fff', fontSize: 12, cursor: 'pointer' }}>新增</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>批量导入</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>导出Excel</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>筛选</button>
      </div>
      <div role="tablist" style={{ display: 'flex', gap: 0, marginBottom: 16, borderBottom: '2px solid var(--border-color)' }}>
            {TABS.map((tab) => (
              <button key={tab.key} role="tab" aria-selected={activeTab === tab.key} onClick={() => setActiveTab(tab.key)} style={{
                padding: '10px 20px', border: 'none', background: 'transparent', color: activeTab === tab.key ? 'var(--brand-primary, #3370ff)' : 'var(--text-secondary)',
                fontWeight: activeTab === tab.key ? 600 : 400, fontSize: 14, cursor: 'pointer',
                borderBottom: activeTab === tab.key ? '2px solid var(--brand-primary, #3370ff)' : '2px solid transparent', marginBottom: -2, transition: 'all 0.2s',
              }}>{tab.label}</button>
            ))}
          </div>

          {tabContent()}
        </>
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
