import { useState, useEffect, useCallback } from 'react';
import { oceanThemeApi, type OceanTheme } from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';
import ModuleSettings from '../components/ModuleSettings';

interface Props { currentPath: string; onNavigate: (path: string) => void; }

const th: React.CSSProperties = { textAlign: 'left', padding: '10px 12px', fontSize: 12, color: 'var(--text-muted)', fontWeight: 500, background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)', whiteSpace: 'nowrap' };
const td: React.CSSProperties = { textAlign: 'left', padding: '10px 12px', fontSize: 13, color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)' };
const linkBtn: React.CSSProperties = { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: '2px 6px' };

const tabs = [
  { key: '/ocean/my-themes', label: '我的主题', icon: '🎨' },
  { key: '/ocean/system-themes', label: '系统主题', icon: '🖼️' },
  { key: '/ocean/settings', label: '我的设置', icon: '⚙️' },
];

const titles: Record<string, string> = { '/ocean/my-themes': '我的主题', '/ocean/system-themes': '系统主题', '/ocean/settings': '我的设置' };

const themeFields: FormField[] = [
  { key: 'name', label: '名称', required: true },
  { key: 'description', label: '描述', type: 'textarea', placeholder: '主题描述...' },
  { key: 'themeType', label: '主题类型', type: 'select', options: ['我的主题', '系统主题'] },
  { key: 'primaryColor', label: '主色调', placeholder: '例如：#3370ff' },
  { key: 'layout', label: '布局', type: 'select', options: ['sidebar', 'top'] },
  { key: 'status', label: '状态', type: 'select', options: ['启用', '禁用'] },
  { key: 'creator', label: '创建者' },
];

