import { useState, useEffect } from 'react';
import { authApi, attendanceApi, leaveApi, leaveBalanceApi, request, leavePolicyApi, dictionaryApi } from '../../api/client';
import type { PersonalAttendanceResponse, CalendarDay, LeaveRecord, LeaveBalance } from '../../api/client';
import './Attendance.css';

interface AttendancePageProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

const subTabs = [
  { name: '我的月报', path: '/attendance/monthly' },
  { name: '我的出勤', path: '/attendance/work' },
  { name: '我的休假', path: '/attendance/vacation' },
  { name: '我的加班', path: '/attendance/overtime' },
  { name: '我的出差', path: '/attendance/travel' },
  { name: '我的公出', path: '/attendance/out' },
];

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日'];

interface AttendanceRow {
  id: number; date: string; weekday: string; checkIn: string; checkOut: string;
  status: string; statusColor: string; type?: string;
  source?: string;
}

function statusColor(s: string): string {
  switch (s) {
    case 'normal': return 'var(--success)';
    case 'late': return 'var(--warning)';
    case 'early': return 'var(--warning)';
    case 'absent': return 'var(--danger)';
    case 'leave': return '#3370ff';
    case 'rest': return 'var(--text-muted)';
    default: return 'var(--text-muted)';
  }
}

function statusLabel(s: string): string {
  switch (s) {
    case 'normal': return '正常';
    case 'late': return '迟到';
    case 'early': return '早退';
    case 'absent': return '缺勤';
    case 'leave': return '请假';
    case 'rest': return '休息日';
    default: return s || '-';
  }
}

