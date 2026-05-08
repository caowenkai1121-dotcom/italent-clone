import { useState, type ReactNode } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import ShortcutModal from './ShortcutModal';
import { ShortcutContext } from './ShortcutContext';
import './Layout.css';

const pageTitles: Record<string, { title: string; icon: string; parent?: string }> = {
  '/': { title: '首页', icon: '🏠' },
  '/dynamic': { title: '动态', icon: '📢', parent: '员工自助' },
  '/schedule': { title: '日程', icon: '📅', parent: '员工自助' },
  '/salary': { title: '我的工资', icon: '💰', parent: '员工自助' },
  '/approval': { title: '我的审批', icon: '✅', parent: '员工自助' },
  '/profile': { title: '我的档案', icon: '📁', parent: '员工自助' },
  '/attendance': { title: '我的假勤', icon: '🕐', parent: '员工自助' },
  '/self-service': { title: '自助申请', icon: '📝', parent: '员工自助' },
  '/recruitment': { title: '我的招聘', icon: '💼', parent: '员工自助' },
  '/sign': { title: '我的签署', icon: '✍️', parent: '员工自助' },
  '/common': { title: '常用功能', icon: '⭐', parent: '员工自助' },
  '/integration': { title: '我的融入计划', icon: '🎯', parent: '员工自助' },
  '/reports': { title: '报表', icon: '📊', parent: '员工自助' },
  '/culture': { title: '文化激励', icon: '🏆' },
  '/open': { title: '开放应用连接', icon: '🔗' },
  '/italent': { title: '北森iTalent', icon: '🏢' },
  '/log': { title: '操作日志', icon: '📋' },
  '/admin': { title: '企业设置', icon: '⚙️' },
};

function getPageInfo(path: string) {
  const direct = pageTitles[path];
  if (direct) return direct;
  for (const [key, info] of Object.entries(pageTitles)) {
    if (path.startsWith(key) && key !== '/') return { ...info, parent: info.parent };
  }
  return { title: '页面', icon: '📄' };
}

interface MainLayoutProps {
  children: ReactNode;
  currentPath: string;
  onNavigate: (path: string) => void;
  username?: string;
}

export default function MainLayout({ children, currentPath, onNavigate, username }: MainLayoutProps) {
  const [showShortcutModal, setShowShortcutModal] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const pageInfo = getPageInfo(currentPath);
  const isHome = currentPath === '/';

  return (
    <ShortcutContext.Provider value={{ openShortcutModal: () => setShowShortcutModal(true) }}>
      <div className="main-layout">
        <div className="layout-left">
          <Sidebar currentPath={currentPath} onNavigate={onNavigate} />
        </div>
        <div className="layout-right">
          <Header currentPath={currentPath} onNavigate={onNavigate} username={username} />
          <div className="layout-content">
            <div className="content-tabs">
              <button
                className={`content-tab ${isHome ? 'active' : ''}`}
                onClick={() => onNavigate('/')}
              >
                导航台
              </button>
              <button
                className={`content-tab ${!isHome ? 'active' : ''}`}
                onClick={() => onNavigate('/')}>
                {isHome ? '首页' : pageInfo.title}
              </button>
            </div>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '10px 0 4px',
              fontSize: 13, color: 'var(--text-muted)'
            }}>
              <span style={{ fontSize: 16 }}>{pageInfo.icon}</span>
              {pageInfo.parent && <><span>{pageInfo.parent}</span><span>/</span></>}
              <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{pageInfo.title}</span>
            </div>
            <div className="content-area">
              {children}
            </div>

            <div style={{
              textAlign: 'center', padding: '16px 0 8px', fontSize: 11,
              color: 'var(--text-muted)', borderTop: '1px solid var(--border-color)',
              marginTop: 'auto'
            }}>
              ©2002-2026 北京北森云计算股份有限公司版权所有 &nbsp;·&nbsp; 京ICP备05051632号-27
            </div>

            <div className="float-btn" title="帮助" onClick={() => setShowHelp(!showHelp)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="#3370ff">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-4h2v2h-2zm1.61-9.96c-2.06-.3-3.88.97-4.43 2.79-.18.58.26 1.17.87 1.17h.2c.41 0 .74-.29.88-.67.32-.89 1.27-1.5 2.3-1.28.95.2 1.65 1.13 1.57 2.1-.1 1.34-1.62 1.63-2.45 2.44 0 .01-.01.02-.01.03-.12.15-.19.33-.19.53 0 .42.34.76.76.76h.01c.83 0 1.51-.56 1.87-1.15.4-.65 1.18-.95 1.8-1.56 1.12-1.12 1.43-2.88.72-4.19-.77-1.44-2.37-2.29-3.97-1.97z"/>
              </svg>
            </div>
            {showHelp && (
              <div onClick={() => setShowHelp(false)} style={{
                position: 'fixed', inset: 0, zIndex: 3000,
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <div onClick={e => e.stopPropagation()} style={{
                  background: 'white', borderRadius: 12, padding: 28, width: 420,
                  boxShadow: '0 8px 40px rgba(0,0,0,0.16)'
                }}>
                  <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>帮助中心</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
                    {[
                      { q: '如何提交请假申请？', a: '通过"自助申请"或"常用功能"页面提交。' },
                      { q: '如何查看工资单？', a: '在"我的工资"页面选择年份查看。' },
                      { q: '如何设置快捷操作？', a: '点击顶部导航栏设置图标进行配置。' },
                    ].map(item => (
                      <div key={item.q} style={{ padding: '8px 12px', background: '#fafbfc', borderRadius: 6 }}>
                        <div style={{ fontWeight: 500, marginBottom: 4 }}>{item.q}</div>
                        <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>{item.a}</div>
                      </div>
                    ))}
                  </div>
                  <button onClick={() => setShowHelp(false)} style={{
                    marginTop: 16, padding: '8px 20px', background: 'var(--primary-color)', color: 'white',
                    border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer', width: '100%'
                  }}>关闭</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <ShortcutModal visible={showShortcutModal} onClose={() => setShowShortcutModal(false)} />
    </ShortcutContext.Provider>
  );
}
