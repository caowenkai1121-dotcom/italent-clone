import { useState, useEffect, useCallback } from 'react';
import { surveyApi, surveyTemplateApi, type Survey, type SurveyTemplate } from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';
import ModuleSettings from '../components/ModuleSettings';

interface Props { currentPath: string; onNavigate: (path: string) => void; }

const th: React.CSSProperties = { textAlign: 'left', padding: '10px 12px', fontSize: 12, color: 'var(--text-muted)', fontWeight: 500, background: 'var(--bg-subtle)', borderBottom: '1px solid var(--content-bg)', whiteSpace: 'nowrap' };
const td: React.CSSProperties = { textAlign: 'left', padding: '10px 12px', fontSize: 13, color: 'var(--text-primary)', borderBottom: '1px solid var(--content-bg)' };
const linkBtn: React.CSSProperties = { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: '2px 6px' };

const tabs = [
  { key: '/survey/list', label: '调查列表', icon: '📊' },
  { key: '/survey/templates', label: '问卷模板', icon: '📋' },
  { key: '/survey/settings', label: '设置', icon: '⚙️' },
];

const titles: Record<string, string> = { '/survey/list': '调查列表', '/survey/templates': '问卷模板', '/survey/settings': '设置' };

const surveyFields: FormField[] = [
  { key: 'title', label: '调查标题', required: true },
  { key: 'description', label: '描述', type: 'textarea', placeholder: '调查描述...' },
  { key: 'surveyType', label: '类型', type: 'select', options: ['员工满意度', '培训需求', '离职面谈', '绩效反馈', '其他'] },
  { key: 'startDate', label: '开始日期', type: 'date' },
  { key: 'endDate', label: '截止日期', type: 'date' },
  { key: 'targetAudience', label: '目标人群', placeholder: '例如：全体员工' },
  { key: 'status', label: '状态', type: 'select', options: ['草稿', '进行中', '已结束'] },
];

const templateFields: FormField[] = [
  { key: 'name', label: '模板名称', required: true },
  { key: 'description', label: '描述', type: 'textarea', placeholder: '模板描述...' },
  { key: 'category', label: '分类', placeholder: '例如：员工满意度' },
  { key: 'status', label: '状态', type: 'select', options: ['启用', '停用'] },
];

