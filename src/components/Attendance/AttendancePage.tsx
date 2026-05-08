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

const mayFirstDay = 4; // 2026-05-01 is Thursday (0=Sun, 1=Mon... 4=Thu)

export default function AttendancePage({ currentPath, onNavigate }: AttendancePageProps) {
  const isMonthly = currentPath === '/attendance/monthly' || currentPath === '/attendance';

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
                <button className="period-arrow">&lt;</button>
                <span>2026年5月</span>
                <button className="period-arrow">&gt;</button>
              </div>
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
                  return (
                    <div key={day} className={`cal-day ${isToday ? 'today' : ''} ${isWeekend ? 'weekend' : ''}`}>
                      {day}
                    </div>
                  );
                })}
              </div>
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
                  {dailyRecords.map((r, idx) => (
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
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
            <div style={{ fontSize: 48, marginBottom: 12, opacity: 0.3 }}>📋</div>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>暂无{subTabs.find(t => t.path === currentPath)?.name || ''}数据</p>
          </div>
        )}
      </div>
    </div>
  );
}

const thStyle: React.CSSProperties = { padding: '8px 12px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 };
const tdStyle: React.CSSProperties = { padding: '10px 12px', fontSize: 13 };
