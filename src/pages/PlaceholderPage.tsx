import { useState, useEffect } from 'react';
import { dashboardApi, moduleMetaApi, type DashboardStats } from '../api/client';
import './Placeholder.css';

interface PlaceholderPageProps {
  title: string;
  onNavigate?: (path: string) => void;
  currentPath?: string;
}

function getModuleInfoFromCache(title: string, cache: Record<string, { desc: string; icon: string }>) {
  if (cache[title]) return cache[title];
  for (const [key, val] of Object.entries(cache)) {
    if (title.includes(key) || key.includes(title)) return { ...val, desc: title + ' - 功能管理页面' };
  }
  return null;
}

// Map module titles to dashboard stat keys for relevant modules
function getModuleStats(stats: DashboardStats | null, title: string): { label: string; value: string }[] {
  if (!stats) return [];
  const s = stats;
  const mappings: Record<string, { label: string; value: string }[]> = {
    '人员信息': [
      { label: '在职员工', value: String(s.employee.active) },
      { label: '总人数', value: String(s.employee.total) },
    ],
    '组织管理': [
      { label: '部门总数', value: String(s.organization.departments) },
      { label: '岗位总数', value: String(s.organization.positions) },
    ],
    '合同协议': [
      { label: '合同总数', value: String(s.contract.total) },
      { label: '生效中', value: String(s.contract.active) },
      { label: '即将到期', value: String(s.contract.expiringSoon) },
    ],
    '考勤综合查询': [
      { label: '今日打卡', value: String(s.attendance.today) },
      { label: '出勤率', value: s.attendance.rate + '%' },
    ],
    '职责转交': [
      { label: '待审批', value: String(s.transfer.pending) },
    ],
    '人员子集': [
      { label: '子集数量', value: String(s.subsets.count) },
    ],
    '数据分析': [
      { label: '总人数', value: String(s.employee.total) },
      { label: '部门数', value: String(s.organization.departments) },
    ],
  };
  return mappings[title] || [];
}

export default function PlaceholderPage({ title, onNavigate }: PlaceholderPageProps) {
  const [moduleCache, setModuleCache] = useState<Record<string, { desc: string; icon: string }>>({});
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    moduleMetaApi.list().then(data => {
      const map: Record<string, { desc: string; icon: string }> = {};
      data.forEach(m => { map[m.title] = { desc: m.description, icon: m.icon }; });
      setModuleCache(map);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    dashboardApi.moduleStats().then(setStats).catch(() => {});
  }, [title]);

  const info = getModuleInfoFromCache(title, moduleCache);

  const moduleStats = getModuleStats(stats, title);

  const quickLinks = [
    { label: '返回首页', path: '/' },
    { label: '我的审批', path: '/approval' },
    { label: '我的考勤', path: '/attendance' },
    { label: '我的档案', path: '/profile' },
    { label: '自助申请', path: '/self-service' },
  ];

  return (
    <div className="placeholder-wrapper" style={{ padding: 24, backgroundColor: 'var(--bg-secondary)', minHeight: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontSize: 56, marginBottom: 20 }}>{info?.icon || '📦'}</div>
        <h2 style={{ fontSize: 20, fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 8px' }}>{title}</h2>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0, maxWidth: 500, textAlign: 'center' }}>
          {info?.desc || '模块开发中，敬请期待'}
        </p>
        {moduleStats.length > 0 && (
          <div style={{ marginTop: 20, display: 'flex', gap: 16 }}>
            {moduleStats.map(s => (
              <div key={s.label} style={{ textAlign: 'center', background: 'var(--bg-primary, white)', borderRadius: 8, padding: '12px 20px', border: '1px solid var(--border-color)', minWidth: 100 }}>
                <div style={{ fontSize: 20, fontWeight: 600, color: 'var(--primary-color)' }}>{s.value}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </div>
        )}
        <div style={{ marginTop: 24, padding: '16px 24px', background: 'var(--bg-primary, white)', borderRadius: 8, border: '1px solid var(--border-color)' }}>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '0 0 12px', textAlign: 'center' }}>你可以前往以下页面：</p>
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
                <span>{link.label}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
