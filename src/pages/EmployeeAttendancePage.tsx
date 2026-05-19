import { useState, useEffect, useMemo, useCallback } from 'react';
import { attendanceApi, leaveBalanceExtApi, punchApi, type CalendarDay, type LeaveBalanceRecord } from '../api/client';

interface Props {
  onNavigate: (path: string) => void;
}

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

const LEAVE_CARDS: { key: string; label: string; color: string; apiKey?: string }[] = [
  { key: 'annual', label: '年假', color: 'var(--primary-color)', apiKey: 'annualLeave' },
  { key: 'comp', label: '调休', color: 'var(--success)', apiKey: 'compensatoryLeave' },
  { key: 'personal', label: '事假', color: '#722ed1', apiKey: 'personalLeave' },
  { key: 'sick', label: '病假', color: '#ff7d00', apiKey: 'sickLeave' },
  { key: 'marriage', label: '婚假', color: '#eb2f96' },
  { key: 'maternity', label: '产假', color: '#fa541c' },
  { key: 'paternity', label: '陪产假', color: '#13c2c2' },
  { key: 'bereavement', label: '丧假', color: '#595959' },
];

const STATUS_MAP: Record<string, { bg: string; color: string; label: string }> = {
  '正常': { bg: '#f0fff4', color: '#00b42a', label: '正常' },
  '迟到': { bg: '#fff7e6', color: '#ff7d00', label: '迟到' },
  '早退': { bg: '#fff0f0', color: '#f53f3f', label: '早退' },
  '缺勤': { bg: '#fff0f0', color: '#f53f3f', label: '缺勤' },
  '未打卡': { bg: '#f5f6f7', color: '#86909c', label: '未打卡' },
};

function formatMonthLabel(month: string): string {
  const [y, m] = month.split('-');
  return `${y}年${parseInt(m, 10)}月`;
}

function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function daysInMonth(month: string): number {
  const [y, m] = month.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}

