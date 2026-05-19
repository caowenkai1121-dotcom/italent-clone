import { useState, useEffect, useCallback } from 'react';
import { questionnaireApi, surveyTemplateApi, surveyApi, type Questionnaire, type SurveyTemplate, type Survey } from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';

interface Props { currentPath: string; onNavigate: (path: string) => void; }

const tabs = [
  { key: '/questionnaire/mgmt', label: '问卷管理', icon: '📋' },
  { key: '/questionnaire/templates', label: '问卷模板', icon: '📄' },
  { key: '/questionnaire/surveys', label: '调查管理', icon: '📊' },
];

const titles: Record<string, string> = {
  '/questionnaire/mgmt': '问卷管理',
  '/questionnaire/templates': '问卷模板',
  '/questionnaire/surveys': '调查管理',
};

const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12, borderBottom: '1px solid var(--border-color)' };
const td: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap', borderBottom: '1px solid var(--content-bg)' };
const linkBtn: React.CSSProperties = { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: '2px 6px' };

type FormType = 'questionnaire' | 'template' | 'survey';

const questionnaireFields: FormField[] = [
  { key: 'name', label: '问卷名称', required: true },
  { key: 'description', label: '描述', type: 'textarea', placeholder: '问卷描述...' },
  { key: 'questionnaireType', label: '类型', type: 'select', options: ['员工满意度', '绩效考核', '培训需求', '离职调查', '入职反馈', '其他'] },
  { key: 'targetAudience', label: '目标人群', placeholder: '例如：全体员工' },
  { key: 'deadline', label: '截止时间', type: 'date' },
  { key: 'status', label: '状态', type: 'select', options: ['草稿', '进行中', '已结束'] },
];

const templateFields: FormField[] = [
  { key: 'name', label: '模板名称', required: true },
  { key: 'description', label: '描述', type: 'textarea', placeholder: '模板描述...' },
  { key: 'category', label: '分类', placeholder: '例如：员工满意度' },
  { key: 'status', label: '状态', type: 'select', options: ['启用', '停用'] },
];

const surveyFields: FormField[] = [
  { key: 'title', label: '调查标题', required: true },
  { key: 'description', label: '描述', type: 'textarea', placeholder: '调查描述...' },
  { key: 'surveyType', label: '调查类型', type: 'select', options: ['员工满意度', '绩效考核', '培训需求', '离职调查', '入职反馈', '其他'] },
  { key: 'targetAudience', label: '目标人群', placeholder: '例如：全体员工' },
  { key: 'startDate', label: '开始日期', type: 'date' },
  { key: 'endDate', label: '结束日期', type: 'date' },
  { key: 'status', label: '状态', type: 'select', options: ['草稿', '进行中', '已结束'] },
];

const fieldsByType: Record<FormType, FormField[]> = {
  questionnaire: questionnaireFields,
  template: templateFields,
  survey: surveyFields,
};

