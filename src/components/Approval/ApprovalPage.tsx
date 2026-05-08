import './Approval.css';

interface ApprovalPageProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

const subTabs = [
  { name: '我的待办', path: '/approval/todo', count: 0 },
  { name: '我的申请', path: '/approval/apply', count: 0 },
  { name: '我的委托', path: '/approval/delegate', count: 0 },
  { name: '常用审批意见', path: '/approval/common' },
];

const statusTabs = ['待处理', '已处理', '已申请'];

export default function ApprovalPage({ currentPath, onNavigate }: ApprovalPageProps) {
  return (
    <div className="approval-page">
      <div className="approval-sidebar">
        <div className="approval-menu">
          {subTabs.map(tab => (
            <div
              key={tab.name}
              className={`approval-menu-item ${currentPath === tab.path ? 'active' : ''}`}
              onClick={() => onNavigate(tab.path)}
            >
              <span>{tab.name}</span>
              {tab.count !== undefined && tab.count > 0 && <span className="badge">{tab.count}</span>}
            </div>
          ))}
        </div>
      </div>
      <div className="approval-main">
        <div className="approval-toolbar">
          <div className="approval-tabs">
            {statusTabs.map(t => (
              <button key={t} className={`approval-tab ${t === '待处理' ? 'active' : ''}`}>
                {t}
              </button>
            ))}
          </div>
          <div className="approval-search">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#86909c">
              <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
            </svg>
            <input type="text" placeholder="搜索内容/发起人" />
            <button className="approval-center-btn">
              待办中心
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 3h-4.18C14.4 1.84 13.3 1 12 1S9.6 1.84 9.18 3H5C3.9 3 3 3.9 3 5v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm-2 14l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/>
              </svg>
            </button>
          </div>
        </div>
        <div className="approval-empty">
          <svg width="60" height="60" viewBox="0 0 120 120" fill="#e5e6eb">
            <rect width="120" height="120" rx="12"/>
            <rect x="40" y="35" width="40" height="4" rx="2" fill="#c9cdd4"/>
            <rect x="35" y="48" width="50" height="4" rx="2" fill="#c9cdd4"/>
            <rect x="38" y="61" width="44" height="4" rx="2" fill="#c9cdd4"/>
          </svg>
          <p className="empty-title">暂无新的待办</p>
          <p className="empty-desc">成功是清晨醒来，对自己的人生充满期待。</p>
        </div>
      </div>
    </div>
  );
}
