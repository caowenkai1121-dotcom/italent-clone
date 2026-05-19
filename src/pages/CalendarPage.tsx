import { useState, useEffect, useCallback } from 'react';
import { scheduleEventApi, type ScheduleEvent } from '../api/client';

const EVENT_TYPE_COLORS: Record<string, string> = {
  meeting: '#3370ff',
  interview: '#722ed1',
  training: '#00b42a',
  onboarding: '#ff7d00',
  probation: '#14c9c9',
  birthday: '#f53f3f',
  other: '#86909c',
};

const EVENT_TYPE_BG: Record<string, string> = {
  meeting: '#f0f4ff',
  interview: '#f5f0ff',
  training: '#f0fff4',
  onboarding: '#fff7e6',
  probation: '#f0fdfd',
  birthday: '#fff0f0',
  other: '#f5f6f7',
};

const EVENT_TYPE_LABELS: Record<string, string> = {
  meeting: '会议',
  interview: '面试',
  training: '培训',
  onboarding: '入职',
  probation: '转正',
  birthday: '生日',
  other: '其他',
};

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日'];

function getEventColor(type?: string) {
  return EVENT_TYPE_COLORS[type || ''] || EVENT_TYPE_COLORS.other;
}
function getEventBg(type?: string) {
  return EVENT_TYPE_BG[type || ''] || EVENT_TYPE_BG.other;
}

