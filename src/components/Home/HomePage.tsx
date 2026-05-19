import { useState, useEffect } from 'react';
import { announcementApi, leaveApi, cultureApi, onlineApi, quickAppApi, homeApi, dashboardApi, scheduleEventApi, attendanceApi, type QuickApp } from '../../api/client';
import type { Announcement, LeaveRecord, RewardRecord, EnterpriseMedal, DashboardStats, ScheduleEvent, AttendanceSummary } from '../../api/client';
import './Home.css';

export default function HomePage({ onNavigate, username }: { onNavigate: (path: string) => void; username?: string; homeTab?: string }) {
  const [todoCount, setTodoCount] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState('');
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [_onlineCount, setOnlineCount] = useState(0);
  const [pendingLeaves, setPendingLeaves] = useState<LeaveRecord[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<{ name: string; dept: string; avatar: string }[]>([]);
  const [showAllOnline, setShowAllOnline] = useState(false);
  const [rewardLeaderboard, setRewardLeaderboard] = useState<{ name: string; avatar: string; amount: string }[]>([]);
  const [rewardRecords, setRewardRecords] = useState<RewardRecord[]>([]);
  const [medals, setMedals] = useState<EnterpriseMedal[]>([]);
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
  const [schedules, setSchedules] = useState<ScheduleEvent[]>([]);
  const [attendanceSummary, setAttendanceSummary] = useState<AttendanceSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState(() => localStorage.getItem('upgrade_banner_dismissed') === 'true');
  const [quickSidebarOpen, setQuickSidebarOpen] = useState(true);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);

  useEffect(() => {
    let cancelled = false;
    homeApi.pendingApprovalCount()
      .then(data => {
        if (!cancelled) setTodoCount(data.count ?? 0);
      })
      .catch(() => setError('待审批数据加载失败'));
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    announcementApi.latest()
      .then(d => { if (!cancelled) setAnnouncements(d); })
      .catch(() => setError('公告加载失败'));
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    leaveApi.list({ page: '1', pageSize: '5' }).then(res => {
      if (!cancelled) setPendingLeaves((res.data || []).filter((l: LeaveRecord) => l.status === '待审批'));
    }).catch(() => setError('请假数据加载失败'));
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('zh-CN', { hour12: false }));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    let cancelled = false;
    onlineApi.list()
      .then(d => { if (!cancelled) { setOnlineUsers(d); setOnlineCount(d.length); } })
      .catch(() => setError('在线用户加载失败'));
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    cultureApi.rewards()
      .then(d => {
        if (!cancelled) {
          setRewardRecords(d);
          setRewardLeaderboard(d.map((r: { toEmployeeName: string; amount: number }) => ({
            name: r.toEmployeeName, avatar: r.toEmployeeName?.substring(0, 1) || '?',
            amount: `¥${r.amount.toLocaleString()}`,
          })));
        }
      }).catch(() => setError('打赏数据加载失败'));
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    cultureApi.medals()
      .then(d => { if (!cancelled) setMedals(d); })
      .catch(() => setError('勋章加载失败'));
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    dashboardApi.moduleStats()
      .then(d => { if (!cancelled) setDashboardStats(d); })
      .catch(() => setError('仪表盘数据加载失败'));
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    scheduleEventApi.list({ limit: '5' })
      .then(res => { if (!cancelled) setSchedules(res.data || []); })
      .catch(() => setError('日程加载失败'));
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const todayStr = new Date().toISOString().split('T')[0];
    attendanceApi.summary(todayStr)
      .then(d => { if (!cancelled) setAttendanceSummary(d); })
      .catch(() => setError('考勤数据加载失败'));
    return () => { cancelled = true; };
  }, []);

  const today = new Date();
  const dateStr = `${today.getFullYear()}/${today.getMonth() + 1}/${today.getDate()}`;
  const weekDays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
  const weekDay = weekDays[today.getDay()];
  const hour = today.getHours();
  const greeting = hour < 9 ? '早上好' : hour < 12 ? '上午好' : hour < 14 ? '中午好' : hour < 18 ? '下午好' : '晚上好';

  const dismissBanner = (permanent: boolean) => {
    setBannerDismissed(true);
    if (permanent) localStorage.setItem('upgrade_banner_dismissed', 'true');
  };

  const quickSidebarItems = [
    { name: '日程', path: '/schedule', icon: '📅' },
    { name: '我要休假', path: '/attendance/vacation', icon: '🏖️' },
    { name: '我要公出', path: '/attendance/out', icon: '🚶' },
    { name: '我要出差', path: '/attendance/travel', icon: '✈️' },
    { name: '我要调动', path: '/common/transfer', icon: '🔄' },
    { name: '人事申请', path: '/self-service/hr', sub: '（离职可查看交接事项）', icon: '📋' },
    { name: '我的工资', path: '/salary', icon: '💰' },
  ];

  const [quickActions, setQuickActions] = useState<QuickApp[]>([]);
  const [weather, setWeather] = useState<{ city: string; temperature: number; condition: string; icon: string; humidity: number; windLevel: number } | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    quickAppApi.list({ category: 'home-action' })
      .then(res => { if (!cancelled) setQuickActions(res.data || []); })
      .catch(() => setError('快捷操作加载失败'));
    return () => { cancelled = true; };
  }, []);

  function weatherIconToEmoji(icon: string | undefined): string {
    if (!icon) return '🌥️';
    const lower = icon.toLowerCase();
    const map: Record<string, string> = {
      '晴': '☀️', 'sunny': '☀️', 'd00': '☀️',
      '多云': '⛅', 'cloudy': '☁️', 'd01': '🌤️', 'd02': '⛅', 'd03': '☁️',
      '阴': '☁️', 'overcast': '☁️', 'd04': '☁️',
      '雨': '🌧️', 'rain': '🌧️', 'd07': '🌧️', 'd08': '🌧️', 'd09': '🌧️', 'd10': '🌧️',
      '雪': '❄️', 'snow': '❄️', 'd15': '❄️',
      '雾': '🌫️', 'fog': '🌫️', 'd18': '🌫️',
      '风': '💨', 'wind': '💨',
      '霾': '😷', 'haze': '😷',
      '沙尘': '💨', 'dust': '💨',
    };
    for (const [key, emoji] of Object.entries(map)) {
      if (lower.includes(key)) return emoji;
    }
    if (icon.length <= 4) return icon;
    return '🌥️';
  }

  useEffect(() => {
    let cancelled = false;
    setWeatherLoading(true);
    setWeatherError(false);
    homeApi.weather()
      .then(d => { if (!cancelled) { setWeather(d); setWeatherLoading(false); } })
      .catch(() => { if (!cancelled) { setWeatherError(true); setWeatherLoading(false); } });
    return () => { cancelled = true; };
  }, []);

  const visibleAnnouncements = announcements.slice(0, 4);
  const visibleLeaves = pendingLeaves.slice(0, 4);
  const visibleSchedules = schedules.slice(0, 4);

  return (
    <div className="home-page">
      {error && <div className="error-banner">{error}</div>}

      {/* Upgrade Announcement Banner */}
      {!bannerDismissed && (
        <div className="upgrade-banner">
          <div className="upgrade-banner-body">
            <div className="upgrade-banner-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#3370ff">
                <path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/>
              </svg>
            </div>
            <div className="upgrade-banner-content">
              <div className="upgrade-banner-title">升级公告</div>
              <div className="upgrade-banner-text">【CoreHR】将于5月15日22:00~次日07:00进行产品升级，届时CoreHR系统将暂停服务，请您提前安排好工作，感谢理解。</div>
              <div className="upgrade-banner-actions">
                <button className="upgrade-banner-btn primary" onClick={() => onNavigate('/announcements')}>查看升级内容</button>
                <button className="upgrade-banner-btn" onClick={() => dismissBanner(true)}>不再提示</button>
                <button className="upgrade-banner-btn" onClick={() => dismissBanner(false)}>我知道了</button>
              </div>
            </div>
          </div>
          <button className="upgrade-banner-close" onClick={() => dismissBanner(false)} title="关闭">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
          </button>
        </div>
      )}

      {/* Welcome Banner */}
      <div className="home-welcome-banner">
        <div className="welcome-left">
          <div className="welcome-avatar">{username?.[0] || 'A'}</div>
          <div>
            <div className="welcome-greeting">{greeting}，{username || 'admin'}</div>
            <div className="welcome-subtitle">今天是{dateStr} {weekDay}，祝你工作愉快！</div>
          </div>
        </div>
        <div className="welcome-right">
          <div className="welcome-clock">{currentTime || '00:00:00'}</div>
          <div className="welcome-date">{dateStr} {weekDay}</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="home-quick-actions">
        {quickActions.map(a => (
          <div key={a.name} className="quick-action-item" onClick={() => onNavigate(a.url)}>
            <div className="quick-action-icon" style={{ background: a.color + '18', color: a.color }}>{a.name[0]}</div>
            <span>{a.name}</span>
          </div>
        ))}
      </div>

      {/* Stats Row */}
      <div className="home-stats-row">
        <div className="home-stat-card">
          <div className="home-stat-icon" style={{ background: '#f0f4ff', color: 'var(--primary-color)' }}>👥</div>
          <div className="home-stat-body">
            <div className="home-stat-value">{dashboardStats?.employee?.total ?? '-'}</div>
            <div className="home-stat-label">总员工数</div>
          </div>
        </div>
        <div className="home-stat-card">
          <div className="home-stat-icon" style={{ background: '#f0fff4', color: 'var(--success)' }}>📊</div>
          <div className="home-stat-body">
            <div className="home-stat-value">{dashboardStats?.attendance?.rate != null ? `${dashboardStats.attendance.rate}%` : '-'}</div>
            <div className="home-stat-label">今日出勤率</div>
          </div>
        </div>
        <div className="home-stat-card">
          <div className="home-stat-icon" style={{ background: '#fff7e6', color: 'var(--warning)' }}>📋</div>
          <div className="home-stat-body">
            <div className="home-stat-value">{todoCount}</div>
            <div className="home-stat-label">待审批</div>
          </div>
        </div>
        <div className="home-stat-card">
          <div className="home-stat-icon" style={{ background: '#f5f0ff', color: '#722ed1' }}>🆕</div>
          <div className="home-stat-body">
            <div className="home-stat-value">{dashboardStats?.employee?.newThisMonth ?? '-'}</div>
            <div className="home-stat-label">本月新入职</div>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Announcements */}
          <div className="dashboard-card">
            <div className="widget-header">
              <span className="widget-title">📢 最新公告</span>
              <span style={{ fontSize: 12, color: 'var(--primary-color)', cursor: 'pointer' }} onClick={() => onNavigate('/announcements')}>查看更多</span>
            </div>
            {announcements.length === 0 ? (
              <div className="widget-empty"><p>暂无公告</p></div>
            ) : (
              <div>
                {visibleAnnouncements.map((a, i) => (
                  <div key={a.id} style={{
                    padding: '10px 0', borderBottom: i < visibleAnnouncements.length - 1 ? '1px solid var(--bg-hover)' : 'none',
                    cursor: 'pointer'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{
                        fontSize: 11, padding: '1px 6px', borderRadius: 3,
                        background: a.category === '公司公告' ? '#f0f4ff' : a.category === '系统通知' ? '#f0fff4' : '#fff7e6',
                        color: a.category === '公司公告' ? 'var(--primary-color)' : a.category === '系统通知' ? 'var(--success)' : 'var(--warning)'
                      }}>{a.category}</span>
                      <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', flex: 1 }}>{a.title}</span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {a.publisher} · {a.publishDate?.replace('T', ' ').substring(0, 16)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Weather / Date Widget */}
          <div className="dashboard-card weather-card">
            {weatherLoading ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, padding: '8px 0' }}>
                <div className="loading-spinner" style={{ width: 20, height: 20, border: '2px solid var(--border-color)', borderTopColor: 'var(--primary-color)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>加载天气...</span>
              </div>
            ) : weatherError || !weather ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, padding: '8px 0' }}>
                <span style={{ fontSize: 24 }}>🌥️</span>
                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>天气不可用</span>
              </div>
            ) : (
              <div className="weather-main">
                <span className="weather-icon" style={{ fontSize: 32 }}>{weatherIconToEmoji(weather.icon)}</span>
                <div>
                  <div className="weather-info">
                    <span className="weather-location">{weather.city}</span>
                    <span className="weather-temp">{weather.temperature}°</span>
                  </div>
                  <div className="weather-desc">{weather.condition} ｜ ≤{weather.windLevel}级 ｜ 湿度 {weather.humidity}%</div>
                </div>
              </div>
            )}
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>{dateStr}</div>
              <div className="weather-time">{currentTime || '00:00:00'}</div>
            </div>
          </div>

          {/* My Badges */}
          <div className="dashboard-card">
            <div className="widget-header">
              <span className="widget-title">🏅 我的勋章</span>
            </div>
            {medals.length === 0 ? (
              <div className="widget-empty"><p>暂无勋章</p></div>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {medals.map(m => (
                  <div key={m.id} style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    padding: '6px 10px', background: 'var(--bg-disabled)', borderRadius: 6,
                    fontSize: 12, color: 'var(--text-secondary)'
                  }}>
                    <span style={{ fontSize: 16 }}>{m.icon || '🏅'}</span>
                    <span style={{ fontWeight: 500 }}>{m.name}</span>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{m.level}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Quick Actions Panel */}
          <div className="dashboard-card">
            <div className="widget-header">
              <span className="widget-title">⚡ 快捷操作</span>
              <span style={{ fontSize: 12, color: 'var(--primary-color)', cursor: 'pointer' }} onClick={() => onNavigate('/self-service')}>更多</span>
            </div>
            <div className="quick-panel-grid">
              {quickSidebarItems.map(item => (
                <div key={item.name} className="quick-panel-item" onClick={() => onNavigate(item.path)}>
                  <span className="quick-panel-icon">{item.icon}</span>
                  <span className="quick-panel-name">{item.name}</span>
                  {item.sub && <span className="quick-panel-sub">{item.sub}</span>}
                </div>
              ))}
            </div>
          </div>

          {/* Pending Approvals */}
          <div className="dashboard-card">
            <div className="widget-header">
              <span className="widget-title">📋 我的待办</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="widget-badge" style={{ width: 'auto', padding: '0 8px', borderRadius: 10 }}>{pendingLeaves.length}</span>
                <span style={{ fontSize: 12, color: 'var(--primary-color)', cursor: 'pointer' }} onClick={() => onNavigate('/approval/todo')}>更多</span>
              </div>
            </div>
            {pendingLeaves.length === 0 ? (
              <div className="widget-empty"><p>暂无待审批事项</p></div>
            ) : (
              <div>
                {visibleLeaves.map((l, i) => (
                  <div key={l.id} style={{
                    display: 'flex', alignItems: 'center', padding: '10px 0',
                    borderBottom: i < visibleLeaves.length - 1 ? '1px solid var(--bg-hover)' : 'none',
                    cursor: 'pointer'
                  }}>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#f0f4ff', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, marginRight: 10, flexShrink: 0 }}>
                      {(l.realName || l.nickname || '员')[0]}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{l.realName || l.nickname} 的{l.leaveType}申请</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                        {l.startDate} ~ {l.endDate} · {l.days}天
                      </div>
                    </div>
                    <span style={{
                      padding: '2px 8px', borderRadius: 3, fontSize: 11,
                      background: '#fff7e6', color: 'var(--warning)'
                    }}>待审批</span>
                  </div>
                ))}
              </div>
            )}
            <a className="widget-link" onClick={() => onNavigate('/approval/todo')}>进入审批中心</a>
          </div>

          {/* My Attendance */}
          <div className="dashboard-card">
            <div className="widget-header">
              <span className="widget-title">🕐 我的考勤</span>
              <span style={{ fontSize: 12, color: 'var(--primary-color)', cursor: 'pointer' }} onClick={() => onNavigate('/attendance')}>更多</span>
            </div>
            {attendanceSummary ? (
              <>
                <div className="attendance-summary-grid">
                  <div className="attendance-stat">
                    <div className="attendance-stat-value" style={{ color: 'var(--success)' }}>{attendanceSummary.normal}</div>
                    <div className="attendance-stat-label">正常</div>
                  </div>
                  <div className="attendance-stat">
                    <div className="attendance-stat-value" style={{ color: 'var(--warning)' }}>{attendanceSummary.late}</div>
                    <div className="attendance-stat-label">迟到</div>
                  </div>
                  <div className="attendance-stat">
                    <div className="attendance-stat-value" style={{ color: '#f77234' }}>{attendanceSummary.early}</div>
                    <div className="attendance-stat-label">早退</div>
                  </div>
                  <div className="attendance-stat">
                    <div className="attendance-stat-value" style={{ color: 'var(--danger)' }}>{attendanceSummary.absent}</div>
                    <div className="attendance-stat-label">缺勤</div>
                  </div>
                </div>
                <div className="attendance-rate-bar">
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>出勤率</span>
                  <div className="attendance-rate-track">
                    <div className="attendance-rate-fill" style={{ width: `${Math.round((attendanceSummary.presentCount / Math.max(attendanceSummary.totalEmployees, 1)) * 100)}%` }} />
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--success)' }}>
                    {Math.round((attendanceSummary.presentCount / Math.max(attendanceSummary.totalEmployees, 1)) * 100)}%
                  </span>
                </div>
              </>
            ) : (
              <div className="widget-empty"><p>暂无考勤数据</p></div>
            )}
            <a className="widget-link" onClick={() => onNavigate('/attendance')}>查看考勤详情</a>
          </div>

          {/* Online Colleagues */}
          <div className="dashboard-card">
            <div className="widget-header">
              <span className="widget-title">🟢 在线同事</span>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>在线{onlineUsers.length}人</span>
            </div>
            {onlineUsers.length === 0 ? (
              <div className="widget-empty"><p>暂无在线同事</p></div>
            ) : (
              <>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {(showAllOnline ? onlineUsers : onlineUsers.slice(0, 50)).map((u, i) => (
                    <div key={u.name + '-' + i} style={{
                      display: 'flex', alignItems: 'center', gap: 6,
                      padding: '6px 10px', background: 'var(--bg-disabled)', borderRadius: 6,
                      fontSize: 12, color: 'var(--text-secondary)'
                    }}>
                      <div style={{
                        width: 24, height: 24, borderRadius: '50%',
                        background: ['var(--primary-color)', 'var(--success)', 'var(--warning)', '#722ed1', '#14c9c9', '#f77234', 'var(--danger)'][i % 7],
                        color: 'white', display: 'flex', alignItems: 'center',
                        justifyContent: 'center', fontSize: 11, fontWeight: 600
                      }}>{u.avatar}</div>
                      <span>{u.name}</span>
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--success)' }} />
                    </div>
                  ))}
                </div>
                {onlineUsers.length > 50 && (
                  <div style={{ textAlign: 'center', marginTop: 10 }}>
                    <button
                      onClick={() => setShowAllOnline(!showAllOnline)}
                      style={{
                        padding: '4px 16px', background: 'none', border: '1px solid var(--border-color)',
                        borderRadius: 4, fontSize: 12, color: 'var(--primary-color)', cursor: 'pointer'
                      }}
                    >
                      {showAllOnline ? '收起' : `显示更多 (${onlineUsers.length - 50}+)`}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

          {/* My Rewards */}
          <div className="dashboard-card">
            <div className="widget-header">
              <span className="widget-title">🎁 我的打赏</span>
            </div>
            <RewardsContent onNavigate={onNavigate} rewardLeaderboard={rewardLeaderboard} rewardRecords={rewardRecords} username={username} />
          </div>

          {/* Upcoming Schedules */}
          <div className="dashboard-card">
            <div className="widget-header">
              <span className="widget-title">📅 日程安排</span>
              <span style={{ fontSize: 12, color: 'var(--primary-color)', cursor: 'pointer' }} onClick={() => onNavigate('/schedules')}>查看更多</span>
            </div>
            {schedules.length === 0 ? (
              <div className="widget-empty"><p>暂无日程安排</p></div>
            ) : (
              <div>
                {visibleSchedules.map((s, i) => (
                  <div key={s.id} style={{
                    display: 'flex', alignItems: 'flex-start', padding: '10px 0', gap: 10,
                    borderBottom: i < visibleSchedules.length - 1 ? '1px solid var(--bg-hover)' : 'none'
                  }}>
                    <div style={{
                      minWidth: 40, height: 40, borderRadius: 8,
                      background: s.type === '会议' ? '#f0f4ff' : s.type === '出差' ? '#fff7e6' : '#f0fff4',
                      color: s.type === '会议' ? 'var(--primary-color)' : s.type === '出差' ? 'var(--warning)' : 'var(--success)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 11, fontWeight: 600, flexDirection: 'column'
                    }}>
                      <span style={{ fontSize: 14, fontWeight: 700 }}>{s.date?.split('-')[2] || '?'}</span>
                      <span style={{ fontSize: 9 }}>{s.date?.split('-')[1] ? `${s.date.split('-')[1]}月` : ''}</span>
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>{s.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                        {s.date?.substring(0, 10)} · {s.type || '日程'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Floating Quick Sidebar */}
      <div className={`quick-float-sidebar${quickSidebarOpen ? ' open' : ''}`}>
        <div className="qfs-toggle" onClick={() => setQuickSidebarOpen(!quickSidebarOpen)} title={quickSidebarOpen ? '收起' : '展开'}>
          <span className="qfs-toggle-text">快捷操作</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" style={{ transform: quickSidebarOpen ? 'none' : 'rotate(180deg)', transition: 'transform 0.2s' }}>
            <path d="M7 10l5 5 5-5z"/>
          </svg>
        </div>
        {quickSidebarOpen && (
          <ul className="qfs-list">
            {quickSidebarItems.map(item => (
              <li key={item.name} className="qfs-item" onClick={() => onNavigate(item.path)}>
                <span className="qfs-icon">{item.icon}</span>
                <div className="qfs-label">
                  <span>{item.name}</span>
                  {item.sub && <span className="qfs-sub">{item.sub}</span>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function RewardsContent({ onNavigate, rewardLeaderboard, rewardRecords, username }: { onNavigate: (path: string) => void; rewardLeaderboard: { name: string; avatar: string; amount: string }[]; rewardRecords: RewardRecord[]; username?: string }) {
  const [rewardTab, setRewardTab] = useState<'given' | 'received'>('given');

  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);
  const givenCount = rewardRecords.filter(r => username && r.fromEmployeeName === username).length;
  const receivedCount = rewardRecords.filter(r => username && r.toEmployeeName === username).length;

  return (
    <div>
      <div className="reward-tabs">
        <button
          className={`reward-tab ${rewardTab === 'given' ? 'active' : ''}`}
          onClick={() => setRewardTab('given')}
        >我打赏的 {givenCount}</button>
        <button
          className={`reward-tab ${rewardTab === 'received' ? 'active' : ''}`}
          onClick={() => setRewardTab('received')}
        >我收到的 {receivedCount}</button>
      </div>

      {rewardTab === 'given' ? (
        <div>
          <div style={{ textAlign: 'center', padding: '16px 0' }}>
            <button className="reward-btn" onClick={() => onNavigate('/reward/send')}>+ 打赏ta</button>
          </div>
          <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: 12 }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>打赏排行</div>
            {rewardLeaderboard.map((user, i) => (
              <div key={`${user.name}-${i}`} className="reward-user" style={{ marginBottom: i < rewardLeaderboard.length - 1 ? 8 : 0 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: i === 0 ? '#f77234' : 'var(--text-muted)', minWidth: 18 }}>
                  {i + 1}
                </span>
                <div className="reward-avatar" style={{ background: i === 0 ? '#f77234' : i === 1 ? 'var(--primary-color)' : 'var(--success)' }}>
                  {user.avatar}
                </div>
                <div style={{ flex: 1 }}>
                  <div className="reward-name">{user.name}</div>
                  <div className="reward-desc">累计收到打赏</div>
                </div>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#f77234' }}>{user.amount}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div>
          <div style={{ textAlign: 'center', padding: '24px 0' }}>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>
              谁跟你合作最愉快？发个红包鼓励一下ta吧
            </div>
            <button className="reward-send-btn" onClick={() => onNavigate('/reward/send')}>
              我也要发红包
            </button>
          </div>
          <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: 12 }}>
            <div className="reward-board-title">获赏公告板</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', padding: '12px 0' }}>
              暂无获赏记录
            </div>
            <div style={{ textAlign: 'center' }}>
              <button className="reward-try-btn" onClick={() => onNavigate('/reward/board')}>
                查看更多
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
