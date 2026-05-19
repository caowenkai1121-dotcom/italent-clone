import { useState, useEffect, useCallback } from 'react';
import { integrationApi, openApi, mentorApi, type IntegrationTask, type IntegrationApp, type AppFieldMapping, type Mentor } from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';
import EmptyState from '../components/shared/EmptyState';

const tabs = [
  { key: 'plan', label: '融入计划', icon: '📋' },
  { key: 'apps', label: '接口管理', icon: '🔌' },
  { key: 'mappings', label: '接口域名映射', icon: '🔗' },
];

const titles: Record<string, string> = {
  plan: '我的融入计划',
  apps: '接口管理',
  mappings: '接口域名映射',
};

const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12, borderBottom: '1px solid var(--border-color)' };
const td: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap', borderBottom: '1px solid var(--content-bg)' };
const linkBtn: React.CSSProperties = { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: '2px 6px' };
const pageBtnStyle = (disabled: boolean): React.CSSProperties => ({ padding: '4px 12px', border: '1px solid var(--border-color)', borderRadius: 4, background: disabled ? '#f5f5f5' : 'var(--white)', color: disabled ? '#c9cdd4' : 'var(--text-secondary)', cursor: disabled ? 'default' : 'pointer', fontSize: 12 });

const appFields: FormField[] = [
  { key: 'name', label: '应用名称', required: true, placeholder: '例如：企业微信' },
  { key: 'description', label: '描述', type: 'textarea', placeholder: '接口用途说明' },
  { key: 'icon', label: '图标', placeholder: '图标URL或图标名' },
  { key: 'status', label: '状态', type: 'select', options: ['启用', '停用'] },
];

const mappingFields: FormField[] = [
  { key: 'fieldName', label: '字段名', required: true, placeholder: '例如：employeeName' },
  { key: 'targetField', label: '目标字段', required: true, placeholder: '例如：name' },
  { key: 'systemName', label: '系统名称', placeholder: '例如：HR系统' },
  { key: 'syncMode', label: '同步模式', type: 'select', options: ['实时同步', '定时同步', '手动同步'] },
];

