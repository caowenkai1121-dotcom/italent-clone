import { useState, useEffect, useCallback } from 'react';
import { domainMappingApi, apiEndpointApi, type DomainMapping, type ApiEndpoint } from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';

interface Props { currentPath: string; onNavigate: (path: string) => void; }

const th: React.CSSProperties = { textAlign: 'left', padding: '10px 12px', fontSize: 12, color: 'var(--text-muted)', fontWeight: 500, background: 'var(--bg-subtle)', borderBottom: '1px solid var(--content-bg)', whiteSpace: 'nowrap' };
const td: React.CSSProperties = { textAlign: 'left', padding: '10px 12px', fontSize: 13, color: 'var(--text-primary)', borderBottom: '1px solid var(--content-bg)' };

const tabs = [
  { key: '/open-link/domain', label: '接口域名映射', icon: '🔗' },
  { key: '/open-link/api', label: '接口管理', icon: '🔌' },
];

const titles: Record<string, string> = { '/open-link/domain': '接口域名映射', '/open-link/api': '接口管理' };
const methodColors: Record<string, string> = { GET: 'var(--success)', POST: 'var(--primary-color)', PUT: 'var(--warning)', DELETE: 'var(--danger)' };
const linkBtn: React.CSSProperties = { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: '2px 6px' };

const domainFields: FormField[] = [
  { key: 'domain', label: '域名', required: true },
  { key: 'targetUrl', label: '目标地址' },
  { key: 'protocol', label: '协议', type: 'select', options: ['HTTP', 'HTTPS', 'gRPC', 'WebSocket', 'TCP'] },
  { key: 'port', label: '端口', type: 'number' },
  { key: 'environment', label: '环境', type: 'select', options: ['生产', '测试', '开发'] },
  { key: 'description', label: '描述' },
  { key: 'status', label: '状态', type: 'select', options: ['启用', '禁用'] },
];