function renderRecordTable(columns: string[], rows: React.ReactNode[][], total: number) {
  return (
    <div>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border-color)', background: '#fafbfc' }}>
            {columns.map(c => <th key={c} style={thStyle}>{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={columns.length} style={{ padding: '40px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>暂无记录</td></tr>
          ) : rows.map((row, i) => (
            <tr key={i} style={{ borderBottom: '1px solid var(--bg-hover)' }}>
              {row.map((cell, j) => <td key={j} style={tdStyle}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ padding: '12px 0', fontSize: 12, color: 'var(--text-muted)', textAlign: 'right' }}>共 {total} 条记录</div>
    </div>
  );
}

export default function AttendancePage({ currentPath, onNavigate }: AttendancePageProps) {
  const isMonthly = currentPath === '/attendance/monthly' || currentPath === '/attendance';

  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [personalData, setPersonalData] = useState<PersonalAttendanceResponse | null>(null);
  const [leaveRecords, setLeaveRecords] = useState<LeaveRecord[]>([]);
  const [leaveBalances, setLeaveBalances] = useState<LeaveBalance[]>([]);
  const [attendanceRows, setAttendanceRows] = useState<AttendanceRow[]>([]);
  const [specialRecords, setSpecialRecords] = useState<AttendanceRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [clockedIn, setClockedIn] = useState(false);
  const [clockTime, setClockTime] = useState('');
  const [clocking, setClocking] = useState(false);
  const [todayRecordId, setTodayRecordId] = useState<number | null>(null);

  const [leaveFilter, setLeaveFilter] = useState('全部');
  const [otFilter, setOtFilter] = useState('全部');
  const [leaveTypeNames, setLeaveTypeNames] = useState<string[]>([]);
  const [otTypeNames, setOtTypeNames] = useState<string[]>([]);
  const [currentMonth, setCurrentMonth] = useState(() => {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth() + 1 };
  });

  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);
  const monthLabel = `${currentMonth.year}年${currentMonth.month}月`;
  const monthStr = `${currentMonth.year}-${String(currentMonth.month).padStart(2, '0')}`;

  // Get current user
  useEffect(() => {
    authApi.me().then(user => {
      if (user?.id) setCurrentUserId(user.id);
    }).catch(() => setError('用户信息加载失败'));
  }, []);

  // Fetch personal attendance data
  useEffect(() => {
    if (!currentUserId) return;
    setLoading(true);
    attendanceApi.personal({ month: monthStr })
      .then(data => {
        setPersonalData(data);
        // Determine clock in state from today's calendar entry
        const today = new Date().toISOString().slice(0, 10);
        const todayEntry = data.calendar?.find((d: CalendarDay) => d.date === today);
        if (todayEntry?.clockIn) {
          setClockedIn(true);
          setClockTime(todayEntry.clockIn);
        } else {
          setClockedIn(false);
          setClockTime('');
        }
        // Build attendance rows from calendar
        const rows: AttendanceRow[] = (data.calendar || [])
          .filter((d: CalendarDay) => d.clockIn || d.clockOut || (d.status && d.status !== 'rest'))
          .map((d: CalendarDay, i: number) => {
            const dObj = new Date(d.date);
            return {
              id: i,
              date: d.date,
              weekday: WEEKDAYS[(d.dayOfWeek || dObj.getDay() + 6) % 7],
              checkIn: d.clockIn || '-',
              checkOut: d.clockOut || '-',
              status: statusLabel(d.status),
              statusColor: statusColor(d.status),
            };
          });
        setAttendanceRows(rows);
        setLoading(false);
      })
      .catch(() => setLoading(false));

    // Also check for today's record ID for clock out
    const today = new Date().toISOString().slice(0, 10);
    request<any>(`/attendance?employeeId=${currentUserId}&startDate=${today}&endDate=${today}&size=1`)
      .then(res => {
        const records = res.content || res.data || res;
        if (Array.isArray(records) && records.length > 0) {
          setTodayRecordId(records[0].id);
          if (records[0].checkIn) {
            setClockedIn(true);
            setClockTime(records[0].checkIn);
          }
          if (records[0].checkOut) {
            setClockedIn(false);
          }
        }
      })
      .catch(() => setError('考勤记录加载失败'));
  }, [currentUserId, monthStr]);

  // Fetch leave records
  useEffect(() => {
    if (!currentUserId) return;
    leaveApi.list({ employeeId: String(currentUserId) })
      .then(res => setLeaveRecords(res.data || []))
      .catch(() => setError('请假记录加载失败'));
  }, [currentUserId]);

  // Fetch leave balances
  useEffect(() => {
    if (!currentUserId) return;
    leaveBalanceApi.list({ employeeId: currentUserId })
      .then(res => setLeaveBalances(res.data || []))
      .catch(() => setError('假期余额加载失败'));
  }, [currentUserId]);

  // Fetch leave type names for filters
  useEffect(() => {
    leavePolicyApi.list().then(res => {
      setLeaveTypeNames((res.data || []).map((p: any) => p.leaveType));
    }).catch(() => setError('假期类型加载失败'));
  }, []);

  // Fetch overtime type names for filters
  useEffect(() => {
    dictionaryApi.grouped().then(res => {
      const grouped = res.data || {};
      setOtTypeNames(grouped.overtimeType || []);
    }).catch(() => setError('字典数据加载失败'));
  }, []);

  // Fetch special attendance records (overtime, travel, out)
  useEffect(() => {
    if (!currentUserId) return;
    const startDate = `${currentMonth.year}-${String(currentMonth.month).padStart(2, '0')}-01`;
    const lastDay = new Date(currentMonth.year, currentMonth.month, 0).getDate();
    const endDate = `${currentMonth.year}-${String(currentMonth.month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
    request<any>(`/attendance?employeeId=${currentUserId}&startDate=${startDate}&endDate=${endDate}&size=200`)
      .then(res => {
        const records = res.content || res.data || res;
        const all: any[] = Array.isArray(records) ? records : [];
        const rows: AttendanceRow[] = all
          .filter((r: any) => r.type === '加班' || r.type === '出差' || r.type === '公出')
          .map((r: any) => ({
            id: r.id,
            date: r.date,
            weekday: WEEKDAYS[new Date(r.date).getDay() === 0 ? 6 : new Date(r.date).getDay() - 1],
            checkIn: r.checkIn || '-',
            checkOut: r.checkOut || '-',
            status: statusLabel(r.status),
            statusColor: statusColor(r.status),
            type: r.type,
            source: r.source,
          }));
        setSpecialRecords(rows);
      })
      .catch(() => setError('特殊考勤记录加载失败'));
  }, [currentUserId, monthStr]);

  // Clock in/out handler
  const handleClock = async () => {
    if (!currentUserId || clocking) return;
    setClocking(true);
    try {
      const today = new Date().toISOString().slice(0, 10);
      const now = new Date();
      const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;

      if (!clockedIn) {
        // Clock in: create new attendance record
        const res = await request<{ id: number }>('/attendance', {
          method: 'POST',
          body: JSON.stringify({ employeeId: currentUserId, date: today, checkIn: time, status: 'normal' }),
        });
        setTodayRecordId(res.id);
        setClockTime(time);
        setClockedIn(true);
      } else if (todayRecordId) {
        // Clock out: update existing record
        await request(`/attendance/${todayRecordId}`, {
          method: 'PUT',
          body: JSON.stringify({ checkOut: time }),
        });
        setClockedIn(false);
        setClockTime('');
      }
    } catch (e) {
      console.error('Clock in/out failed', e);
    } finally {
      setClocking(false);
    }
  };

  // Compute stats from calendar
  const calendar = personalData?.calendar || [];
  const workDays = calendar.filter((d: CalendarDay) => d.clockIn || d.status === 'late' || d.status === 'early' || d.status === 'normal');
  const lateCount = calendar.filter((d: CalendarDay) => d.status === 'late').length;
  const earlyCount = calendar.filter((d: CalendarDay) => d.status === 'early').length;
  const absentCount = calendar.filter((d: CalendarDay) => d.status === 'absent').length;

  // Leave balance
  const approvedLeaves = leaveRecords.filter(l => l.status === '已通过' || l.status === 'approved');
  // Leave balance — from API with hardcoded fallback
  const balance = leaveBalances.length > 0 ? leaveBalances[0] : null;
  const leaveBalance = [
    { label: '年假剩余', total: balance?.annualLeave ?? 0, used: approvedLeaves.filter(l => l.leaveType === '年假').reduce((s, l) => s + (l.days || 0), 0), color: '#3370ff' },
    { label: '事假剩余', total: balance?.personalLeave ?? 0, used: approvedLeaves.filter(l => l.leaveType === '事假').reduce((s, l) => s + (l.days || 0), 0), color: 'var(--warning)' },
    { label: '病假剩余', total: balance?.sickLeave ?? 0, used: approvedLeaves.filter(l => l.leaveType === '病假').reduce((s, l) => s + (l.days || 0), 0), color: 'var(--success)' },
    { label: '调休剩余', total: balance?.compensatoryLeave ?? 0, used: 0, color: '#722ed1' },
  ];

  // Calendar grid
  const year = currentMonth.year;
  const month = currentMonth.month;
  const daysInMonth = new Date(year, month, 0).getDate();
  const firstDayOfWeek = new Date(year, month - 1, 1).getDay(); // 0=Sun
  const firstDayAdjusted = firstDayOfWeek === 0 ? 7 : firstDayOfWeek; // 1=Mon

  const calendarMap: Record<string, CalendarDay> = {};
  calendar.forEach((d: CalendarDay) => { calendarMap[d.date] = d; });

  const statusDots: Record<string, { color: string; label: string }> = {
    leave: { color: '#3370ff', label: '请假' },
    late: { color: 'var(--warning)', label: '迟到' },
    early: { color: 'var(--warning)', label: '早退' },
    absent: { color: 'var(--danger)', label: '缺勤' },
    normal: { color: 'var(--success)', label: '正常' },
  };

  function getCalendarStatus(d: CalendarDay): string | null {
    if (!d) return null;
    if (d.status === 'leave' || d.status === 'late' || d.status === 'early' || d.status === 'absent') return d.status;
    if (d.clockIn) return 'normal';
    return null;
  }

  // Filtered data for sub-tabs
  const filteredLeaveRecords = leaveRecords.filter(r => leaveFilter === '全部' || r.leaveType === leaveFilter);
  const _filteredAttendanceRows = attendanceRows.filter(r => otFilter === '全部' || r.type === otFilter);

  return (
    <div className="attendance-page">
      <div className="attendance-sidebar">
        <div className="attendance-menu">
          {subTabs.map(tab => (
            <div
              key={tab.name}
              className={`att-menu-item ${currentPath === tab.path ? 'active' : ''}`}
              onClick={() => onNavigate(tab.path)}
            >
              {tab.name}
            </div>
          ))}
        </div>
      </div>

      <div className="attendance-main">
        {isMonthly ? (
          <>
            <div className="attendance-header">
              <h3>我的考勤</h3>
              <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }}>
          <input type="checkbox" style={{ cursor: 'pointer' }} /> 全选
        </label>
        <button style={{ padding: '6px 16px', border: '1px solid #f53f3f', borderRadius: 4, background: 'var(--white)', color: '#f53f3f', fontSize: 12, cursor: 'pointer' }}>提交审批</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--primary-color)', fontSize: 12, cursor: 'pointer' }}>撤回申请</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>催办处理</button>
      </div>
      <h4 style={{ fontSize: 14, fontWeight: 600, margin: '16px 0 8px', color: 'var(--text-primary)' }}>本月出勤概览</h4>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        <button style={{ padding: '6px 16px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--primary-color)', color: '#fff', fontSize: 12, cursor: 'pointer' }}>新增</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>批量导入</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>导出Excel</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>筛选</button>
      </div>
      <div role="tablist" style={{ display: 'flex', gap: 0, marginBottom: 12 }}>
                {['月度汇总', '打卡详情', '请假记录', '加班记录', '出差记录', '补签记录', '外勤记录', '年假记录'].map((t, i) => (
                  <button key={t} role="tab" aria-selected={i === 0} style={{
                    padding: '6px 16px', border: 'none', background: i === 0 ? 'var(--primary-color)' : 'transparent',
                    color: i === 0 ? 'var(--white)' : 'var(--text-secondary)', fontSize: 12,
                    fontWeight: i === 0 ? 600 : 400, cursor: 'pointer', borderRadius: i === 0 ? '4px' : '0',
                  }}>{t}</button>
                ))}
              </div>
              <h4 style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400, margin: '0 0 8px' }}>员工自助 / 我的考勤</h4>
              <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>考勤概览</h3>
              <div className="attendance-period">
                <button className="period-arrow" onClick={() => setCurrentMonth(p => p.month === 1 ? { year: p.year - 1, month: 12 } : { year: p.year, month: p.month - 1 })}>&lt;</button>
                <span>{monthLabel}</span>
                <button className="period-arrow" onClick={() => setCurrentMonth(p => p.month === 12 ? { year: p.year + 1, month: 1 } : { year: p.year, month: p.month + 1 })}>&gt;</button>
              </div>
            </div>

            <div style={{ background: 'white', borderRadius: 8, padding: 16, marginBottom: 16, border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ width: 48, height: 48, borderRadius: '50%', background: clockedIn ? '#f0fff4' : '#f0f4ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>
                  {clockedIn
                    ? <svg width="24" height="24" viewBox="0 0 24 24" fill="var(--success)"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>
                    : <svg width="24" height="24" viewBox="0 0 24 24" fill="#3370ff"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/></svg>
                  }
                </div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>{clockedIn ? '已签到' : '尚未签到'}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                    {clockedIn ? `签到时间：${clockTime}` : '请点击签到按钮记录上班打卡'}
                  </div>
                </div>
              </div>
              <button onClick={handleClock} disabled={clocking} style={{
                padding: '10px 28px', borderRadius: 6, border: 'none', fontSize: 14, fontWeight: 500, cursor: clocking ? 'not-allowed' : 'pointer',
                background: clockedIn ? 'var(--danger)' : 'var(--primary-color)', color: 'white',
                opacity: clocking ? 0.6 : 1, transition: 'background 0.2s'
              }}>
                {clocking ? '处理中...' : clockedIn ? '签退' : '签到'}
              </button>
            </div>

            <div className="attendance-stats">
              <div className="stat-card"><span className="stat-num">{workDays.length}</span><span className="stat-label">出勤天数</span></div>
              <div className="stat-card"><span className="stat-num">{lateCount}</span><span className="stat-label">迟到次数</span></div>
              <div className="stat-card"><span className="stat-num">{earlyCount}</span><span className="stat-label">早退次数</span></div>
              <div className="stat-card"><span className="stat-num">{absentCount}</span><span className="stat-label">缺勤天数</span></div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 16 }}>
              {leaveBalance.map(l => (
                <div key={l.label} style={{ background: 'white', borderRadius: 8, padding: 12, border: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>{l.label}</div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: l.color }}>
                    {l.total - l.used}<span style={{ fontSize: 12, fontWeight: 400, color: 'var(--text-muted)' }}>/{l.total}天</span>
                  </div>
                  <div style={{ marginTop: 4, height: 4, background: 'var(--bg-hover)', borderRadius: 2, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${Math.round((l.total - l.used) / l.total * 100)}%`, background: l.color, borderRadius: 2 }} />
                  </div>
                </div>
              ))}
            </div>

            <div className="attendance-calendar">
              <div className="cal-header">
                {WEEKDAYS.map(d => <span key={d} className="cal-weekday">{d}</span>)}
              </div>
              <div className="cal-grid">
                {Array.from({ length: firstDayAdjusted - 1 }, (_, i) => (
                  <div key={`empty-${i}`} className="cal-day" style={{ visibility: 'hidden' }}>{0}</div>
                ))}
                {Array.from({ length: daysInMonth }, (_, i) => {
                  const day = i + 1;
                  const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                  const dow = (firstDayAdjusted + i - 1) % 7 + 1;
                  const isWeekend = dow >= 6;
                  const today = new Date().toISOString().slice(0, 10);
                  const isToday = dateStr === today;
                  const calDay = calendarMap[dateStr];
                  const calStatus = calDay ? getCalendarStatus(calDay) : null;
                  return (
                    <div key={day} className={`cal-day ${isToday ? 'today' : ''} ${isWeekend ? 'weekend' : ''}`}>
                      <span>{day}</span>
                      {calStatus && (
                        <span style={{
                          display: 'block', width: 5, height: 5, borderRadius: '50%',
                          background: statusDots[calStatus]?.color || 'var(--text-muted)', margin: '2px auto 0'
                        }} title={statusDots[calStatus]?.label} />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 16, marginTop: 8, fontSize: 11, color: 'var(--text-muted)' }}>
              {Object.entries(statusDots).map(([key, val]) => (
                <span key={key} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: val.color, display: 'inline-block' }} />
                  {val.label}
                </span>
              ))}
            </div>

            <div style={{ marginTop: 20 }}>
              <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>考勤数据明细</h3>
              <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>异常考勤记录</h3>
              <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>加班明细统计</h3>
              <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>请假记录汇总</h3>
              <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>加班记录明细</h3>
              <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>考勤异常汇总</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>我的排班视图</h3>

              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, marginBottom: 16 }}>
                <thead><tr style={{ background: 'var(--bg-subtle)' }}><th style={{ padding: '6px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', fontSize: 12 }}>出勤天数</th><th style={{ padding: '6px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', fontSize: 12 }}>迟到</th><th style={{ padding: '6px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', fontSize: 12 }}>早退</th><th style={{ padding: '6px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', fontSize: 12 }}>缺勤</th><th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>审批状态</th></tr></thead>
                <tbody><tr><td style={{ padding: '6px 12px', color: 'var(--text-primary)' }}>{personalData?.workDays ?? '-'}</td><td style={{ padding: '6px 12px', color: '#ed6a0c' }}>{personalData?.lateCount ?? '-'}</td><td style={{ padding: '6px 12px', color: 'var(--warning)' }}>{personalData?.earlyCount ?? '-'}</td><td style={{ padding: '6px 12px', color: 'var(--danger)' }}>{personalData?.absentCount ?? '-'}</td></tr></tbody>
              </table>
              <h4 style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>近期打卡记录</h4>
              {loading ? (
                <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>加载中...</div>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-color)', background: '#fafbfc' }}>
                      <th style={thStyle}>日期</th>
                      <th style={thStyle}>上班打卡</th>
                      <th style={thStyle}>下班打卡</th>
                      <th style={thStyle}>状态</th><th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>审批状态</th>
                    </tr></thead>
                  <tbody>
                    {attendanceRows.length === 0 ? (
                      <tr><td colSpan={4} style={{ padding: '40px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>{monthLabel}暂无考勤记录</td></tr>
                    ) : attendanceRows.map((r, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid var(--bg-hover)' }}>
                        <td style={tdStyle}>
                          <span style={{ marginRight: 6, color: 'var(--text-muted)', fontSize: 12 }}>{r.weekday}</span>
                          {r.date}
                        </td>
                        <td style={tdStyle}>{r.checkIn}</td>
                        <td style={tdStyle}>{r.checkOut}</td>
                        <td style={tdStyle}><span style={{ color: r.statusColor, fontSize: 12 }}>{r.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        ) : currentPath === '/attendance/work' ? (
          <div>
            <h4 style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>出勤明细</h4>
            {loading ? (
              <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>加载中...</div>
            ) : (
              renderRecordTable(
                ['日期', '上班打卡', '下班打卡', '状态'],
                attendanceRows.map(r => [
                  <span><span style={{ marginRight: 6, color: 'var(--text-muted)', fontSize: 12 }}>{r.weekday}</span>{r.date}</span>,
                  r.checkIn,
                  r.checkOut,
                  <span style={{ color: r.statusColor, fontSize: 12 }}>{r.status}</span>
                ]),
                attendanceRows.length
              )
            )}
          </div>
        ) : currentPath === '/attendance/vacation' ? (
          <div>
            <h4 style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>休假记录</h4>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              {['全部', ...leaveTypeNames].map(t => (
                <button key={t} onClick={() => setLeaveFilter(t)} style={{
                  padding: '4px 12px', borderRadius: 4, fontSize: 12, cursor: 'pointer',
                  border: leaveFilter === t ? '1px solid var(--primary-color)' : '1px solid var(--border-color)',
                  background: leaveFilter === t ? 'var(--primary-color)' : 'white',
                  color: leaveFilter === t ? 'white' : 'var(--text-secondary)'
                }}>{t}</button>
              ))}
            </div>
            {renderRecordTable(
              ['休假类型', '开始日期', '结束日期', '天数', '状态'],
              filteredLeaveRecords.map(r => [
                r.leaveType,
                r.startDate,
                r.endDate,
                `${r.days || 0}天`,
                <span style={{ color: r.status === '已通过' || r.status === 'approved' ? 'var(--success)' : r.status === '已驳回' || r.status === 'rejected' ? 'var(--danger)' : 'var(--warning)', fontSize: 12 }}>
                  {r.status === 'approved' ? '已通过' : r.status === 'rejected' ? '已驳回' : r.status === 'pending' ? '审批中' : r.status}
                </span>
              ]),
              filteredLeaveRecords.length
            )}
          </div>
        ) : currentPath === '/attendance/overtime' ? (
          <div>
            <h4 style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>加班记录</h4>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              {['全部', ...otTypeNames].map(t => (
                <button key={t} onClick={() => setOtFilter(t)} style={{
                  padding: '4px 12px', borderRadius: 4, fontSize: 12, cursor: 'pointer',
                  border: otFilter === t ? '1px solid var(--primary-color)' : '1px solid var(--border-color)',
                  background: otFilter === t ? 'var(--primary-color)' : 'white',
                  color: otFilter === t ? 'white' : 'var(--text-secondary)'
                }}>{t}</button>
              ))}
            </div>
            {(() => {
              const otRecords = specialRecords.filter(r => r.type === '加班');
              const filtered = otRecords.filter(r => otFilter === '全部' || (r.source || '') === otFilter);
              return renderRecordTable(
                ['日期', '加班时长', '类型', '状态'],
                filtered.map(r => [
                  r.date,
                  r.checkOut && r.checkIn ? `${Math.round((new Date(`2000-01-01T${r.checkOut}`).getTime() - new Date(`2000-01-01T${r.checkIn}`).getTime()) / 3600000)}小时` : '-',
                  r.source || '-',
                  <span style={{ color: r.statusColor, fontSize: 12 }}>{r.status}</span>
                ]),
                filtered.length
              );
            })()}
          </div>
        ) : currentPath === '/attendance/travel' ? (
          <div>
            <h4 style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>出差记录</h4>
            {(() => {
              const travelRecords = specialRecords.filter(r => r.type === '出差');
              const destinations = [...new Set(travelRecords.map(r => r.source || ''))];
              const trips = destinations.map(dest => {
                const days = travelRecords.filter(r => r.source === dest);
                return {
                  destination: dest,
                  dates: days.map(d => d.date).sort(),
                  days: days.length,
                  records: days,
                };
              });
              return renderRecordTable(
                ['目的地', '开始日期', '结束日期', '天数', '事由', '状态'],
                trips.map(t => [
                  t.destination,
                  t.dates[0] || '-',
                  t.dates[t.dates.length - 1] || '-',
                  `${t.days}天`,
                  t.destination,
                  <span style={{ color: 'var(--success)', fontSize: 12 }}>已通过</span>
                ]),
                trips.length
              );
            })()}
          </div>
        ) : (
          <div>
            <h4 style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>公出记录</h4>
            {(() => {
              const outRecords = specialRecords.filter(r => r.type === '公出');
              return renderRecordTable(
                ['日期', '外出时段', '事由', '状态'],
                outRecords.map(r => [
                  r.date,
                  r.checkIn && r.checkOut ? `${r.checkIn}-${r.checkOut}` : '-',
                  r.source || '-',
                  <span style={{ color: 'var(--success)', fontSize: 12 }}>已通过</span>
                ]),
                outRecords.length
              );
            })()}
          </div>
        )}
      </div>
    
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

const thStyle: React.CSSProperties = { padding: '8px 12px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 };
const tdStyle: React.CSSProperties = { padding: '10px 12px', fontSize: 13 };
