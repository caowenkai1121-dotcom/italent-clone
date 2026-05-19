interface SubNavProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

interface SubNavSection {
  title: string;
  items: { label: string; path: string }[];
}

const ORG_SUBNAV: SubNavSection[] = [
  {
    title: '人员信息',
    items: [
      { label: '人员', path: '/org/employee' },
      { label: '全部人员', path: '/org/employee' },
      { label: '外部人员', path: '/org/employee?type=external' },
      { label: '黑名单管理', path: '/org/employee?type=blacklist' },
      { label: '员工信息审批', path: '/org/employee?type=approval' },
    ],
  },
  {
    title: '录用入职',
    items: [
      { label: '录用入职', path: '/org/onboarding' },
    ],
  },
  {
    title: '任职管理',
    items: [
      { label: '任职管理', path: '/org/employment' },
    ],
  },
  {
    title: '合同协议',
    items: [
      { label: '合同协议', path: '/org/contract' },
    ],
  },
  {
    title: '人员子集',
    items: [
      { label: '人员子集', path: '/org/subset' },
    ],
  },
  {
    title: '组织管理',
    items: [
      { label: '组织管理', path: '/org/org-management' },
    ],
  },
  {
    title: '职务体系',
    items: [
      { label: '职务体系', path: '/org/position' },
    ],
  },
  {
    title: '编制管理',
    items: [
      { label: '编制管理', path: '/org/headcount' },
    ],
  },
  {
    title: '职责转交',
    items: [
      { label: '职责转交', path: '/org/transfer' },
    ],
  },
  {
    title: '数据分析',
    items: [
      { label: '数据分析', path: '/org/analytics' },
    ],
  },
  {
    title: '设置',
    items: [
      { label: '设置', path: '/org/settings' },
    ],
  },
];

export default function SubNav({ currentPath, onNavigate }: SubNavProps) {
  const isActive = (path: string) => {
    if (path === '/org/employee') {
      return currentPath === '/org/employee' || currentPath.startsWith('/org/employee/');
    }
    return currentPath === path || currentPath.startsWith(path + '/');
  };

  return (
    <div style={{
      width: 168,
      flexShrink: 0,
      background: '#fff',
      borderRight: '1px solid #e5e6eb',
      overflowY: 'auto',
      fontSize: 12,
      paddingTop: 8,
    }}>
      {ORG_SUBNAV.map((section, si) => (
        <div key={section.title} style={{ marginBottom: si < ORG_SUBNAV.length - 1 ? 0 : 0 }}>
          <div style={{
            padding: '8px 16px',
            fontSize: 12,
            fontWeight: 600,
            color: '#1d2129',
            display: 'flex',
            alignItems: 'center',
            gap: 4,
          }}>
            <span style={{
              width: 4,
              height: 4,
              borderRadius: '50%',
              background: '#86909c',
              flexShrink: 0,
            }} />
            {section.title}
          </div>
          {section.items.map((item) => {
            const active = isActive(item.path);
            return (
              <div
                key={item.label}
                onClick={() => onNavigate(item.path)}
                style={{
                  padding: '8px 16px 8px 28px',
                  cursor: 'pointer',
                  color: active ? '#0054f0' : '#4e5969',
                  background: active ? '#e8f3ff' : 'transparent',
                  fontWeight: active ? 500 : 400,
                  fontSize: 12,
                  transition: 'background 0.15s, color 0.15s',
                  borderLeft: active ? '2px solid #0054f0' : '2px solid transparent',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
                onMouseEnter={e => {
                  if (!active) {
                    e.currentTarget.style.background = '#f5f6f7';
                  }
                }}
                onMouseLeave={e => {
                  if (!active) {
                    e.currentTarget.style.background = 'transparent';
                  }
                }}
              >
                {item.label}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
