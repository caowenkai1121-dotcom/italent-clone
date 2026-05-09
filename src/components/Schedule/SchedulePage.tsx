import { useState } from 'react';
import './Schedule.css';

const events = [
  { id: 1, title: 'Q2产品规划评审会', time: '09:00 - 11:00', color: '#3370ff', bg: '#f0f4ff' },
  { id: 2, title: '技术部周会', time: '14:00 - 15:00', color: '#00b42a', bg: '#f0fff4' },
  { id: 3, title: '与张总1on1沟通', time: '16:00 - 16:30', color: '#ff7d00', bg: '#fff7e6' },
  { id: 4, title: '前端代码审查', time: '17:00 - 18:00', color: '#722ed1', bg: '#f0f0ff' },
];

export default function SchedulePage() {
  const weekDays = ['一', '二', '三', '四', '五', '六', '日'];
  const [showNewEvent, setShowNewEvent] = useState(false);
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month');
  const [selectedEvent, setSelectedEvent] = useState<typeof events[0] | null>(null);
  const [monthOffset, setMonthOffset] = useState(0);
  const [eventForm, setEventForm] = useState<Record<string, string>>({});
  const [calChecked, setCalChecked] = useState(true);
  const displayMonth = (() => {
    const d = new Date(2026, 4 + monthOffset, 1);
    return `${d.getFullYear()}年${d.getMonth() + 1}月`;
  })();

  return (
    <div className="schedule-page">
      <div className="schedule-header">
        <div className="schedule-nav">
          <button className="nav-arrow" onClick={() => setMonthOffset(o => o - 1)}>&lt;</button>
          <h3>{displayMonth}</h3>
          <button className="nav-arrow" onClick={() => setMonthOffset(o => o + 1)}>&gt;</button>
          <button className="today-btn" onClick={() => setViewMode('day')}>今天</button>
        </div>
        <div className="schedule-views">
          {(['month', 'week', 'day'] as const).map(v => (
            <button key={v} className={`view-btn ${viewMode === v ? 'active' : ''}`} onClick={() => setViewMode(v)}>
              {{ month: '月', week: '周', day: '日' }[v]}
            </button>
          ))}
        </div>
      </div>

      <div className="schedule-sidebar-layout">
        <div className="schedule-left">
          <div className="mini-calendar">
            <div className="mini-cal-header">{displayMonth}</div>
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h4>我的日历</h4>
              <button onClick={() => setShowNewEvent(true)} style={{
                padding: '4px 12px', background: 'var(--primary-color)', color: 'white',
                border: 'none', borderRadius: 4, fontSize: 12, cursor: 'pointer'
              }}>+ 新建</button>
            </div>
            <label className="cal-checkbox"><input type="checkbox" checked={calChecked} onChange={e => setCalChecked(e.target.checked)} /> 我的日程</label>
          </div>
        </div>

        <div className="schedule-main">
          {viewMode === 'month' ? (
            <>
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
                      <div key={e.id} onClick={() => setSelectedEvent(e)} style={{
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
            </>
          ) : viewMode === 'week' ? (
            <div style={{ padding: '20px 0', display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8 }}>
                {weekDays.map((d, i) => {
                  const dayNum = 4 + i;
                  const isToday = dayNum === 8;
                  return (
                    <div key={d} style={{
                      background: isToday ? '#f0f4ff' : 'white',
                      borderRadius: 8, padding: '12px 8px', textAlign: 'center',
                      border: isToday ? '1px solid #3370ff' : '1px solid var(--border-color)',
                      minHeight: 100
                    }}>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{d}</div>
                      <div style={{ fontSize: 18, fontWeight: isToday ? 700 : 400, color: isToday ? '#3370ff' : 'var(--text-primary)' }}>{dayNum}</div>
                      {isToday && events.slice(0, 2).map(e => (
                        <div key={e.id} style={{ marginTop: 6, fontSize: 10, padding: '2px 4px', borderRadius: 3, background: e.bg, color: e.color, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{e.title}</div>
                      ))}
                    </div>
                  );
                })}
              </div>
              <div>
                <h4 style={{ fontSize: 14, fontWeight: 500, marginBottom: 10 }}>本周日程</h4>
                {events.map(e => (
                  <div key={e.id} onClick={() => setSelectedEvent(e)} style={{
                    padding: '10px 14px', borderRadius: 6, fontSize: 13,
                    background: e.bg, borderLeft: '3px solid ' + e.color,
                    cursor: 'pointer', marginBottom: 8
                  }}>
                    <div style={{ fontWeight: 500, marginBottom: 2 }}>{e.title}</div>
                    <div style={{ fontSize: 12, color: e.color }}>{e.time}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ padding: 20 }}>
              <div style={{ textAlign: 'center', padding: '12px 0', background: '#f0f4ff', borderRadius: 8, marginBottom: 16 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#3370ff' }}>2026年5月8日 星期四</div>
              </div>
              <div style={{ borderLeft: '2px solid var(--border-color)', paddingLeft: 20 }}>
                {events.map(e => (
                  <div key={e.id} style={{
                    padding: '12px 16px', borderRadius: 8, marginBottom: 10,
                    background: e.bg, borderLeft: '3px solid ' + e.color,
                    position: 'relative'
                  }}>
                    <div style={{ position: 'absolute', left: -29, top: 14, width: 10, height: 10, borderRadius: '50%', background: e.color }} />
                    <div style={{ fontWeight: 500, fontSize: 14, marginBottom: 2 }}>{e.title}</div>
                    <div style={{ fontSize: 12, color: e.color }}>{e.time}</div>
                  </div>
                ))}
                {events.length === 0 && <div style={{ color: 'var(--text-muted)', fontSize: 13, padding: 20 }}>暂无日程</div>}
              </div>
            </div>
          )}
        </div>
      </div>

      {showNewEvent && (
        <div onClick={() => setShowNewEvent(false)} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'white', borderRadius: 10, padding: 28, width: 440,
            boxShadow: '0 8px 40px rgba(0,0,0,0.12)'
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>新建日程</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: '标题', type: 'text', placeholder: '请输入日程标题' },
                { label: '日期', type: 'date' },
                { label: '时间', type: 'text', placeholder: '例如：14:00 - 15:00' },
                { label: '地点', type: 'text', placeholder: '会议室/线上链接' },
                { label: '描述', type: 'textarea', placeholder: '日程详细描述' },
              ].map(f => (
                <div key={f.label} style={{ display: 'flex', alignItems: f.type === 'textarea' ? 'flex-start' : 'center', gap: 12 }}>
                  <span style={{ width: 56, fontSize: 13, color: 'var(--text-muted)', flexShrink: 0, paddingTop: f.type === 'textarea' ? 8 : 0 }}>{f.label}</span>
                  {f.type === 'textarea' ? (
                    <textarea rows={3} placeholder={f.placeholder} value={eventForm[f.label] || ''} onChange={e => setEventForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{
                      flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)',
                      borderRadius: 4, fontSize: 13, resize: 'vertical'
                    }} />
                  ) : (
                    <input type={f.type} placeholder={(f as { placeholder?: string }).placeholder} value={eventForm[f.label] || ''} onChange={e => setEventForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{
                      flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)',
                      borderRadius: 4, fontSize: 13
                    }} />
                  )}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 20 }}>
              <button onClick={() => { setEventForm({}); setShowNewEvent(false); }} style={{
                padding: '8px 20px', border: '1px solid var(--border-color)', borderRadius: 6,
                background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)'
              }}>取消</button>
              <button onClick={() => { setEventForm({}); setShowNewEvent(false); }} style={{
                padding: '8px 20px', background: 'var(--primary-color)', color: 'white',
                border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer'
              }}>保存</button>
            </div>
          </div>
        </div>
      )}

      {selectedEvent && (
        <div onClick={() => setSelectedEvent(null)} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'white', borderRadius: 12, width: 440, padding: 28,
            boxShadow: '0 8px 40px rgba(0,0,0,0.12)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600 }}>{selectedEvent.title}</h3>
              <button onClick={() => setSelectedEvent(null)} style={{
                background: 'none', border: 'none', fontSize: 20, cursor: 'pointer',
                color: 'var(--text-muted)', padding: 4, lineHeight: 1
              }}>×</button>
            </div>
            <div style={{ background: '#fafbfc', borderRadius: 8, padding: 16, marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
                <span style={{ color: 'var(--text-muted)' }}>时间</span>
                <span style={{ color: selectedEvent.color, fontWeight: 500 }}>{selectedEvent.time}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span style={{ color: 'var(--text-muted)' }}>地点</span>
                <span>会议室A</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button onClick={() => setSelectedEvent(null)} style={{
                padding: '8px 20px', border: '1px solid var(--border-color)', borderRadius: 6,
                background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)'
              }}>关闭</button>
              <button onClick={() => setSelectedEvent(null)} style={{
                padding: '8px 20px', background: 'var(--primary-color)', color: 'white',
                border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer'
              }}>编辑日程</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