export default function OceanModulePage({ currentPath, onNavigate }: Props) {
  const [themes, setThemes] = useState<OceanTheme[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const activeTab = currentPath.startsWith('/ocean/') ? currentPath : '/ocean/my-themes';

  const loadThemes = useCallback(() => {
    setLoading(true);
    oceanThemeApi.list().then(res => {
      const arr = Array.isArray(res) ? res : (res.data || []);
      setThemes(arr); setLoading(false);
    }).catch(() => { setLoading(false); });
  }, []);

  useEffect(() => { loadThemes(); }, [loadThemes]);

  const refresh = () => loadThemes();

  const openCreate = () => {
    setEditingId(null);
    setForm({ themeType: activeTab === '/ocean/system-themes' ? '系统主题' : '我的主题', status: '启用' });
    setShowForm(true);
  };

  const openEdit = (t: OceanTheme) => {
    setEditingId(t.id);
    setForm({
      name: t.name, description: t.description || '', themeType: t.themeType,
      primaryColor: t.primaryColor, layout: t.layout, status: t.status,
      creator: t.creator || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (t: OceanTheme) => {
    if (!window.confirm(`确定删除主题「${t.name}」？`)) return;
    try { await oceanThemeApi.delete(t.id); refresh(); } catch { alert('删除失败'); }
  };

  const handleSubmit = async () => {
    if (!form.name) return;
    const data: Partial<OceanTheme> = {
      name: form.name, description: form.description, themeType: form.themeType,
      primaryColor: form.primaryColor, layout: form.layout,
      status: form.status || '启用', creator: form.creator,
    };
    try {
      if (editingId) {
        await oceanThemeApi.update(editingId, data);
      } else {
        await oceanThemeApi.create(data);
      }
    } catch { alert(editingId ? '更新失败' : '创建失败'); return; }
    setShowForm(false); setForm({}); setEditingId(null); refresh();
  };

  const filtered = activeTab === '/ocean/my-themes' ? themes.filter(t => t.themeType === '我的主题') : activeTab === '/ocean/system-themes' ? themes.filter(t => t.themeType === '系统主题') : themes;
  const showSettings = activeTab === '/ocean/settings';

  return (
    <div style={{ display: 'flex', minHeight: '100%', backgroundColor: 'var(--bg-hover)' }}>
      <div style={{ width: 220, background: 'var(--white)', borderRight: '1px solid var(--border-color)', padding: '12px 0', flexShrink: 0, overflow: 'auto' }}>
        <div style={{ padding: '0 16px 12px', fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>Ocean</div>
        {tabs.map(t => (
          <div key={t.key} onClick={() => onNavigate(t.key)} style={{ padding: '9px 16px', cursor: 'pointer', fontSize: 13, background: activeTab === t.key ? '#e8f3ff' : 'transparent', color: activeTab === t.key ? 'var(--primary-color)' : 'var(--text-secondary)', borderRight: activeTab === t.key ? '3px solid var(--primary-color)' : '3px solid transparent', fontWeight: activeTab === t.key ? 500 : 400, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>{t.icon}</span><span>{t.label}</span>
          </div>
        ))}
      </div>
      <div style={{ flex: 1, padding: 20, overflow: 'auto' }}>
        <div style={{ marginBottom: 16 }}>
          <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 600 }}>{titles[activeTab] || 'Ocean'}</h2>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Ocean / {titles[activeTab]}</span>
        </div>
        {showSettings ? (
          <ModuleSettings title="Ocean主题设置" description="主题偏好、默认配色和布局风格配置" moduleKey="ocean"
            fields={[
              { key: 'defaultTheme', label: '默认主题', type: 'select', options: ['经典蓝', '暗夜模式', '清新绿', '中国红', '科技紫'], defaultValue: '经典蓝' },
              { key: 'defaultLayout', label: '默认布局', type: 'select', options: ['sidebar', 'top'], defaultValue: 'sidebar' },
              { key: 'enableCustomThemes', label: '允许自定义主题', type: 'toggle', defaultValue: 'true' },
              { key: 'autoSwitchDark', label: '自动切换暗夜模式', type: 'toggle', defaultValue: 'false' },
              { key: 'fontScale', label: '字体缩放比例', type: 'select', options: ['小', '标准', '大', '特大'], defaultValue: '标准' },
            ]} />
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 20 }}>
              {[{ label: '主题总数', value: filtered.length }, { label: '默认主题', value: filtered.filter(t => t.isDefault).length }, { label: '启用中', value: filtered.filter(t => t.status === '启用').length }, { label: '创建者', value: [...new Set(filtered.map(t => t.creator))].length }].map((c, i) => (
                <div key={i} style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{c.label}</div>
                  <div style={{ fontSize: 28, fontWeight: 600, color: 'var(--text-primary)' }}>{c.value}</div>
                </div>
              ))}
            </div>
            <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border-color)' }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span>
                  <span style={{ fontSize: 14, fontWeight: 500 }}>{titles[activeTab]}</span>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>共 {filtered.length} 条</span>
                </span>
                <button onClick={openCreate} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>+ 新建主题</button>
              </div>
              {loading ? <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>加载中...</div> : filtered.length === 0 ? <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>暂无数据</div> : (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead><tr style={{ background: 'var(--bg-subtle)' }}>
                    <th style={th}>名称</th><th style={th}>描述</th><th style={th}>类型</th><th style={th}>主色调</th><th style={th}>布局</th><th style={th}>状态</th><th style={th}>创建者</th><th style={{ ...th, width: 120 }}>操作</th>
                  </tr></thead>
                  <tbody>
                    {filtered.map(t => (
                      <tr key={t.id}>
                        <td style={{ ...td, fontWeight: 500 }}>
                          {t.name}
                          {t.isDefault && <span style={{ fontSize: 10, padding: '1px 5px', borderRadius: 3, background: (t.primaryColor || '#3370ff') + '22', color: t.primaryColor || 'var(--primary-color)', marginLeft: 6 }}>默认</span>}
                        </td>
                        <td style={{ ...td, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.description || '-'}</td>
                        <td style={td}>{t.themeType}</td>
                        <td style={td}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <div style={{ width: 16, height: 16, borderRadius: 3, background: t.primaryColor, flexShrink: 0 }} />
                            <span>{t.primaryColor}</span>
                          </div>
                        </td>
                        <td style={td}>{t.layout}</td>
                        <td style={td}>
                          <span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 11, background: t.status === '启用' ? '#f0fff4' : '#fff7e6', color: t.status === '启用' ? 'var(--success)' : '#f7ba1e' }}>{t.status}</span>
                        </td>
                        <td style={td}>{t.creator || '-'}</td>
                        <td style={td}>
                          <button style={linkBtn} onClick={() => openEdit(t)}>编辑</button>
                          <button style={{ ...linkBtn, color: 'var(--danger)' }} onClick={() => handleDelete(t)}>删除</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}
      </div>
      <FormModal
        visible={showForm}
        title={editingId ? '编辑主题' : '新建主题'}
        fields={themeFields}
        form={form}
        setForm={setForm}
        onClose={() => { setShowForm(false); setEditingId(null); setForm({}); }}
        onConfirm={handleSubmit}
      />
    </div>
  );
}
