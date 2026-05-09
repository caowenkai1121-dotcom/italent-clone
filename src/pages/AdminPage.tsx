import { useState } from 'react';

const adminTabs = [
  { key: '/admin', label: '首页' },
  { key: '/admin/users', label: '用户管理' },
  { key: '/admin/permissions', label: '权限管理' },
  { key: '/admin/org', label: '组织架构' },
  { key: '/admin/import', label: '数据导入' },
  { key: '/admin/security', label: '企业安全' },
  { key: '/admin/audit', label: '日志审计' },
  { key: '/admin/license', label: '许可管理' },
  { key: '/admin/flow-new', label: '流程矩阵（新）' },
  { key: '/admin/flow', label: '流程矩阵' },
  { key: '/admin/locale', label: '语言与时区' },
  { key: '/admin/settings', label: '设置' },
];

const userData = [
  { id: 1, name: '张三', account: 'zhangsan', dept: '技术部', role: '管理员', status: '启用', lastLogin: '2026-05-08 10:30' },
  { id: 2, name: '李四', account: 'lisi', dept: '产品部', role: '普通用户', status: '启用', lastLogin: '2026-05-08 09:15' },
  { id: 3, name: '王五', account: 'wangwu', dept: '设计部', role: '普通用户', status: '启用', lastLogin: '2026-05-07 17:20' },
  { id: 4, name: '赵六', account: 'zhaoliu', dept: '市场部', role: '普通用户', status: '禁用', lastLogin: '2026-04-30 14:00' },
  { id: 5, name: '孙七', account: 'sunqi', dept: '运营部', role: '管理员', status: '启用', lastLogin: '2026-05-08 11:05' },
];

const roleData = [
  { id: 1, name: '管理员', users: 8, desc: '拥有全部功能访问权限', permissions: ['用户管理', '权限管理', '组织架构', '企业安全', '日志审计'] },
  { id: 2, name: 'HR管理员', users: 5, desc: '拥有人事相关功能权限', permissions: ['员工档案', '薪酬管理', '招聘管理', '考勤管理'] },
  { id: 3, name: '部门主管', users: 12, desc: '拥有本部门管理权限', permissions: ['部门员工', '部门审批', '部门报表'] },
  { id: 4, name: '普通用户', users: 131, desc: '拥有基本功能访问权限', permissions: ['个人中心', '自助申请', '我的审批', '我的日程'] },
];

const orgData = [
  { id: 1, name: '总部', manager: '张总', count: 45, children: [
    { id: 11, name: '技术部', manager: '李总监', count: 20 },
    { id: 12, name: '产品部', manager: '王总监', count: 15 },
    { id: 13, name: '设计部', manager: '赵总监', count: 10 },
  ]},
  { id: 2, name: '上海分部', manager: '刘总', count: 30, children: [
    { id: 21, name: '市场部', manager: '陈经理', count: 18 },
    { id: 22, name: '运营部', manager: '周经理', count: 12 },
  ]},
  { id: 3, name: '深圳办事处', manager: '吴总', count: 25 },
];

const quickEntryMap: Record<string, string> = {
  '用户管理': '/admin/users', '权限管理': '/admin/permissions', '组织架构': '/admin/org',
  '数据导入': '/admin/import', '企业安全': '/admin/security', '日志审计': '/admin/audit',
};

export default function AdminPage({ currentPath = '/admin', onNavigate }: { currentPath?: string; onNavigate?: (path: string) => void }) {
  return (
    <div style={{ height: '100%', maxWidth: 1300, margin: '0 auto' }}>
      <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>企业设置</h3>

      <div style={{ display: 'flex', gap: 0, marginBottom: 16, background: 'white', borderRadius: '8px 8px 0 0', borderBottom: '1px solid var(--border-color)', flexWrap: 'wrap' }}>
        {adminTabs.map(tab => (
          <button key={tab.key} onClick={() => onNavigate?.(tab.key)} style={{
            padding: '9px 16px', background: 'none', border: 'none', fontSize: 13,
            color: currentPath === tab.key ? 'var(--primary-color)' : 'var(--text-secondary)',
            fontWeight: currentPath === tab.key ? 500 : 400, cursor: 'pointer',
            borderBottom: currentPath === tab.key ? '2px solid var(--primary-color)' : '2px solid transparent',
            whiteSpace: 'nowrap'
          }}>{tab.label}</button>
        ))}
      </div>

      {currentPath === '/admin' && <Dashboard onNavigate={onNavigate} />}
      {currentPath === '/admin/users' && <UsersPage />}
      {currentPath === '/admin/permissions' && <PermissionsPage />}
      {currentPath === '/admin/org' && <OrgPage />}
      {currentPath === '/admin/import' && <ImportPage />}
      {currentPath === '/admin/security' && <SecurityPage />}
      {currentPath === '/admin/settings' && <SettingsPage />}
      {currentPath === '/admin/audit' && <AuditPage />}
      {currentPath === '/admin/license' && <LicensePage />}
      {currentPath === '/admin/flow' && <FlowPage isNew={false} />}
      {currentPath === '/admin/flow-new' && <FlowPage isNew />}
      {currentPath === '/admin/locale' && <LocalePage />}
    </div>
  );
}

