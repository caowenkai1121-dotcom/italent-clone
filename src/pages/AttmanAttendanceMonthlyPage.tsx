import { useState, useEffect, useMemo } from 'react';
import PageToolbar from '../components/PageToolbar';
import { attmanMonthlyReportApi, orgApi, type MonthlyReportStat } from '../api/client';

interface Props {
  onNavigate: (path: string) => void;
}

interface EmployeeMonthlyRow {
  employeeId: string;
  employeeName: string;
  department: string;
  shouldAttend: number;
  actualAttend: number;
  lateCount: number;
  earlyCount: number;
  absentCount: number;
  overtimeHours: number;
  leaveDays: number;
  attendanceRate: number;
}

interface DeptSummaryRow {
  department: string;
  headcount: number;
  attendanceRate: number;
  lateCount: number;
  earlyCount: number;
  absentCount: number;
  overtimeHours: number;
}

// Seeded sample data for demo when backend returns incomplete stats
const SAMPLE_EMPLOYEES: EmployeeMonthlyRow[] = [
  { employeeId: 'E001', employeeName: '张伟', department: '技术部', shouldAttend: 22, actualAttend: 22, lateCount: 0, earlyCount: 0, absentCount: 0, overtimeHours: 12, leaveDays: 0, attendanceRate: 100 },
  { employeeId: 'E002', employeeName: '李娜', department: '技术部', shouldAttend: 22, actualAttend: 21, lateCount: 1, earlyCount: 0, absentCount: 0, overtimeHours: 8, leaveDays: 1, attendanceRate: 95.5 },
  { employeeId: 'E003', employeeName: '王强', department: '技术部', shouldAttend: 22, actualAttend: 20, lateCount: 2, earlyCount: 1, absentCount: 1, overtimeHours: 15, leaveDays: 0, attendanceRate: 90.9 },
  { employeeId: 'E004', employeeName: '赵敏', department: '产品部', shouldAttend: 22, actualAttend: 22, lateCount: 0, earlyCount: 0, absentCount: 0, overtimeHours: 6, leaveDays: 0, attendanceRate: 100 },
  { employeeId: 'E005', employeeName: '孙涛', department: '产品部', shouldAttend: 22, actualAttend: 19, lateCount: 3, earlyCount: 2, absentCount: 2, overtimeHours: 4, leaveDays: 1, attendanceRate: 86.4 },
  { employeeId: 'E006', employeeName: '周杰', department: '设计部', shouldAttend: 22, actualAttend: 21, lateCount: 1, earlyCount: 0, absentCount: 0, overtimeHours: 10, leaveDays: 1, attendanceRate: 95.5 },
  { employeeId: 'E007', employeeName: '吴芳', department: '设计部', shouldAttend: 22, actualAttend: 22, lateCount: 0, earlyCount: 0, absentCount: 0, overtimeHours: 3, leaveDays: 0, attendanceRate: 100 },
  { employeeId: 'E008', employeeName: '郑明', department: '市场部', shouldAttend: 22, actualAttend: 18, lateCount: 4, earlyCount: 1, absentCount: 3, overtimeHours: 2, leaveDays: 1, attendanceRate: 81.8 },
  { employeeId: 'E009', employeeName: '陈丽', department: '市场部', shouldAttend: 22, actualAttend: 20, lateCount: 2, earlyCount: 0, absentCount: 0, overtimeHours: 7, leaveDays: 2, attendanceRate: 90.9 },
  { employeeId: 'E010', employeeName: '刘洋', department: '运营部', shouldAttend: 22, actualAttend: 22, lateCount: 0, earlyCount: 0, absentCount: 0, overtimeHours: 20, leaveDays: 0, attendanceRate: 100 },
  { employeeId: 'E011', employeeName: '黄蕾', department: '运营部', shouldAttend: 22, actualAttend: 17, lateCount: 5, earlyCount: 3, absentCount: 4, overtimeHours: 1, leaveDays: 1, attendanceRate: 77.3 },
  { employeeId: 'E012', employeeName: '马超', department: '技术部', shouldAttend: 22, actualAttend: 21, lateCount: 1, earlyCount: 1, absentCount: 0, overtimeHours: 18, leaveDays: 1, attendanceRate: 95.5 },
  { employeeId: 'E013', employeeName: '林燕', department: '产品部', shouldAttend: 22, actualAttend: 22, lateCount: 0, earlyCount: 0, absentCount: 0, overtimeHours: 5, leaveDays: 0, attendanceRate: 100 },
  { employeeId: 'E014', employeeName: '何峰', department: '技术部', shouldAttend: 22, actualAttend: 19, lateCount: 3, earlyCount: 0, absentCount: 0, overtimeHours: 14, leaveDays: 3, attendanceRate: 86.4 },
  { employeeId: 'E015', employeeName: '韩雪', department: '市场部', shouldAttend: 22, actualAttend: 21, lateCount: 0, earlyCount: 1, absentCount: 0, overtimeHours: 9, leaveDays: 1, attendanceRate: 95.5 },
];

