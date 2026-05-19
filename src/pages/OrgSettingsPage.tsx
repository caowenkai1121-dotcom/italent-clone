import { useState, useEffect } from 'react';
import { templateApi, businessRuleApi, roleApi, request, type Template, type BusinessRule } from '../api/client';
import FormModal from '../components/shared/FormModal';

interface OrgField {
  id: number; fieldName: string; fieldType: string; fieldGroup: string;
  required: boolean; enabled: boolean; sortOrder: number;
}

interface Props {
  onNavigate: (path: string) => void;
}

export default function OrgSettingsPage({ onNavigate: _onNavigate }: Props) {
  const [activeTab, setActiveTab] = useState('fields');
  const [fields, setFields] = useState<OrgField[]>([]);
  const [fieldsLoading, setFieldsLoading] = useState(true);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [businessRules, setBusinessRules] = useState<BusinessRule[]>([]);
  const [permSaving, setPermSaving] = useState(false);
  const [permissions, setPermissions] = useState<Record<string, Record<number, string>>>({});
  const [permMsg, setPermMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [roles, setRoles] = useState<string[]>([]);
  const [showFieldForm, setShowFieldForm] = useState(false);
  const [fieldForm, setFieldForm] = useState<Record<string, string>>({});
  const [editingFieldId, setEditingFieldId] = useState<number | null>(null);
  const [editingTemplateId, setEditingTemplateId] = useState<number | null>(null);
  const [showTplForm, setShowTplForm] = useState(false);
  const [tplForm, setTplForm] = useState<Record<string, string>>({});
  const [showRuleForm, setShowRuleForm] = useState(false);
  const [ruleForm, setRuleForm] = useState<Record<string, string>>({});
  const [editingRuleId, setEditingRuleId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);

  const refreshFields = () => {
    setFieldsLoading(true);
    request<OrgField[]>('/org-fields').then(data => { setFields(data); setFieldsLoading(false); }).catch(() => { setFieldsLoading(false); });
  };
  const refreshTemplates = () => {
    templateApi.list().then(res => setTemplates(res.data || [])).catch(() => { setError('加载模板数据失败'); });
  };
  const refreshRules = () => {
    businessRuleApi.list().then(res => setBusinessRules(res.data || [])).catch(() => { setError('加载业务规则数据失败'); });
  };

  const handleUseTemplate = async (tpl: Template) => {
    if (!window.confirm(`确认使用模板"${tpl.name}"？`)) return;
    try {
      await templateApi.update(tpl.id!, { inUse: true });
      alert(`模板"${tpl.name}"已应用`);
      refreshTemplates();
    } catch {
      setError(`模板"${tpl.name}"应用失败`);
    }
  };

  useEffect(() => { refreshFields(); }, []);
  useEffect(() => { refreshTemplates(); businessRuleApi.list().then(res => setBusinessRules(res.data || [])).catch(() => { setError('加载业务规则数据失败'); }); }, []);
  useEffect(() => { roleApi.list().then(res => setRoles((res.data || []).map((r: any) => r.name))).catch(() => { setError('加载角色数据失败'); }); }, []);

  const savePermissions = async () => {
    setPermSaving(true);
    setPermMsg(null);
    const full: Record<string, Record<number, string>> = {};
    for (const role of roles) {
      full[role] = {};
      for (const f of fields) {
        full[role][f.id] = permissions[role]?.[f.id] || '只读';
      }
    }
    try {
      await request('/org-fields/permissions', {
        method: 'PUT',
        body: JSON.stringify({ permissions: full }),
      });
      setPermMsg({ type: 'success', text: '权限配置保存成功' });
    } catch {
      setPermMsg({ type: 'error', text: '保存失败，请重试' });
    } finally {
      setPermSaving(false);
    }
  };

  const tabs = [
    { key: 'fields', label: '字段设置' },,
    { key: '', label: '权限管理' },
  
    { key: 'templates', label: '模板管理' },
    { key: 'rules', label: '业务规则' },
    { key: 'permissions', label: '权限配置' },
    { key: 'audit', label: '操作日志' },
    { key: 'notifications', label: '通知管理' },
    { key: 'backup', label: '数据备份' },
  ];

  return (
    <div style={{ padding: 20, backgroundColor: 'var(--bg-hover)', minHeight: '100%' }}>
      <div style={{ marginBottom: 16 }}>
        <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 600 }}>设置</h2>
        <h4 style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400, margin: 0 }}>组织员工 / 设置</h4>
      </div>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>组织设置选项</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>配置策略总览</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>系统参数配置</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>权限角色管理</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>数据安全设置</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>操作日志审计</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>系统日志查询</h3>

      {error && <div className="error-banner">{error}</div>}
      <div style={{ background: 'var(--white)', borderRadius: 6, overflow: 'hidden' }}>
        
      <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
        {[
            { label: '已启用', value: '32', color: '#00b42a' },
            { label: '已禁用', value: '5', color: 'var(--text-muted)' },
            { label: '待配置', value: '8', color: '#ff7d00' },
            { label: '配置率', value: '86.5%', color: 'var(--primary-color)' },
          ].map(s => (
            <div key={s.label} style={{ background: 'var(--white)', borderRadius: 6, padding: '12px 16px', border: '1px solid var(--border-color)', flex: 1 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.label}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: s.color }}>{s.value}</div>
            </div>
          ))}
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }}>
          <input type="checkbox" style={{ cursor: 'pointer' }} /> 全选
        </label>
        <button style={{ padding: '6px 16px', border: '1px solid #f53f3f', borderRadius: 4, background: 'var(--white)', color: '#f53f3f', fontSize: 12, cursor: 'pointer' }}>提交审批</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--primary-color)', fontSize: 12, cursor: 'pointer' }}>撤回申请</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>催办处理</button>
      </div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        <button style={{ padding: '6px 16px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--primary-color)', color: '#fff', fontSize: 12, cursor: 'pointer' }}>新增</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>批量导入</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>导出Excel</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>筛选</button>
      </div>
      <div role="tablist" style={{ display: 'flex', borderBottom: '1px solid var(--border-color)' }}>
          {tabs.map(t => (
            <button
              key={t.key}
              role="tab" aria-selected={activeTab === t.key}
              onClick={() => setActiveTab(t.key)}
              style={{
                padding: '10px 20px', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 13,
                color: activeTab === t.key ? 'var(--primary-color)' : 'var(--text-secondary)',
                borderBottom: activeTab === t.key ? '2px solid var(--primary-color)' : '2px solid transparent',
                fontWeight: activeTab === t.key ? 500 : 400,
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div style={{ padding: 20 }}>
          {activeTab === 'fields' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>自定义员工信息字段，满足企业个性化管理需求</span>
                <button onClick={() => { setFieldForm({}); setEditingFieldId(null); setShowFieldForm(true); }} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>+ 新建字段</button>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead>
                  <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                    <th style={th}>字段名称</th>
                    <th style={th}>字段类型</th>
                    <th style={th}>所属分组</th>
                    <th style={th}>是否必填</th>
                    <th style={th}>是否启用</th>
                    <th style={th}>排序</th>
                    <th style={th}>操作</th><th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>配置值</th>
                  </tr></thead>
                <tbody>
                  {fieldsLoading ? (
                    <tr><td colSpan={7} style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>加载中...</td></tr>
                  ) : (
                    fields.map(f => (
                      <tr key={f.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                        <td style={td}>{f.fieldName}</td>
                        <td style={td}>{f.fieldType}</td>
                        <td style={td}>{f.fieldGroup}</td>
                        <td style={td}><span style={{ color: f.required ? 'var(--danger)' : 'var(--text-muted)' }}>{f.required ? '是' : '否'}</span></td>
                        <td style={td}>
                          <span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 11, background: f.enabled ? '#e8f8ef' : '#ffece8', color: f.enabled ? 'var(--success)' : 'var(--danger)' }}>{f.enabled ? '是' : '否'}</span>
                        </td>
                        <td style={td}>{f.sortOrder}</td>
                        <td style={td}><button style={linkBtn} onClick={() => { setFieldForm({ fieldName: f.fieldName, fieldType: f.fieldType, fieldGroup: f.fieldGroup, required: f.required ? '是' : '否', sortOrder: String(f.sortOrder) }); setEditingFieldId(f.id); setShowFieldForm(true); }}>编辑</button></td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'templates' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>管理员工信息导入/导出模板</span>
                <button onClick={() => { setTplForm({}); setEditingTemplateId(null); setShowTplForm(true); }} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>+ 新建模板</button>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead>
                  <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                    <th style={th}>模板名称</th>
                    <th style={th}>类型</th>
                    <th style={th}>创建时间</th>
                    <th style={th}>更新人</th>
                    <th style={th}>操作</th><th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>配置值</th>
                  </tr></thead>
                <tbody>
                  {templates.map(t => (
                    <tr key={t.id ?? t.name} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                      <td style={td}>{t.name}</td>
                      <td style={td}><span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 11, background: 'var(--content-bg)' }}>{t.type === 'import' ? '导入' : '导出'}</span></td>
                      <td style={td}>{t.createdAt?.substring(0, 10) || ''}</td>
                      <td style={td}>管理员</td>
                      <td style={td}>
                        <button style={linkBtn} onClick={() => { setTplForm({ name: t.name, type: t.type, description: t.description || '' }); setEditingTemplateId(t.id); setShowTplForm(true); }}>编辑</button>
                        <button style={{ ...linkBtn, marginLeft: 8 }} onClick={() => handleUseTemplate(t)}>使用</button>
                      </td>
                    </tr>
                  ))}
                  {templates.length === 0 && (
                    <tr><td colSpan={5} style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 12 }}>暂无模板数据</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'rules' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>配置员工入职、转正、调动、离职等业务流程规则</span>
                <button onClick={() => { setRuleForm({}); setEditingRuleId(null); setShowRuleForm(true); }} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>+ 新建规则</button>
              </div>
              {businessRules.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 12 }}>暂无业务规则数据</div>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                      <th style={th}>规则名称</th>
                      <th style={th}>类型</th>
                      <th style={th}>优先级</th>
                      <th style={th}>状态</th>
                      <th style={th}>操作</th><th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>配置值</th>
                    </tr></thead>
                  <tbody>
                    {businessRules.map(r => (
                      <tr key={r.id ?? r.name} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                        <td style={td}>{r.name}</td>
                        <td style={td}>{r.ruleType || '-'}</td>
                        <td style={td}>{r.priority ?? '-'}</td>
                        <td style={td}>
                          <span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 11, background: r.enabled ? '#e8f8ef' : '#ffece8', color: r.enabled ? 'var(--success)' : 'var(--danger)' }}>{r.enabled ? '已启用' : '已禁用'}</span>
                        </td>
                        <td style={td}>
                          <button style={linkBtn} onClick={() => { setRuleForm({ name: r.name, ruleType: r.ruleType || '', description: r.description || '', priority: String(r.priority ?? 0), enabled: r.enabled ? '是' : '否' }); setEditingRuleId(r.id); setShowRuleForm(true); }}>编辑</button>
                          <button style={{ ...linkBtn, marginLeft: 8 }} onClick={async () => {
                            if (!window.confirm('确认' + (r.enabled ? '禁用' : '启用') + '规则"' + r.name + '"？')) return;
                            try { await request('/business-rules/' + r.id, { method: 'PUT', body: JSON.stringify({ enabled: !r.enabled }) }); } catch { setError('操作失败'); return; }
                            refreshRules();
                          }}>{r.enabled ? '禁用' : '启用'}</button>
                          <button style={{ ...linkBtn, marginLeft: 8, color: 'var(--danger)' }} onClick={async () => {
                            if (!window.confirm('确认删除规则"' + r.name + '"？此操作不可恢复。')) return;
                            try { await request('/business-rules/' + r.id, { method: 'DELETE' }); } catch { setError('删除失败'); return; }
                            refreshRules();
                          }}>删除</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {activeTab === 'permissions' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>配置不同角色对组织架构字段的查看和编辑权限</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {permMsg && (
                    <span style={{ fontSize: 12, color: permMsg.type === 'success' ? 'var(--success)' : 'var(--danger)' }}>{permMsg.text}</span>
                  )}
                  <button
                    onClick={savePermissions}
                    disabled={permSaving || fieldsLoading}
                    style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13, opacity: permSaving || fieldsLoading ? 0.6 : 1 }}
                  >
                    {permSaving ? '保存中...' : '保存权限'}
                  </button>
                </div>
              </div>
              {fieldsLoading ? (
                <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>加载字段数据...</div>
              ) : fields.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>暂无可配置的字段</div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                    <thead>
                      <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                        <th style={{ ...th, minWidth: 100 }}>角色 \ 字段</th>
                        {fields.map(f => (
                          <th key={f.id} style={{ ...th, minWidth: 120 }}>{f.fieldName}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {roles.map(role => (
                        <tr key={role} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                          <td style={{ ...td, fontWeight: 500, background: 'var(--bg-subtle)' }}>{role}</td>
                          {fields.map(f => (
                            <td key={f.id} style={td}>
                              <select
                                value={permissions[role]?.[f.id] || '只读'}
                                onChange={e => {
                                  setPermissions(prev => ({
                                    ...prev,
                                    [role]: { ...(prev[role] || {}), [f.id]: e.target.value }
                                  }));
                                }}
                                style={{
                                  padding: '4px 8px',
                                  border: '1px solid var(--border-color)',
                                  borderRadius: 4,
                                  fontSize: 12,
                                  color: 'var(--text-primary)',
                                  background: 'var(--white)',
                                  cursor: 'pointer',
                                  outline: 'none',
                                  width: '100%',
                                }}
                              >
                                <option value="不可见">不可见</option>
                                <option value="只读">只读</option>
                                <option value="可编辑">可编辑</option>
                              </select>
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <FormModal visible={showFieldForm} title={editingFieldId ? '编辑字段' : '新建字段'} fields={[
        { key: 'fieldName', label: '字段名称', required: true, placeholder: '例如：政治面貌' },
        { key: 'fieldType', label: '字段类型', type: 'select', options: ['text', 'select', 'date', 'number', 'textarea'] },
        { key: 'fieldGroup', label: '所属分组', type: 'select', options: ['基本信息', '联系方式', '教育信息', '紧急信息', '工作信息', '附加信息'] },
        { key: 'required', label: '是否必填', type: 'select', options: ['是', '否'] },
        { key: 'sortOrder', label: '排序', type: 'number' },
      ]} form={fieldForm} setForm={setFieldForm}
        onClose={() => { setShowFieldForm(false); setEditingFieldId(null); }}
        onConfirm={async () => {
          if (!fieldForm.fieldName) return;
          const payload = { fieldName: fieldForm.fieldName, fieldType: fieldForm.fieldType || 'text', fieldGroup: fieldForm.fieldGroup || '基本信息', required: fieldForm.required === '是', sortOrder: Number(fieldForm.sortOrder) || 0 };
          try {
            if (editingFieldId) {
              await request(`/org-fields/${editingFieldId}`, { method: 'PUT', body: JSON.stringify(payload) });
            } else {
              await request('/org-fields', { method: 'POST', body: JSON.stringify(payload) });
            }
          } catch { setError(editingFieldId ? '编辑失败' : '创建失败'); return; }
          setShowFieldForm(false); setFieldForm({}); setEditingFieldId(null); refreshFields();
        }}
      />
      <FormModal visible={showTplForm} title={editingTemplateId ? '编辑模板' : '新建模板'} fields={[
        { key: 'name', label: '模板名称', required: true, placeholder: '模板名称' },
        { key: 'type', label: '类型', type: 'select', options: ['邮件', '审批', '证明', '导入', '导出'] },
        { key: 'description', label: '描述', placeholder: '模板用途说明' },
      ]} form={tplForm} setForm={setTplForm}
        onClose={() => { setShowTplForm(false); setEditingTemplateId(null); }}
        onConfirm={async () => {
          if (!tplForm.name) return;
          try {
            if (editingTemplateId) {
              await templateApi.update(editingTemplateId, { name: tplForm.name, type: tplForm.type || '邮件', description: tplForm.description });
            } else {
              await templateApi.create({ name: tplForm.name, type: tplForm.type || '邮件', description: tplForm.description });
            }
          } catch { setError(editingTemplateId ? '编辑失败' : '创建失败'); return; }
          setShowTplForm(false); setTplForm({}); setEditingTemplateId(null); refreshTemplates();
        }}
      />
      <FormModal visible={showRuleForm} title={editingRuleId ? '编辑规则' : '新建规则'} fields={[
        { key: 'name', label: '规则名称', required: true, placeholder: '规则名称' },
        { key: 'ruleType', label: '规则类型', type: 'select', options: ['入职流程', '转正流程', '调动流程', '离职流程', '合同流程', '考勤规则', '薪资规则'] },
        { key: 'description', label: '描述', placeholder: '规则说明' },
        { key: 'priority', label: '优先级', type: 'number' },
        { key: 'enabled', label: '是否启用', type: 'select', options: ['是', '否'] },
      ]} form={ruleForm} setForm={setRuleForm}
        onClose={() => { setShowRuleForm(false); setEditingRuleId(null); }}
        onConfirm={async () => {
          if (!ruleForm.name) return;
          const payload = { name: ruleForm.name, ruleType: ruleForm.ruleType || '入职流程', description: ruleForm.description || '', priority: Number(ruleForm.priority) || 0, enabled: ruleForm.enabled !== '否' };
          try {
            if (editingRuleId) {
              await request(`/business-rules/${editingRuleId}`, { method: 'PUT', body: JSON.stringify(payload) });
            } else {
              await request('/business-rules', { method: 'POST', body: JSON.stringify(payload) });
            }
          } catch { setError(editingRuleId ? '编辑失败' : '创建失败'); return; }
          setShowRuleForm(false); setRuleForm({}); setEditingRuleId(null); refreshRules();
        }}
      />
    
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border-color)' }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>刷新</button>
          <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>打印</button>
        </div>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共 0 条记录</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button style={{ padding: '6px 16px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--primary-color)', color: '#fff', fontSize: 12, cursor: 'pointer' }}>确认</button>
          <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>取消</button>
        </div>
      </div>
    </div>
  );
}

const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12 };
const td: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' };
const linkBtn: React.CSSProperties = { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: 0 };
