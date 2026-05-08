import { useState } from 'react';
import './Layout.css';

interface MenuItem {
  name: string;
  path: string;
  children?: { name: string; path: string }[];
}

interface MenuCategory {
  name: string;
  icon: string;
  items: MenuItem[];
}

const menuData: MenuCategory[] = [
  {
    name: '员工自助',
    icon: '👤',
    items: [
      { name: '动态', path: '/dynamic' },
      { name: '日程', path: '/schedule' },
      { name: '我的工资', path: '/salary' },
      { name: '我的审批', path: '/approval', children: [
        { name: '我的待办', path: '/approval/todo' },
        { name: '我的申请', path: '/approval/apply' },
        { name: '我的委托', path: '/approval/delegate' },
        { name: '常用审批意见', path: '/approval/common' },
      ]},
      { name: '我的档案', path: '/profile' },
      { name: '我的假勤', path: '/attendance', children: [
        { name: '我的月报', path: '/attendance/monthly' },
        { name: '我的出勤', path: '/attendance/work' },
        { name: '我的休假', path: '/attendance/vacation' },
        { name: '我的加班', path: '/attendance/overtime' },
        { name: '我的出差', path: '/attendance/travel' },
        { name: '我的公出', path: '/attendance/out' },
      ]},
      { name: '自助申请', path: '/self-service', children: [
        { name: '人事申请（离职可查看交接事项）', path: '/self-service/hr' },
      ]},
      { name: '我的招聘', path: '/recruitment', children: [
        { name: '我提报的需求', path: '/recruitment/demand' },
        { name: '筛选简历', path: '/recruitment/resume' },
        { name: '我的面试', path: '/recruitment/interview' },
      ]},
      { name: '我的签署', path: '/sign' },
      { name: '常用功能', path: '/common', children: [
        { name: '我要调动', path: '/common/transfer' },
        { name: '我要休假', path: '/common/vacation' },
        { name: '我要出差', path: '/common/travel' },
        { name: '我要公出', path: '/common/out' },
      ]},
      { name: '我的融入计划', path: '/integration' },
      { name: '报表', path: '/reports', children: [
        { name: '订阅管理', path: '/reports/subscription' },
      ]},
    ],
  },
  {
    name: '文化激励',
    icon: '🏆',
    items: [
      { name: '祝福管理', path: '/culture/blessing' },
      { name: '企业勋章管理', path: '/culture/medal' },
      { name: '企业标签管理', path: '/culture/tag' },
      { name: '打赏管理', path: '/culture/reward' },
    ],
  },
  {
    name: '开放应用连接',
    icon: '🔗',
    items: [
      { name: '人员关系映射表', path: '/open/mapping' },
      { name: '开放应用帐号', path: '/open/account' },
      { name: '操作日志', path: '/open/log' },
    ],
  },
  {
    name: '北森iTalent',
    icon: '🏢',
    items: [
      { name: '应用设置', path: '/italent/settings' },
    ],
  },
  {
    name: '操作日志',
    icon: '📋',
    items: [
      { name: '数据变更日志', path: '/log/data' },
      { name: '签到日志', path: '/log/checkin' },
    ],
  },
  {
    name: '企业设置',
    icon: '⚙️',
    items: [
      { name: '管理后台首页', path: '/admin' },
      { name: '用户管理', path: '/admin/users' },
      { name: '权限管理', path: '/admin/permissions' },
      { name: '组织架构', path: '/admin/org' },
      { name: '数据导入', path: '/admin/import' },
      { name: '企业安全', path: '/admin/security' },
      { name: '日志审计', path: '/admin/audit' },
      { name: '许可管理', path: '/admin/license' },
      { name: '流程矩阵（新）', path: '/admin/flow-new' },
      { name: '流程矩阵', path: '/admin/flow' },
      { name: '语言与时区', path: '/admin/locale' },
      { name: '设置', path: '/admin/settings' },
    ],
  },
];

const badgeCounts: Record<string, number> = {
  '/approval/todo': 5,
  '/approval/delegate': 1,
  '/sign': 2,
  '/integration': 4,
};