export default function SurveyModulePage({ currentPath, onNavigate }: Props) {
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [templates, setTemplates] = useState<SurveyTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const activeTab = currentPath.startsWith('/survey/') ? currentPath : '/survey/list';

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingType, setEditingType] = useState<'survey' | 'template'>('survey');
  const [form, setForm] = useState<Record<string, string>>({});

  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);
  const loadSurveys = useCallback(() => {
    return surveyApi.list().then(r => {
      const arr = Array.isArray(r) ? r : (r.data || []);
      setSurveys(arr);
    }).catch(() => { setSurveys([]); });
  }, []);

  const loadTemplates = useCallback(() => {
    return surveyTemplateApi.list().then(r => {
      const arr = Array.isArray(r) ? r : (r.data || []);
      setTemplates(arr);
    }).catch(() => { setTemplates([]); });
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([loadSurveys(), loadTemplates()]).then(() => {
      if (!cancelled) setLoading(false);
    }).catch(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [loadSurveys, loadTemplates]);

  const refresh = () => {
    setLoading(true);
    Promise.all([loadSurveys(), loadTemplates()]).then(() => setLoading(false)).catch(() => setLoading(false));
  };

  const openCreate = (type: 'survey' | 'template') => {
    setEditingType(type);
    setEditingId(null);
    setForm({});
    setShowForm(true);
  };

  const openEdit = (type: 'survey' | 'template', item: Survey | SurveyTemplate) => {
    setEditingType(type);
    setEditingId(item.id);
    if (type === 'survey') {
      const s = item as Survey;
      setForm({ title: s.title, description: s.description || '', surveyType: s.surveyType, startDate: s.startDate || '', endDate: s.endDate || '', targetAudience: s.targetAudience || '', status: s.status });
    } else {
      const t = item as SurveyTemplate;
      setForm({ name: t.name, description: t.description || '', category: t.category || '', status: t.status });
    }
    setShowForm(true);
  };

  const handleDelete = async (type: 'survey' | 'template', item: Survey | SurveyTemplate) => {
    const name = type === 'survey' ? (item as Survey).title : (item as SurveyTemplate).name;
    const label = type === 'survey' ? '调查' : '模板';
    if (!window.confirm(`确定删除${label}「${name}」？`)) return;
    try {
      if (type === 'survey') {
        await surveyApi.delete(item.id);
      } else {
        await surveyTemplateApi.delete(item.id);
      }
    } catch { setError('删除失败'); return; }
    refresh();
  };

  const handleSubmit = async () => {
    if (editingType === 'survey') {
      if (!form.title) return;
      const data: Partial<Survey> = {
        title: form.title, description: form.description, surveyType: form.surveyType,
        startDate: form.startDate, endDate: form.endDate,
        targetAudience: form.targetAudience, status: form.status || '草稿',
      };
      try {
        if (editingId) {
          await surveyApi.update(editingId, data);
        } else {
          await surveyApi.create(data);
        }
      } catch { setError(editingId ? '更新失败' : '创建失败'); return; }
    } else {
      if (!form.name) return;
      const data: Partial<SurveyTemplate> = {
        name: form.name, description: form.description, category: form.category,
        status: form.status || '启用',
      };
      try {
        if (editingId) {
          await surveyTemplateApi.update(editingId, data);
        } else {
          await surveyTemplateApi.create(data);
        }
      } catch { setError(editingId ? '更新失败' : '创建失败'); return; }
    }
    setShowForm(false); setForm({}); setEditingId(null); refresh();
  };

  const active = surveys.filter(s => s.status === '进行中').length;
  const totalResponses = surveys.reduce((s, r) => s + (r.responseCount || 0), 0);

  const renderSurveyList = () => (
    <div style={{ background: 'var(--white)', borderRadius: 8, padding: 20, border: '1px solid var(--content-bg)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <h4 style={{ margin: 0, fontSize: 14, fontWeight: 500 }}>调查列表 <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400 }}>共 {surveys.length} 条</span></h4>
        <button onClick={() => openCreate('survey')} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>+ 新建调查</button>
      </div>
      {loading ? <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>加载中...</div> : surveys.length === 0 ? <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>暂无数据</div> : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr>
            <th style={th}>调查标题</th><th style={th}>类型</th><th style={th}>开始日期</th><th style={th}>截止日期</th><th style={th}>目标人群</th><th style={th}>问题数</th><th style={th}>已回收</th><th style={th}>状态</th><th style={{ ...th, width: 100 }}>操作</th>
          </tr></thead>
          <tbody>
            {surveys.map(s => (
              <tr key={s.id}>
                <td style={{ ...td, fontWeight: 500 }}>{s.title}</td>
                <td style={td}><span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 12, background: '#e8f3ff', color: 'var(--primary-color)' }}>{s.surveyType}</span></td>
                <td style={td}>{s.startDate}</td>
                <td style={td}>{s.endDate}</td>
                <td style={td}>{s.targetAudience}</td>
                <td style={td}>{s.questionCount}</td>
                <td style={td}>{s.responseCount}</td>
                <td style={td}><span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 12, background: s.status === '进行中' ? '#e8ffea' : s.status === '已结束' ? 'var(--content-bg)' : '#fff7e6', color: s.status === '进行中' ? 'var(--success)' : s.status === '已结束' ? 'var(--text-muted)' : 'var(--warning)' }}>{s.status}</span></td>
                <td style={td}>
                  <button style={linkBtn} onClick={() => openEdit('survey', s)}>编辑</button>
                  <button style={{ ...linkBtn, color: 'var(--danger)' }} onClick={() => handleDelete('survey', s)}>删除</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );

  const renderTemplates = () => (
    <div style={{ background: 'var(--white)', borderRadius: 8, padding: 20, border: '1px solid var(--content-bg)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <h4 style={{ margin: 0, fontSize: 14, fontWeight: 500 }}>问卷模板 <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400 }}>共 {templates.length} 条</span></h4>
        <button onClick={() => openCreate('template')} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>+ 新建模板</button>
      </div>
      {loading ? <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>加载中...</div> : templates.length === 0 ? <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>暂无数据</div> : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr>
            <th style={th}>模板名称</th><th style={th}>描述</th><th style={th}>分类</th><th style={th}>题目数</th><th style={th}>使用次数</th><th style={th}>状态</th><th style={{ ...th, width: 100 }}>操作</th>
          </tr></thead>
          <tbody>
            {templates.map(t => (
              <tr key={t.id}>
                <td style={{ ...td, fontWeight: 500 }}>{t.name}</td>
                <td style={{ ...td, color: 'var(--text-secondary)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.description}</td>
                <td style={td}><span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 12, background: 'var(--content-bg)', color: 'var(--text-secondary)' }}>{t.category}</span></td>
                <td style={td}>{t.questionCount}</td>
                <td style={td}>{t.useCount}</td>
                <td style={td}><span style={{ color: t.status === '启用' ? 'var(--success)' : 'var(--text-muted)', fontSize: 12 }}>{t.status}</span></td>
                <td style={td}>
                  <button style={linkBtn} onClick={() => openEdit('template', t)}>编辑</button>
                  <button style={{ ...linkBtn, color: 'var(--danger)' }} onClick={() => handleDelete('template', t)}>删除</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );

  const renderSettings = () => (
    <ModuleSettings title="调查设置" description="调查权限、匿名设置、截止时间规则和结果可见性配置" moduleKey="survey"
      fields={[
        { key: 'allowAnonymous', label: '允许匿名提交', type: 'toggle', defaultValue: 'true' },
        { key: 'showResults', label: '结果可见性', type: 'select', options: ['提交后可见', '调查结束后可见', '仅管理员可见'], defaultValue: '调查结束后可见' },
        { key: 'defaultDuration', label: '默认调查天数', type: 'number', defaultValue: '30' },
        { key: 'reminderEnabled', label: '截止提醒', type: 'toggle', defaultValue: 'true' },
        { key: 'maxQuestionsPerSurvey', label: '单问卷最大题目数', type: 'number', defaultValue: '50' },
      ]} />
  );

  return (
    <div style={{ display: 'flex', minHeight: '100%', backgroundColor: 'var(--bg-hover)' }}>
      <div style={{ width: 220, background: 'var(--white)', borderRight: '1px solid var(--border-color)', padding: '12px 0', flexShrink: 0, overflow: 'auto' }}>
        <div style={{ padding: '0 16px 12px', fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>员工调查</div>
        {tabs.map(t => (
          <div key={t.key} onClick={() => onNavigate(t.key)} style={{ padding: '9px 16px', cursor: 'pointer', fontSize: 13, background: activeTab === t.key ? '#e8f3ff' : 'transparent', color: activeTab === t.key ? 'var(--primary-color)' : 'var(--text-secondary)', borderRight: activeTab === t.key ? '3px solid var(--primary-color)' : '3px solid transparent', fontWeight: activeTab === t.key ? 500 : 400, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>{t.icon}</span><span>{t.label}</span>
          </div>
        ))}
      </div>
      <div style={{ flex: 1, padding: 20, overflow: 'auto' }}>
        <div style={{ marginBottom: 16 }}>
          <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 600 }}>{titles[activeTab] || '员工调查'}</h2>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>员工调查 / {titles[activeTab]}</span>
        </div>
        {activeTab !== '/survey/settings' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 20 }}>
            {[{ label: '调查总数', value: surveys.length }, { label: '进行中', value: active }, { label: '问卷模板', value: templates.length }, { label: '总回收量', value: totalResponses }].map((c, i) => (
              <div key={i} style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{c.label}</div>
                <div style={{ fontSize: 28, fontWeight: 600, color: 'var(--text-primary)' }}>{c.value}</div>
              </div>
            ))}
          </div>
        )}
        {activeTab === '/survey/list' && renderSurveyList()}
        {activeTab === '/survey/templates' && renderTemplates()}
        {activeTab === '/survey/settings' && renderSettings()}
      </div>
      <FormModal
        visible={showForm}
        title={editingId ? (editingType === 'survey' ? '编辑调查' : '编辑模板') : (editingType === 'survey' ? '新建调查' : '新建模板')}
        fields={editingType === 'survey' ? surveyFields : templateFields}
        form={form}
        setForm={setForm}
        onClose={() => { setShowForm(false); setEditingId(null); setForm({}); }}
        onConfirm={handleSubmit}
      />
    </div>
  );
}
