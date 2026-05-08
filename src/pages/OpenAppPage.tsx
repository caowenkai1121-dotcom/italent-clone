import { useState } from 'react';

interface OpenAppPageProps {
  currentPath?: string;
  onNavigate?: (path: string) => void;
}

const subTabs = [
  { key: '/open/mapping', label: '人员关系映射表' },
  { key: '/open/account', label: '开放应用帐号' },
  { key: '/open/log', label: '操作日志' },
];

export default function OpenAppPage({ currentPath = '/open/mapping', onNavigate }: OpenAppPageProps) {
  const [showBind, setShowBind] = useState(false);
  const [testResults, setTestResults] = useState<Record<string, string>>({});
  const [unbinds, setUnbinds] = useState<Set<string>>(new Set());
  const [mappingSearch, setMappingSearch] = useState('');
  const [bindForm, setBindForm] = useState<Record<string, string>>({});
  const apps = [
    { name: '企业微信', desc: '办公协同平台集成', icon: '💬', status: '已连接' },
    { name: '钉钉', desc: '钉钉开放平台对接', icon: '📌', status: '已连接' },
    { name: '飞书', desc: '飞书应用集成', icon: '🐦', status: '未连接' },
    { name: '微信服务号', desc: '企业微信服务号对接', icon: '📱', status: '已连接' },
  ];

  const mappings = [
    { field: '员工编号', target: 'employeeId', system: '企业微信', sync: '双向同步' },
    { field: '姓名', target: 'name', system: '钉钉', sync: '单向推送' },
    { field: '部门', target: 'department', system: '企业微信', sync: '双向同步' },
    { field: '手机号', target: 'mobile', system: '飞书', sync: '单向拉取' },
    { field: '邮箱', target: 'email', system: '钉钉', sync: '双向同步' },
  ];
  const filteredMappings = mappings.filter(m => !mappingSearch || m.field.includes(mappingSearch) || m.target.includes(mappingSearch) || m.system.includes(mappingSearch));

  const logs = [
    { time: '2026-05-08 10:23:15', action: '数据同步完成', detail: '企业微信 - 用户数据同步 156条', status: 'success' },
    { time: '2026-05-08 09:45:02', action: '映射表更新', detail: '更新员工编号映射规则', status: 'info' },
    { time: '2026-05-07 18:30:00', action: '应用连接断开', detail: '飞书应用Token过期，需重新授权', status: 'error' },
    { time: '2026-05-07 14:12:33', action: '数据同步完成', detail: '钉钉 - 组织架构同步 12个部门', status: 'success' },
  ];

  return (
    <div style={{ height: '100%', maxWidth: 1200, margin: '0 auto' }}>
      <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>开放应用连接</h3>

      <div style={{ display: 'flex', gap: 0, marginBottom: 16, background: 'white', borderRadius: '8px 8px 0 0', borderBottom: '1px solid var(--border-color)' }}>
        {subTabs.map(tab => (
          <button key={tab.key} onClick={() => onNavigate?.(tab.key)} style={{
            padding: '10px 20px', background: 'none', border: 'none', fontSize: 13,
            color: currentPath === tab.key ? 'var(--primary-color)' : 'var(--text-secondary)',
            fontWeight: currentPath === tab.key ? 500 : 400, cursor: 'pointer',
            borderBottom: currentPath === tab.key ? '2px solid var(--primary-color)' : '2px solid transparent'
          }}>{tab.label}</button>
        ))}
      </div>

      {currentPath === '/open/mapping' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }}>
            {apps.map(app => (
              <div key={app.name} style={{
                background: 'white', borderRadius: 8, padding: 20, textAlign: 'center',
                border: '1px solid var(--border-color)'
              }}>
                <div style={{ fontSize: 32, marginBottom: 10 }}>{app.icon}</div>
                <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 4 }}>{app.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10 }}>{app.desc}</div>
                <span style={{
                  padding: '2px 10px', borderRadius: 10, fontSize: 11,
                  background: app.status === '已连接' ? '#f0fff4' : '#fff7e6',
                  color: app.status === '已连接' ? '#00b42a' : '#ff7d00'
                }}>{app.status}</span>
                <button onClick={() => setTestResults(prev => ({ ...prev, [app.name]: '连接成功' }))} style={{ marginTop: 8, padding: '4px 12px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'white', fontSize: 11, cursor: 'pointer', color: testResults[app.name] ? '#00b42a' : 'var(--text-secondary)', width: '100%' }}>{testResults[app.name] || '测试连接'}</button>
              </div>
            ))}
          </div>

          <div style={{ background: 'white', borderRadius: 8, padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h4 style={{ fontSize: 14, fontWeight: 600 }}>人员关系映射表</h4>
              <input placeholder="搜索映射" value={mappingSearch} onChange={e => setMappingSearch(e.target.value)} style={{ padding: '4px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, width: 160 }} />
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <th style={{ padding: '8px 12px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 }}>iTalent字段</th>
                  <th style={{ padding: '8px 12px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 }}>映射目标</th>
                  <th style={{ padding: '8px 12px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 }}>系统</th>
                  <th style={{ padding: '8px 12px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 }}>同步方式</th>
                </tr>
              </thead>
              <tbody>
                {filteredMappings.length === 0 ? (
                  <tr><td colSpan={4} style={{ padding: '40px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>暂无匹配的映射</td></tr>
                ) : (
                  filteredMappings.map((m, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #f5f6f7' }}>
                    <td style={{ padding: '10px 12px', fontSize: 13, fontWeight: 500 }}>{m.field}</td>
                    <td style={{ padding: '10px 12px', fontSize: 13, color: 'var(--text-secondary)' }}>{m.target}</td>
                    <td style={{ padding: '10px 12px', fontSize: 13, color: 'var(--text-secondary)' }}>{m.system}</td>
                    <td style={{ padding: '10px 12px', fontSize: 12, color: 'var(--primary-color)' }}>{m.sync}</td>
                  </tr>
                )))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {currentPath === '/open/account' && (
        <div style={{ background: 'white', borderRadius: 8 }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 14, fontWeight: 500 }}>帐号列表</span>
            <button onClick={() => setShowBind(true)} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>+ 绑定帐号</button>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', background: '#fafbfc' }}>
                <th style={thStyle}>平台</th><th style={thStyle}>帐号</th><th style={thStyle}>绑定时间</th><th style={thStyle}>状态</th><th style={thStyle}>操作</th>
              </tr>
            </thead>
            <tbody>
              {[
                { platform: '企业微信', account: 'admin@company', bindTime: '2026-03-15', status: '已绑定' },
                { platform: '钉钉', account: 'admin_dingtalk', bindTime: '2026-04-20', status: '已绑定' },
                { platform: '飞书', account: '-', bindTime: '-', status: '未绑定' },
                { platform: '微信服务号', account: 'openid_xxx', bindTime: '2026-02-10', status: '已绑定' },
              ].map((a, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #f5f6f7' }}>
                  <td style={{ ...tdStyle, fontWeight: 500 }}>{a.platform}</td>
                  <td style={{ ...tdStyle, color: 'var(--text-secondary)' }}>{a.account}</td>
                  <td style={{ ...tdStyle, color: 'var(--text-muted)', fontSize: 12 }}>{a.bindTime}</td>
                  <td style={tdStyle}>
                    <span style={{
                      padding: '2px 8px', borderRadius: 3, fontSize: 12,
                      background: a.status === '已绑定' ? '#f0fff4' : '#f5f6f7',
                      color: a.status === '已绑定' ? '#00b42a' : 'var(--text-muted)'
                    }}>{a.status}</span>
                  </td>
                  <td style={tdStyle}>
                    {a.status === '已绑定' ? (
                      <a onClick={() => setUnbinds(prev => { const next = new Set(prev); if (next.has(a.platform)) next.delete(a.platform); else next.add(a.platform); return next; })} style={{ color: unbinds.has(a.platform) ? 'var(--text-muted)' : '#f53f3f', cursor: 'pointer', fontSize: 12, textDecoration: unbinds.has(a.platform) ? 'line-through' : 'none' }}>{unbinds.has(a.platform) ? '已解绑' : '解绑'}</a>
                    ) : (
                      <a onClick={() => setShowBind(true)} style={{ color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12 }}>绑定</a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'right' }}>共 4 个帐号</div>
        </div>
      )}

      {currentPath === '/open/log' && (
        <div style={{ background: 'white', borderRadius: 8, padding: 20 }}>
          <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>操作日志</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {logs.map((log, i) => (
              <div key={i} style={{
                padding: '10px 14px', background: '#fafbfc', borderRadius: 6,
                border: '1px solid var(--border-color)', fontSize: 12
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{
                    color: log.status === 'success' ? '#00b42a' : log.status === 'error' ? '#f53f3f' : '#3370ff',
                    fontWeight: 500
                  }}>{log.action}</span>
                  <span style={{ color: 'var(--text-muted)' }}>{log.time}</span>
                </div>
                <div style={{ color: 'var(--text-secondary)' }}>{log.detail}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showBind && (
        <div onClick={() => setShowBind(false)} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'white', borderRadius: 12, width: 420, padding: 28,
            boxShadow: '0 8px 40px rgba(0,0,0,0.12)'
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>绑定帐号</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: '平台', type: 'select', options: ['企业微信', '钉钉', '飞书', '微信服务号'] },
                { label: '帐号', type: 'text', placeholder: '输入平台帐号' },
                { label: '密钥', type: 'text', placeholder: '输入API密钥或Token' },
              ].map(f => (
                <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ width: 64, fontSize: 13, color: 'var(--text-muted)', flexShrink: 0 }}>{f.label}</span>
                  {f.type === 'select' ? (
                    <select value={bindForm[f.label] || ''} onChange={e => setBindForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
                      {(f as { options?: string[] }).options?.map(o => <option key={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input type="text" placeholder={f.placeholder} value={bindForm[f.label] || ''} onChange={e => setBindForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
                  )}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
              <button onClick={() => { setBindForm({}); setShowBind(false); }} style={{ padding: '8px 20px', border: '1px solid var(--border-color)', borderRadius: 6, background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)' }}>取消</button>
              <button onClick={() => { setBindForm({}); setShowBind(false); }} style={{ padding: '8px 20px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer' }}>确认绑定</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const thStyle: React.CSSProperties = { padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 };
const tdStyle: React.CSSProperties = { padding: '12px 16px', fontSize: 13 };