export default function CalendarPage() {
  const [events, setEvents] = useState<ScheduleEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month');
  const [monthOffset, setMonthOffset] = useState(0);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<ScheduleEvent | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});

  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);

  const loadEvents = useCallback(() => {
    setLoading(true);
    scheduleEventApi.list()
      .then(res => { setEvents(res.data || []); setLoading(false); })
      .catch(() => { setError('日程加载失败'); setLoading(false); });
  }, []);

  useEffect(() => { loadEvents(); }, [loadEvents]);

  const now = new Date();
  const displayMonth = (() => {
    const d = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
    return `${d.getFullYear()}年${d.getMonth() + 1}月`;
  })();

  // Month grid computation
  const monthCells = (() => {
    const year = now.getFullYear();
    const month = now.getMonth() + monthOffset;
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const startOffset = firstDay === 0 ? 6 : firstDay - 1;
    const cells: { day: number; isToday: boolean; isOther: boolean; date: string }[] = [];
    for (let i = 0; i < 42; i++) {
      let day: number, isOther: boolean, m: number;
      if (i < startOffset) { day = daysInPrevMonth - startOffset + i + 1; isOther = true; m = month === 0 ? 12 : month; }
      else if (i >= startOffset + daysInMonth) { day = i - startOffset - daysInMonth + 1; isOther = true; m = month + 2; }
      else { day = i - startOffset + 1; isOther = false; m = month + 1; }
      const dateStr = `${year}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      cells.push({ day, isToday: dateStr === todayStr, isOther, date: dateStr });
    }
    return cells;
  })();

  const getEventsForDate = (dateStr: string) =>
    events.filter(e => e.date === dateStr);

  // Week view
  const weekDays = (() => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(today);
    monday.setDate(today.getDate() + mondayOffset);
    return WEEKDAYS.map((name, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const isToday = d.toDateString() === today.toDateString();
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      return { name, num: d.getDate(), isToday, dateStr };
    });
  })();

  // Upcoming 7 days
  const upcomingEvents = (() => {
    const today = new Date();
    const sevenDays: string[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      sevenDays.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
    }
    return events.filter(e => sevenDays.includes(e.date)).sort((a, b) => a.date.localeCompare(b.date));
  })();

  const handleSaveEvent = async () => {
    if (!form['标题'] || !form['日期']) return;
    try {
      if (editingEvent) {
        await scheduleEventApi.update(editingEvent.id, {
          title: form['标题'],
          date: form['日期'],
          time: form['时间'] || '',
          location: form['地点'] || '',
          type: form['类型'] || 'other',
          description: form['描述'] || '',
        });
      } else {
        await scheduleEventApi.create({
          title: form['标题'],
          date: form['日期'],
          time: form['时间'] || '',
          location: form['地点'] || '',
          type: form['类型'] || 'other',
          description: form['描述'] || '',
        });
      }
    } catch { setError('保存日程失败'); }
    setForm({});
    setShowAddModal(false);
    setEditingEvent(null);
    loadEvents();
  };

  const handleDeleteEvent = async (id: number) => {
    if (!window.confirm('确定删除该日程？')) return;
    try { await scheduleEventApi.delete(id); } catch { setError('删除日程失败'); }
    setEditingEvent(null);
    loadEvents();
  };

  const openEditModal = (e: ScheduleEvent) => {
    setEditingEvent(e);
    setForm({
      '标题': e.title,
      '日期': e.date,
      '时间': e.time || '',
      '地点': e.location || '',
      '类型': e.type || 'other',
      '描述': e.description || '',
    });
    setShowAddModal(true);
  };

  const renderMonthView = () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 1, background: '#e5e6eb', border: '1px solid #e5e6eb', borderRadius: 8, overflow: 'hidden' }}>
      {WEEKDAYS.map(d => (
        <div key={d} style={{ background: '#fafbfc', padding: '8px 4px', textAlign: 'center', fontSize: 12, fontWeight: 600, color: '#86909c' }}>{d}</div>
      ))}
      {monthCells.map((cell, i) => {
        const dayEvents = getEventsForDate(cell.date);
        const isSelected = cell.date === selectedDate;
        return (
          <div key={i}
            onClick={() => setSelectedDate(isSelected ? null : cell.date)}
            style={{
              background: cell.isToday ? '#f0f4ff' : (isSelected ? '#f5f6ff' : '#fff'),
              minHeight: 90, padding: '4px 6px', cursor: 'pointer',
              opacity: cell.isOther ? 0.35 : 1,
              transition: 'background 0.15s',
            }}>
            <span style={{ fontSize: 12, fontWeight: cell.isToday ? 700 : 400, color: cell.isToday ? '#3370ff' : '#1d2129' }}>{cell.day}</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 2, marginTop: 2 }}>
              {dayEvents.slice(0, 3).map(ev => (
                <div key={ev.id} title={ev.title}
                  style={{ width: 6, height: 6, borderRadius: 3, background: getEventColor(ev.type), flexShrink: 0 }} />
              ))}
              {dayEvents.length > 3 && <span style={{ fontSize: 10, color: '#86909c' }}>+{dayEvents.length - 3}</span>}
            </div>
          </div>
        );
      })}
    </div>
  );

  const renderWeekView = () => (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8 }}>
        {weekDays.map(wd => {
          const dayEvents = getEventsForDate(wd.dateStr);
          return (
            <div key={wd.name} style={{
              background: wd.isToday ? '#f0f4ff' : '#fff',
              borderRadius: 8, padding: '10px 8px',
              border: wd.isToday ? '1px solid #3370ff' : '1px solid #e5e6eb',
              minHeight: 180,
            }}>
              <div style={{ fontSize: 12, color: '#86909c', marginBottom: 2 }}>{wd.name}</div>
              <div style={{ fontSize: 16, fontWeight: wd.isToday ? 700 : 400, color: wd.isToday ? '#3370ff' : '#1d2129', marginBottom: 8 }}>{wd.num}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {dayEvents.map(ev => (
                  <div key={ev.id} onClick={() => openEditModal(ev)} title={ev.title} style={{
                    padding: '4px 8px', borderRadius: 4, fontSize: 11,
                    background: getEventBg(ev.type), color: getEventColor(ev.type),
                    cursor: 'pointer', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    borderLeft: '2px solid ' + getEventColor(ev.type),
                  }}>{ev.title}</div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderDayView = () => (
    <div style={{ padding: 20 }}>
      <div style={{ textAlign: 'center', padding: '10px 0', background: '#f0f4ff', borderRadius: 8, marginBottom: 16 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#3370ff' }}>{new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}</div>
      </div>
      <div style={{ borderLeft: '2px solid #e5e6eb', paddingLeft: 20 }}>
        {Array.from({ length: 13 }, (_, i) => i + 8).map(hour => {
          const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
          const hourEvents = events.filter(e => e.date === todayStr && e.time && e.time.includes(`${hour}:`));
          return (
            <div key={hour} style={{ position: 'relative', padding: '18px 0', borderBottom: hour < 20 ? '1px dashed #f2f3f5' : 'none' }}>
              <span style={{ position: 'absolute', left: -45, top: 8, fontSize: 11, color: '#86909c', width: 35, textAlign: 'right' }}>{hour}:00</span>
              {hourEvents.map(ev => (
                <div key={ev.id} onClick={() => openEditModal(ev)} style={{
                  padding: '10px 14px', borderRadius: 6, cursor: 'pointer',
                  background: getEventBg(ev.type), borderLeft: '3px solid ' + getEventColor(ev.type),
                  marginBottom: 4,
                }}>
                  <div style={{ fontWeight: 500, fontSize: 13, marginBottom: 2 }}>{ev.title}</div>
                  <div style={{ fontSize: 11, color: '#86909c' }}>{ev.time}{ev.location ? ' | ' + ev.location : ''}</div>
                </div>
              ))}
              {hourEvents.length === 0 && (
                <div style={{ height: 4 }} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderSidebar = () => (
    <div style={{ padding: '16px 12px', borderLeft: '1px solid #e5e6eb', minWidth: 240 }}>
      <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>即将到来</h4>
      {upcomingEvents.length === 0 ? (
        <div style={{ fontSize: 12, color: '#86909c', padding: '8px 0' }}>未来7天暂无日程</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
          {upcomingEvents.map(ev => (
            <div key={ev.id} onClick={() => openEditModal(ev)} style={{
              padding: '8px 10px', borderRadius: 6, cursor: 'pointer',
              background: '#fafbfc', borderLeft: '3px solid ' + getEventColor(ev.type),
            }}>
              <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 2 }}>{ev.title}</div>
              <div style={{ fontSize: 11, color: '#86909c' }}>{ev.date} {ev.time || ''}</div>
            </div>
          ))}
        </div>
      )}
      <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>图例</h4>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {Object.entries(EVENT_TYPE_LABELS).map(([key, label]) => (
          <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
            <span style={{ width: 10, height: 10, borderRadius: 3, background: EVENT_TYPE_COLORS[key], flexShrink: 0 }} />
            <span style={{ color: '#4e5969' }}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );

  const dayEventsForSelected = selectedDate ? getEventsForDate(selectedDate) : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)', background: '#fff', borderRadius: 8, overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 20px', borderBottom: '1px solid #e5e6eb', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button onClick={() => setMonthOffset(o => o - 1)} style={{
            border: '1px solid #e5e6eb', borderRadius: 4, background: '#fff', padding: '4px 10px', cursor: 'pointer', fontSize: 14
          }}>&lt;</button>
          <h3 style={{ fontSize: 16, fontWeight: 600, margin: 0, minWidth: 120, textAlign: 'center' }}>{displayMonth}</h3>
          <button onClick={() => setMonthOffset(o => o + 1)} style={{
            border: '1px solid #e5e6eb', borderRadius: 4, background: '#fff', padding: '4px 10px', cursor: 'pointer', fontSize: 14
          }}>&gt;</button>
          <button onClick={() => { setMonthOffset(0); setViewMode('day'); }} style={{
            border: '1px solid #e5e6eb', borderRadius: 4, background: '#fff', padding: '4px 12px', cursor: 'pointer', fontSize: 12, color: '#4e5969'
          }}>今天</button>
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          {(['month', 'week', 'day'] as const).map(v => (
            <button key={v} onClick={() => setViewMode(v)} style={{
              padding: '5px 14px', border: viewMode === v ? '1px solid #3370ff' : '1px solid #e5e6eb',
              borderRadius: 4, background: viewMode === v ? '#f0f4ff' : '#fff', color: viewMode === v ? '#3370ff' : '#4e5969',
              fontSize: 12, cursor: 'pointer', fontWeight: viewMode === v ? 600 : 400,
            }}>{{ month: '月', week: '周', day: '日' }[v]}</button>
          ))}
        </div>
        <button onClick={() => { setEditingEvent(null); setForm({}); setShowAddModal(true); }} style={{
          padding: '6px 16px', background: '#3370ff', color: '#fff', border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer', fontWeight: 500
        }}>+ 新建日程</button>
      </div>

      {/* Body */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <div style={{ flex: 1, overflow: 'auto', padding: 16 }}>
          {error && (
            <div style={{ marginBottom: 12, padding: '8px 14px', background: '#fff2f0', border: '1px solid #ffccc7', borderRadius: 6, color: '#f53f3f', fontSize: 12 }}>
              {error}
            </div>
          )}
          {loading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 0', gap: 8 }}>
              <div style={{ width: 20, height: 20, border: '2px solid #e5e6eb', borderTopColor: '#3370ff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
              <span style={{ fontSize: 13, color: '#86909c' }}>加载日程...</span>
            </div>
          ) : (
            <>
              {viewMode === 'month' && renderMonthView()}
              {viewMode === 'week' && renderWeekView()}
              {viewMode === 'day' && renderDayView()}
            </>
          )}

          {/* Events for selected date */}
          {selectedDate && !loading && (
            <div style={{ marginTop: 16, padding: '16px', background: '#fafbfc', borderRadius: 8, border: '1px solid #e5e6eb' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h4 style={{ fontSize: 14, fontWeight: 600, margin: 0 }}>{selectedDate} 日程</h4>
                <button onClick={() => { setSelectedDate(null); }} style={{
                  background: 'none', border: 'none', color: '#86909c', cursor: 'pointer', fontSize: 16, padding: '0 4px'
                }}>x</button>
              </div>
              {dayEventsForSelected.length === 0 ? (
                <div style={{ fontSize: 12, color: '#86909c', padding: '12px 0' }}>该天暂无日程</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {dayEventsForSelected.map(ev => (
                    <div key={ev.id} style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      padding: '8px 12px', borderRadius: 6, background: '#fff',
                      borderLeft: '3px solid ' + getEventColor(ev.type),
                    }}>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 500 }}>{ev.title}</div>
                        <div style={{ fontSize: 11, color: '#86909c' }}>{ev.time || ''}{ev.location ? ' | ' + ev.location : ''}{ev.description ? ' | ' + ev.description : ''}</div>
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button onClick={() => openEditModal(ev)} style={{
                          padding: '3px 10px', border: '1px solid #e5e6eb', borderRadius: 4, background: '#fff', fontSize: 11, cursor: 'pointer', color: '#3370ff'
                        }}>编辑</button>
                        <button onClick={() => handleDeleteEvent(ev.id)} style={{
                          padding: '3px 10px', border: '1px solid #ffccc7', borderRadius: 4, background: '#fff', fontSize: 11, cursor: 'pointer', color: '#f53f3f'
                        }}>删除</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
        {renderSidebar()}
      </div>

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div onClick={() => { setShowAddModal(false); setForm({}); setEditingEvent(null); }} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: '#fff', borderRadius: 10, padding: 28, width: 460,
            boxShadow: '0 8px 40px rgba(0,0,0,0.12)'
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>{editingEvent ? '编辑日程' : '新建日程'}</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: '标题', key: '标题', type: 'text', placeholder: '请输入日程标题' },
                { label: '日期', key: '日期', type: 'date' },
                { label: '时间', key: '时间', type: 'text', placeholder: '例如：14:00 - 16:00' },
                { label: '地点', key: '地点', type: 'text', placeholder: '会议室/线上链接' },
                { label: '类型', key: '类型', type: 'select', options: Object.entries(EVENT_TYPE_LABELS).map(([v, l]) => ({ value: v, label: l })) },
                { label: '描述', key: '描述', type: 'textarea', placeholder: '日程详细描述' },
              ].map(f => (
                <div key={f.key} style={{ display: 'flex', alignItems: f.type === 'textarea' ? 'flex-start' : 'center', gap: 12 }}>
                  <span style={{ width: 56, fontSize: 13, color: '#86909c', flexShrink: 0, paddingTop: f.type === 'textarea' ? 8 : 0 }}>{f.label}</span>
                  {f.type === 'textarea' ? (
                    <textarea rows={3} placeholder={f.placeholder} value={form[f.key] || ''} onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))} style={{
                      flex: 1, padding: '7px 12px', border: '1px solid #e5e6eb', borderRadius: 4, fontSize: 13, resize: 'vertical'
                    }} />
                  ) : f.type === 'select' ? (
                    <select value={form[f.key] || 'other'} onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))} style={{
                      flex: 1, padding: '7px 12px', border: '1px solid #e5e6eb', borderRadius: 4, fontSize: 13, background: '#fff'
                    }}>
                      {(f as { options?: { value: string; label: string }[] }).options?.map(o => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                      ))}
                    </select>
                  ) : (
                    <input type={f.type} placeholder={(f as { placeholder?: string }).placeholder} value={form[f.key] || ''} onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))} style={{
                      flex: 1, padding: '7px 12px', border: '1px solid #e5e6eb', borderRadius: 4, fontSize: 13
                    }} />
                  )}
                </div>
              ))}
            </div>
            {editingEvent && (
              <div style={{ marginTop: 12 }}>
                <button onClick={() => { handleDeleteEvent(editingEvent.id); setShowAddModal(false); }} style={{
                  padding: '6px 14px', border: '1px solid #ffccc7', borderRadius: 6, background: '#fff', fontSize: 12, cursor: 'pointer', color: '#f53f3f'
                }}>删除此日程</button>
              </div>
            )}
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 20 }}>
              <button onClick={() => { setForm({}); setShowAddModal(false); setEditingEvent(null); }} style={{
                padding: '8px 20px', border: '1px solid #e5e6eb', borderRadius: 6, background: '#fff', fontSize: 13, cursor: 'pointer', color: '#4e5969'
              }}>取消</button>
              <button onClick={handleSaveEvent} style={{
                padding: '8px 20px', background: '#3370ff', color: '#fff', border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer', fontWeight: 500
              }}>保存</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