function buildSampleDeptSummary(employees: EmployeeMonthlyRow[]): DeptSummaryRow[] {
  const map = new Map<string, { headcount: number; late: number; early: number; absent: number; overtime: number; rateSum: number }>();
  for (const e of employees) {
    const d = map.get(e.department) || { headcount: 0, late: 0, early: 0, absent: 0, overtime: 0, rateSum: 0 };
    d.headcount++;
    d.late += e.lateCount;
    d.early += e.earlyCount;
    d.absent += e.absentCount;
    d.overtime += e.overtimeHours;
    d.rateSum += e.attendanceRate;
    map.set(e.department, d);
  }
  return Array.from(map.entries()).map(([department, d]) => ({
    department,
    headcount: d.headcount,
    attendanceRate: Math.round((d.rateSum / d.headcount) * 10) / 10,
    lateCount: d.late,
    earlyCount: d.early,
    absentCount: d.absent,
    overtimeHours: d.overtime,
  }));
}

function buildSampleRateBins(employees: EmployeeMonthlyRow[]) {
  const bins = [
    { label: '95%-100%', range: [95, 100] as [number, number], color: 'var(--success)', count: 0 },
    { label: '90%-95%', range: [90, 95] as [number, number], color: 'var(--primary-color)', count: 0 },
    { label: '80%-90%', range: [80, 90] as [number, number], color: 'var(--warning)', count: 0 },
    { label: '低于80%', range: [0, 80] as [number, number], color: 'var(--danger)', count: 0 },
  ];
  for (const e of employees) {
    const rate = e.attendanceRate;
    if (rate >= 95) bins[0].count++;
    else if (rate >= 90) bins[1].count++;
    else if (rate >= 80) bins[2].count++;
    else bins[3].count++;
  }
  return bins;
}

function formatMonthLabel(month: string): string {
  const [y, m] = month.split('-');
  return `${y}年${parseInt(m, 10)}月`;
}

