import { useState } from 'react';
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

const dailyRecords = [
  { date: '2026-05-08', weekday: '四', checkIn: '09:02', checkOut: '18:15', status: '正常', statusColor: '#00b42a' },
  { date: '2026-05-07', weekday: '三', checkIn: '08:55', checkOut: '18:30', status: '正常', statusColor: '#00b42a' },
  { date: '2026-05-06', weekday: '二', checkIn: '09:15', checkOut: '18:05', status: '迟到', statusColor: '#ff7d00' },
  { date: '2026-05-05', weekday: '一', checkIn: '08:50', checkOut: '20:30', status: '正常', statusColor: '#00b42a' },
  { date: '2026-05-01', weekday: '四', checkIn: '-', checkOut: '-', status: '节假日', statusColor: 'var(--text-muted)' },
  { date: '2026-04-30', weekday: '三', checkIn: '08:58', checkOut: '18:00', status: '正常', statusColor: '#00b42a' },
  { date: '2026-04-29', weekday: '二', checkIn: '09:03', checkOut: '17:55', status: '正常', statusColor: '#00b42a' },
];

const vacationRecords = [
  { type: '年假', startDate: '2026-05-10', endDate: '2026-05-12', days: 3, status: '审批中', statusColor: '#ff7d00' },
  { type: '事假', startDate: '2026-04-15', endDate: '2026-04-15', days: 1, status: '已通过', statusColor: '#00b42a' },
  { type: '病假', startDate: '2026-03-20', endDate: '2026-03-21', days: 2, status: '已通过', statusColor: '#00b42a' },
];

const overtimeRecords = [
  { date: '2026-05-05', hours: 3, type: '工作日加班', status: '已通过', statusColor: '#00b42a' },
  { date: '2026-04-28', hours: 8, type: '休息日加班', status: '已通过', statusColor: '#00b42a' },
  { date: '2026-04-12', hours: 4, type: '工作日加班', status: '已驳回', statusColor: '#f53f3f' },
];

const travelRecords = [
  { destination: '上海', startDate: '2026-05-15', endDate: '2026-05-17', days: 3, reason: '客户拜访', status: '审批中', statusColor: '#ff7d00' },
  { destination: '深圳', startDate: '2026-04-08', endDate: '2026-04-10', days: 3, reason: '技术交流', status: '已通过', statusColor: '#00b42a' },
];

const outRecords = [
  { date: '2026-05-08', duration: '14:00-17:00', reason: '银行办理业务', status: '已通过', statusColor: '#00b42a' },
  { date: '2026-04-22', duration: '09:00-12:00', reason: '客户现场支持', status: '已通过', statusColor: '#00b42a' },
];