function Dashboard({ onNavigate }: { onNavigate?: (path: string) => void }) {
  const stats = [
    { label: '用户总数', value: '156', color: '#3370ff', trend: '+12', trendUp: true },
    { label: '活跃用户', value: '89', color: '#00b42a', trend: '+5', trendUp: true },
    { label: '部门数量', value: '12', color: '#ff7d00', trend: '0', trendUp: false },
    { label: '本月新增', value: '8', color: '#722ed1', trend: '+3', trendUp: true },
  ];

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 16 }}>
        {stats.map(s => (
          <div key={s.label} style={{ background: 'white', borderRadius: 8, padding: 20 }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{s.label}</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span style={{ fontSize: 28, fontWeight: 700, color: s.color }}>{s.value}</span>
              <span style={{ fontSize: 12, color: s.trendUp ? '#00b42a' : 'var(--text-muted)' }}>
                {s.trendUp ? '↑' : '→'} {s.trend}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
        <div style={{ background: 'white', borderRadius: 8, padding: 20 }}>
          <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>快捷入口</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
            {['用户管理', '权限管理', '组织架构', '数据导入', '企业安全', '日志审计'].map(item => (
              <div key={item} style={{
                padding: '14px 12px', border: '1px solid var(--border-color)', borderRadius: 6,
                textAlign: 'center', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)'
              }} onClick={() => onNavigate?.(quickEntryMap[item] || '/admin')}>{item}</div>
            ))}
          </div>
        </div>

        <div style={{ background: 'white', borderRadius: 8, padding: 20 }}>
          <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>操作日志</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12 }}>
            {[
              { action: '新增用户', target: '张三', time: '10:30' },
              { action: '修改权限', target: '李四', time: '09:15' },
              { action: '数据导出', target: '薪酬报表', time: '昨天 17:20' },
              { action: '系统备份', target: '全量备份', time: '昨天 03:00' },
            ].map((log, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: i < 3 ? '1px solid #f5f6f7' : 'none' }}>
                <span>{log.action} - <span style={{ color: 'var(--text-muted)' }}>{log.target}</span></span>
                <span style={{ color: 'var(--text-muted)' }}>{log.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function UsersPage() {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [sortKey, setSortKey] = useState<string>('');
  const [sortAsc, setSortAsc] = useState(true);
  const [showNewUser, setShowNewUser] = useState(false);
  const [batchApplied, setBatchApplied] = useState(false);
  const [editedUserIds, setEditedUserIds] = useState<Set<number>>(new Set());
  const [statusFilter, setStatusFilter] = useState('全部状态');
  const [userForm, setUserForm] = useState<Record<string, string>>({});
  const filtered = userData
    .filter(u => !search || u.name.includes(search) || u.account.includes(search))
    .filter(u => statusFilter === '全部状态' || u.status === statusFilter)
    .sort((a, b) => {
      if (!sortKey) return 0;
      const av = String(a[sortKey as keyof typeof a] ?? '');
      const bv = String(b[sortKey as keyof typeof b] ?? '');
      return sortAsc ? av.localeCompare(bv) : bv.localeCompare(av);
    });
  const allSelected = filtered.length > 0 && filtered.every(u => selected.has(u.id));

  const handleSort = (key: string) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else { setSortKey(key); setSortAsc(true); }
  };

  const toggle = (id: number) => setSelected(prev => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });

  const toggleAll = () => {
    if (allSelected) setSelected(new Set());
    else setSelected(new Set(filtered.map(u => u.id)));
  };

  return (
    <div style={{ background: 'white', borderRadius: 8 }}>
      <div style={{ padding: '14px 20px', display: 'flex', gap: 12, borderBottom: '1px solid var(--border-color)' }}>
        <input placeholder="搜索用户名/账号" value={search} onChange={e => setSearch(e.target.value)} style={{ padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, width: 200 }} />
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={{ padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, color: 'var(--text-secondary)' }}>
          <option>全部状态</option><option>启用</option><option>禁用</option>
        </select>
        <button onClick={() => setShowNewUser(true)} style={{ marginLeft: 'auto', padding: '6px 16px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>+ 新增账号</button>
      </div>
      {selected.size > 0 && (
        <div style={{ padding: '8px 20px', background: '#f0f4ff', borderBottom: '1px solid #d6e4ff', display: 'flex', alignItems: 'center', gap: 12, fontSize: 12 }}>
          <span style={{ color: 'var(--primary-color)' }}>已选择 {selected.size} 项</span>
          <button onClick={() => { setBatchApplied(true); setSelected(new Set()); }} style={{ padding: '4px 12px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 3, cursor: 'pointer' }}>批量启用</button>
          <button onClick={() => { setBatchApplied(true); setSelected(new Set()); }} style={{ padding: '4px 12px', border: '1px solid #f53f3f', color: '#f53f3f', background: 'white', borderRadius: 3, cursor: 'pointer' }}>批量禁用</button>
          {batchApplied && <span style={{ color: '#00b42a' }}>✓ 已执行</span>}
          <button style={{ padding: '4px 12px', border: '1px solid var(--border-color)', color: 'var(--text-secondary)', background: 'white', borderRadius: 3, cursor: 'pointer', marginLeft: 'auto' }} onClick={() => setSelected(new Set())}>取消选择</button>
        </div>
      )}
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border-color)', background: '#fafbfc' }}>
            <th style={{ ...thStyle, width: 40 }}><input type="checkbox" checked={allSelected} onChange={toggleAll} /></th>
            {['name', 'account', 'dept', 'role', 'status', 'lastLogin'].map(k => (
              <th key={k} onClick={() => handleSort(k)} style={{ ...thStyle, cursor: 'pointer', userSelect: 'none' }}>
                {{name: '姓名', account: '账号', dept: '部门', role: '角色', status: '状态', lastLogin: '最近登录'}[k]}
                {sortKey === k ? (sortAsc ? ' ▲' : ' ▼') : ''}
              </th>
            ))}
            <th style={thStyle}>操作</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map(u => (
            <tr key={u.id} style={{ borderBottom: '1px solid #f5f6f7', background: selected.has(u.id) ? '#f0f4ff' : 'transparent' }}>
              <td style={{ ...tdStyle, width: 40 }}><input type="checkbox" checked={selected.has(u.id)} onChange={() => toggle(u.id)} /></td>
              <td style={tdStyle}>{u.name}</td>
              <td style={tdStyle}>{u.account}</td>
              <td style={{ ...tdStyle, color: 'var(--text-secondary)' }}>{u.dept}</td>
              <td style={tdStyle}>{u.role}</td>
              <td style={tdStyle}><span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 12, background: u.status === '启用' ? '#f0fff4' : '#fff2f0', color: u.status === '启用' ? '#00b42a' : '#f53f3f' }}>{u.status}</span></td>
              <td style={{ ...tdStyle, color: 'var(--text-muted)', fontSize: 12 }}>{u.lastLogin}</td>
              <td style={tdStyle}><a onClick={() => setEditedUserIds(prev => { const next = new Set(prev); if (next.has(u.id)) next.delete(u.id); else next.add(u.id); return next; })} style={{ color: editedUserIds.has(u.id) ? '#00b42a' : 'var(--primary-color)', cursor: 'pointer', fontSize: 12 }}>{editedUserIds.has(u.id) ? '已编辑' : '编辑'}</a></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'right' }}>共 {filtered.length} 条记录</div>

      {showNewUser && (
        <div onClick={() => setShowNewUser(false)} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'white', borderRadius: 12, width: 480, padding: 28,
            boxShadow: '0 8px 40px rgba(0,0,0,0.12)'
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>新增账号</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px 0', fontSize: 13, maxWidth: 400 }}>
              {[
                { label: '姓名', type: 'text', placeholder: '请输入姓名' },
                { label: '账号', type: 'text', placeholder: '请输入账号' },
                { label: '部门', type: 'select', options: ['技术部', '产品部', '设计部', '市场部', '运营部'] },
                { label: '角色', type: 'select', options: ['普通用户', '部门管理员', '系统管理员'] },
                { label: '邮箱', type: 'text', placeholder: '请输入邮箱' },
                { label: '手机号', type: 'text', placeholder: '请输入手机号' },
              ].map(f => (
                <div key={f.label} style={{ display: 'contents' }}>
                  <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>{f.label}</span>
                  {f.type === 'select' ? (
                    <select value={userForm[f.label] || ''} onChange={e => setUserForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
                      {(f as { options?: string[] }).options?.map(o => <option key={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input placeholder={(f as { placeholder?: string }).placeholder} value={userForm[f.label] || ''} onChange={e => setUserForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
                  )}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
              <button onClick={() => { setUserForm({}); setShowNewUser(false); }} style={{
                padding: '8px 22px', border: '1px solid var(--border-color)', borderRadius: 6,
                background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)'
              }}>取消</button>
              <button onClick={() => setShowNewUser(false)} style={{
                padding: '8px 22px', background: 'var(--primary-color)', color: 'white',
                border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer'
              }}>确认添加</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PermissionsPage() {
  const [expandedRole, setExpandedRole] = useState<number | null>(null);
  const [showNewRole, setShowNewRole] = useState(false);
  const [editedRoleIds, setEditedRoleIds] = useState<Set<number>>(new Set());
  const [roleSearch, setRoleSearch] = useState('');
  const [roleForm, setRoleForm] = useState<Record<string, string>>({});
  const filteredRoles = roleData.filter(r => !roleSearch || r.name.toLowerCase().includes(roleSearch.toLowerCase()) || r.desc.toLowerCase().includes(roleSearch.toLowerCase()));
  return (
    <div style={{ background: 'white', borderRadius: 8 }}>
      <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 14, fontWeight: 500 }}>角色列表</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <input placeholder="搜索角色" value={roleSearch} onChange={e => setRoleSearch(e.target.value)} style={{ padding: '5px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, width: 160 }} />
          <button onClick={() => setShowNewRole(true)} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>+ 新建角色</button>
        </div>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border-color)', background: '#fafbfc' }}>
            <th style={thStyle}>角色名称</th><th style={thStyle}>用户数</th><th style={thStyle}>描述</th><th style={thStyle}>权限范围</th><th style={thStyle}>操作</th>
          </tr>
        </thead>
        <tbody>
          {filteredRoles.length === 0 ? (
            <tr><td colSpan={5} style={{ padding: '60px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>暂无匹配的角色</td></tr>
          ) : (
            filteredRoles.map(r => (
            <>
            <tr key={r.id} onClick={() => setExpandedRole(expandedRole === r.id ? null : r.id)} style={{ borderBottom: '1px solid #f5f6f7', cursor: 'pointer' }}>
              <td style={{ ...tdStyle, fontWeight: 500 }}>{r.name}</td>
              <td style={tdStyle}>{r.users}</td>
              <td style={{ ...tdStyle, color: 'var(--text-secondary)' }}>{r.desc}</td>
              <td style={tdStyle}>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  {r.permissions.slice(0, 3).map(p => (
                    <span key={p} style={{ padding: '1px 6px', background: '#f0f4ff', color: 'var(--primary-color)', borderRadius: 3, fontSize: 11 }}>{p}</span>
                  ))}
                  {r.permissions.length > 3 && <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>+{r.permissions.length - 3}</span>}
                </div>
              </td>
              <td style={tdStyle}><a onClick={() => setEditedRoleIds(prev => { const next = new Set(prev); if (next.has(r.id)) next.delete(r.id); else next.add(r.id); return next; })} style={{ color: editedRoleIds.has(r.id) ? '#00b42a' : 'var(--primary-color)', cursor: 'pointer', fontSize: 12 }}>{editedRoleIds.has(r.id) ? '已编辑' : '编辑'}</a></td>
            </tr>
            {expandedRole === r.id && (
              <tr key={`exp-${r.id}`}>
                <td colSpan={5} style={{ padding: '12px 20px', background: '#fafbfc', borderBottom: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>全部权限：</div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {r.permissions.map(p => (
                      <span key={p} style={{ padding: '2px 8px', background: '#f0f4ff', color: 'var(--primary-color)', borderRadius: 3, fontSize: 12 }}>{p}</span>
                    ))}
                  </div>
                </td>
              </tr>
            )}
            </>
          )))}
        </tbody>
      </table>
      {showNewRole && (
        <div onClick={() => setShowNewRole(false)} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'white', borderRadius: 12, width: 440, padding: 28,
            boxShadow: '0 8px 40px rgba(0,0,0,0.12)'
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>新建角色</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: '角色名称', type: 'text', placeholder: '输入角色名称' },
                { label: '描述', type: 'text', placeholder: '输入角色描述' },
                { label: '权限范围', type: 'select', options: ['全部', '部门及下级', '仅本部门', '仅本人'] },
              ].map(f => (
                <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ width: 72, fontSize: 13, color: 'var(--text-muted)', flexShrink: 0 }}>{f.label}</span>
                  {f.type === 'select' ? (
                    <select value={roleForm[f.label] || ''} onChange={e => setRoleForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
                      {(f as { options?: string[] }).options?.map(o => <option key={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input type="text" placeholder={(f as { placeholder?: string }).placeholder} value={roleForm[f.label] || ''} onChange={e => setRoleForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
                  )}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
              <button onClick={() => { setRoleForm({}); setShowNewRole(false); }} style={{ padding: '8px 20px', border: '1px solid var(--border-color)', borderRadius: 6, background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)' }}>取消</button>
              <button onClick={() => { setRoleForm({}); setShowNewRole(false); }} style={{ padding: '8px 20px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer' }}>确认创建</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function OrgPage() {
  const [expanded, setExpanded] = useState<Set<number>>(new Set(orgData.map(o => o.id)));
  const [orgSearch, setOrgSearch] = useState('');
  const filteredOrgs = orgData.filter(o => !orgSearch || o.name.includes(orgSearch) || o.manager.includes(orgSearch) || (o.children && o.children.some(c => c.name.includes(orgSearch))));

  const toggle = (id: number) => setExpanded(prev => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });

  return (
    <div style={{ background: 'white', borderRadius: 8, padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <span style={{ fontSize: 14, fontWeight: 500 }}>组织架构树</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <input placeholder="搜索部门/负责人" value={orgSearch} onChange={e => setOrgSearch(e.target.value)} style={{ padding: '4px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, width: 160 }} />
          <button onClick={() => setExpanded(new Set(orgData.map(o => o.id)))} style={{ padding: '4px 12px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'white', fontSize: 12, cursor: 'pointer', color: 'var(--text-secondary)' }}>全部展开</button>
          <button onClick={() => setExpanded(new Set())} style={{ padding: '4px 12px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'white', fontSize: 12, cursor: 'pointer', color: 'var(--text-secondary)' }}>全部折叠</button>
        </div>
      </div>
      {filteredOrgs.length === 0 ? (
        <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>暂无匹配的部门</div>
      ) : (
        filteredOrgs.map(org => (
        <div key={org.id} style={{ marginBottom: 12 }}>
          <div onClick={() => toggle(org.id)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', background: '#f0f4ff', borderRadius: 6, marginBottom: 4, cursor: 'pointer', userSelect: 'none' }}>
            <span style={{ fontSize: 12, transition: 'transform 0.2s', display: 'inline-block', transform: expanded.has(org.id) ? 'rotate(90deg)' : 'rotate(0deg)' }}>▶</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="#3370ff"><path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"/></svg>
            <span style={{ fontSize: 14, fontWeight: 500 }}>{org.name}</span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{org.manager} · {org.count}人</span>
          </div>
          {expanded.has(org.id) && org.children?.map(child => (
            <div key={child.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px 8px 40px', borderBottom: '1px solid #f5f6f7', fontSize: 13 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="#86909c"><path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"/></svg>
              <span>{child.name}</span>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{child.manager} · {child.count}人</span>
            </div>
          ))}
        </div>
      )))}
    </div>
  );
}

function ImportPage() {
  const [uploaded, setUploaded] = useState(false);
  const [importing, setImporting] = useState(false);
  return (
    <div style={{ background: 'white', borderRadius: 8, padding: 24 }}>
      <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 20 }}>数据导入</h4>
      <div onClick={() => setUploaded(true)} style={{ border: '2px dashed #e5e6eb', borderRadius: 8, padding: '40px 20px', textAlign: 'center', marginBottom: 20, cursor: 'pointer', transition: 'border-color 0.2s' }}
        onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = 'var(--primary-color)'}
        onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = '#e5e6eb'}
      >
        {uploaded ? (
          <>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="#00b42a" style={{ marginBottom: 12 }}><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
            <p style={{ fontSize: 14, color: '#00b42a', fontWeight: 500, marginBottom: 4 }}>文件上传成功</p>
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>正在解析数据，请稍候...</p>
          </>
        ) : (
          <>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="#c9cdd4" style={{ marginBottom: 12 }}><path d="M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z"/></svg>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 4 }}>拖拽文件到此处或点击上传</p>
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>支持 .xlsx / .csv 格式，最大50MB</p>
          </>
        )}
      </div>
      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <button onClick={() => setUploaded(false)} style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)' }}>下载导入模板</button>
        {uploaded && <button onClick={() => setImporting(true)} style={{ padding: '6px 16px', background: importing ? '#00b42a' : 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>{importing ? '✓ 导入完成' : '开始导入'}</button>}
      </div>
      <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
        <p style={{ fontWeight: 500, marginBottom: 8, color: 'var(--text-secondary)' }}>导入说明</p>
        <ul style={{ paddingLeft: 20, lineHeight: 2 }}>
          <li>请使用系统提供的标准模板进行数据导入</li>
          <li>导入前请确认数据格式和字段映射关系</li>
          <li>大量数据导入建议在非高峰时段进行</li>
        </ul>
      </div>
    </div>
  );
}

function SecurityPage() {
  const [saved, setSaved] = useState(false);
  const [securityForm, setSecurityForm] = useState<Record<string, string>>({});
  return (
    <div style={{ background: 'white', borderRadius: 8, padding: 24 }}>
      <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 20 }}>企业安全设置</h4>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '14px 0', fontSize: 13, maxWidth: 600 }}>
        <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>密码策略</span>
        <select value={securityForm['密码策略'] || ''} onChange={e => setSecurityForm(prev => ({ ...prev, ['密码策略']: e.target.value }))} style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
          <option>中（8位以上含字母数字）</option>
          <option>高（8位以上含大小写字母数字符号）</option>
          <option>低（6位以上）</option>
        </select>
        <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>登录锁定</span>
        <select value={securityForm['登录锁定'] || ''} onChange={e => setSecurityForm(prev => ({ ...prev, ['登录锁定']: e.target.value }))} style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
          <option>5次失败后锁定30分钟</option>
          <option>3次失败后锁定15分钟</option>
          <option>不锁定</option>
        </select>
        <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>会话超时</span>
        <select value={securityForm['会话超时'] || ''} onChange={e => setSecurityForm(prev => ({ ...prev, ['会话超时']: e.target.value }))} style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
          <option>4小时</option>
          <option>2小时</option>
          <option>8小时</option>
        </select>
        <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>IP白名单</span>
        <input placeholder="多个IP用逗号分隔" value={securityForm['IP白名单'] || ''} onChange={e => setSecurityForm(prev => ({ ...prev, ['IP白名单']: e.target.value }))} style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
        <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>数据水印</span>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 0' }}><input type="checkbox" checked={securityForm['数据水印'] !== 'false'} onChange={e => setSecurityForm(prev => ({ ...prev, ['数据水印']: e.target.checked ? 'true' : 'false' }))} /> 启用页面水印（显示账号名）</label>
      </div>
      <div style={{ marginTop: 20, display: 'flex', gap: 12, alignItems: 'center' }}>
        <button onClick={() => setSaved(true)} style={{ padding: '8px 24px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 14, cursor: 'pointer' }}>保存</button>
        {saved && <span style={{ fontSize: 13, color: '#00b42a' }}>安全设置已保存</span>}
      </div>
    </div>
  );
}

function SettingsPage() {
  const [saved, setSaved] = useState(false);
  const [logoChanged, setLogoChanged] = useState(false);
  const [globalForm, setGlobalForm] = useState<Record<string, string>>({});
  return (
    <div style={{ background: 'white', borderRadius: 8, padding: 24 }}>
      <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 20 }}>全局设置</h4>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '14px 0', fontSize: 13, maxWidth: 600 }}>
        <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>企业名称</span>
        <input value={globalForm['企业名称'] || ''} onChange={e => setGlobalForm(prev => ({ ...prev, ['企业名称']: e.target.value }))} placeholder="示例企业" style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
        <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>Logo</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 48, height: 48, background: '#f0f4ff', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary-color)', fontWeight: 700, fontSize: 20 }}>i</div>
          <button onClick={() => setLogoChanged(true)} style={{ padding: '7px 14px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'white', fontSize: 12, cursor: 'pointer', color: logoChanged ? '#00b42a' : 'var(--text-secondary)' }}>{logoChanged ? '✓ 已更换' : '更换Logo'}</button>
        </div>
      </div>
      <div style={{ marginTop: 20, display: 'flex', gap: 12, alignItems: 'center' }}>
        <button onClick={() => setSaved(true)} style={{ padding: '8px 24px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 14, cursor: 'pointer' }}>保存</button>
        {saved && <span style={{ fontSize: 13, color: '#00b42a' }}>设置已保存</span>}
      </div>
    </div>
  );
}

function AuditPage() {
  const [auditUser, setAuditUser] = useState('');
  const [auditAction, setAuditAction] = useState('');
  const logs = [
    { id: 1, user: 'admin', action: '登录系统', target: '系统', time: '2026-05-08 10:30:15', ip: '192.168.1.100' },
    { id: 2, user: 'zhangsan', action: '修改用户', target: '李四', time: '2026-05-08 09:45:22', ip: '192.168.1.101' },
    { id: 3, user: 'admin', action: '导出数据', target: '用户列表', time: '2026-05-08 09:12:08', ip: '192.168.1.100' },
    { id: 4, user: 'system', action: '自动备份', target: '数据库', time: '2026-05-08 03:00:00', ip: '10.0.0.1' },
    { id: 5, user: 'lisi', action: '修改权限', target: '角色配置', time: '2026-05-07 17:30:45', ip: '192.168.1.101' },
  ];
  const filteredLogs = logs.filter(l => {
    if (auditUser && !l.user.toLowerCase().includes(auditUser.toLowerCase())) return false;
    if (auditAction && !l.action.toLowerCase().includes(auditAction.toLowerCase())) return false;
    return true;
  });

  return (
    <div style={{ background: 'white', borderRadius: 8 }}>
      <div style={{ padding: '14px 20px', display: 'flex', gap: 12, borderBottom: '1px solid var(--border-color)' }}>
        <input placeholder="操作人" value={auditUser} onChange={e => setAuditUser(e.target.value)} style={{ padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, width: 140 }} />
        <input placeholder="操作类型" value={auditAction} onChange={e => setAuditAction(e.target.value)} style={{ padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, width: 140 }} />
        <button onClick={() => { setAuditUser(''); setAuditAction(''); }} style={{ padding: '6px 16px', background: 'white', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>重置</button>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border-color)', background: '#fafbfc' }}>
            <th style={thStyle}>操作人</th><th style={thStyle}>操作类型</th><th style={thStyle}>操作对象</th><th style={thStyle}>时间</th><th style={thStyle}>IP</th>
          </tr>
        </thead>
        <tbody>
          {filteredLogs.length === 0 ? (
            <tr><td colSpan={5} style={{ padding: '60px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>暂无匹配记录</td></tr>
          ) : (
            filteredLogs.map(l => (
            <tr key={l.id} style={{ borderBottom: '1px solid #f5f6f7' }}>
              <td style={tdStyle}>{l.user}</td>
              <td style={tdStyle}>{l.action}</td>
              <td style={{ ...tdStyle, color: 'var(--text-secondary)' }}>{l.target}</td>
              <td style={{ ...tdStyle, color: 'var(--text-muted)', fontSize: 12 }}>{l.time}</td>
              <td style={{ ...tdStyle, color: 'var(--text-muted)', fontSize: 12, fontFamily: 'monospace' }}>{l.ip}</td>
            </tr>
          )))}
        </tbody>
      </table>
      <div style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'right' }}>共 {filteredLogs.length} 条记录</div>
    </div>
  );
}

function LicensePage() {
  const usedPct = Math.round(156 / 200 * 100);
  return (
    <div style={{ background: 'white', borderRadius: 8, padding: 24 }}>
      <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 20 }}>许可管理</h4>
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 8 }}>
          <span style={{ color: 'var(--text-secondary)' }}>许可使用率</span>
          <span style={{ fontWeight: 600 }}>{usedPct}%</span>
        </div>
        <div style={{ height: 10, background: '#f5f6f7', borderRadius: 5, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${usedPct}%`, background: usedPct > 80 ? '#ff7d00' : '#00b42a', borderRadius: 5, transition: 'width 0.5s' }} />
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 20 }}>
        {[
          { label: '总许可数', value: '200', used: '156', color: '#3370ff' },
          { label: '已使用', value: '156', used: '78%', color: '#00b42a' },
          { label: '可用', value: '44', used: '22%', color: '#ff7d00' },
        ].map(s => (
          <div key={s.label} style={{ border: '1px solid var(--border-color)', borderRadius: 8, padding: 20 }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{s.label}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{s.used}</div>
          </div>
        ))}
      </div>
      <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
        <p style={{ fontWeight: 500, marginBottom: 4, color: 'var(--text-secondary)' }}>许可证信息</p>
        <p>计划类型：企业版 · 有效期至：2026-12-31</p>
      </div>
    </div>
  );
}

function FlowPage({ isNew }: { isNew: boolean }) {
  const [flowFilter, setFlowFilter] = useState('全部');
  const [showNewFlow, setShowNewFlow] = useState(false);
  const [editedFlowNames, setEditedFlowNames] = useState<Set<string>>(new Set());
  const [deletedFlowNames, setDeletedFlowNames] = useState<Set<string>>(new Set());
  const [flowForm, setFlowForm] = useState<Record<string, string>>({});
  const flows = [
    { name: '请假审批流程', nodes: 5, status: '启用中', updatedAt: '2026-05-01' },
    { name: '报销审批流程', nodes: 7, status: '启用中', updatedAt: '2026-04-28' },
    { name: '合同审批流程', nodes: 6, status: '草稿', updatedAt: '2026-04-20' },
    { name: '入职审批流程', nodes: 4, status: '启用中', updatedAt: '2026-04-15' },
    { name: '离职审批流程', nodes: 8, status: '已停用', updatedAt: '2026-03-10' },
  ];
  const filteredFlows = flows.filter(f => flowFilter === '全部' || f.status === flowFilter);

  return (
    <div style={{ background: 'white', borderRadius: 8 }}>
      <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 14, fontWeight: 500 }}>流程矩阵{isNew ? '（新）' : ''}</span>
          {['全部', '启用中', '草稿', '已停用'].map(s => (
            <button key={s} onClick={() => setFlowFilter(s)} style={{
              padding: '3px 10px', borderRadius: 3, fontSize: 12, cursor: 'pointer',
              border: flowFilter === s ? '1px solid var(--primary-color)' : '1px solid var(--border-color)',
              background: flowFilter === s ? 'var(--primary-color)' : 'white',
              color: flowFilter === s ? 'white' : 'var(--text-secondary)'
            }}>{s}</button>
          ))}
        </div>
        <button onClick={() => setShowNewFlow(true)} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>+ 新建流程</button>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border-color)', background: '#fafbfc' }}>
            <th style={thStyle}>流程名称</th><th style={thStyle}>节点数</th><th style={thStyle}>状态</th><th style={thStyle}>更新时间</th><th style={thStyle}>操作</th>
          </tr>
        </thead>
        <tbody>
          {filteredFlows.map((f, i) => (
            <tr key={i} style={{ borderBottom: '1px solid #f5f6f7' }}>
              <td style={{ ...tdStyle, fontWeight: 500 }}>{f.name}</td>
              <td style={tdStyle}>{f.nodes}</td>
              <td style={tdStyle}>
                <span style={{
                  padding: '2px 8px', borderRadius: 3, fontSize: 12,
                  background: f.status === '启用中' ? '#f0fff4' : f.status === '草稿' ? '#fff7e6' : '#fff2f0',
                  color: f.status === '启用中' ? '#00b42a' : f.status === '草稿' ? '#ff7d00' : '#f53f3f'
                }}>{f.status}</span>
              </td>
              <td style={{ ...tdStyle, color: 'var(--text-muted)', fontSize: 12 }}>{f.updatedAt}</td>
              <td style={tdStyle}>
                <a onClick={() => setEditedFlowNames(prev => { const next = new Set(prev); if (next.has(f.name)) next.delete(f.name); else next.add(f.name); return next; })} style={{ color: editedFlowNames.has(f.name) ? '#00b42a' : 'var(--primary-color)', cursor: 'pointer', fontSize: 12, marginRight: 12 }}>{editedFlowNames.has(f.name) ? '已编辑' : '编辑'}</a>
                <a onClick={() => setDeletedFlowNames(prev => { const next = new Set(prev); if (next.has(f.name)) next.delete(f.name); else next.add(f.name); return next; })} style={{ color: deletedFlowNames.has(f.name) ? '#f53f3f' : 'var(--text-muted)', cursor: 'pointer', fontSize: 12, textDecoration: deletedFlowNames.has(f.name) ? 'line-through' : 'none' }}>{deletedFlowNames.has(f.name) ? '已删除' : '删除'}</a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {showNewFlow && (
        <div onClick={() => setShowNewFlow(false)} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'white', borderRadius: 12, width: 440, padding: 28,
            boxShadow: '0 8px 40px rgba(0,0,0,0.12)'
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>新建流程</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: '流程名称', type: 'text', placeholder: '输入流程名称' },
                { label: '适用类型', type: 'select', options: ['请假', '报销', '出差', '合同', '入职', '离职'] },
                { label: '节点数', type: 'text', placeholder: '输入审批节点数' },
              ].map(f => (
                <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ width: 72, fontSize: 13, color: 'var(--text-muted)', flexShrink: 0 }}>{f.label}</span>
                  {f.type === 'select' ? (
                    <select value={flowForm[f.label] || ''} onChange={e => setFlowForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
                      {(f as { options?: string[] }).options?.map(o => <option key={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input type="text" placeholder={(f as { placeholder?: string }).placeholder} value={flowForm[f.label] || ''} onChange={e => setFlowForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
                  )}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
              <button onClick={() => { setFlowForm({}); setShowNewFlow(false); }} style={{ padding: '8px 20px', border: '1px solid var(--border-color)', borderRadius: 6, background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)' }}>取消</button>
              <button onClick={() => { setFlowForm({}); setShowNewFlow(false); }} style={{ padding: '8px 20px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer' }}>确认创建</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function LocalePage() {
  const [saved, setSaved] = useState(false);
  const [localeForm, setLocaleForm] = useState<Record<string, string>>({});
  return (
    <div style={{ background: 'white', borderRadius: 8, padding: 24 }}>
      <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 20 }}>语言与时区</h4>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '14px 0', fontSize: 13, maxWidth: 600 }}>
        <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>默认语言</span>
        <select value={localeForm['默认语言'] || ''} onChange={e => setLocaleForm(prev => ({ ...prev, ['默认语言']: e.target.value }))} style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
          <option>简体中文</option><option>English</option><option>繁體中文</option><option>日本語</option>
        </select>
        <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>默认时区</span>
        <select value={localeForm['默认时区'] || ''} onChange={e => setLocaleForm(prev => ({ ...prev, ['默认时区']: e.target.value }))} style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
          <option>(GMT+08:00) 北京时间</option><option>(GMT+09:00) 东京时间</option><option>(GMT+00:00) 伦敦时间</option>
        </select>
        <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>日期格式</span>
        <select value={localeForm['日期格式'] || ''} onChange={e => setLocaleForm(prev => ({ ...prev, ['日期格式']: e.target.value }))} style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
          <option>YYYY-MM-DD</option><option>DD/MM/YYYY</option><option>MM/DD/YYYY</option>
        </select>
        <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>时间格式</span>
        <select value={localeForm['时间格式'] || ''} onChange={e => setLocaleForm(prev => ({ ...prev, ['时间格式']: e.target.value }))} style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
          <option>24小时制</option><option>12小时制</option>
        </select>
      </div>
      <div style={{ marginTop: 20, display: 'flex', gap: 12, alignItems: 'center' }}>
        <button onClick={() => setSaved(true)} style={{ padding: '8px 24px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 14, cursor: 'pointer' }}>保存</button>
        {saved && <span style={{ fontSize: 13, color: '#00b42a' }}>设置已保存</span>}
      </div>
    </div>
  );
}

const thStyle: React.CSSProperties = { padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 };
const tdStyle: React.CSSProperties = { padding: '12px 16px', fontSize: 13 };
