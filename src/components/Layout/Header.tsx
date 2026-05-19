import { useState, useEffect, useRef } from 'react';
import { useShortcut } from './ShortcutContext';
import { notificationApi, quickAppApi, type UserNotification, type QuickApp } from '../../api/client';
import './Layout.css';

interface ShortcutItem {
  name: string;
  url: string;
}

const SHORTCUT_PATH_MAP: Record<string, string> = {
  '动态': '/dynamic', '日程': '/schedule', '我的工资': '/salary',
  '我的审批': '/approval', '我的档案': '/profile', '我的假勤': '/attendance',
  '自助申请': '/self-service', '我的招聘': '/recruitment', '我的签署': '/sign',
  '我的融入计划': '/integration', '报表': '/reports',
  '我要调动': '/common/transfer', '我要休假': '/common/vacation',
  '我要出差': '/common/travel', '我要公出': '/common/out',
  '祝福管理': '/culture/blessing', '企业勋章管理': '/culture/medal',
  '打赏管理': '/culture/reward',
};

const SECTION_MAP: Record<string, string> = {
  '/dynamic': '员工自助', '/schedule': '员工自助', '/salary': '员工自助',
  '/approval': '员工自助', '/profile': '员工自助', '/attendance': '员工自助',
  '/self-service': '员工自助', '/recruitment': '员工自助', '/sign': '员工自助',
  '/common': '员工自助', '/integration': '员工自助', '/reports': '员工自助',
  '/culture': '文化激励', '/open': '开放应用连接', '/italent': '北森iTalent',
  '/org': '组织员工', '/log': '操作日志', '/admin': '企业设置',
};

const SEARCH_ITEMS = Object.entries(SHORTCUT_PATH_MAP).map(([name, path]) => ({ name, path }));