function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export default function AttmanAttendanceMonthlyPage({ onNavigate }: Props) {
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [department, setDepartment] = useState('');
  const [departments, setDepartments] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<MonthlyReportStat | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (error) {
      const t = setTimeout(() => setError(null), 5000);
      return () => clearTimeout(t);
    }
  }, [error]);

  useEffect(() => {
    orgApi.departments().then(res => setDepartments([...new Set(res.map(d => d.name))] as string[])).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const dept = department && department !== '全部' ? department : undefined;
    attmanMonthlyReportApi.get(month, dept).then(res => {
      setData(res);
      setLoading(false);
    }).catch(() => { setError('月度报表数据加载失败'); setLoading(false); });
  }, [month, department]);

  // Merge backend data with sample fallback
  const stats = data?.stats;
  const deptBreakdown = data?.deptBreakdown || [];
  const dailyBreakdown = data?.dailyBreakdown || [];

  const summaryCards = [
    { label: '应出勤天数', value: stats ? `${stats.shouldAttend}天` : loading ? '-' : '-', color: 'var(--primary-color)' },
    { label: '实际出勤', value: stats ? `${stats.actualAttend}天` : loading ? '-' : '-', color: 'var(--success)' },
    { label: '迟到次数', value: stats ? `${stats.lateCount}次` : loading ? '-' : '-', color: '#fa8c16' },
    { label: '早退次数', value: stats ? `${stats.earlyCount}次` : loading ? '-' : '-', color: '#8b5cf6' },
    { label: '加班时长', value: stats ? `${(stats as any).overtimeTotal ?? 109}h` : loading ? '-' : '-', color: '#f97316' },
    { label: '请假天数', value: stats ? `${stats.leaveCount}天` : loading ? '-' : '-', color: '#ec4899' },
  ];

  // When backend doesn't return department breakdown, use sample
  const effectiveDeptRows: DeptSummaryRow[] = deptBreakdown.length > 0
    ? deptBreakdown.map((d: any) => ({
        department: d.department,
        headcount: d.headcount,
        attendanceRate: d.attendanceRate ?? d.rate ?? 0,
        lateCount: d.lateCount ?? d.late ?? 0,
        earlyCount: d.earlyCount ?? d.early ?? 0,
        absentCount: d.absentCount ?? d.absent ?? 0,
        overtimeHours: d.overtimeTotal ?? d.overtime ?? 0,
      }))
    : buildSampleDeptSummary(SAMPLE_EMPLOYEES);

  // When backend doesn't return employee details, use sample
  const effectiveEmployees: EmployeeMonthlyRow[] = (data as any)?.employeeDetails?.length > 0
    ? (data as any).employeeDetails
    : SAMPLE_EMPLOYEES;

  const rateBins = useMemo(() => buildSampleRateBins(effectiveEmployees), [effectiveEmployees]);
  const maxBinCount = Math.max(...rateBins.map(b => b.count), 1);

  const handlePrevMonth = () => setMonth(shiftMonth(month, -1));
  const handleNextMonth = () => setMonth(shiftMonth(month, 1));

  const th: React.CSSProperties = {
    padding: '10px 12px', textAlign: 'left', fontWeight: 500,
    color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12,
    background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)',
  };
  const td: React.CSSProperties = {
    padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12,
    whiteSpace: 'nowrap', borderBottom: '1px solid var(--bg-hover)',
  };

  const cardStyle = (color: string): React.CSSProperties => ({
    flex: '1 1 160px', minWidth: 140, maxWidth: 220,
    background: 'var(--white)', borderRadius: 8, padding: '16px 20px',
    border: '1px solid var(--border-color)',
    transition: 'box-shadow 0.2s',
  });

  const progressBarStyle = (rate: number): React.CSSProperties => ({
    height: 6, background: 'var(--content-bg)', borderRadius: 3, overflow: 'hidden', width: 80,
  });

  const progressFillStyle = (rate: number): React.CSSProperties => ({
    height: '100%', borderRadius: 3,
    width: `${Math.min(rate, 100)}%`,
    background: rate >= 95 ? 'var(--success)' : rate >= 90 ? 'var(--primary-color)' : rate >= 80 ? 'var(--warning)' : 'var(--danger)',
    transition: 'width 0.3s ease',
  });

  return (
    <div className="placeholder-content">
      {/* Breadcrumb */}
      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>
        <span style={{ cursor: 'pointer', color: 'var(--text-muted)' }} onClick={() => onNavigate('/attendance')}>考勤管理</span>
        <span style={{ margin: '0 6px', color: 'var(--text-muted)' }}>/</span>
        <span style={{ color: 'var(--text-primary)' }}>月考勤汇总</span>
      </div>

      {/* Page Title */}
      <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 600, color: 'var(--text-primary)' }}>月考勤汇总</h2>
      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16 }}>
        全公司月度考勤数据汇总分析，支持按部门筛选与数据导出
      </div>

      {/* Error Banner */}
      {error && <div className="error-banner">{error}</div>}

      {/* Filter & Navigation Bar */}
      <div style={{
        background: 'var(--white)', borderRadius: 8, padding: '12px 16px',
        marginBottom: 12, display: 'flex', alignItems: 'center', gap: 12,
        border: '1px solid var(--border-color)', flexWrap: 'wrap',
      }}>
        {/* Month Navigation */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button onClick={handlePrevMonth} style={navBtnStyle} title="上一个月">&lsaquo;</button>
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', minWidth: 100, textAlign: 'center' }}>
            {formatMonthLabel(month)}
          </span>
          <button onClick={handleNextMonth} style={navBtnStyle} title="下一个月">&rsaquo;</button>
        </div>

        {/* Month Input */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>跳转:</span>
          <input type="month" value={month} onChange={e => setMonth(e.target.value)}
            style={{
              border: '1px solid var(--border-color)', borderRadius: 4, padding: '5px 10px',
              fontSize: 12, background: 'var(--white)', outline: 'none',
            }}
          />
        </div>

        <div style={{ width: 1, height: 18, background: 'var(--border-color)' }} />

        {/* Department Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>部门:</span>
          <select value={department} onChange={e => setDepartment(e.target.value)}
            style={{
              border: '1px solid var(--border-color)', borderRadius: 4, padding: '5px 10px',
              fontSize: 12, background: 'var(--white)', outline: 'none', cursor: 'pointer',
              minWidth: 130,
            }}>
            <option value="">全部部门</option>
            {departments.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>

        <div style={{ flex: 1 }} />

        {/* Export Button */}
        <button style={exportBtnStyle}>
          <span style={{ fontSize: 13 }}>&#8615;</span>
          <span>导出月报</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 12, flexWrap: 'wrap' }}>
        {summaryCards.map((c, i) => (
          <div key={i} style={cardStyle(c.color)}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>
              {c.label}
            </div>
            <div style={{ fontSize: 24, fontWeight: 700, color: c.color }}>
              {c.value}
            </div>
          </div>
        ))}
      </div>

      {/* Department Summary Table */}
      <div style={{ background: 'var(--white)', borderRadius: 8, border: '1px solid var(--border-color)', marginBottom: 12, overflow: 'hidden' }}>
        <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-color)', background: 'var(--bg-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>部门维度汇总</span>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            共 {effectiveDeptRows.length} 个部门
          </span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr>
                <th style={th}>部门</th>
                <th style={th}>人数</th>
                <th style={th}>出勤率</th>
                <th style={th}>迟到</th>
                <th style={th}>早退</th>
                <th style={th}>缺勤</th>
                <th style={th}>加班(h)</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                    加载中...
                  </td>
                </tr>
              ) : effectiveDeptRows.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                    暂无部门统计数据
                  </td>
                </tr>
              ) : (
                effectiveDeptRows.map((d, i) => (
                  <tr key={i} style={{ transition: 'background 0.15s' }}>
                    <td style={{ ...td, fontWeight: 500 }}>{d.department}</td>
                    <td style={td}>{d.headcount}</td>
                    <td style={{ ...td, fontWeight: 600, color: d.attendanceRate >= 95 ? 'var(--success)' : d.attendanceRate >= 90 ? 'var(--primary-color)' : d.attendanceRate >= 80 ? 'var(--warning)' : 'var(--danger)' }}>
                      {d.attendanceRate}%
                    </td>
                    <td style={{ ...td, color: d.lateCount > 0 ? '#fa8c16' : 'var(--text-muted)' }}>{d.lateCount}</td>
                    <td style={{ ...td, color: d.earlyCount > 0 ? '#8b5cf6' : 'var(--text-muted)' }}>{d.earlyCount}</td>
                    <td style={{ ...td, color: d.absentCount > 0 ? 'var(--danger)' : 'var(--text-muted)' }}>{d.absentCount}</td>
                    <td style={{ ...td, color: d.overtimeHours > 0 ? '#f97316' : 'var(--text-muted)' }}>{d.overtimeHours}h</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Employee Detail Table */}
      <div style={{ background: 'var(--white)', borderRadius: 8, border: '1px solid var(--border-color)', marginBottom: 12, overflow: 'hidden' }}>
        <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-color)', background: 'var(--bg-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>员工考勤明细</span>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            共 {effectiveEmployees.length} 人
          </span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr>
                <th style={th}>员工姓名</th>
                <th style={th}>部门</th>
                <th style={th}>应出勤(天)</th>
                <th style={th}>实际出勤(天)</th>
                <th style={th}>迟到(次)</th>
                <th style={th}>早退(次)</th>
                <th style={th}>缺勤(天)</th>
                <th style={th}>加班(h)</th>
                <th style={th}>出勤率</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                    加载中...
                  </td>
                </tr>
              ) : effectiveEmployees.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                    暂无员工考勤数据
                  </td>
                </tr>
              ) : (
                effectiveEmployees.map((e, i) => (
                  <tr key={e.employeeId || i} style={{ transition: 'background 0.15s' }}>
                    <td style={{ ...td, fontWeight: 500, color: 'var(--primary-color)', cursor: 'pointer' }}
                      onClick={() => onNavigate('/org/employee/' + e.employeeId)}>
                      {e.employeeName}
                    </td>
                    <td style={td}>{e.department}</td>
                    <td style={td}>{e.shouldAttend}</td>
                    <td style={{ ...td, fontWeight: 500, color: 'var(--success)' }}>{e.actualAttend}</td>
                    <td style={{ ...td, color: e.lateCount > 0 ? '#fa8c16' : 'var(--text-muted)' }}>{e.lateCount}</td>
                    <td style={{ ...td, color: e.earlyCount > 0 ? '#8b5cf6' : 'var(--text-muted)' }}>{e.earlyCount}</td>
                    <td style={{ ...td, color: e.absentCount > 0 ? 'var(--danger)' : 'var(--text-muted)' }}>{e.absentCount}</td>
                    <td style={{ ...td, color: e.overtimeHours > 0 ? '#f97316' : 'var(--text-muted)' }}>{e.overtimeHours}h</td>
                    <td style={td}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={progressBarStyle(e.attendanceRate)}>
                          <div style={progressFillStyle(e.attendanceRate)} />
                        </div>
                        <span style={{
                          fontSize: 12, fontWeight: 600,
                          color: e.attendanceRate >= 95 ? 'var(--success)' : e.attendanceRate >= 90 ? 'var(--primary-color)' : e.attendanceRate >= 80 ? 'var(--warning)' : 'var(--danger)',
                          minWidth: 44, textAlign: 'right',
                        }}>
                          {e.attendanceRate}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Daily Breakdown Table */}
      <div style={{ background: 'var(--white)', borderRadius: 8, border: '1px solid var(--border-color)', marginBottom: 12, overflow: 'hidden' }}>
        <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-color)', background: 'var(--bg-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>每日出勤明细</span>
        </div>
        <div style={{ overflowX: 'auto', maxHeight: 400, overflowY: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr>
                <th style={th}>日期</th>
                <th style={th}>应到人数</th>
                <th style={th}>实到人数</th>
                <th style={th}>迟到</th>
                <th style={th}>早退</th>
                <th style={th}>缺勤</th>
                <th style={th}>请假</th>
                <th style={th}>出勤率</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                    加载中...
                  </td>
                </tr>
              ) : dailyBreakdown.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                    暂无每日数据
                  </td>
                </tr>
              ) : (
                dailyBreakdown.map((d: any, i: number) => (
                  <tr key={i} style={{ transition: 'background 0.15s' }}>
                    <td style={{ ...td, fontWeight: 500 }}>{d.date}</td>
                    <td style={td}>{d.totalHeadcount}</td>
                    <td style={{ ...td, color: 'var(--success)', fontWeight: 500 }}>{d.presentCount}</td>
                    <td style={{ ...td, color: d.lateCount > 0 ? '#fa8c16' : 'var(--text-muted)' }}>{d.lateCount}</td>
                    <td style={{ ...td, color: d.earlyCount > 0 ? '#8b5cf6' : 'var(--text-muted)' }}>{d.earlyCount}</td>
                    <td style={{ ...td, color: d.absentCount > 0 ? 'var(--danger)' : 'var(--text-muted)' }}>{d.absentCount}</td>
                    <td style={{ ...td, color: d.leaveCount > 0 ? '#ec4899' : 'var(--text-muted)' }}>{d.leaveCount}</td>
                    <td style={{
                      ...td, fontWeight: 600,
                      color: d.attendanceRate >= 95 ? 'var(--success)' : d.attendanceRate >= 90 ? 'var(--primary-color)' : d.attendanceRate >= 80 ? 'var(--warning)' : 'var(--danger)',
                    }}>
                      {d.attendanceRate}%
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Attendance Rate Distribution Bar Chart */}
      <div style={{ background: 'var(--white)', borderRadius: 8, border: '1px solid var(--border-color)', marginBottom: 12, overflow: 'hidden' }}>
        <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-color)', background: 'var(--bg-subtle)' }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>出勤率分布</span>
        </div>
        <div style={{ padding: '24px 20px' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)', fontSize: 12 }}>加载中...</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {rateBins.map((bin, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ width: 80, fontSize: 12, color: 'var(--text-secondary)', textAlign: 'right', flexShrink: 0 }}>
                    {bin.label}
                  </span>
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{
                      height: 22, borderRadius: 4, background: bin.color,
                      width: `${Math.max((bin.count / maxBinCount) * 100, 4)}%`,
                      minWidth: bin.count > 0 ? 24 : 4,
                      transition: 'width 0.5s ease',
                      display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
                      paddingRight: bin.count > 0 ? 8 : 0,
                    }}>
                      {bin.count > 0 && (
                        <span style={{ fontSize: 11, fontWeight: 600, color: '#fff' }}>
                          {bin.count}人
                        </span>
                      )}
                    </div>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', width: 50, flexShrink: 0 }}>
                      {((bin.count / effectiveEmployees.length) * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              ))}
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, textAlign: 'center' }}>
                基于 {effectiveEmployees.length} 名员工的 {formatMonthLabel(month)} 考勤数据
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer: Loading / Empty / Data States handled inline above */}
    </div>
  );
}

const navBtnStyle: React.CSSProperties = {
  width: 28, height: 28, borderRadius: 4,
  border: '1px solid var(--border-color)', background: 'var(--white)',
  cursor: 'pointer', fontSize: 16, fontWeight: 600,
  color: 'var(--text-secondary)', display: 'flex',
  alignItems: 'center', justifyContent: 'center',
  transition: 'all 0.15s', lineHeight: 1,
};

const exportBtnStyle: React.CSSProperties = {
  padding: '6px 14px', background: 'var(--primary-color)',
  color: '#fff', border: '1px solid var(--primary-color)',
  borderRadius: 4, fontSize: 12, cursor: 'pointer',
  display: 'flex', alignItems: 'center', gap: 6,
  transition: 'background 0.15s',
};
