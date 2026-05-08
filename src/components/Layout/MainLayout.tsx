import { useState, type ReactNode } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import ShortcutModal from './ShortcutModal';
import { ShortcutContext } from './ShortcutContext';
import './Layout.css';

const tabs = ['导航台', '首页'];

interface MainLayoutProps {
  children: ReactNode;
  currentPath: string;
  onNavigate: (path: string) => void;
  username?: string;
}

export default function MainLayout({ children, currentPath, onNavigate, username }: MainLayoutProps) {
  const [activeTab, setActiveTab] = useState(0);
  const [showShortcutModal, setShowShortcutModal] = useState(false);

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
              {tabs.map((tab, i) => (
                <button
                  key={tab}
                  className={`content-tab ${i === activeTab ? 'active' : ''}`}
                  onClick={() => setActiveTab(i)}
                >
                  {tab}
                </button>
              ))}
            </div>
            <div className="content-area">
              {children}
            </div>

            <div className="float-btn" title="帮助">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="#3370ff">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-4h2v2h-2zm1.61-9.96c-2.06-.3-3.88.97-4.43 2.79-.18.58.26 1.17.87 1.17h.2c.41 0 .74-.29.88-.67.32-.89 1.27-1.5 2.3-1.28.95.2 1.65 1.13 1.57 2.1-.1 1.34-1.62 1.63-2.45 2.44 0 .01-.01.02-.01.03-.12.15-.19.33-.19.53 0 .42.34.76.76.76h.01c.83 0 1.51-.56 1.87-1.15.4-.65 1.18-.95 1.8-1.56 1.12-1.12 1.43-2.88.72-4.19-.77-1.44-2.37-2.29-3.97-1.97z"/>
              </svg>
            </div>
          </div>
        </div>
      </div>
      <ShortcutModal visible={showShortcutModal} onClose={() => setShowShortcutModal(false)} />
    </ShortcutContext.Provider>
  );
}
