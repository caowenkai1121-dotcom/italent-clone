import './Placeholder.css';

interface PlaceholderPageProps {
  title: string;
  icon?: string;
}

export default function PlaceholderPage({ title, icon = '📄' }: PlaceholderPageProps) {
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
      </div>
    </div>
  );
}