export default function IntegrationPage() {
  const [activeTab, setActiveTab] = useState('plan');

  // ---- Plan tab state (existing) ----
  const [tasks, setTasks] = useState<IntegrationTask[]>([]);
  const [planLoading, setPlanLoading] = useState(true);
  const [msgSent, setMsgSent] = useState(false);
  const [mentor, setMentor] = useState<Mentor | null>(null);

  useEffect(() => {
    let cancelled = false;
    integrationApi.tasks()
      .then(d => { if (!cancelled) { setTasks(d); setPlanLoading(false); } })
      .catch(() => { if (!cancelled) setPlanLoading(false); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    mentorApi.list({}).then(res => { if (res.data?.length > 0) setMentor(res.data[0]); }).catch(() => {});
  }, []);

  // ---- Apps tab state ----
  const [apps, setApps] = useState<IntegrationApp[]>([]);
  const [appsLoading, setAppsLoading] = useState(false);
  const [showAppForm, setShowAppForm] = useState(false);
  const [editingAppId, setEditingAppId] = useState<number | null>(null);
  const [appForm, setAppForm] = useState<Record<string, string>>({});
  const [appPage, setAppPage] = useState(1);
  const [appPageSize] = useState(10);

  const loadApps = useCallback(() => {
    setAppsLoading(true);
    openApi.apps()
      .then(res => { setApps(res.data || []); setAppsLoading(false); })
      .catch(() => { setApps([]); setAppsLoading(false); });
  }, []);

  useEffect(() => { if (activeTab === 'apps') loadApps(); }, [activeTab, loadApps]);

  const refreshApps = () => loadApps();

  const openCreateApp = () => { setEditingAppId(null); setAppForm({}); setShowAppForm(true); };
  const openEditApp = (a: IntegrationApp) => {
    setEditingAppId(a.id);
    setAppForm({ name: a.name, description: a.description || '', icon: a.icon || '', status: a.status });
    setShowAppForm(true);
  };

  const handleDeleteApp = async (a: IntegrationApp) => {
    if (!window.confirm(`确定删除应用「${a.name}」？`)) return;
    try { await openApi.deleteApp(a.id); refreshApps(); } catch { setError('删除失败'); }
  };

  const handleSubmitApp = async () => {
    if (!appForm.name) return;
    const data: Partial<IntegrationApp> = {
      name: appForm.name, description: appForm.description,
      icon: appForm.icon, status: appForm.status || '启用',
    };
    try {
      if (editingAppId) {
        await openApi.updateApp(editingAppId, data);
      } else {
        await openApi.createApp(data);
      }
    } catch { setError(editingAppId ? '更新失败' : '创建失败'); return; }
    setShowAppForm(false); setAppForm({}); setEditingAppId(null); refreshApps();
  };

  // ---- Mappings tab state ----
  const [mappings, setMappings] = useState<AppFieldMapping[]>([]);
  const [mappingsLoading, setMappingsLoading] = useState(false);
  const [showMappingForm, setShowMappingForm] = useState(false);
  const [editingMappingId, setEditingMappingId] = useState<number | null>(null);
  const [mappingForm, setMappingForm] = useState<Record<string, string>>({});
  const [mappingPage, setMappingPage] = useState(1);
  const [mappingPageSize] = useState(10);

  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);
  const loadMappings = useCallback(() => {
    setMappingsLoading(true);
    openApi.mappings()
      .then(res => { setMappings(res.data || []); setMappingsLoading(false); })
      .catch(() => { setMappings([]); setMappingsLoading(false); });
  }, []);

  useEffect(() => { if (activeTab === 'mappings') loadMappings(); }, [activeTab, loadMappings]);

  const refreshMappings = () => loadMappings();

  const openCreateMapping = () => { setEditingMappingId(null); setMappingForm({}); setShowMappingForm(true); };
  const openEditMapping = (m: AppFieldMapping) => {
    setEditingMappingId(m.id);
    setMappingForm({ fieldName: m.fieldName, targetField: m.targetField, systemName: m.systemName || '', syncMode: m.syncMode });
    setShowMappingForm(true);
  };

  const handleDeleteMapping = async (m: AppFieldMapping) => {
    if (!window.confirm(`确定删除映射「${m.fieldName} → ${m.targetField}」？`)) return;
    try { await openApi.deleteMapping(m.id); refreshMappings(); } catch { setError('删除失败'); }
  };

  const handleSubmitMapping = async () => {
    if (!mappingForm.fieldName || !mappingForm.targetField) return;
    const data: Partial<AppFieldMapping> = {
      fieldName: mappingForm.fieldName, targetField: mappingForm.targetField,
      systemName: mappingForm.systemName, syncMode: mappingForm.syncMode || '手动同步',
    };
    try {
      if (editingMappingId) {
        await openApi.updateMapping(editingMappingId, data);
      } else {
        await openApi.createMapping(data);
      }
    } catch { setError(editingMappingId ? '更新失败' : '创建失败'); return; }
    setShowMappingForm(false); setMappingForm({}); setEditingMappingId(null); refreshMappings();
  };

  // ---- Render ----
  const renderContent = () => {
    switch (activeTab) {
      case 'plan':
        return <PlanTab tasks={tasks} loading={planLoading} msgSent={msgSent} setMsgSent={setMsgSent} mentor={mentor} />;
      case 'apps':
        return <AppsTab
          apps={apps} loading={appsLoading}
          page={appPage} pageSize={appPageSize}
          onPageChange={setAppPage}
          onEdit={openEditApp} onDelete={handleDeleteApp} onCreate={openCreateApp}
        />;
      case 'mappings':
        return <MappingsTab
          mappings={mappings} loading={mappingsLoading}
          page={mappingPage} pageSize={mappingPageSize}
          onPageChange={setMappingPage}
          onEdit={openEditMapping} onDelete={handleDeleteMapping} onCreate={openCreateMapping}
        />;
      default:
        return null;
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100%', backgroundColor: 'var(--bg-hover)' }}>
      {/* Sidebar */}
      <div style={{ width: 220, background: 'var(--white)', borderRight: '1px solid var(--border-color)', padding: '12px 0', flexShrink: 0, overflow: 'auto' }}>
        <div style={{ padding: '0 16px 12px', fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>接入集成</div>
        {tabs.map(t => (
          <div key={t.key} onClick={() => setActiveTab(t.key)}
            style={{
              padding: '9px 16px', cursor: 'pointer', fontSize: 13,
              background: activeTab === t.key ? '#e8f3ff' : 'transparent',
              color: activeTab === t.key ? 'var(--primary-color)' : 'var(--text-secondary)',
              borderRight: activeTab === t.key ? '3px solid var(--primary-color)' : '3px solid transparent',
              fontWeight: activeTab === t.key ? 500 : 400, display: 'flex', alignItems: 'center', gap: 8,
            }}>
            <span>{t.icon}</span><span>{t.label}</span>
          </div>
        ))}
      </div>

      {/* Content */}
      <div style={{ flex: 1, padding: 20, overflow: 'auto' }}>
        <div style={{ marginBottom: 16 }}>
          <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 600 }}>{titles[activeTab]}</h2>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>接入集成 / {titles[activeTab]}</span>
        </div>
        {renderContent()}
      </div>

      {/* App FormModal */}
      <FormModal
        visible={showAppForm}
        title={editingAppId ? '编辑应用' : '新建应用'}
        fields={appFields}
        form={appForm}
        setForm={setAppForm}
        onClose={() => { setShowAppForm(false); setEditingAppId(null); setAppForm({}); }}
        onConfirm={handleSubmitApp}
      />

      {/* Mapping FormModal */}
      <FormModal
        visible={showMappingForm}
        title={editingMappingId ? '编辑字段映射' : '新建字段映射'}
        fields={mappingFields}
        form={mappingForm}
        setForm={setMappingForm}
        onClose={() => { setShowMappingForm(false); setEditingMappingId(null); setMappingForm({}); }}
        onConfirm={handleSubmitMapping}
      />
    </div>
  );
}

// ---- Tab components ----

function PlanTab({ tasks, loading, msgSent, setMsgSent, mentor }: {
  tasks: IntegrationTask[];
  loading: boolean;
  msgSent: boolean;
  setMsgSent: (v: boolean) => void;
  mentor: Mentor | null;
}) {
  const statusMap: Record<string, { label: string; color: string; bg: string }> = {
    '已完成': { label: '已完成', color: 'var(--success)', bg: '#f0fff4' },
    '进行中': { label: '进行中', color: 'var(--primary-color)', bg: '#f0f4ff' },
    '待完成': { label: '待开始', color: 'var(--text-muted)', bg: 'var(--bg-hover)' },
  };

  const doneCount = tasks.filter(t => t.status === '已完成').length;

  if (loading) {
    return <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)', background: 'var(--white)', borderRadius: 8 }}>加载中...</div>;
  }

  return (
    <div>
      <div style={{ background: 'linear-gradient(135deg, var(--primary-color), #5b8cff)', borderRadius: 8, padding: 24, marginBottom: 20, color: 'white' }}>
        <h3 style={{ fontSize: 20, fontWeight: 600, marginBottom: 8 }}>我的融入计划</h3>
        <p style={{ fontSize: 13, opacity: 0.9 }}>欢迎加入团队！以下是为你定制的融入计划，请按步骤完成。</p>
        <div style={{ display: 'flex', gap: 32, marginTop: 16 }}>
          <div>
            <div style={{ fontSize: 28, fontWeight: 700 }}>{doneCount}<span style={{ fontSize: 14, fontWeight: 400, opacity: 0.8 }}>/{tasks.length}</span></div>
            <div style={{ fontSize: 12, opacity: 0.8, marginTop: 4 }}>已完成</div>
          </div>
          <div style={{ width: 1, background: 'rgba(255,255,255,0.3)' }} />
          <div>
            <div style={{ fontSize: 28, fontWeight: 700 }}>{tasks.length > 0 ? Math.round(doneCount / tasks.length * 100) : 0}%</div>
            <div style={{ fontSize: 12, opacity: 0.8, marginTop: 4 }}>整体进度</div>
          </div>
        </div>
        <div style={{ marginTop: 12, height: 6, background: 'rgba(255,255,255,0.25)', borderRadius: 3, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${tasks.length > 0 ? Math.round(doneCount / tasks.length * 100) : 0}%`, background: 'white', borderRadius: 3, transition: 'width 0.5s' }} />
        </div>
      </div>

      <div style={{ background: 'white', borderRadius: 8, padding: 24, marginBottom: 20, display: 'flex', gap: 20, alignItems: 'center' }}>
        <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#f0f4ff', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 600, flexShrink: 0 }}>{mentor?.name?.[0] || '?'}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>你的入职导师</div>
          {mentor ? (
            <>
              <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 2 }}>{mentor.name}</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{mentor.department} · {mentor.position}</div>
              <div style={{ marginTop: 6, fontSize: 12, color: 'var(--text-muted)' }}>首次面谈：{mentor.startDate} · <span style={{ color: 'var(--primary-color)', cursor: 'pointer' }} onClick={() => setMsgSent(true)}>{msgSent ? '已发送' : '发送消息'}</span></div>
            </>
          ) : (
            <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>暂无分配导师</div>
          )}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12, textAlign: 'center' }}>
          <div style={{ padding: '4px 12px', background: '#f0fff4', color: 'var(--success)', borderRadius: 4, whiteSpace: 'nowrap' }}>已完成</div>
          <div style={{ padding: '4px 12px', background: '#f0f4ff', color: 'var(--primary-color)', borderRadius: 4, whiteSpace: 'nowrap' }}>进行中</div>
          <div style={{ padding: '4px 12px', background: 'var(--bg-hover)', color: 'var(--text-muted)', borderRadius: 4, whiteSpace: 'nowrap' }}>待开始</div>
        </div>
      </div>

      <div style={{ background: 'white', borderRadius: 8, padding: 24 }}>
        <h4 style={{ fontSize: 15, fontWeight: 600, marginBottom: 20 }}>任务列表</h4>
        {tasks.length === 0 ? (
          <EmptyState title="暂无融入计划任务" description="完成入职流程后将自动生成融入计划" />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {tasks.map((task, i) => {
              const st = statusMap[task.status] || { label: task.status, color: 'var(--text-muted)', bg: 'var(--bg-hover)' };
              const isDone = task.status === '已完成';
              const isDoing = task.status === '进行中';
              return (
                <div key={task.id || i} style={{
                  display: 'flex', alignItems: 'center', gap: 16,
                  padding: '14px 0', borderBottom: i < tasks.length - 1 ? '1px solid var(--bg-hover)' : 'none'
                }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: '50%',
                    background: isDone ? '#f0fff4' : isDoing ? '#f0f4ff' : 'var(--bg-hover)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: st.color, fontSize: 16, flexShrink: 0
                  }}>
                    {isDone ? '✓' : isDoing ? '●' : i + 1}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 500, color: task.status === '待完成' ? 'var(--text-muted)' : 'var(--text-primary)' }}>
                      {task.taskName}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{task.description}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{
                      padding: '2px 10px', borderRadius: 10, fontSize: 12,
                      background: st.bg, color: st.color
                    }}>{st.label}</span>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{task.dueDate}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function AppsTab({ apps, loading, page, pageSize, onPageChange, onEdit, onDelete, onCreate }: {
  apps: IntegrationApp[];
  loading: boolean;
  page: number;
  pageSize: number;
  onPageChange: (p: number) => void;
  onEdit: (a: IntegrationApp) => void;
  onDelete: (a: IntegrationApp) => void;
  onCreate: () => void;
}) {
  if (loading) {
    return <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)', background: 'var(--white)', borderRadius: 8 }}>加载中...</div>;
  }

  const total = apps.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const pagedApps = apps.slice((page - 1) * pageSize, page * pageSize);
  const activeCount = apps.filter(a => a.status === '启用').length;

  return (
    <div>
      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { label: '应用总数', value: String(total), color: 'var(--primary-color)' },
          { label: '已启用', value: String(activeCount), color: 'var(--success)' },
          { label: '已停用', value: String(total - activeCount), color: 'var(--text-muted)' },
        ].map(s => (
          <div key={s.label} style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontSize: 22, fontWeight: 600, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--content-bg)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>
            <span style={{ fontSize: 14, fontWeight: 500 }}>接入应用</span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>共 {total} 个</span>
          </span>
          <button onClick={onCreate} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>+ 新建应用</button>
        </div>
        {pagedApps.length === 0 ? (
          <EmptyState title="暂无接入应用" description="点击上方按钮新建第一个应用" actionLabel="新建应用" onAction={onCreate} />
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--bg-subtle)' }}>
                <th style={th}>应用名称</th>
                <th style={th}>描述</th>
                <th style={th}>图标</th>
                <th style={th}>状态</th>
                <th style={{ ...th, width: 120 }}>操作</th>
              </tr>
            </thead>
            <tbody>
              {pagedApps.map(a => (
                <tr key={a.id}>
                  <td style={{ ...td, fontWeight: 500 }}>{a.name}</td>
                  <td style={{ ...td, color: 'var(--text-muted)', maxWidth: 240, overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.description || '-'}</td>
                  <td style={td}>{a.icon || '-'}</td>
                  <td style={td}>
                    <span style={{
                      padding: '2px 8px', borderRadius: 4, fontSize: 11,
                      background: a.status === '启用' ? '#f0fff4' : 'var(--bg-hover)',
                      color: a.status === '启用' ? 'var(--success)' : 'var(--text-muted)',
                    }}>{a.status || '未知'}</span>
                  </td>
                  <td style={td}>
                    <button style={linkBtn} onClick={() => onEdit(a)}>编辑</button>
                    <button style={{ ...linkBtn, color: 'var(--danger)' }} onClick={() => onDelete(a)}>删除</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {total > 0 && (
          <div style={{ padding: '10px 16px', borderTop: '1px solid var(--content-bg)', fontSize: 12, color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>每页 {pageSize} 条</span>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span>共 {total} 条记录</span>
              <button disabled={page <= 1} onClick={() => onPageChange(page - 1)} style={pageBtnStyle(page <= 1)}>上一页</button>
              <span style={{ fontSize: 12 }}>第 {page}/{totalPages} 页</span>
              <button disabled={page >= totalPages} onClick={() => onPageChange(page + 1)} style={pageBtnStyle(page >= totalPages)}>下一页</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function MappingsTab({ mappings, loading, page, pageSize, onPageChange, onEdit, onDelete, onCreate }: {
  mappings: AppFieldMapping[];
  loading: boolean;
  page: number;
  pageSize: number;
  onPageChange: (p: number) => void;
  onEdit: (m: AppFieldMapping) => void;
  onDelete: (m: AppFieldMapping) => void;
  onCreate: () => void;
}) {
  if (loading) {
    return <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)', background: 'var(--white)', borderRadius: 8 }}>加载中...</div>;
  }

  const total = mappings.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const pagedMappings = mappings.slice((page - 1) * pageSize, page * pageSize);

  const syncModeCounts: Record<string, number> = {};
  mappings.forEach(m => { syncModeCounts[m.syncMode] = (syncModeCounts[m.syncMode] || 0) + 1; });

  return (
    <div>
      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { label: '映射总数', value: String(total), color: 'var(--primary-color)' },
          { label: '实时同步', value: String(syncModeCounts['实时同步'] || 0), color: 'var(--success)' },
          { label: '定时同步', value: String(syncModeCounts['定时同步'] || 0), color: '#f7ba1e' },
          { label: '手动同步', value: String(syncModeCounts['手动同步'] || 0), color: 'var(--text-muted)' },
        ].map(s => (
          <div key={s.label} style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontSize: 22, fontWeight: 600, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--content-bg)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>
            <span style={{ fontSize: 14, fontWeight: 500 }}>字段映射</span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>共 {total} 条</span>
          </span>
          <button onClick={onCreate} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>+ 新建映射</button>
        </div>
        {pagedMappings.length === 0 ? (
          <EmptyState title="暂无字段映射" description="点击上方按钮新建第一个字段映射" actionLabel="新建映射" onAction={onCreate} />
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--bg-subtle)' }}>
                <th style={th}>源字段</th>
                <th style={th}>目标字段</th>
                <th style={th}>系统名称</th>
                <th style={th}>同步模式</th>
                <th style={{ ...th, width: 120 }}>操作</th>
              </tr>
            </thead>
            <tbody>
              {pagedMappings.map(m => (
                <tr key={m.id}>
                  <td style={{ ...td, fontWeight: 500, fontFamily: 'monospace' }}>{m.fieldName}</td>
                  <td style={{ ...td, fontFamily: 'monospace' }}>{m.targetField}</td>
                  <td style={td}>{m.systemName || '-'}</td>
                  <td style={td}>
                    <span style={{
                      padding: '2px 8px', borderRadius: 4, fontSize: 11,
                      background: m.syncMode === '实时同步' ? '#f0fff4' : m.syncMode === '定时同步' ? '#fff7e6' : 'var(--bg-hover)',
                      color: m.syncMode === '实时同步' ? 'var(--success)' : m.syncMode === '定时同步' ? '#f7ba1e' : 'var(--text-muted)',
                    }}>{m.syncMode || '手动同步'}</span>
                  </td>
                  <td style={td}>
                    <button style={linkBtn} onClick={() => onEdit(m)}>编辑</button>
                    <button style={{ ...linkBtn, color: 'var(--danger)' }} onClick={() => onDelete(m)}>删除</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {total > 0 && (
          <div style={{ padding: '10px 16px', borderTop: '1px solid var(--content-bg)', fontSize: 12, color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>每页 {pageSize} 条</span>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span>共 {total} 条记录</span>
              <button disabled={page <= 1} onClick={() => onPageChange(page - 1)} style={pageBtnStyle(page <= 1)}>上一页</button>
              <span style={{ fontSize: 12 }}>第 {page}/{totalPages} 页</span>
              <button disabled={page >= totalPages} onClick={() => onPageChange(page + 1)} style={pageBtnStyle(page >= totalPages)}>下一页</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