const endpointFields: FormField[] = [
  { key: 'name', label: '接口名称', required: true },
  { key: 'path', label: '路径' },
  { key: 'method', label: '方法', type: 'select', options: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'] },
  { key: 'module', label: '模块' },
  { key: 'version', label: '版本' },
  { key: 'status', label: '状态', type: 'select', options: ['启用', '禁用'] },
];

export default function OpenLinkModulePage({ currentPath, onNavigate }: Props) {
  const [domains, setDomains] = useState<DomainMapping[]>([]);
  const [endpoints, setEndpoints] = useState<ApiEndpoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});

  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);  const activeTab = currentPath.startsWith('/open-link/') ? currentPath : '/open-link/domain';

  const loadData = useCallback(() => {
    setLoading(true);
    Promise.all([
      domainMappingApi.list().then(r => Array.isArray(r) ? r : (r.data || [])),
      apiEndpointApi.list().then(r => Array.isArray(r) ? r : (r.data || [])),
    ]).then(([d, e]) => {
      setDomains(d); setEndpoints(e); setLoading(false);
    }).catch(() => { setDomains([]); setEndpoints([]); setLoading(false); });
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const openCreateDomain = () => { setEditingId(null); setForm({}); setShowForm(true); };
  const openEditDomain = (d: DomainMapping) => {
    setEditingId(d.id);
    setForm({ domain: d.domain, targetUrl: d.targetUrl, protocol: d.protocol, port: String(d.port || ''), environment: d.environment, description: d.description || '', status: d.status });
    setShowForm(true);
  };
  const handleDeleteDomain = async (d: DomainMapping) => {
    if (!window.confirm(`确定删除域名映射「${d.domain}」？`)) return;
    try { await domainMappingApi.delete(d.id); loadData(); } catch { setError('删除失败'); }
  };

  const openCreateEndpoint = () => { setEditingId(null); setForm({}); setShowForm(true); };
  const openEditEndpoint = (e: ApiEndpoint) => {
    setEditingId(e.id);
    setForm({ name: e.name, path: e.path, method: e.method, module: e.module || '', version: e.version || '', status: e.status });
    setShowForm(true);
  };
  const handleDeleteEndpoint = async (e: ApiEndpoint) => {
    if (!window.confirm(`确定删除接口「${e.name}」？`)) return;
    try { await apiEndpointApi.delete(e.id); loadData(); } catch { setError('删除失败'); }
  };

  const handleSubmit = async () => {
    if (activeTab === '/open-link/domain') {
      if (!form.domain) return;
      const data: Partial<DomainMapping> = {
        domain: form.domain, targetUrl: form.targetUrl, protocol: form.protocol,
        port: Number(form.port) || 80, environment: form.environment,
        description: form.description, status: form.status || '启用',
      };
      try {
        if (editingId) { await domainMappingApi.update(editingId, data); }
        else { await domainMappingApi.create(data); }
      } catch { setError(editingId ? '更新失败' : '创建失败'); return; }
    } else {
      if (!form.name) return;
      const data: Partial<ApiEndpoint> = {
        name: form.name, path: form.path, method: form.method,
        module: form.module, version: form.version, status: form.status || '启用',
      };
      try {
        if (editingId) { await apiEndpointApi.update(editingId, data); }
        else { await apiEndpointApi.create(data); }
      } catch { setError(editingId ? '更新失败' : '创建失败'); return; }
    }
    setShowForm(false); setForm({}); setEditingId(null); loadData();
  };

  const renderDomains = () => (
    <div style={{ background: 'var(--white)', borderRadius: 8, padding: 20, border: '1px solid var(--content-bg)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <h4 style={{ margin: 0, fontSize: 14, fontWeight: 500 }}>域名映射配置 <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400 }}>共 {domains.length} 条</span></h4>
        <button onClick={openCreateDomain} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>+ 新建</button>
      </div>
      {loading ? <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>加载中...</div> : domains.length === 0 ? <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>暂无数据</div> : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr>
            <th style={th}>域名</th><th style={th}>目标地址</th><th style={th}>协议</th><th style={th}>端口</th><th style={th}>环境</th><th style={th}>描述</th><th style={th}>状态</th><th style={{ ...th, width: 120 }}>操作</th>
          </tr></thead>
          <tbody>
            {domains.map(d => (
              <tr key={d.id}>
                <td style={{ ...td, fontWeight: 500, fontFamily: 'monospace' }}>{d.domain}</td>
                <td style={{ ...td, fontFamily: 'monospace', fontSize: 12, color: 'var(--text-secondary)' }}>{d.targetUrl}</td>
                <td style={td}><span style={{ padding: '2px 6px', borderRadius: 3, fontSize: 11, background: 'var(--content-bg)', fontFamily: 'monospace' }}>{d.protocol}</span></td>
                <td style={td}>{d.port}</td>
                <td style={td}><span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 12, background: d.environment === '生产' ? '#e8ffea' : d.environment === '测试' ? '#fff7e6' : 'var(--content-bg)', color: d.environment === '生产' ? 'var(--success)' : d.environment === '测试' ? 'var(--warning)' : 'var(--text-secondary)' }}>{d.environment}</span></td>
                <td style={{ ...td, color: 'var(--text-secondary)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.description}</td>
                <td style={td}><span style={{ color: d.status === '启用' ? 'var(--success)' : 'var(--text-muted)', fontSize: 12 }}>{d.status}</span></td>
                <td style={td}>
                  <button style={linkBtn} onClick={() => openEditDomain(d)}>编辑</button>
                  <button style={{ ...linkBtn, color: 'var(--danger)' }} onClick={() => handleDeleteDomain(d)}>删除</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );

  const renderEndpoints = () => (
    <div style={{ background: 'var(--white)', borderRadius: 8, padding: 20, border: '1px solid var(--content-bg)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <h4 style={{ margin: 0, fontSize: 14, fontWeight: 500 }}>接口列表 <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400 }}>共 {endpoints.length} 条</span></h4>
        <button onClick={openCreateEndpoint} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>+ 新建</button>
      </div>
      {loading ? <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>加载中...</div> : endpoints.length === 0 ? <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>暂无数据</div> : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr>
            <th style={th}>接口名称</th><th style={th}>路径</th><th style={th}>方法</th><th style={th}>模块</th><th style={th}>版本</th><th style={th}>状态</th><th style={{ ...th, width: 120 }}>操作</th>
          </tr></thead>
          <tbody>
            {endpoints.map(e => (
              <tr key={e.id}>
                <td style={{ ...td, fontWeight: 500 }}>{e.name}</td>
                <td style={{ ...td, fontFamily: 'monospace', fontSize: 12, color: 'var(--text-secondary)' }}>{e.path}</td>
                <td style={td}><span style={{ padding: '2px 6px', borderRadius: 3, fontSize: 11, fontFamily: 'monospace', fontWeight: 600, background: (methodColors[e.method] || 'var(--content-bg)') + '18', color: methodColors[e.method] || 'var(--text-secondary)' }}>{e.method}</span></td>
                <td style={td}>{e.module}</td>
                <td style={td}><span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{e.version}</span></td>
                <td style={td}><span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 12, background: e.status === '启用' ? '#e8ffea' : 'var(--content-bg)', color: e.status === '启用' ? 'var(--success)' : 'var(--text-muted)' }}>{e.status}</span></td>
                <td style={td}>
                  <button style={linkBtn} onClick={() => openEditEndpoint(e)}>编辑</button>
                  <button style={{ ...linkBtn, color: 'var(--danger)' }} onClick={() => handleDeleteEndpoint(e)}>删除</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100%', backgroundColor: 'var(--bg-hover)' }}>
      <div style={{ width: 220, background: 'var(--white)', borderRight: '1px solid var(--border-color)', padding: '12px 0', flexShrink: 0, overflow: 'auto' }}>
        <div style={{ padding: '0 16px 12px', fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>开放应用链接</div>
        {tabs.map(t => (
          <div key={t.key} onClick={() => onNavigate(t.key)} style={{ padding: '9px 16px', cursor: 'pointer', fontSize: 13, background: activeTab === t.key ? '#e8f3ff' : 'transparent', color: activeTab === t.key ? 'var(--primary-color)' : 'var(--text-secondary)', borderRight: activeTab === t.key ? '3px solid var(--primary-color)' : '3px solid transparent', fontWeight: activeTab === t.key ? 500 : 400, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>{t.icon}</span><span>{t.label}</span>
          </div>
        ))}
      </div>
      <div style={{ flex: 1, padding: 20, overflow: 'auto' }}>
        <div style={{ marginBottom: 16 }}>
          <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 600 }}>{titles[activeTab] || '开放应用链接'}</h2>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>开放应用链接 / {titles[activeTab]}</span>
        </div>
        {activeTab !== '/open-link/domain' && activeTab !== '/open-link/api' ? null : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 20 }}>
            {[{ label: '域名映射', value: domains.length }, { label: 'API接口', value: endpoints.length }, { label: '启用域名', value: domains.filter(d => d.status === '启用').length }, { label: '启用接口', value: endpoints.filter(e => e.status === '启用').length }].map((c, i) => (
              <div key={i} style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{c.label}</div>
                <div style={{ fontSize: 28, fontWeight: 600, color: 'var(--text-primary)' }}>{c.value}</div>
              </div>
            ))}
          </div>
        )}
        {activeTab === '/open-link/domain' && renderDomains()}
        {activeTab === '/open-link/api' && renderEndpoints()}
      </div>
      <FormModal
        visible={showForm}
        title={activeTab === '/open-link/domain' ? (editingId ? '编辑域名映射' : '新建域名映射') : (editingId ? '编辑接口' : '新建接口')}
        fields={activeTab === '/open-link/domain' ? domainFields : endpointFields}
        form={form}
        setForm={setForm}
        onClose={() => { setShowForm(false); setEditingId(null); setForm({}); }}
        onConfirm={handleSubmit}
      />
    </div>
  );
}
