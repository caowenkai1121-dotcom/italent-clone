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

export default function AttendancePage({ currentPath, onNavigate }: AttendancePageProps) {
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
            <span className="stat-num">0</span>
            <span className="stat-label">出勤天数</span>
          </div>
          <div className="stat-card">
            <span className="stat-num">0</span>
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
            {Array.from({ length: 31 }, (_, i) => (
              <div key={i} className={`cal-day ${i + 1 === 8 ? 'today' : ''} ${(i + 1) % 7 === 0 || (i + 2) % 7 === 0 ? 'weekend' : ''}`}>
                {i + 1}
              </div>
            ))}
          </div>
        </div>

        <div className="attendance-empty">
          <svg width="48" height="48" viewBox="0 0 96 96" fill="#e5e6eb">
            <rect width="96" height="96" rx="8"/>
            <rect x="28" y="32" width="40" height="4" rx="2" fill="#c9cdd4"/>
            <rect x="30" y="44" width="36" height="4" rx="2" fill="#c9cdd4"/>
          </svg>
          <p>暂无考勤数据</p>
        </div>
      </div>
    </div>
  );
}