export default function Sidebar({ currentPath, onNavigate }: { currentPath: string; onNavigate: (path: string) => void }) {
  const [expandedMenus, setExpandedMenus] = useState<Set<string>>(new Set(['员工自助']));
  const [searchQuery, setSearchQuery] = useState('');
  const [showAllMenu, setShowAllMenu] = useState(false);

  const toggleCategory = (name: string) => {
    setExpandedMenus(prev => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const isActive = (path: string) => currentPath.startsWith(path);

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo-mini">
          <svg width="28" height="28" viewBox="0 0 36 36">
            <rect width="36" height="36" rx="6" fill="#3370ff"/>
            <text x="18" y="24" textAnchor="middle" fill="white" fontSize="20" fontWeight="bold">i</text>
          </svg>
        </div>
        <button className="all-menu-btn" onClick={() => setShowAllMenu(!showAllMenu)}>
          全部菜单
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M7 10l5 5 5-5z"/></svg>
        </button>
      </div>

      <div className="sidebar-search">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="#86909c">
          <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
        </svg>
        <input
          type="text"
          placeholder="搜索菜单"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
        />
      </div>

      <nav className="sidebar-nav">
        {menuData.map(category => {
          const q = searchQuery.toLowerCase();
          const catItems = category.items.filter(item => {
            if (!q) return true;
            if (category.name.toLowerCase().includes(q)) return true;
            if (item.name.toLowerCase().includes(q)) return true;
            if (item.children?.some(c => c.name.toLowerCase().includes(q))) return true;
            return false;
          });
          if (catItems.length === 0) return null;

          const allExpanded = q && catItems.length > 0;

          return (
          <div key={category.name} className="nav-category">
            <div
              className="nav-category-title"
              onClick={() => toggleCategory(category.name)}
            >
              <span className="category-icon">{category.icon}</span>
              <span>{category.name}</span>
              <svg
                className={`category-arrow ${expandedMenus.has(category.name) || allExpanded ? 'open' : ''}`}
                width="12" height="12" viewBox="0 0 24 24" fill="currentColor"
              >
                <path d="M7 10l5 5 5-5z"/>
              </svg>
            </div>
            {(expandedMenus.has(category.name) || allExpanded) && (
              <div className="nav-items">
                {catItems.map(item => {
                  const highlight = q && item.name.toLowerCase().includes(q);
                  return (
                  <div key={item.name}>
                    <div
                      className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
                      onClick={() => {
                        if (!item.children) onNavigate(item.path);
                        else toggleCategory(item.name);
                      }}
                    >
                      <span style={highlight ? { color: '#3370ff', fontWeight: 500 } : undefined}>
                        {item.name}
                      </span>
                      {(badgeCounts[item.path] ?? 0) > 0 && (
                        <span style={{
                          marginLeft: 6, padding: '1px 6px', borderRadius: 8, fontSize: 11,
                          background: '#f53f3f', color: 'white', fontWeight: 500, lineHeight: '18px'
                        }}>{badgeCounts[item.path]}</span>
                      )}
                      {item.children && (
                        <svg
                          className={`item-arrow ${expandedMenus.has(item.name) || (q && item.children.some(c => c.name.toLowerCase().includes(q))) ? 'open' : ''}`}
                          width="10" height="10" viewBox="0 0 24 24" fill="currentColor"
                        >
                          <path d="M7 10l5 5 5-5z"/>
                        </svg>
                      )}
                    </div>
                    {item.children && (expandedMenus.has(item.name) || (q && item.children.some(c => c.name.toLowerCase().includes(q)))) && (
                      <div className="nav-subitems">
                        {item.children.filter(c => !q || c.name.toLowerCase().includes(q) || item.name.toLowerCase().includes(q) || category.name.toLowerCase().includes(q)).map(child => (
                          <div
                            key={child.name}
                            className={`nav-subitem ${isActive(child.path) ? 'active' : ''}`}
                            onClick={() => onNavigate(child.path)}
                            style={q && child.name.toLowerCase().includes(q) ? { color: '#3370ff', fontWeight: 500 } : undefined}
                          >
                            {child.name}
                            {(badgeCounts[child.path] ?? 0) > 0 && (
                              <span style={{
                                marginLeft: 6, padding: '1px 6px', borderRadius: 8, fontSize: 11,
                                background: '#f53f3f', color: 'white', fontWeight: 500, lineHeight: '18px'
                              }}>{badgeCounts[child.path]}</span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )})}
              </div>
            )}
          </div>
        )})}
      </nav>

      {showAllMenu && (
        <div style={{
          position: 'absolute', left: 240, top: 0, width: 420, maxHeight: 'calc(100vh - 60px)',
          background: 'white', borderRadius: '0 8px 8px 0', boxShadow: '8px 0 30px rgba(0,0,0,0.12)',
          zIndex: 100, overflow: 'hidden', display: 'flex', flexDirection: 'column'
        }}>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)', fontWeight: 600, fontSize: 14, color: '#1d2129' }}>
            全部菜单
          </div>
          <div style={{ flex: 1, overflow: 'auto', padding: 8, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
            {menuData.map(cat => (
              <div key={cat.name} style={{ padding: 8, breakInside: 'avoid' }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6, fontWeight: 500 }}>
                  {cat.icon} {cat.name}
                </div>
                {cat.items.map(item => (
                  <div key={item.name}>
                    <div
                      style={{
                        padding: '7px 12px', fontSize: 13, cursor: 'pointer', borderRadius: 4,
                        color: isActive(item.path) ? 'var(--primary-color)' : 'var(--text-secondary)',
                        background: isActive(item.path) ? 'var(--primary-light)' : 'transparent',
                        fontWeight: isActive(item.path) ? 500 : 400
                      }}
                      onClick={() => { onNavigate(item.path); setShowAllMenu(false); }}
                    >
                      {item.name}
                      {(badgeCounts[item.path] ?? 0) > 0 && (
                        <span style={{
                          marginLeft: 6, padding: '1px 6px', borderRadius: 8, fontSize: 11,
                          background: '#f53f3f', color: 'white', fontWeight: 500, lineHeight: '18px'
                        }}>{badgeCounts[item.path]}</span>
                      )}
                    </div>
                    {item.children?.map(child => (
                      <div
                        key={child.name}
                        style={{
                          padding: '5px 12px 5px 24px', fontSize: 12, cursor: 'pointer', borderRadius: 4,
                          color: isActive(child.path) ? 'var(--primary-color)' : 'var(--text-muted)',
                          background: isActive(child.path) ? 'var(--primary-light)' : 'transparent'
                        }}
                        onClick={() => { onNavigate(child.path); setShowAllMenu(false); }}
                      >
                        {child.name}
                        {(badgeCounts[child.path] ?? 0) > 0 && (
                          <span style={{
                            marginLeft: 6, padding: '1px 6px', borderRadius: 8, fontSize: 11,
                            background: '#f53f3f', color: 'white', fontWeight: 500, lineHeight: '18px'
                          }}>{badgeCounts[child.path]}</span>
                        )}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
