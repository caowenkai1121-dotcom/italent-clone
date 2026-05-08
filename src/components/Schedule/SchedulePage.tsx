import './Schedule.css';

const events = [
  { id: 1, title: 'Q2产品规划评审会', time: '09:00 - 11:00', color: '#3370ff', bg: '#f0f4ff' },
  { id: 2, title: '技术部周会', time: '14:00 - 15:00', color: '#00b42a', bg: '#f0fff4' },
  { id: 3, title: '与张总1on1沟通', time: '16:00 - 16:30', color: '#ff7d00', bg: '#fff7e6' },
  { id: 4, title: '前端代码审查', time: '17:00 - 18:00', color: '#722ed1', bg: '#f0f0ff' },
];

export default function SchedulePage() {
  const weekDays = ['一', '二', '三', '四', '五', '六', '日'];
  const currentMonth = '2026年05月';
  return (
    <div className="schedule-page">
      <div className="schedule-header">
        <div className="schedule-nav">
          <button className="nav-arrow">&lt;</button>
          <h3>{currentMonth}</h3>
          <button className="nav-arrow">&gt;</button>
          <button className="today-btn">今天</button>
        </div>
        <div className="schedule-views">
          <button className="view-btn active">月</button>
          <button className="view-btn">周</button>
          <button className="view-btn">日</button>
        </div>
      </div>

      <div className="schedule-sidebar-layout">
        <div className="schedule-left">
          <div className="mini-calendar">
            <div className="mini-cal-header">2026年5月</div>
            <div className="mini-cal-grid">
              {weekDays.map(d => <span key={d} className="mini-weekday">{d}</span>)}
              {Array.from({ length: 35 }, (_, i) => (
                <span key={i} className={`mini-day ${i + 1 === 8 ? 'today' : ''} ${i < 4 || i > 33 ? 'other' : ''}`}>
                  {i < 4 ? 28 + i - 3 : i > 33 ? i - 33 : i - 3}
                </span>
              ))}
            </div>
          </div>
          <div className="schedule-list">
            <h4>我的日历</h4>
            <label className="cal-checkbox"><input type="checkbox" defaultChecked /> 我的日程</label>
          </div>
        </div>

        <div className="schedule-main">
          <div className="week-header">
            {weekDays.map((d, i) => (
              <div key={d} className={`week-day ${i + 1 === 5 ? 'active' : ''}`}>
                <span className="day-name">{d}</span>
                <span className="day-num">{8}</span>
              </div>
            ))}
          </div>
          <div className="schedule-body">
            <div className="time-column">
              {Array.from({ length: 12 }, (_, i) => (
                <div key={i} className="time-slot">{i + 8}:00</div>
              ))}
            </div>
            <div className="event-grid">
              <div style={{ padding: '12px 0', display: 'flex', flexDirection: 'column', gap: 10 }}>
                {events.map(e => (
                  <div key={e.id} style={{
                    padding: '10px 14px', borderRadius: 6, fontSize: 13,
                    background: e.bg, borderLeft: '3px solid ' + e.color,
                    cursor: 'pointer'
                  }}>
                    <div style={{ fontWeight: 500, marginBottom: 2, color: 'var(--text-primary)' }}>{e.title}</div>
                    <div style={{ fontSize: 12, color: e.color }}>{e.time}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
