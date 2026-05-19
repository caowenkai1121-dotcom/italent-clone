import { useState, useEffect } from 'react';
import './Schedule.css';
import { scheduleEventApi, type ScheduleEvent } from '../../api/client';

const eventColors = [
  { color: '#3370ff', bg: '#f0f4ff' },
  { color: '#00b42a', bg: '#f0fff4' },
  { color: '#ff7d00', bg: '#fff7e6' },
  { color: '#722ed1', bg: '#f0f0ff' },
];

export default function SchedulePage() {
  const weekDays = ['一', '二', '三', '四', '五', '六', '日'];
  const [showNewEvent, setShowNewEvent] = useState(false);
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month');
  const [events, setEvents] = useState<ScheduleEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<ScheduleEvent | null>(null);
  const [monthOffset, setMonthOffset] = useState(0);
  const [eventForm, setEventForm] = useState<Record<string, string>>({});
  const [calChecked, setCalChecked] = useState(true);
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);
  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = () => {
    setLoading(true);
    scheduleEventApi.list()
      .then(res => { setEvents(res.data || []); setLoading(false); })
      .catch(() => { setError('日程加载失败'); setLoading(false); });
  };

  const eventsWithStyle = events.map((e, i) => ({
    ...e,
    ...eventColors[i % eventColors.length],
  }));

  const displayMonth = (() => {
    const now = new Date();
    const d = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
    return `${d.getFullYear()}年${d.getMonth() + 1}月`;
  })();

  // Mini calendar computation
  const miniCal = (() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + monthOffset;
    const firstDay = new Date(year, month, 1).getDay(); // 0=Sun
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
    const startOffset = firstDay === 0 ? 6 : firstDay - 1; // Mon=0
    const cells: { day: number; isToday: boolean; isOther: boolean; date: string }[] = [];
    for (let i = 0; i < 35; i++) {
      let day: number, isOther: boolean;
      if (i < startOffset) { day = daysInPrevMonth - startOffset + i + 1; isOther = true; }
      else if (i >= startOffset + daysInMonth) { day = i - startOffset - daysInMonth + 1; isOther = true; }
      else { day = i - startOffset + 1; isOther = false; }
      const m = isOther ? (i < startOffset ? month : month + 2) : month + 1;
      const dateStr = `${year}-${m}-${day}`;
      cells.push({ day, isToday: dateStr === todayStr, isOther, date: dateStr });
    }
    return cells;
  })();

  // Week view computation
  const weekDays_data = (() => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(today);
    monday.setDate(today.getDate() + mondayOffset);
    return weekDays.map((name, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const isToday = d.toDateString() === today.toDateString();
      return { name, num: d.getDate(), isToday };
    });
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
              {miniCal.map((cell, i) => (
                <span key={i} className={`mini-day ${cell.isToday ? 'today' : ''} ${cell.isOther ? 'other' : ''}`}>
                  {cell.day}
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
          {loading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 0', gap: 8 }}>
              <div style={{ width: 20, height: 20, border: '2px solid var(--border-color)', borderTopColor: 'var(--primary-color)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>加载日程...</span>
            </div>
          ) : viewMode === 'month' ? (
            <>
              <div className="week-header">
                {weekDays_data.map((wd) => (
                  <div key={wd.name} className={`week-day ${wd.isToday ? 'active' : ''}`}>
                    <span className="day-name">{wd.name}</span>
                    <span className="day-num">{wd.num}</span>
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
                    {eventsWithStyle.map(e => (
                      <div key={e.id} onClick={() => setSelectedEvent(e)} style={{
                        padding: '10px 14px', borderRadius: 6, fontSize: 13,
                        background: e.bg, borderLeft: '3px solid ' + e.color,
                        cursor: 'pointer'
                      }}>
                        <div style={{ fontWeight: 500, marginBottom: 2, color: 'var(--text-primary)' }}>{e.title}</div>
                        <div style={{ fontSize: 12, color: e.color }}>{e.date}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          ) : viewMode === 'week' ? (
            <div style={{ padding: '20px 0', display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8 }}>
                {weekDays_data.map((wd) => {
                  return (
                    <div key={wd.name} style={{
                      background: wd.isToday ? '#f0f4ff' : 'white',
                      borderRadius: 8, padding: '12px 8px', textAlign: 'center',
                      border: wd.isToday ? '1px solid var(--primary-color)' : '1px solid var(--border-color)',
                      minHeight: 100
                    }}>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{wd.name}</div>
                      <div style={{ fontSize: 18, fontWeight: wd.isToday ? 700 : 400, color: wd.isToday ? 'var(--primary-color)' : 'var(--text-primary)' }}>{wd.num}</div>
                      {wd.isToday && eventsWithStyle.slice(0, 2).map(e => (
                        <div key={e.id} style={{ marginTop: 6, fontSize: 10, padding: '2px 4px', borderRadius: 3, background: e.bg, color: e.color, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{e.title}</div>
                      ))}
                    </div>
                  );
                })}
              </div>
              <div>
                <h4 style={{ fontSize: 14, fontWeight: 500, marginBottom: 10 }}>本周日程</h4>
                {eventsWithStyle.map(e => (
                  <div key={e.id} onClick={() => setSelectedEvent(e)} style={{
                    padding: '10px 14px', borderRadius: 6, fontSize: 13,
                    background: e.bg, borderLeft: '3px solid ' + e.color,
                    cursor: 'pointer', marginBottom: 8
                  }}>
                    <div style={{ fontWeight: 500, marginBottom: 2 }}>{e.title}</div>
                    <div style={{ fontSize: 12, color: e.color }}>{e.date}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ padding: 20 }}>
              <div style={{ textAlign: 'center', padding: '12px 0', background: '#f0f4ff', borderRadius: 8, marginBottom: 16 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--primary-color)' }}>{new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}</div>
              </div>
              <div style={{ borderLeft: '2px solid var(--border-color)', paddingLeft: 20 }}>
                {eventsWithStyle.map(e => (
                  <div key={e.id} style={{
                    padding: '12px 16px', borderRadius: 8, marginBottom: 10,
                    background: e.bg, borderLeft: '3px solid ' + e.color,
                    position: 'relative'
                  }}>
                    <div style={{ position: 'absolute', left: -29, top: 14, width: 10, height: 10, borderRadius: '50%', background: e.color }} />
                    <div style={{ fontWeight: 500, fontSize: 14, marginBottom: 2 }}>{e.title}</div>
                    <div style={{ fontSize: 12, color: e.color }}>{e.date}</div>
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
              <button onClick={async () => {
                if (!eventForm['标题'] || !eventForm['日期']) return;
                try {
                  await scheduleEventApi.create({
                    title: eventForm['标题'],
                    date: eventForm['日期'],
                    type: eventForm['时间'] || '日程',
                    description: [eventForm['地点'], eventForm['描述']].filter(Boolean).join(' | ') || '',
                  });
                } catch { setError('创建日程失败'); }
                setEventForm({}); setShowNewEvent(false); loadEvents();
              }} style={{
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
                <span style={{ color: 'var(--text-muted)' }}>日期</span>
                <span style={{ color: selectedEvent.color, fontWeight: 500 }}>{selectedEvent.date}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
                <span style={{ color: 'var(--text-muted)' }}>类型</span>
                <span>{selectedEvent.type || '-'}</span>
              </div>
              {selectedEvent.description && (
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 8, padding: '10px 12px', background: 'var(--bg-hover)', borderRadius: 6 }}>
                  {selectedEvent.description}
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button onClick={async () => {
                if (!window.confirm('确定删除该日程？')) return;
                try { await scheduleEventApi.delete(selectedEvent.id); } catch { setError('删除日程失败'); }
                setSelectedEvent(null); loadEvents();
              }} style={{
                padding: '8px 20px', border: '1px solid var(--danger)', borderRadius: 6,
                background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--danger)'
              }}>删除</button>
              <button onClick={() => setSelectedEvent(null)} style={{
                padding: '8px 20px', border: '1px solid var(--border-color)', borderRadius: 6,
                background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)'
              }}>关闭</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
