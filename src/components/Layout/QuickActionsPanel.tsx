import { type ReactNode } from 'react';

interface QuickAction {
  label: string;
  icon: ReactNode;
  path: string;
}

const quickActions: QuickAction[] = [
  {
    label: '日程',
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="4" width="18" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5"/><path d="M16 2v4M8 2v4M3 10h18" fill="none" stroke="currentColor" strokeWidth="1.5"/></svg>,
    path: '/schedule',
  },
  {
    label: '我要休假',
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="1.5"/><path d="M12 6v6l4 2" fill="none" stroke="currentColor" strokeWidth="1.5"/></svg>,
    path: '/attendance/leave-apply',
  },
  {
    label: '我要公出',
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6 0h-4V4h4v2z" fill="none" stroke="currentColor" strokeWidth="1.5"/></svg>,
    path: '/self-service',
  },
  {
    label: '我要出差',
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="none" stroke="currentColor" strokeWidth="1.5"/></svg>,
    path: '/self-service',
  },
  {
    label: '我要调动',
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M16 17.01V10h-2v7.01h-3L15 21l4-3.99h-3zM9 3L5 6.99h3V14h2V6.99h3L9 3z" fill="none" stroke="currentColor" strokeWidth="1.5"/></svg>,
    path: '/org/transfer',
  },
  {
    label: '人事申请',
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="4" y="3" width="16" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5"/><path d="M8 7h8M8 11h8M8 15h5" fill="none" stroke="currentColor" strokeWidth="1.5"/></svg>,
    path: '/self-service',
  },
  {
    label: '我的工资',
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="1.5"/><text x="12" y="16" textAnchor="middle" fontSize="10" fill="currentColor" fontWeight="bold">¥</text></svg>,
    path: '/salary',
  },
];

interface QuickActionsPanelProps {
  onNavigate: (path: string) => void;
}

export default function QuickActionsPanel({ onNavigate }: QuickActionsPanelProps) {
  return (
    <div className="quick-actions-panel">
      <div className="quick-actions-header">
        <span className="quick-actions-title">快捷操作</span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" style={{ opacity: 0.5 }}>
          <path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6z"/>
        </svg>
      </div>
      <ul className="quick-actions-list">
        {quickActions.map(action => (
          <li key={action.label} className="quick-action-item" onClick={() => onNavigate(action.path)}>
            <span className="quick-action-icon">{action.icon}</span>
            <span className="quick-action-label">{action.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
