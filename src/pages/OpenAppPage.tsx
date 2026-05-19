import { useState, useEffect } from 'react';
import PageIcon from '../components/shared/PageIcons';
import EmptyState from '../components/shared/EmptyState';
import { openApi, dictionaryApi } from '../api/client';
import type { IntegrationApp, AppFieldMapping, AppSyncLog, OpenAccount } from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';

interface OpenAppPageProps {
  currentPath?: string;
  onNavigate?: (path: string) => void;
}

const subTabs = [
  { key: '/open/mapping', label: '人员关系映射表' },
  { key: '/open/account', label: '开放应用帐号' },
  { key: '/open/log', label: '操作日志' },
];

const mappingFields: FormField[] = [
  { key: 'fieldName', label: 'iTalent字段', required: true },
  { key: 'targetField', label: '映射目标', required: true },
  { key: 'systemName', label: '系统', required: true },
  { key: 'syncMode', label: '同步方式', type: 'select', options: ['实时同步', '定时同步', '手动同步'] },
];

const accountFields: FormField[] = [
  { key: 'platform', label: '平台', required: true },
  { key: 'account', label: '帐号', required: true },
  { key: 'status', label: '状态', type: 'select', options: ['已绑定', '未绑定', '已过期'] },
];

export default function OpenAppPage({ currentPath = '/open/mapping', onNavigate }: OpenAppPageProps) {
  const [showBind, setShowBind] = useState(false);
  const [testResults, setTestResults] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [mappingSearch, setMappingSearch] = useState('');
  const [bindForm, setBindForm] = useState<Record<string, string>>({});
  const [apps, setApps] = useState<IntegrationApp[]>([]);
  const [mappings, setMappings] = useState<AppFieldMapping[]>([]);
  const [logs, setLogs] = useState<AppSyncLog[]>([]);
  const [accounts, setAccounts] = useState<OpenAccount[]>([]);
  const [dict, setDict] = useState<Record<string, string[]>>({});

  const [showMappingForm, setShowMappingForm] = useState(false);
  const [editingMappingId, setEditingMappingId] = useState<number | null>(null);
  const [mappingForm, setMappingForm] = useState<Record<string, string>>({});

  const [showAccountForm, setShowAccountForm] = useState(false);
  const [editingAccountId, setEditingAccountId] = useState<number | null>(null);
  const [accountForm, setAccountForm] = useState<Record<string, string>>({});

  useEffect(() => {
    dictionaryApi.grouped().then(res => setDict(res.data || {})).catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      openApi.apps(), openApi.mappings(), openApi.logs(), openApi.accounts()
    ]).then(([a, m, l, ac]) => {
      if (!cancelled) {
        setApps(a.data); setMappings(m.data); setLogs(l.data); setAccounts(ac.data);
        setLoading(false);
      }
    }).catch(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const refreshMappings = async () => {
    try {
      const res = await openApi.mappings();
      setMappings(res.data);
    } catch { /* ignore */ }
  };

  const refreshAccounts = async () => {
    try {
      const res = await openApi.accounts();
      setAccounts(res.data);
    } catch { /* ignore */ }
  };

  const openMappingCreate = () => {
    setEditingMappingId(null);
    setMappingForm({});
    setShowMappingForm(true);
  };

  const openMappingEdit = (m: AppFieldMapping) => {
    setEditingMappingId(m.id);
    setMappingForm({
      fieldName: m.fieldName,
      targetField: m.targetField,
      systemName: m.systemName,
      syncMode: m.syncMode,
    });
    setShowMappingForm(true);
  };

  const handleMappingDelete = async (m: AppFieldMapping) => {
    if (!window.confirm(`确定删除映射「${m.fieldName} → ${m.targetField}」？`)) return;
    try { await openApi.deleteMapping(m.id); refreshMappings(); } catch { /* ignore */ }
  };

  const handleMappingSubmit = async () => {
    if (!mappingForm.fieldName) return;
    const data: Partial<AppFieldMapping> = {
      fieldName: mappingForm.fieldName,
      targetField: mappingForm.targetField,
      systemName: mappingForm.systemName,
      syncMode: mappingForm.syncMode || '手动同步',
    };
    try {
      if (editingMappingId) {
        await openApi.updateMapping(editingMappingId, data);
      } else {
        await openApi.createMapping(data);
      }
    } catch { return; }
    setShowMappingForm(false);
    setMappingForm({});
    setEditingMappingId(null);
    refreshMappings();
  };

  const openAccountEdit = (a: OpenAccount) => {
    setEditingAccountId(a.id);
    setAccountForm({
      platform: a.platform,
      account: a.account,
      status: a.status,
    });
    setShowAccountForm(true);
  };

  const handleAccountDelete = async (a: OpenAccount) => {
    if (!window.confirm(`确定删除帐号「${a.platform} - ${a.account}」？`)) return;
    try { await openApi.deleteAccount(a.id); refreshAccounts(); } catch { /* ignore */ }
  };

  const handleAccountSubmit = async () => {
    if (!accountForm.platform || editingAccountId == null) return;
    try {
      await openApi.updateAccount(editingAccountId, {
        platform: accountForm.platform,
        account: accountForm.account,
        status: accountForm.status,
      });
    } catch { return; }
    setShowAccountForm(false);
    setAccountForm({});
    setEditingAccountId(null);
    refreshAccounts();
  };

  const filteredMappings = mappings.filter(m => !mappingSearch || m.fieldName.includes(mappingSearch) || m.targetField.includes(mappingSearch) || m.systemName.includes(mappingSearch));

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

      {loading ? (
        <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, background: 'white', borderRadius: 8 }}>加载中...</div>
      ) : (
      <>
      {currentPath === '/open/mapping' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }}>
            {apps.map(app => (
              <div key={app.name} style={{
                background: 'white', borderRadius: 8, padding: 20, textAlign: 'center',
                border: '1px solid var(--border-color)'
              }}>
                <div style={{ fontSize: 32, marginBottom: 10 }}><PageIcon name={app.name} size={32} /></div>
                <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 4 }}>{app.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10 }}>{app.description}</div>
                <span style={{
                  padding: '2px 10px', borderRadius: 10, fontSize: 11,
                  background: app.status === '已连接' ? '#f0fff4' : '#fff7e6',
                  color: app.status === '已连接' ? 'var(--success)' : 'var(--warning)'
                }}>{app.status}</span>
                <button onClick={async () => {
                  try {
                    const res = await openApi.testConnection(app.name);
                    setTestResults(prev => ({ ...prev, [app.name]: res.message }));
                  } catch {
                    setTestResults(prev => ({ ...prev, [app.name]: '连接失败' }));
                  }
                }} style={{ marginTop: 8, padding: '4px 12px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'white', fontSize: 11, cursor: 'pointer', color: testResults[app.name] ? testResults[app.name] === '连接失败' ? 'var(--danger)' : 'var(--success)' : 'var(--text-secondary)', width: '100%' }}>{testResults[app.name] || '测试连接'}</button>
              </div>
            ))}
          </div>

          <div style={{ background: 'white', borderRadius: 8, padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h4 style={{ fontSize: 14, fontWeight: 600 }}>人员关系映射表</h4>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input placeholder="搜索映射" value={mappingSearch} onChange={e => setMappingSearch(e.target.value)} style={{ padding: '4px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, width: 160 }} />
                <button onClick={openMappingCreate} style={{ padding: '4px 14px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 12, cursor: 'pointer' }}>+ 新建映射</button>
              </div>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <th style={{ padding: '8px 12px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 }}>iTalent字段</th>
                  <th style={{ padding: '8px 12px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 }}>映射目标</th>
                  <th style={{ padding: '8px 12px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 }}>系统</th>
                  <th style={{ padding: '8px 12px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 }}>同步方式</th>
                  <th style={{ padding: '8px 12px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400, width: 120 }}>操作</th>
                </tr>
              </thead>
              <tbody>
                {filteredMappings.length === 0 ? (
                  <tr><td colSpan={5} style={{ padding: 0 }}><EmptyState title="暂无匹配的映射" description="点击上方按钮新建第一个映射" actionLabel="新建映射" onAction={openMappingCreate} /></td></tr>
                ) : (
                  filteredMappings.map((m, i) => (
                  <tr key={m.id || i} style={{ borderBottom: '1px solid var(--bg-hover)' }}>
                    <td style={{ padding: '10px 12px', fontSize: 13, fontWeight: 500 }}>{m.fieldName}</td>
                    <td style={{ padding: '10px 12px', fontSize: 13, color: 'var(--text-secondary)' }}>{m.targetField}</td>
                    <td style={{ padding: '10px 12px', fontSize: 13, color: 'var(--text-secondary)' }}>{m.systemName}</td>
                    <td style={{ padding: '10px 12px', fontSize: 12, color: 'var(--primary-color)' }}>{m.syncMode}</td>
                    <td style={{ padding: '10px 12px' }}>
                      <button onClick={() => openMappingEdit(m)} style={{ ...linkBtn }}>编辑</button>
                      <button onClick={() => handleMappingDelete(m)} style={{ ...linkBtn, color: 'var(--danger)' }}>删除</button>
                    </td>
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
              <tr style={{ borderBottom: '1px solid var(--border-color)', background: 'var(--bg-disabled)' }}>
                <th style={thStyle}>平台</th><th style={thStyle}>帐号</th><th style={thStyle}>绑定时间</th><th style={thStyle}>状态</th><th style={{ ...thStyle, width: 160 }}>操作</th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((a, i) => (
                <tr key={a.id || i} style={{ borderBottom: '1px solid var(--bg-hover)' }}>
                  <td style={{ ...tdStyle, fontWeight: 500 }}>{a.platform}</td>
                  <td style={{ ...tdStyle, color: 'var(--text-secondary)' }}>{a.account}</td>
                  <td style={{ ...tdStyle, color: 'var(--text-muted)', fontSize: 12 }}>{a.bindTime}</td>
                  <td style={tdStyle}>
                    <span style={{
                      padding: '2px 8px', borderRadius: 3, fontSize: 12,
                      background: a.status === '已绑定' ? '#f0fff4' : 'var(--bg-hover)',
                      color: a.status === '已绑定' ? 'var(--success)' : 'var(--text-muted)'
                    }}>{a.status}</span>
                  </td>
                  <td style={tdStyle}>
                    <button onClick={() => openAccountEdit(a)} style={linkBtn}>编辑</button>
                    <button onClick={() => handleAccountDelete(a)} style={{ ...linkBtn, color: 'var(--danger)' }}>删除</button>
                    {a.status === '已绑定' ? (
                      <button onClick={async () => {
                        try {
                          await openApi.unbindAccount(a.id);
                          refreshAccounts();
                        } catch { /* ignore */ }
                      }} style={{ ...linkBtn, color: 'var(--danger)' }}>解绑</button>
                    ) : (
                      <button onClick={() => setShowBind(true)} style={{ ...linkBtn, color: 'var(--primary-color)' }}>绑定</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'right' }}>共 {accounts.length} 个帐号</div>
        </div>
      )}

      {currentPath === '/open/log' && (
        <div style={{ background: 'white', borderRadius: 8, padding: 20 }}>
          <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>操作日志</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {logs.map((log, i) => (
              <div key={i} style={{
                padding: '10px 14px', background: 'var(--bg-disabled)', borderRadius: 6,
                border: '1px solid var(--border-color)', fontSize: 12
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{
                    color: log.status === 'success' ? 'var(--success)' : log.status === 'error' ? 'var(--danger)' : 'var(--primary-color)',
                    fontWeight: 500
                  }}>{log.action}</span>
                  <span style={{ color: 'var(--text-muted)' }}>{log.createdAt?.replace('T', ' ').substring(0, 19)}</span>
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
                { label: '平台', type: 'select', options: (dict.openPlatform || ['企业微信', '钉钉', '飞书', '微信服务号']) },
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
              <button onClick={async () => {
                try {
                  await openApi.bindAccount({
                    platform: bindForm['平台'],
                    account: bindForm['帐号'],
                  });
                  refreshAccounts();
                  setBindForm({});
                  setShowBind(false);
                } catch { /* ignore */ }
              }} style={{ padding: '8px 20px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer' }}>确认绑定</button>
            </div>
          </div>
        </div>
      )}

      </>

      )}

      <FormModal
        visible={showMappingForm}
        title={editingMappingId ? '编辑映射' : '新建映射'}
        fields={mappingFields}
        form={mappingForm}
        setForm={setMappingForm}
        onClose={() => { setShowMappingForm(false); setMappingForm({}); setEditingMappingId(null); }}
        onConfirm={handleMappingSubmit}
      />

      <FormModal
        visible={showAccountForm}
        title="编辑帐号"
        fields={accountFields}
        form={accountForm}
        setForm={setAccountForm}
        onClose={() => { setShowAccountForm(false); setAccountForm({}); setEditingAccountId(null); }}
        onConfirm={handleAccountSubmit}
      />
    </div>
  );
}

const thStyle: React.CSSProperties = { padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 };
const tdStyle: React.CSSProperties = { padding: '12px 16px', fontSize: 13 };
const linkBtn: React.CSSProperties = { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: '2px 4px' };