function firstDayOfWeek(month: string): number {
  const [y, m] = month.split('-').map(Number);
  return new Date(y, m - 1, 1).getDay();
}

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function EmployeeAttendancePage({ onNavigate }: Props) {
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });
  const [calendar, setCalendar] = useState<CalendarDay[]>([]);
  const [leaveBalance, setLeaveBalance] = useState<LeaveBalanceRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkingIn, setCheckingIn] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const loadData = useCallback(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([
      attendanceApi.personal({ month }).catch(() => ({ calendar: [] } as any)),
      leaveBalanceExtApi.list().catch(() => ({ data: [] } as any)),
    ])
      .then(([attRes, leaveRes]) => {
        if (cancelled) return;
        setCalendar(attRes.calendar || []);
        const records = leaveRes.data || [];
        setLeaveBalance(records.length > 0 ? records[0] : null);
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, [month]);

  useEffect(() => {
    const cleanup = loadData();
    return () => { cleanup && cleanup(); };
  }, [loadData]);

  // Build leave card values from API data
  const leaveValues = useMemo(() => {
    const b = leaveBalance;
    return LEAVE_CARDS.map(c => {
      let value = 0;
      if (c.apiKey && b) {
        value = (b as any)[c.apiKey] ?? 0;
      }
      return { ...c, value };
    });
  }, [leaveBalance]);

  // Build calendar grid
  const calGrid = useMemo(() => {
    const totalDays = daysInMonth(month);
    const startDow = firstDayOfWeek(month);
    const calMap = new Map(calendar.map(c => [c.date, c]));

    const cells: { date: string; day: number; isCurrentMonth: boolean; status: string; clockIn: string; clockOut: string }[] = [];

    for (let i = 0; i < startDow; i++) {
      cells.push({ date: '', day: 0, isCurrentMonth: false, status: '', clockIn: '', clockOut: '' });
    }

    const [y, m] = month.split('-');
    for (let d = 1; d <= totalDays; d++) {
      const ds = `${y}-${m}-${String(d).padStart(2, '0')}`;
      const cd = calMap.get(ds);
      cells.push({
        date: ds,
        day: d,
        isCurrentMonth: true,
        status: cd?.status || '',
        clockIn: cd?.clockIn || '',
        clockOut: cd?.clockOut || '',
      });
    }

    return cells;
  }, [calendar, month]);

  // Daily attendance records for table (days on or before today)
  const ts = todayStr();
  const dailyRecords = useMemo(() => {
    return calGrid
      .filter(c => c.isCurrentMonth && c.date && c.date <= ts)
      .map(c => ({
        date: c.date,
        dayOfWeek: WEEKDAYS[new Date(c.date + 'T00:00:00').getDay()],
        clockIn: c.clockIn || '-',
        clockOut: c.clockOut || '-',
        status: c.status || '未打卡',
      }));
  }, [calGrid, ts]);

  // Month navigation
  const handlePrevMonth = () => setMonth(shiftMonth(month, -1));
  const handleNextMonth = () => {
    const next = shiftMonth(month, 1);
    const currentMonth = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
    if (next <= currentMonth) setMonth(next);
  };

  // Check-in
  const handleCheckIn = async () => {
    setCheckingIn(true);
    try {
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      await punchApi.create({
        employeeId: 1,
        punchDate: ts,
        timeIn: timeStr,
        status: '正常',
      });
      setToast({ msg: '签到成功', type: 'success' });
      setTimeout(() => setToast(null), 2000);
      attendanceApi.personal({ month }).then(res => setCalendar(res.calendar || []));
    } catch {
      setToast({ msg: '签到失败', type: 'error' });
      setTimeout(() => setToast(null), 2000);
    } finally {
      setCheckingIn(false);
    }
  };

  const todayRecord = calendar.find(c => c.date === ts);
  const hasCheckedIn = todayRecord && todayRecord.clockIn;

  // Monthly stats
  const normalDays = calendar.filter(c => c.status === '正常').length;
  const lateDays = calendar.filter(c => c.status === '迟到').length;
  const earlyDays = calendar.filter(c => c.status === '早退').length;
  const absentDays = calendar.filter(c => c.status === '缺勤').length;

  return (
    <div style={{ padding: 16, backgroundColor: 'var(--bg-hover)', minHeight: '100%', fontSize: 13 }}>
      {/* Toast */}
      {toast && (
        <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 10001, padding: '10px 20px', borderRadius: 4, color: '#fff', background: toast.type === 'success' ? '#52c41a' : '#ff4d4f', boxShadow: '0 2px 8px rgba(0,0,0,.15)', fontSize: 13 }}>
          {toast.msg}
        </div>
      )}

      {/* Breadcrumb + Title */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>我的 / 假勤</div>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: 'var(--text-primary)' }}>我的假勤</h2>
      </div>

      {/* Leave Balance Cards */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 12 }}>假期余额</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          {leaveValues.map(c => (
            <div key={c.key} style={{ background: 'var(--white)', borderRadius: 8, padding: '14px 16px', border: '1px solid var(--border-color)', textAlign: 'center' }}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>{c.label}</div>
              <div style={{ fontSize: 24, fontWeight: 700, color: c.color }}>{c.value}<span style={{ fontSize: 13, fontWeight: 400 }}>天</span></div>
            </div>
          ))}
        </div>
      </div>

      {/* Monthly Calendar */}
      <div style={{ background: 'var(--white)', borderRadius: 8, border: '1px solid var(--border-color)', marginBottom: 16, overflow: 'hidden' }}>
        <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button onClick={handlePrevMonth} style={navBtnStyle}>&lsaquo;</button>
          <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{formatMonthLabel(month)}</span>
          <button onClick={handleNextMonth} style={navBtnStyle}>&rsaquo;</button>
        </div>

        {loading ? (
          <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>加载中...</div>
        ) : (
          <div style={{ padding: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: 4 }}>
              {WEEKDAYS.map(w => (
                <div key={w} style={{ textAlign: 'center', padding: '6px 0', fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>
                  {w}
                </div>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2 }}>
              {calGrid.map((cell, i) => {
                const isToday = cell.date === ts;
                const statusCfg = cell.status ? STATUS_MAP[cell.status] : undefined;
                return (
                  <div key={i} style={{
                    minHeight: 64, padding: '4px 6px', borderRadius: 4,
                    background: isToday ? 'var(--primary-light, rgba(0,84,240,0.06))' : 'var(--white)',
                    border: isToday ? '1px solid var(--primary-color)' : '1px solid transparent',
                    textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
                    opacity: cell.isCurrentMonth ? 1 : 0.3,
                  }}>
                    {cell.isCurrentMonth && (
                      <>
                        <span style={{ fontSize: 14, fontWeight: isToday ? 700 : 400, color: isToday ? 'var(--primary-color)' : 'var(--text-primary)', marginBottom: 2 }}>
                          {cell.day}
                        </span>
                        {statusCfg && (
                          <span style={{ fontSize: 10, padding: '1px 6px', borderRadius: 2, background: statusCfg.bg, color: statusCfg.color }}>
                            {statusCfg.label}
                          </span>
                        )}
                        {!statusCfg && cell.date && cell.date <= ts && (
                          <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>-</span>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div style={{ padding: '10px 20px', borderTop: '1px solid var(--border-color)', display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: 11, color: 'var(--text-muted)' }}>
          {Object.entries(STATUS_MAP).map(([k, v]) => (
            <span key={k} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 8, height: 8, borderRadius: 2, background: v.color, display: 'inline-block' }} />
              {v.label}
            </span>
          ))}
        </div>
      </div>

      {/* Monthly Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
        {[
          { label: '本月正常', value: normalDays, color: 'var(--success)' },
          { label: '本月迟到', value: lateDays, color: '#ff7d00' },
          { label: '本月早退', value: earlyDays, color: '#f53f3f' },
          { label: '本月缺勤', value: absentDays, color: '#f53f3f' },
        ].map(s => (
          <div key={s.label} style={{ background: 'var(--white)', borderRadius: 8, padding: '14px 16px', border: '1px solid var(--border-color)', textAlign: 'center' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontSize: 24, fontWeight: 700, color: s.color }}>{s.value}<span style={{ fontSize: 13, fontWeight: 400 }}>天</span></div>
          </div>
        ))}
      </div>

      {/* Check-in Button */}
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'center' }}>
        <button
          onClick={handleCheckIn}
          disabled={checkingIn || !!hasCheckedIn}
          style={{
            padding: '12px 48px', background: hasCheckedIn ? 'var(--success)' : checkingIn ? '#94bfff' : 'var(--primary-color)',
            color: '#fff', border: 'none', borderRadius: 8, fontSize: 16, fontWeight: 600,
            cursor: hasCheckedIn || checkingIn ? 'default' : 'pointer', boxShadow: '0 2px 8px rgba(0,84,240,0.3)',
          }}
        >
          {checkingIn ? '签到中...' : hasCheckedIn ? '今日已签到 ' + (todayRecord?.clockIn || '') : '签到'}
        </button>
      </div>

      {/* Daily Attendance Records Table */}
      <div style={{ background: 'var(--white)', borderRadius: 8, border: '1px solid var(--border-color)', overflow: 'hidden' }}>
        <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-color)', background: 'var(--bg-subtle)' }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>打卡记录</span>
          <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 8 }}>{formatMonthLabel(month)}</span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', background: 'var(--bg-subtle)' }}>
                <th style={thStyle}>日期</th>
                <th style={thStyle}>上班打卡</th>
                <th style={thStyle}>下班打卡</th>
                <th style={thStyle}>状态</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>加载中...</td></tr>
              ) : dailyRecords.length === 0 ? (
                <tr><td colSpan={4} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>暂无打卡记录</td></tr>
              ) : (
                dailyRecords.map((r, i) => {
                  const sc = STATUS_MAP[r.status] || { bg: '#f5f6f7', color: '#86909c', label: r.status };
                  return (
                    <tr key={i} style={{ borderBottom: '1px solid var(--bg-hover)' }}>
                      <td style={tdStyle}>{r.date} {r.dayOfWeek}</td>
                      <td style={{ ...tdStyle, color: r.clockIn === '-' ? 'var(--text-muted)' : 'var(--text-primary)' }}>{r.clockIn}</td>
                      <td style={{ ...tdStyle, color: r.clockOut === '-' ? 'var(--text-muted)' : 'var(--text-primary)' }}>{r.clockOut}</td>
                      <td style={tdStyle}>
                        <span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 12, background: sc.bg, color: sc.color, fontWeight: 500 }}>{sc.label}</span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const navBtnStyle: React.CSSProperties = {
  width: 32, height: 32, borderRadius: 4,
  border: '1px solid var(--border-color)', background: 'var(--white)',
  cursor: 'pointer', fontSize: 18, fontWeight: 600,
  color: 'var(--text-secondary)', display: 'flex',
  alignItems: 'center', justifyContent: 'center',
};

const thStyle: React.CSSProperties = {
  padding: '10px 16px', textAlign: 'left', fontWeight: 500,
  color: 'var(--text-secondary)', fontSize: 12, whiteSpace: 'nowrap',
};

const tdStyle: React.CSSProperties = {
  padding: '10px 16px', color: 'var(--text-primary)', fontSize: 13,
};