const mayFirstDay = 4; // 2026-05-01 is Thursday (0=Sun, 1=Mon... 4=Thu)
const calendarStatus: Record<number, string> = {
  1: 'holiday', 2: 'holiday', 3: 'holiday', 10: 'leave', 11: 'leave', 12: 'leave',
  15: 'travel', 16: 'travel', 17: 'travel', 5: 'overtime', 20: 'overtime',
};
const statusDots: Record<string, { color: string; label: string }> = {
  leave: { color: '#ff7d00', label: '休假' },
  travel: { color: '#3370ff', label: '出差' },
  overtime: { color: '#00b42a', label: '加班' },
  holiday: { color: '#f53f3f', label: '节假日' },
};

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
          {rows.map((row, i) => (
            <tr key={i} style={{ borderBottom: '1px solid #f5f6f7' }}>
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
  const [clockedIn, setClockedIn] = useState(false);
  const [clockTime, setClockTime] = useState('');
  const [leaveFilter, setLeaveFilter] = useState('全部');
  const [otFilter, setOtFilter] = useState('全部');
  const [currentMonth, setCurrentMonth] = useState({ year: 2026, month: 5 });
  const monthLabel = `${currentMonth.year}年${currentMonth.month}月`;
  const filteredDaily = dailyRecords.filter(r => {
    const [y, m] = r.date.split('-').map(Number);
    return y === currentMonth.year && m === currentMonth.month;
  });

  const handleClock = () => {
    const now = new Date();
    const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
    setClockTime(time);
    setClockedIn(!clockedIn);
  };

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
              <div className="attendance-period">
                <button className="period-arrow" onClick={() => setCurrentMonth(p => p.month === 1 ? { year: p.year - 1, month: 12 } : { year: p.year, month: p.month - 1 })}>&lt;</button>
                <span>{monthLabel}</span>
                <button className="period-arrow" onClick={() => setCurrentMonth(p => p.month === 12 ? { year: p.year + 1, month: 1 } : { year: p.year, month: p.month + 1 })}>&gt;</button>
              </div>
            </div>

            <div style={{ background: 'white', borderRadius: 8, padding: 16, marginBottom: 16, border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ width: 48, height: 48, borderRadius: '50%', background: clockedIn ? '#f0fff4' : '#f0f4ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>
                  {clockedIn ? '🏢' : '👋'}
                </div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>{clockedIn ? '已签到' : '尚未签到'}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                    {clockedIn ? `签到时间：${clockTime}` : '请点击签到按钮记录上班打卡'}
                  </div>
                </div>
              </div>
              <button onClick={handleClock} style={{
                padding: '10px 28px', borderRadius: 6, border: 'none', fontSize: 14, fontWeight: 500, cursor: 'pointer',
                background: clockedIn ? '#f53f3f' : 'var(--primary-color)', color: 'white',
                transition: 'background 0.2s'
              }}>
                {clockedIn ? '签退' : '签到'}
              </button>
            </div>

            <div className="attendance-stats">
              <div className="stat-card">
                <span className="stat-num">5</span>
                <span className="stat-label">出勤天数</span>
              </div>
              <div className="stat-card">
                <span className="stat-num">1</span>
                <span className="stat-label">迟到次数</span>
              </div>
              <div className="stat-card">
                <span className="stat-num">0</span>
                <span className="stat-label">早退次数</span>
              </div>
              <div className="stat-card">
                <span className="stat-num">0</span>
                <span className="stat-label">缺勤天数</span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 16 }}>
              {[
                { label: '年假剩余', total: 10, used: 3, color: '#3370ff' },
                { label: '事假剩余', total: 5, used: 1, color: '#ff7d00' },
                { label: '病假剩余', total: 12, used: 2, color: '#00b42a' },
                { label: '调休剩余', total: 3, used: 0, color: '#722ed1' },
              ].map(l => (
                <div key={l.label} style={{
                  background: 'white', borderRadius: 8, padding: 12, border: '1px solid var(--border-color)'
                }}>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>{l.label}</div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: l.color }}>
                    {l.total - l.used}<span style={{ fontSize: 12, fontWeight: 400, color: 'var(--text-muted)' }}>/{l.total}天</span>
                  </div>
                  <div style={{ marginTop: 4, height: 4, background: '#f5f6f7', borderRadius: 2, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${Math.round((l.total - l.used) / l.total * 100)}%`, background: l.color, borderRadius: 2 }} />
                  </div>
                </div>
              ))}
            </div>

            <div className="attendance-calendar">
              <div className="cal-header">
                {['一','二','三','四','五','六','日'].map(d => (
                  <span key={d} className="cal-weekday">{d}</span>
                ))}
              </div>
              <div className="cal-grid">
                {Array.from({ length: mayFirstDay - 1 }, (_, i) => (
                  <div key={`empty-${i}`} className="cal-day" style={{ visibility: 'hidden' }}>{0}</div>
                ))}
                {Array.from({ length: 31 }, (_, i) => {
                  const day = i + 1;
                  const dow = (mayFirstDay + i - 1) % 7 + 1;
                  const isWeekend = dow >= 6;
                  const isToday = day === 8;
                  const status = calendarStatus[day];
                  return (
                    <div key={day} className={`cal-day ${isToday ? 'today' : ''} ${isWeekend ? 'weekend' : ''}`}>
                      <span>{day}</span>
                      {status && (
                        <span style={{
                          display: 'block', width: 5, height: 5, borderRadius: '50%',
                          background: statusDots[status]?.color || '#86909c', margin: '2px auto 0'
                        }} title={statusDots[status]?.label} />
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
              <h4 style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>近期打卡记录</h4>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', background: '#fafbfc' }}>
                    <th style={thStyle}>日期</th>
                    <th style={thStyle}>上班打卡</th>
                    <th style={thStyle}>下班打卡</th>
                    <th style={thStyle}>状态</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDaily.length === 0 ? (
                    <tr><td colSpan={4} style={{ padding: '40px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>{monthLabel}暂无考勤记录</td></tr>
                  ) : filteredDaily.map((r, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid #f5f6f7' }}>
                      <td style={tdStyle}>
                        <span style={{ marginRight: 6, color: 'var(--text-muted)', fontSize: 12 }}>{r.weekday}</span>
                        {r.date}
                      </td>
                      <td style={tdStyle}>{r.checkIn}</td>
                      <td style={tdStyle}>{r.checkOut}</td>
                      <td style={tdStyle}>
                        <span style={{ color: r.statusColor, fontSize: 12 }}>{r.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : currentPath === '/attendance/work' ? (
          <div>
            <h4 style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>出勤明细</h4>
            {renderRecordTable(
              ['日期', '上班打卡', '下班打卡', '状态'],
              filteredDaily.map(r => [
                <span><span style={{ marginRight: 6, color: 'var(--text-muted)', fontSize: 12 }}>{r.weekday}</span>{r.date}</span>,
                r.checkIn,
                r.checkOut,
                <span style={{ color: r.statusColor, fontSize: 12 }}>{r.status}</span>
              ]),
              filteredDaily.length
            )}
          </div>
        ) : currentPath === '/attendance/vacation' ? (
          <div>
            <h4 style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>休假记录</h4>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              {['全部', '年假', '事假', '病假'].map(t => (
                <button key={t} onClick={() => setLeaveFilter(t)} style={{
                  padding: '4px 12px', borderRadius: 4, fontSize: 12, cursor: 'pointer',
                  border: leaveFilter === t ? '1px solid var(--primary-color)' : '1px solid var(--border-color)',
                  background: leaveFilter === t ? 'var(--primary-color)' : 'white',
                  color: leaveFilter === t ? 'white' : 'var(--text-secondary)'
                }}>{t}</button>
              ))}
            </div>
            {(() => {
              const filtered = vacationRecords.filter(r => leaveFilter === '全部' || r.type === leaveFilter);
              return renderRecordTable(
                ['休假类型', '开始日期', '结束日期', '天数', '状态'],
                filtered.map(r => [
                  r.type,
                  r.startDate,
                  r.endDate,
                  `${r.days}天`,
                  <span style={{ color: r.statusColor, fontSize: 12 }}>{r.status}</span>
                ]),
                filtered.length
              );
            })()}
          </div>
        ) : currentPath === '/attendance/overtime' ? (
          <div>
            <h4 style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>加班记录</h4>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              {['全部', '工作日加班', '休息日加班'].map(t => (
                <button key={t} onClick={() => setOtFilter(t)} style={{
                  padding: '4px 12px', borderRadius: 4, fontSize: 12, cursor: 'pointer',
                  border: otFilter === t ? '1px solid var(--primary-color)' : '1px solid var(--border-color)',
                  background: otFilter === t ? 'var(--primary-color)' : 'white',
                  color: otFilter === t ? 'white' : 'var(--text-secondary)'
                }}>{t}</button>
              ))}
            </div>
            {(() => {
              const filtered = overtimeRecords.filter(r => otFilter === '全部' || r.type === otFilter);
              return renderRecordTable(
                ['日期', '加班时长', '类型', '状态'],
                filtered.map(r => [
                  r.date,
                  `${r.hours}小时`,
                  r.type,
                  <span style={{ color: r.statusColor, fontSize: 12 }}>{r.status}</span>
                ]),
                filtered.length
              );
            })()}
          </div>
        ) : currentPath === '/attendance/travel' ? (
          <div>
            <h4 style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>出差记录</h4>
            {renderRecordTable(
              ['目的地', '开始日期', '结束日期', '天数', '事由', '状态'],
              travelRecords.map(r => [
                r.destination,
                r.startDate,
                r.endDate,
                `${r.days}天`,
                r.reason,
                <span style={{ color: r.statusColor, fontSize: 12 }}>{r.status}</span>
              ]),
              travelRecords.length
            )}
          </div>
        ) : (
          <div>
            <h4 style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>公出记录</h4>
            {renderRecordTable(
              ['日期', '外出时段', '事由', '状态'],
              outRecords.map(r => [
                r.date,
                r.duration,
                r.reason,
                <span style={{ color: r.statusColor, fontSize: 12 }}>{r.status}</span>
              ]),
              outRecords.length
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const thStyle: React.CSSProperties = { padding: '8px 12px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 };
const tdStyle: React.CSSProperties = { padding: '10px 12px', fontSize: 13 };
