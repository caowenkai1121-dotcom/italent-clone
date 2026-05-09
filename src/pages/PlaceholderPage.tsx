import './Placeholder.css';

interface PlaceholderPageProps {
  title: string;
  icon?: string;
  onNavigate?: (path: string) => void;
}

export default function PlaceholderPage({ title, icon = '📄', onNavigate }: PlaceholderPageProps) {
  const quickLinks = [
    { label: '返回首页', icon: '🏠', path: '/' },
    { label: '我的审批', icon: '✅', path: '/approval' },
    { label: '我的考勤', icon: '📅', path: '/attendance' },
    { label: '我的档案', icon: '📁', path: '/profile' },
    { label: '我的工资', icon: '💰', path: '/salary' },
    { label: '自助申请', icon: '📝', path: '/self-service' },
  ];

  return (
    <div className="placeholder-page">
      <div className="placeholder-content">
        <span className="placeholder-icon">{icon}</span>
        <h2>{title}</h2>
        <p>该功能页面正在开发中...</p>
        <div className="placeholder-skeleton">
          <div className="skeleton-line w-80" />
          <div className="skeleton-line w-60" />
          <div className="skeleton-line w-90" />
          <div className="skeleton-line w-50" />
          <div className="skeleton-line w-70" />
        </div>
        <div style={{ marginTop: 32 }}>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>你可以前往以下页面：</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
            {quickLinks.map(link => (
              <a key={link.path} onClick={() => onNavigate?.(link.path)} style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '8px 16px', background: 'white', borderRadius: 20,
                border: '1px solid var(--border-color)', fontSize: 13,
                textDecoration: 'none', color: 'var(--text-secondary)',
                cursor: 'pointer', transition: 'all 0.2s'
              }} onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--primary-color)'; (e.currentTarget as HTMLElement).style.color = 'var(--primary-color)'; }}
                 onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-color)'; (e.currentTarget as HTMLElement).style.color = 'var(--text-secondary)'; }}>
                <span>{link.icon}</span>
                <span>{link.label}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
