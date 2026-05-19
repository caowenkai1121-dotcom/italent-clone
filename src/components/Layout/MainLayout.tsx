import { useState, useEffect, type ReactNode } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import ShortcutModal from './ShortcutModal';
import QuickActionsPanel from './QuickActionsPanel';
import { ShortcutContext } from './ShortcutContext';
import { leaveApi, quickAppApi, type LeaveRecord, type QuickApp } from '../../api/client';
import HomePage from '../Home/HomePage';
import './Layout.css';

const pageTitles: Record<string, { title: string; parent?: string }> = {
  '/': { title: '首页' },
  '/dynamic': { title: '动态', parent: '员工自助' },
  '/schedule': { title: '日程', parent: '员工自助' },
  '/salary': { title: '我的工资', parent: '员工自助' },
  '/approval': { title: '我的审批', parent: '员工自助' },
  '/profile': { title: '我的档案', parent: '员工自助' },
  '/attendance': { title: '我的假勤', parent: '员工自助' },
  '/self-service': { title: '自助申请', parent: '员工自助' },
  '/self-service/profile': { title: '我的档案', parent: '员工自助' },
  '/self-service/feed': { title: '动态', parent: '员工自助' },
  '/recruitment': { title: '我的招聘', parent: '员工自助' },
  '/sign': { title: '我的签署', parent: '员工自助' },
  '/common': { title: '常用功能', parent: '员工自助' },
  '/integration': { title: '我的融入计划', parent: '员工自助' },
  '/reports': { title: '报表', parent: '员工自助' },
  '/culture': { title: '文化激励' },
  '/open': { title: '开放应用连接' },
  '/italent': { title: '北森iTalent' },
  '/log': { title: '操作日志' },
  '/settings': { title: '系统设置', parent: '企业设置' },
  '/admin': { title: '企业设置' },
  // 组织员工
  '/org/employees': { title: '人员', parent: '组织员工' },
  '/org/employee': { title: '人员', parent: '组织员工' },
  '/org/employment': { title: '任职管理', parent: '组织员工' },
  '/org/onboarding': { title: '录用入职', parent: '组织员工' },
  '/org/position': { title: '职务体系', parent: '组织员工' },
  '/org/contract': { title: '合同协议', parent: '组织员工' },
  '/org/contracts': { title: '合同协议', parent: '组织员工' },
  '/org/subset': { title: '人员子集', parent: '组织员工' },
  '/org/org-mgmt': { title: '组织管理', parent: '组织员工' },
  '/org/org-management': { title: '组织管理', parent: '组织员工' },
  '/org/management': { title: '组织管理', parent: '组织员工' },
  '/org/job-system': { title: '职务体系', parent: '组织员工' },
  '/org/headcount': { title: '编制管理', parent: '组织员工' },
  '/org/org-chart': { title: '组织架构图', parent: '组织员工' },
  '/org/chart': { title: '组织架构图', parent: '组织员工' },
  '/org/transfer': { title: '职责转交', parent: '组织员工' },
  '/org/responsibility-transfer': { title: '职责转交', parent: '组织员工' },
  '/org/analytics': { title: '数据分析', parent: '组织员工' },
  '/org/settings': { title: '设置', parent: '组织员工' },
  // 假勤管理
  '/attman/query': { title: '考勤综合查询', parent: '假勤管理' },
  '/attman/profile': { title: '考勤档案', parent: '假勤管理' },
  '/attman/schedule': { title: '排班管理', parent: '假勤管理' },
  '/attman/schedule/group': { title: '排班组管理', parent: '假勤管理' },
  '/attman/schedule/swap': { title: '换班申请', parent: '假勤管理' },
  '/attman/leave': { title: '假期管理', parent: '假勤管理' },
  '/attman/leave/balance': { title: '假期余额', parent: '假勤管理' },
  '/attman/employee': { title: '员工考勤', parent: '假勤管理' },
  '/attman/employee/active': { title: '活跃员工', parent: '假勤管理' },
  '/attman/mgmt': { title: '考勤管理', parent: '假勤管理' },
  '/attman/mgmt/records': { title: '考勤记录', parent: '假勤管理' },
  '/attman/mgmt/out': { title: '外出管理', parent: '假勤管理' },
  '/attman/mgmt/daily': { title: '考勤日报', parent: '假勤管理' },
  '/attman/mgmt/monthly': { title: '考勤月报', parent: '假勤管理' },
  '/attman/mgmt/work-hours': { title: '工时管理', parent: '假勤管理' },
  '/attman/apply': { title: '考勤申请', parent: '假勤管理' },
  '/attman/apply/vacation': { title: '休假申请', parent: '假勤管理' },
  '/attman/apply/overtime': { title: '加班申请', parent: '假勤管理' },
  '/attman/apply/business-trip': { title: '出差申请', parent: '假勤管理' },
  '/attman/apply/outing': { title: '公出申请', parent: '假勤管理' },
  '/attman/apply/support': { title: '支援申请', parent: '假勤管理' },
  '/attman/clock': { title: '打卡数据', parent: '假勤管理' },
  '/attman/analytics': { title: '数据分析', parent: '假勤管理' },
  '/attman/analytics/dashboard': { title: '考勤仪表盘', parent: '假勤管理' },
  '/attman/settings': { title: '设置', parent: '假勤管理' },
};