export default function Header({ currentPath, onNavigate, username }: { currentPath: string; onNavigate: (path: string) => void; username?: string }) {
  const [defaultShortcuts, setDefaultShortcuts] = useState<QuickApp[]>([]);

  useEffect(() => {
    quickAppApi.list({ category: 'shortcut' })
      .then(res => setDefaultShortcuts(res.data || []))
      .catch(() => setError('快捷应用加载失败'));
  }, []);

  const displayName = username?.includes('@') ? (username === '12345678_433025@qq.com' ? 'admin' : username.split('@')[0]) : (username || 'admin');
  const avatarLetter = displayName.charAt(0).toUpperCase();
  const section = Object.entries(SECTION_MAP).find(([key]) => currentPath.startsWith(key))?.[1] || '全部菜单';
  const headerTitle = section === '全部菜单' ? 'iTalent' : section;
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showSectionDropdown, setShowSectionDropdown] = useState(false);
  const [showNotify, setShowNotify] = useState(false);
  const [notifications, setNotifications] = useState<UserNotification[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const { openShortcutModal } = useShortcut();

  const searchResults = searchQuery.trim()
    ? SEARCH_ITEMS.filter(item => item.name.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 8)
    : [];

  const [shortcuts, setShortcuts] = useState<ShortcutItem[]>([]);

  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);
  useEffect(() => {
    const saved = localStorage.getItem('shortcuts');
    if (saved) {
      try {
        const names: string[] = JSON.parse(saved);
        const mapped = names.filter(n => SHORTCUT_PATH_MAP[n]).map(n => ({ name: n, url: SHORTCUT_PATH_MAP[n] }));
        if (mapped.length > 0) { setShortcuts(mapped); return; }
      } catch { /* ignore corrupted shortcuts */ }
    }
    setShortcuts(defaultShortcuts.map(a => ({ name: a.name, url: a.url })));
  }, [defaultShortcuts]);

  useEffect(() => {
    const handleStorage = () => {
      const saved = localStorage.getItem('shortcuts');
      if (saved) {
        try {
          const names: string[] = JSON.parse(saved);
          const mapped = names.filter(n => SHORTCUT_PATH_MAP[n]).map(n => ({ name: n, url: SHORTCUT_PATH_MAP[n] }));
          if (mapped.length > 0) { setShortcuts(mapped); return; }
        } catch { /* ignore corrupted shortcuts */ }
      }
      setShortcuts(defaultShortcuts.map(a => ({ name: a.name, url: a.url })));
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [defaultShortcuts]);

  useEffect(() => {
    notificationApi.list().then(res => setNotifications(res.data || [])).catch(() => setError('通知加载失败'));
  }, []);

  return (
    <div className="top-header">
      <div className="header-left">
        <div className="header-logo-area">
          <span className="header-logo-text" style={{
            fontSize: 16, fontWeight: 600, color: '#1d2129', letterSpacing: 0.5,
            marginRight: 16, display: 'flex', alignItems: 'center', gap: 6
          }}>
            <svg width="22" height="22" viewBox="0 0 36 36">
              <rect width="36" height="36" rx="6" fill="var(--primary-color)"/>
              <text x="18" y="24" textAnchor="middle" fill="white" fontSize="20" fontWeight="bold">i</text>
            </svg>
            {headerTitle}
          </span>
          <div className="quick-actions">
            <button className="section-btn" onClick={() => setShowSectionDropdown(!showSectionDropdown)}>
              {section === '全部菜单' && currentPath !== '/' ? section : section}
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M7 10l5 5 5-5z"/></svg>
            </button>
            <div className="quick-dropdown">
              <div className="quick-dropdown-header">
                <span>快捷操作</span>
                <button className="quick-settings-btn" onClick={(e) => {
                  e.stopPropagation();
                  openShortcutModal();
                }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="#86909c">
                    <path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 00.12-.61l-1.92-3.32a.488.488 0 00-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 00-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.07.62-.07.94s.02.64.07.94l-2.03 1.58a.49.49 0 00-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/>
                  </svg>
                </button>
              </div>
              {shortcuts.map(item => (
                <div key={item.name} className="quick-item" onClick={(e) => {
                  e.stopPropagation();
                  onNavigate(item.url);
                }}>
                  {item.name}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="header-center">
        <div className="header-search" ref={searchRef}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="#86909c">
            <path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
          </svg>
          <input
            type="text"
            placeholder="搜索菜单/同事"
            value={searchQuery}
            onChange={e => { setSearchQuery(e.target.value); setShowSearchResults(true); }}
            onFocus={() => setShowSearchResults(true)}
            onBlur={() => setTimeout(() => setShowSearchResults(false), 200)}
            onKeyDown={e => { if (e.key === 'Enter' && searchResults.length > 0) { onNavigate(searchResults[0].path); setSearchQuery(''); setShowSearchResults(false); } }}
          />
          <span style={{
            fontSize: 12, color: 'var(--text-muted)', marginLeft: 8, whiteSpace: 'nowrap',
            cursor: 'pointer', borderLeft: '1px solid var(--border-color)', paddingLeft: 8
          }}>搜索应聘者</span>
          {showSearchResults && searchResults.length > 0 && (
            <div style={{
              position: 'absolute', top: '100%', left: 0, right: 0, background: 'white',
              borderRadius: '0 0 8px 8px', boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
              zIndex: 200, border: '1px solid var(--border-color)', borderTop: 'none', overflow: 'hidden'
            }}>
              {searchResults.map(item => (
                <div key={item.path} style={{
                  padding: '8px 16px', fontSize: 13, cursor: 'pointer',
                  color: 'var(--text-secondary)', borderBottom: '1px solid var(--bg-hover)'
                }} onMouseDown={() => { onNavigate(item.path); setSearchQuery(''); setShowSearchResults(false); }}>
                  {item.name}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="header-icons">
          <div className="icon-badge-wrapper" onClick={() => setShowNotify(!showNotify)} role="button" aria-label="通知" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter') setShowNotify(!showNotify); }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="#4e5969"><path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/></svg>
            {notifications.filter(n => !n.read).length > 0 && (
              <span className="icon-badge">{notifications.filter(n => !n.read).length}</span>
            )}
            {showNotify && (
              <div className="dropdown-panel notify-panel" style={{ width: 320 }}>
                <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>通知</span>
                  <span style={{ fontSize: 12, color: 'var(--primary-color)', cursor: 'pointer', fontWeight: 400 }}
                    onClick={() => {
                      notifications.filter(n => !n.read).forEach(n => notificationApi.markRead(n.id).catch(() => setError('标记已读失败')));
                      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
                    }}>全部已读</span>
                </div>
                {notifications.map(n => (
                  <div key={n.id} onClick={() => {
                    notificationApi.markRead(n.id).catch(() => setError('标记已读失败'));
                    setNotifications(prev => prev.map(x => x.id === n.id ? { ...x, read: true } : x));
                  }} style={{
                    padding: '12px 16px', borderBottom: '1px solid var(--bg-hover)', cursor: 'pointer',
                    background: !n.read ? '#fafbfc' : 'white'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {!n.read && <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--danger)', flexShrink: 0 }} />}
                      <span style={{ fontSize: 13, fontWeight: !n.read ? 500 : 400 }}>{n.title}</span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4, marginLeft: 14 }}>{n.content}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2, marginLeft: 14 }}>{n.createdAt}</div>
                  </div>
                ))}
                <div style={{ padding: '10px 16px', display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                  <span style={{ color: 'var(--primary-color)', cursor: 'pointer' }} onClick={() => {
                    notifications.filter(n => !n.read).forEach(n => notificationApi.markRead(n.id).catch(() => setError('标记已读失败')));
                    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
                  }}>查看全部通知</span>
                  <span style={{ color: 'var(--text-muted)', cursor: 'pointer' }}
                    onClick={() => {
                      notifications.filter(n => !n.read).forEach(n => notificationApi.markRead(n.id).catch(() => setError('标记已读失败')));
                      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
                    }}>
                    全部已读
                  </span>
                </div>
              </div>
            )}
          </div>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="#4e5969" role="img" aria-label="消息"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="#4e5969" role="img" aria-label="帮助"><path d="M11 18h2v-2h-2v2zm1-16C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z"/></svg>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="#4e5969" role="img" aria-label="应用菜单"><path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z"/></svg>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="#4e5969" role="img" aria-label="任务"><path d="M19 3h-4.18C14.4 1.84 13.3 1 12 1S9.6 1.84 9.18 3H5C3.9 3 3 3.9 3 5v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm-2 14l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/></svg>
        </div>

        <div className="header-user" onClick={() => setShowUserMenu(!showUserMenu)}>
          <div className="user-avatar">{avatarLetter}</div>
          <span className="user-name">{displayName}</span>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="#86909c"><path d="M7 10l5 5 5-5z"/></svg>
          {showUserMenu && (
            <div className="dropdown-panel user-menu-panel">
              <div className="user-menu-header">
                <div className="user-avatar-large">{avatarLetter}</div>
                <div>
                  <div className="menu-user-name">{displayName}</div>
                  <div className="menu-user-email">{username || '12345678_433025@qq.com'}</div>
                </div>
              </div>
              <div className="user-menu-items">
                <div className="user-menu-item" onClick={() => { setShowUserMenu(false); onNavigate('/profile'); }}>个人设置</div>
                <div className="user-menu-item" onClick={() => { setShowUserMenu(false); onNavigate('/schedule'); }}>我的日程</div>
                <div className="user-menu-item" onClick={() => { setShowUserMenu(false); onNavigate('/approval'); }}>我的审批</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