export default function QuestionnaireModulePage({ currentPath, onNavigate }: Props) {
  const activeTab = currentPath.startsWith('/questionnaire/') ? currentPath : '/questionnaire/mgmt';

  const [questionnaires, setQuestionnaires] = useState<Questionnaire[]>([]);
  const [templates, setTemplates] = useState<SurveyTemplate[]>([]);
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [formType, setFormType] = useState<FormType>('questionnaire');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});

  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);
  const loadData = useCallback(() => {
    setLoading(true);
    const promises: Promise<void>[] = [];
    if (activeTab === '/questionnaire/mgmt') {
      promises.push(
        questionnaireApi.list().then(res => {
          const arr = Array.isArray(res) ? res : (res.data || []);
          setQuestionnaires(arr);
        }).catch(() => setQuestionnaires([]))
      );
    }
    if (activeTab === '/questionnaire/templates') {
      promises.push(
        surveyTemplateApi.list().then(res => {
          setTemplates(res.data);
        }).catch(() => setTemplates([]))
      );
    }
    if (activeTab === '/questionnaire/surveys') {
      promises.push(
        surveyApi.list().then(res => {
          setSurveys(res.data);
        }).catch(() => setSurveys([]))
      );
    }
    Promise.all(promises).finally(() => setLoading(false));
  }, [activeTab]);

  useEffect(() => { loadData(); }, [loadData]);

  const refresh = () => loadData();

  const openCreate = (type: FormType) => {
    setFormType(type);
    setEditingId(null);
    setForm({});
    setShowForm(true);
  };

  const openEditQuestionnaire = (q: Questionnaire) => {
    setFormType('questionnaire');
    setEditingId(q.id);
    setForm({
      name: q.name, description: q.description || '',
      questionnaireType: q.questionnaireType || '', targetAudience: q.targetAudience || '',
      deadline: q.deadline || '', status: q.status,
    });
    setShowForm(true);
  };

  const openEditTemplate = (t: SurveyTemplate) => {
    setFormType('template');
    setEditingId(t.id);
    setForm({
      name: t.name, description: t.description || '',
      category: t.category || '', status: t.status,
    });
    setShowForm(true);
  };

  const openEditSurvey = (s: Survey) => {
    setFormType('survey');
    setEditingId(s.id);
    setForm({
      title: s.title, description: s.description || '',
      surveyType: s.surveyType || '', targetAudience: s.targetAudience || '',
      startDate: s.startDate || '', endDate: s.endDate || '', status: s.status,
    });
    setShowForm(true);
  };

  const handleDeleteQuestionnaire = async (q: Questionnaire) => {
    if (!window.confirm(`确定删除问卷「${q.name}」？`)) return;
    try { await questionnaireApi.delete(q.id); refresh(); } catch { setError('删除失败'); }
  };

  const handleDeleteTemplate = async (t: SurveyTemplate) => {
    if (!window.confirm(`确定删除模板「${t.name}」？`)) return;
    try { await surveyTemplateApi.delete(t.id); refresh(); } catch { setError('删除失败'); }
  };

  const handleDeleteSurvey = async (s: Survey) => {
    if (!window.confirm(`确定删除调查「${s.title}」？`)) return;
    try { await surveyApi.delete(s.id); refresh(); } catch { setError('删除失败'); }
  };

  const handleSubmit = async () => {
    try {
      if (formType === 'questionnaire') {
        if (!form.name) return;
        const data: Partial<Questionnaire> = {
          name: form.name, description: form.description,
          questionnaireType: form.questionnaireType, targetAudience: form.targetAudience,
          deadline: form.deadline, status: form.status || '草稿',
        };
        if (editingId) {
          await questionnaireApi.update(editingId, data);
        } else {
          await questionnaireApi.create(data);
        }
      } else if (formType === 'template') {
        if (!form.name) return;
        const data: Partial<SurveyTemplate> = {
          name: form.name, description: form.description,
          category: form.category, status: form.status || '启用',
        };
        if (editingId) {
          await surveyTemplateApi.update(editingId, data);
        } else {
          await surveyTemplateApi.create(data);
        }
      } else if (formType === 'survey') {
        if (!form.title) return;
        const data: Partial<Survey> = {
          title: form.title, description: form.description,
          surveyType: form.surveyType, targetAudience: form.targetAudience,
          startDate: form.startDate, endDate: form.endDate, status: form.status || '草稿',
        };
        if (editingId) {
          await surveyApi.update(editingId, data);
        } else {
          await surveyApi.create(data);
        }
      }
    } catch {
      setError(editingId ? '更新失败' : '创建失败');
      return;
    }
    setShowForm(false); setForm({}); setEditingId(null); refresh();
  };

  const renderContent = () => {
    if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>加载中...</div>;
    switch (activeTab) {
      case '/questionnaire/mgmt':
        return (
          <QuestionnaireMgmtTab
            questionnaires={questionnaires}
            onEdit={openEditQuestionnaire}
            onDelete={handleDeleteQuestionnaire}
            onCreate={() => openCreate('questionnaire')}
          />
        );
      case '/questionnaire/templates':
        return (
          <TemplateTab
            templates={templates}
            onEdit={openEditTemplate}
            onDelete={handleDeleteTemplate}
            onCreate={() => openCreate('template')}
          />
        );
      case '/questionnaire/surveys':
        return (
          <SurveyTab
            surveys={surveys}
            onEdit={openEditSurvey}
            onDelete={handleDeleteSurvey}
            onCreate={() => openCreate('survey')}
          />
        );
      default:
        return null;
    }
  };

  const formTitle = editingId
    ? (formType === 'questionnaire' ? '编辑问卷' : formType === 'template' ? '编辑模板' : '编辑调查')
    : (formType === 'questionnaire' ? '新建问卷' : formType === 'template' ? '新建模板' : '新建调查');

  return (
    <div style={{ display: 'flex', minHeight: '100%', backgroundColor: 'var(--bg-hover)' }}>
      <div style={{ width: 220, background: 'var(--white)', borderRight: '1px solid var(--border-color)', padding: '12px 0', flexShrink: 0, overflow: 'auto' }}>
        <div style={{ padding: '0 16px 12px', fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>北森问卷</div>
        {tabs.map(t => (
          <div key={t.key} onClick={() => onNavigate(t.key)}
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
      <div style={{ flex: 1, padding: 20, overflow: 'auto' }}>
        <div style={{ marginBottom: 16 }}>
          <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 600 }}>{titles[activeTab] || '北森问卷'}</h2>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>北森问卷 / {titles[activeTab]}</span>
        </div>
        {renderContent()}
      </div>
      <FormModal
        visible={showForm}
        title={formTitle}
        fields={fieldsByType[formType]}
        form={form}
        setForm={setForm}
        onClose={() => { setShowForm(false); setEditingId(null); setForm({}); }}
        onConfirm={handleSubmit}
      />
    </div>
  );
}

function QuestionnaireMgmtTab({ questionnaires, onEdit, onDelete, onCreate }: {
  questionnaires: Questionnaire[];
  onEdit: (q: Questionnaire) => void;
  onDelete: (q: Questionnaire) => void;
  onCreate: () => void;
}) {
  if (questionnaires.length === 0) return (
    <div style={{ background: 'var(--white)', borderRadius: 8, padding: 40, textAlign: 'center', color: 'var(--text-muted)', border: '1px solid var(--content-bg)' }}>
      <div style={{ marginBottom: 16 }}>暂无问卷</div>
      <button onClick={onCreate} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>+ 新建问卷</button>
    </div>
  );

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 20 }}>
        {[
          { label: '问卷总数', value: questionnaires.length, color: 'var(--primary-color)' },
          { label: '进行中', value: questionnaires.filter(q => q.status === '进行中').length, color: 'var(--success)' },
          { label: '总题目数', value: questionnaires.reduce((s, q) => s + (q.questionCount || 0), 0), color: '#f7ba1e' },
          { label: '已结束', value: questionnaires.filter(q => q.status === '已结束').length, color: 'var(--danger)' },
        ].map((c, i) => (
          <div key={i} style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{c.label}</div>
            <div style={{ fontSize: 28, fontWeight: 600, color: c.color }}>{c.value}</div>
          </div>
        ))}
      </div>
      <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--content-bg)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>
            <span style={{ fontSize: 14, fontWeight: 500 }}>问卷列表</span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>共 {questionnaires.length} 份</span>
          </span>
          <button onClick={onCreate} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>+ 新建问卷</button>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr style={{ background: 'var(--bg-subtle)' }}>
            <th style={th}>问卷名称</th><th style={th}>描述</th><th style={th}>类型</th><th style={th}>题目数</th><th style={th}>目标人群</th><th style={th}>截止时间</th><th style={th}>状态</th><th style={{ ...th, width: 120 }}>操作</th>
          </tr></thead>
          <tbody>
            {questionnaires.map(q => (
              <tr key={q.id}>
                <td style={{ ...td, fontWeight: 500 }}>{q.name}</td>
                <td style={{ ...td, color: 'var(--text-secondary)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{q.description || '-'}</td>
                <td style={td}><span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 11, background: '#e8f3ff', color: 'var(--primary-color)' }}>{q.questionnaireType || '-'}</span></td>
                <td style={td}>{q.questionCount}</td>
                <td style={td}>{q.targetAudience || '-'}</td>
                <td style={td}>{q.deadline || '-'}</td>
                <td style={td}>
                  <span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 11, background: q.status === '进行中' ? '#e8ffea' : q.status === '已结束' ? 'var(--content-bg)' : '#fff7e6', color: q.status === '进行中' ? 'var(--success)' : q.status === '已结束' ? 'var(--text-muted)' : 'var(--warning)' }}>{q.status}</span>
                </td>
                <td style={td}>
                  <button style={linkBtn} onClick={() => onEdit(q)}>编辑</button>
                  <button style={{ ...linkBtn, color: 'var(--danger)' }} onClick={() => onDelete(q)}>删除</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TemplateTab({ templates, onEdit, onDelete, onCreate }: {
  templates: SurveyTemplate[];
  onEdit: (t: SurveyTemplate) => void;
  onDelete: (t: SurveyTemplate) => void;
  onCreate: () => void;
}) {
  if (templates.length === 0) return (
    <div style={{ background: 'var(--white)', borderRadius: 8, padding: 40, textAlign: 'center', color: 'var(--text-muted)', border: '1px solid var(--content-bg)' }}>
      <div style={{ marginBottom: 16 }}>暂无问卷模板</div>
      <button onClick={onCreate} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>+ 新建模板</button>
    </div>
  );

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 20 }}>
        {[
          { label: '模板总数', value: templates.length, color: 'var(--primary-color)' },
          { label: '启用中', value: templates.filter(t => t.status === '启用').length, color: 'var(--success)' },
          { label: '总题目数', value: templates.reduce((s, t) => s + (t.questionCount || 0), 0), color: '#f7ba1e' },
          { label: '总使用次数', value: templates.reduce((s, t) => s + (t.useCount || 0), 0), color: 'var(--danger)' },
        ].map((c, i) => (
          <div key={i} style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{c.label}</div>
            <div style={{ fontSize: 28, fontWeight: 600, color: c.color }}>{c.value}</div>
          </div>
        ))}
      </div>
      <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--content-bg)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>
            <span style={{ fontSize: 14, fontWeight: 500 }}>模板列表</span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>共 {templates.length} 个</span>
          </span>
          <button onClick={onCreate} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>+ 新建模板</button>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr style={{ background: 'var(--bg-subtle)' }}>
            <th style={th}>模板名称</th><th style={th}>描述</th><th style={th}>分类</th><th style={th}>题目数</th><th style={th}>使用次数</th><th style={th}>状态</th><th style={{ ...th, width: 120 }}>操作</th>
          </tr></thead>
          <tbody>
            {templates.map(t => (
              <tr key={t.id}>
                <td style={{ ...td, fontWeight: 500 }}>{t.name}</td>
                <td style={{ ...td, color: 'var(--text-secondary)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.description || '-'}</td>
                <td style={td}><span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 11, background: '#e8f3ff', color: 'var(--primary-color)' }}>{t.category || '-'}</span></td>
                <td style={td}>{t.questionCount}</td>
                <td style={td}>{t.useCount}</td>
                <td style={td}>
                  <span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 11, background: t.status === '启用' ? '#e8ffea' : 'var(--content-bg)', color: t.status === '启用' ? 'var(--success)' : 'var(--text-muted)' }}>{t.status}</span>
                </td>
                <td style={td}>
                  <button style={linkBtn} onClick={() => onEdit(t)}>编辑</button>
                  <button style={{ ...linkBtn, color: 'var(--danger)' }} onClick={() => onDelete(t)}>删除</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SurveyTab({ surveys, onEdit, onDelete, onCreate }: {
  surveys: Survey[];
  onEdit: (s: Survey) => void;
  onDelete: (s: Survey) => void;
  onCreate: () => void;
}) {
  if (surveys.length === 0) return (
    <div style={{ background: 'var(--white)', borderRadius: 8, padding: 40, textAlign: 'center', color: 'var(--text-muted)', border: '1px solid var(--content-bg)' }}>
      <div style={{ marginBottom: 16 }}>暂无调查</div>
      <button onClick={onCreate} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>+ 新建调查</button>
    </div>
  );

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 20 }}>
        {[
          { label: '调查总数', value: surveys.length, color: 'var(--primary-color)' },
          { label: '进行中', value: surveys.filter(s => s.status === '进行中').length, color: 'var(--success)' },
          { label: '总回复数', value: surveys.reduce((sum, s) => sum + (s.responseCount || 0), 0), color: '#f7ba1e' },
          { label: '已结束', value: surveys.filter(s => s.status === '已结束').length, color: 'var(--danger)' },
        ].map((c, i) => (
          <div key={i} style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{c.label}</div>
            <div style={{ fontSize: 28, fontWeight: 600, color: c.color }}>{c.value}</div>
          </div>
        ))}
      </div>
      <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--content-bg)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>
            <span style={{ fontSize: 14, fontWeight: 500 }}>调查列表</span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>共 {surveys.length} 项</span>
          </span>
          <button onClick={onCreate} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>+ 新建调查</button>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr style={{ background: 'var(--bg-subtle)' }}>
            <th style={th}>调查标题</th><th style={th}>描述</th><th style={th}>类型</th><th style={th}>题目数</th><th style={th}>回复数</th><th style={th}>截止日期</th><th style={th}>状态</th><th style={{ ...th, width: 120 }}>操作</th>
          </tr></thead>
          <tbody>
            {surveys.map(s => (
              <tr key={s.id}>
                <td style={{ ...td, fontWeight: 500 }}>{s.title}</td>
                <td style={{ ...td, color: 'var(--text-secondary)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.description || '-'}</td>
                <td style={td}><span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 11, background: '#e8f3ff', color: 'var(--primary-color)' }}>{s.surveyType || '-'}</span></td>
                <td style={td}>{s.questionCount}</td>
                <td style={td}>{s.responseCount}</td>
                <td style={td}>{s.endDate || '-'}</td>
                <td style={td}>
                  <span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 11, background: s.status === '进行中' ? '#e8ffea' : s.status === '已结束' ? 'var(--content-bg)' : '#fff7e6', color: s.status === '进行中' ? 'var(--success)' : s.status === '已结束' ? 'var(--text-muted)' : 'var(--warning)' }}>{s.status}</span>
                </td>
                <td style={td}>
                  <button style={linkBtn} onClick={() => onEdit(s)}>编辑</button>
                  <button style={{ ...linkBtn, color: 'var(--danger)' }} onClick={() => onDelete(s)}>删除</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