function getPageInfo(path: string, pageTitle?: string) {
  const direct = pageTitles[path];
  if (direct) return direct;
  if (path.startsWith('/org/employee/')) return { title: '人员详情', parent: '组织员工' };
  for (const [key, info] of Object.entries(pageTitles)) {
    if (path.startsWith(key) && key !== '/') return { ...info, parent: info.parent };
  }
  if (pageTitle && pageTitle !== '首页') return { title: pageTitle };
  return { title: '页面' };
}

interface MainLayoutProps {
  children: ReactNode;
  currentPath: string;
  onNavigate: (path: string) => void;
  username?: string;
  pageTitle?: string;
}

export default function MainLayout({ children, currentPath, onNavigate, username, pageTitle }: MainLayoutProps) {
  const [showShortcutModal, setShowShortcutModal] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const pageInfo = getPageInfo(currentPath, pageTitle);
  const activeModule = pageInfo.parent;
  const isHome = currentPath === '/';

  return (
    <ShortcutContext.Provider value={{ openShortcutModal: () => setShowShortcutModal(true) }}>
      <div className="main-layout">
        {/* Hamburger menu toggle - visible on tablet/mobile */}
        <button
          className="mobile-menu-toggle"
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          aria-label={sidebarCollapsed ? '展开菜单' : '收起菜单'}
          style={{ position: 'fixed', top: 8, left: 8, zIndex: 200 }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            {sidebarCollapsed ? (
              <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/>
            ) : (
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            )}
          </svg>
        </button>

        {/* Sidebar mobile overlay */}
        {!sidebarCollapsed && (
          <div className="sidebar-mobile-overlay" onClick={() => setSidebarCollapsed(true)} />
        )}

        <div className={`layout-left${sidebarCollapsed ? ' collapsed' : ''}`}>
          <Sidebar currentPath={currentPath} onNavigate={onNavigate} activeModule={activeModule} />
        </div>
        {isHome && (
          <QuickActionsPanel onNavigate={onNavigate} />
        )}
        <div className="layout-right">
          <Header currentPath={currentPath} onNavigate={onNavigate} username={username} />
          <div className="layout-content">
            <div className="content-area" style={isHome ? { padding: '16px 20px' } : undefined}>
              {isHome ? <HomeContent tab="nav" onNavigate={onNavigate} username={username!} /> : children}
            </div>
          </div>
        </div>
      </div>
      <ShortcutModal visible={showShortcutModal} onClose={() => setShowShortcutModal(false)} />
    </ShortcutContext.Provider>
  );
}

function HomeContent({ tab, onNavigate, username }: { tab: 'nav' | 'home'; onNavigate: (path: string) => void; username: string }) {
  if (tab === 'home') {
    return <HomePage onNavigate={onNavigate} username={username} />;
  }
  return <HomeNavigator onNavigate={onNavigate} username={username} />;
}

function AppIcon({ name, color }: { name: string; color: string }) {
  const icons: Record<string, ReactNode> = {
    '组织员工': <svg width="22" height="22" viewBox="0 0 24 24" fill={color}><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>,
    '干部管理2.0': <svg width="22" height="22" viewBox="0 0 24 24" fill={color}><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>,
    '薪酬社保': <svg width="22" height="22" viewBox="0 0 24 24" fill={color}><rect x="2" y="5" width="20" height="14" rx="2"/><rect x="4" y="9" width="16" height="6" rx="1" fill="white"/><text x="12" y="14" textAnchor="middle" fontSize="7" fill={color} fontWeight="bold">¥</text></svg>,
    '预算成本': <svg width="22" height="22" viewBox="0 0 24 24" fill={color}><path d="M5 9.2h3V19H5V9.2zM10.6 5h2.8v14h-2.8V5zm5.6 8H19v6h-2.8v-6z"/></svg>,
    '假勤管理': <svg width="22" height="22" viewBox="0 0 24 24" fill={color}><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>,
    '知识库': <svg width="22" height="22" viewBox="0 0 24 24" fill={color}><path d="M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-1 9H9V9h10v2zm-4 4H9v-2h6v2zm4-8H9V5h10v2z"/></svg>,
    '招聘管理系统': <svg width="22" height="22" viewBox="0 0 24 24" fill={color}><path d="M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6 0h-4V4h4v2z"/></svg>,
    '校招管理系统': <svg width="22" height="22" viewBox="0 0 24 24" fill={color}><path d="M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3L1 9l11 6 9-4.91V17h2V9L12 3z"/></svg>,
    '面试运营系统': <svg width="22" height="22" viewBox="0 0 24 24" fill={color}><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/></svg>,
    '审批中心': <svg width="22" height="22" viewBox="0 0 24 24" fill={color}><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>,
    '文化激励': <svg width="22" height="22" viewBox="0 0 24 24" fill={color}><path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V19H7v2h10v-2h-4v-3.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z"/></svg>,
    '动态': <svg width="22" height="22" viewBox="0 0 24 24" fill={color}><path d="M18 8h-2V5h2v3zm0 5h-2v-3h2v3zm0 5h-2v-3h2v3zm-6-5h-2V5h2v8zm0 5h-2v-3h2v3zM6 8H4V5h2v3zm0 5H4v-3h2v3zm0 5H4v-3h2v3z"/><rect x="2" y="2" width="20" height="20" rx="2" fill="none" stroke={color} strokeWidth="1.5"/></svg>,
    '日程': <svg width="22" height="22" viewBox="0 0 24 24" fill={color}><rect x="3" y="4" width="18" height="18" rx="2" fill="none" stroke={color} strokeWidth="1.5"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>,
    '我的工资': <svg width="22" height="22" viewBox="0 0 24 24" fill={color}><circle cx="12" cy="12" r="10" fill="none" stroke={color} strokeWidth="1.5"/><text x="12" y="16" textAnchor="middle" fontSize="10" fill={color} fontWeight="bold">¥</text></svg>,
    '我的审批': <svg width="22" height="22" viewBox="0 0 24 24" fill={color}><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke={color} strokeWidth="1.5"/><path d="M7 11l3 3 7-7" fill="none" stroke={color} strokeWidth="1.5"/></svg>,
    '我的档案': <svg width="22" height="22" viewBox="0 0 24 24" fill={color}><path d="M6 2h12a2 2 0 012 2v16a2 2 0 01-2 2H6a2 2 0 01-2-2V4a2 2 0 012-2zm0 2v16h12V4H6zm2 4h8v-1H8v1zm0 3h8v-1H8v1zm0 3h5v-1H8v1z"/></svg>,
    '我的假勤': <svg width="22" height="22" viewBox="0 0 24 24" fill={color}><circle cx="12" cy="12" r="10" fill="none" stroke={color} strokeWidth="1.5"/><path d="M12 6v6l4 2" fill="none" stroke={color} strokeWidth="1.5"/></svg>,
    '自助申请': <svg width="22" height="22" viewBox="0 0 24 24" fill={color}><rect x="4" y="3" width="16" height="18" rx="2" fill="none" stroke={color} strokeWidth="1.5"/><path d="M8 7h8M8 11h8M8 15h5" fill="none" stroke={color} strokeWidth="1.5"/></svg>,
    '我的招聘': <svg width="22" height="22" viewBox="0 0 24 24" fill={color}><circle cx="12" cy="8" r="4" fill="none" stroke={color} strokeWidth="1.5"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" fill="none" stroke={color} strokeWidth="1.5"/></svg>,
    '我的签署': <svg width="22" height="22" viewBox="0 0 24 24" fill={color}><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>,
    '常用功能': <svg width="22" height="22" viewBox="0 0 24 24" fill={color}><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>,
    '我的融入计划': <svg width="22" height="22" viewBox="0 0 24 24" fill={color}><circle cx="12" cy="12" r="10" fill="none" stroke={color} strokeWidth="1.5"/><circle cx="12" cy="12" r="4" fill="none" stroke={color} strokeWidth="1.5"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/></svg>,
    '报表': <svg width="22" height="22" viewBox="0 0 24 24" fill={color}><rect x="3" y="3" width="18" height="18" rx="2" fill="none" stroke={color} strokeWidth="1.5"/><path d="M7 16l4-4 3 3 4-6" fill="none" stroke={color} strokeWidth="1.5"/></svg>,
  };
  return icons[name] || <svg width="22" height="22" viewBox="0 0 24 24" fill={color}><rect x="4" y="2" width="16" height="20" rx="2" fill="none" stroke={color} strokeWidth="1.5"/><path d="M8 7h8M8 11h8M8 15h5"/></svg>;
}

function fmtTime(raw: string | undefined): string {
  if (!raw) return '-';
  try {
    const d = new Date(raw);
    if (isNaN(d.getTime())) return raw.slice(0, 10);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  } catch { return raw.slice(0, 10); }
}

function HomeNavigator({ onNavigate }: { onNavigate: (path: string) => void; username: string }) {
  const [homeTab, setHomeTab] = useState<'nav' | 'home'>('nav');
  const [activeTodoTab, setActiveTodoTab] = useState<string>('pending');
  const [todoSearch, setTodoSearch] = useState('');
  const [todoData, setTodoData] = useState<Array<{ id: number; title: string; applicant: string; type: string; time: string; status: string }>>([]);

  useEffect(() => {
    let cancelled = false;
    leaveApi.list({ page: '1', pageSize: '20' }).then(res => {
      if (cancelled) return;
      const items = (res.data || []).map((l: LeaveRecord) => ({
        id: l.id,
        title: `${l.realName || l.nickname || '员工'} 的${l.leaveType}申请`,
        applicant: l.realName || l.nickname || '',
        type: '请假审批',
        time: fmtTime(l.createdAt || l.startDate),
        status: l.status === '已通过' ? 'done' : l.status === '已拒绝' ? 'done' : l.status === '待审批' ? 'pending' : 'applied',
      }));
      setTodoData(items);
    }).catch(() => {});
    return () => { cancelled = true; };
  }, []);

  const pathMap: Record<string, string> = {
    '动态': '/dynamic', '日程': '/schedule', '我的工资': '/salary',
    '我的审批': '/approval', '我的档案': '/profile', '我的假勤': '/attendance',
    '自助申请': '/self-service', '我的招聘': '/recruitment', '我的签署': '/sign',
    '常用功能': '/common', '我的融入计划': '/integration', '报表': '/reports',
    '组织员工': '/org/employee', '干部管理2.0': '/cadre/profile',
    '薪酬社保': '/payroll/profile', '预算成本': '/budget/mgmt',
    '假勤管理': '/attman/query', '知识库': '/kb/mgmt',
    '招聘管理系统': '/recruit/home', '校招管理系统': '/campus/home',
    '面试运营系统': '/ivo/standard', '审批中心': '/approval-center/monitor',
    '动态管理': '/feed/channel', '文化激励': '/culture/blessing',
  };

  const [myApps, setMyApps] = useState<QuickApp[]>([]);
  const [employeeApps, setEmployeeApps] = useState<QuickApp[]>([]);

  useEffect(() => {
    quickAppApi.list({ category: 'my' }).then(res => setMyApps(res.data || [])).catch(() => {});
    quickAppApi.list({ category: 'employee' }).then(res => setEmployeeApps(res.data || [])).catch(() => {});
  }, []);

  const tabLabels: Record<string, string> = { pending: '待处理', done: '已处理', applied: '已申请' };
  const filteredTodos = todoData
    .filter(t => t.status === activeTodoTab)
    .filter(t => !todoSearch || t.title.toLowerCase().includes(todoSearch.toLowerCase()));

  if (homeTab === 'home') {
    return <HomePage onNavigate={onNavigate} username={username} />;
  }

  return (
    <div style={{ maxWidth: 900 }}>
      {/* Home nav tabs */}
      <div className="home-nav-tabs">
        {[
          { key: 'nav' as const, label: '导航台' },
          { key: 'home' as const, label: '首页' },
        ].map(t => (
          <button
            key={t.key}
            className={`home-nav-tab${homeTab === t.key ? ' active' : ''}`}
            onClick={() => setHomeTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 我的应用 */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>我的应用</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#86909c"><path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 00.12-.61l-1.92-3.32a.488.488 0 00-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 00-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.07.62-.07.94s.02.64.07.94l-2.03 1.58a.49.49 0 00-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>
            设置
          </span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 10 }}>
          {[...myApps].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)).map(app => (
            <div key={app.name + (app.url || app.name)} onClick={() => onNavigate(app.url || pathMap[app.name] || '/')} className="home-app-card">
              <div style={{ marginBottom: 6 }}><AppIcon name={app.name} color={app.color} /></div>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)', textAlign: 'center' }}>{app.name}</span>
            </div>
          ))}
          <div className="home-app-card" style={{ opacity: 0.7 }}>
            <div style={{ marginBottom: 6 }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="#86909c">
                <circle cx="6" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="18" cy="12" r="2"/>
              </svg>
            </div>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' }}>更多</span>
          </div>
        </div>
      </div>

      {/* 员工自助 */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>员工自助</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#86909c"><path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 00.12-.61l-1.92-3.32a.488.488 0 00-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 00-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.07.62-.07.94s.02.64.07.94l-2.03 1.58a.49.49 0 00-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>
            设置
          </span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 10 }}>
          {[...employeeApps].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)).map(app => (
            <div key={app.name} onClick={() => onNavigate(app.url || pathMap[app.name] || '/')} className="home-app-card">
              <div style={{ marginBottom: 6 }}><AppIcon name={app.name} color={app.color} /></div>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)', textAlign: 'center' }}>{app.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Todo */}
      <div style={{
        marginTop: 20, background: 'white', borderRadius: 8, border: '1px solid var(--border-color)', overflow: 'hidden'
      }}>
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)' }}>
          {(['pending', 'done', 'applied'] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTodoTab(tab)} style={{
              padding: '10px 20px', background: 'none', border: 'none', fontSize: 13,
              cursor: 'pointer', color: activeTodoTab === tab ? 'var(--primary-color)' : 'var(--text-secondary)',
              borderBottom: activeTodoTab === tab ? '2px solid var(--primary-color)' : '2px solid transparent',
              fontWeight: activeTodoTab === tab ? 500 : 400
            }}>{tabLabels[tab]}</button>
          ))}
        </div>
        <div style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid var(--bg-hover)' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="#86909c"><path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>
          <input type="text" placeholder="搜索内容/发起人" value={todoSearch} onChange={e => setTodoSearch(e.target.value)} style={{
            border: 'none', background: 'none', fontSize: 13, flex: 1, outline: 'none'
          }} />
          <svg width="16" height="16" viewBox="0 0 24 24" fill="#86909c" style={{ cursor: 'pointer' }}>
            <path d="M10 18h4v-2h-4v2zM3 6v2h18V6H3zm3 7h12v-2H6v2z"/>
          </svg>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="#86909c" style={{ cursor: 'pointer' }}>
            <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>
          </svg>
          <button onClick={() => onNavigate('/approval/todo')} style={{
            display: 'flex', alignItems: 'center', gap: 4, padding: '6px 14px',
            background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 12, cursor: 'pointer'
          }}>
            待办中心
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3h-4.18C14.4 1.84 13.3 1 12 1S9.6 1.84 9.18 3H5C3.9 3 3 3.9 3 5v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm-2 14l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/></svg>
          </button>
        </div>
        {filteredTodos.length === 0 ? (
          <div style={{ padding: '40px 16px', textAlign: 'center' }}>
            <svg width="60" height="60" viewBox="0 0 120 120" fill="#e5e6eb">
              <rect width="120" height="120" rx="12"/>
              <rect x="40" y="35" width="40" height="4" rx="2" fill="#c9cdd4"/>
              <rect x="35" y="48" width="50" height="4" rx="2" fill="#c9cdd4"/>
              <rect x="38" y="61" width="44" height="4" rx="2" fill="#c9cdd4"/>
            </svg>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 12, marginBottom: 4 }}>暂无新的待办</p>
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>等苦尽甘来的那一天，山河星月都做贺礼。</p>
          </div>
        ) : (
          <div style={{ padding: '0 16px' }}>
            {filteredTodos.map(todo => (
              <div key={todo.id} style={{
                display: 'flex', alignItems: 'center', padding: '14px 0', fontSize: 13,
                borderBottom: '1px solid var(--bg-hover)', cursor: 'pointer'
              }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#f0f4ff', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, marginRight: 12, flexShrink: 0 }}>
                  {todo.applicant[0]}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 500 }}>{todo.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{todo.type} · {todo.applicant}</div>
                </div>
                <div style={{ textAlign: 'right', color: 'var(--text-muted)', fontSize: 12 }}>
                  <div>{todo.time.split(' ')[0]}</div>
                  <div style={{ marginTop: 2 }}>{todo.time.split(' ')[1]}</div>
                </div>
              </div>
            ))}
            <div style={{ padding: '12px 0', fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' }}>
              共 {filteredTodos.length} 条记录
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
