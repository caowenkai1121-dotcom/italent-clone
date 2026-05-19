import { useState, useEffect } from 'react';
import { interviewStandardApi, interviewerEmpowermentApi, type InterviewStandard, type InterviewerEmpowerment } from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';

interface Props {
  currentPath: string;
  onNavigate: (path: string) => void;
}

const tabs = [
  { key: '/ivo/standard', label: '面试标准', icon: '📝' },
  { key: '/ivo/empower', label: '面试官赋能', icon: '🎓' },
];

const titles: Record<string, string> = {
  '/ivo/standard': '面试标准',
  '/ivo/empower': '面试官赋能',
};

const linkBtn: React.CSSProperties = { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: '2px 6px' };

const standardFields: FormField[] = [
  { key: 'name', label: '标准名称', required: true },
  { key: 'description', label: '描述', type: 'textarea' },
  { key: 'position', label: '适用岗位' },
  { key: 'criteria', label: '评分标准', type: 'textarea' },
  { key: 'status', label: '状态', type: 'select', options: ['启用', '停用'] },
];

const empowermentFields: FormField[] = [
  { key: 'title', label: '标题', required: true },
  { key: 'description', label: '描述', type: 'textarea' },
  { key: 'targetAudience', label: '目标受众' },
  { key: 'content', label: '内容', type: 'textarea' },
  { key: 'status', label: '状态', type: 'select', options: ['进行中', '已完成'] },
];

export default function IVOModulePage({ currentPath, onNavigate }: Props) {
  const [standards, setStandards] = useState<InterviewStandard[]>([]);
  const [empowerments, setEmpowerments] = useState<InterviewerEmpowerment[]>([]);
  const [loading, setLoading] = useState(true);

  // Standard form state
  const [showStdForm, setShowStdForm] = useState(false);
  const [editingStdId, setEditingStdId] = useState<number | null>(null);
  const [stdForm, setStdForm] = useState<Record<string, string>>({});

  // Empowerment form state
  const [showEmpForm, setShowEmpForm] = useState(false);
  const [editingEmpId, setEditingEmpId] = useState<number | null>(null);
  const [empForm, setEmpForm] = useState<Record<string, string>>({});

  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);
  const loadData = () => {
    Promise.all([
      interviewStandardApi.list(),
      interviewerEmpowermentApi.list(),
    ]).then(([stdRes, empRes]) => {
      setStandards(stdRes.data);
      setEmpowerments(empRes.data);
    }).catch(() => {});
  };

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      interviewStandardApi.list(),
      interviewerEmpowermentApi.list(),
    ]).then(([stdRes, empRes]) => {
      if (!cancelled) {
        setStandards(stdRes.data);
        setEmpowerments(empRes.data);
        setLoading(false);
      }
    }).catch(() => {
      if (!cancelled) { setStandards([]); setEmpowerments([]); setLoading(false); }
    });
    return () => { cancelled = true; };
  }, []);

  const activeTab = currentPath.startsWith('/ivo/') ? currentPath : '/ivo/standard';

  // Standard CRUD handlers
  const openStdCreate = () => { setEditingStdId(null); setStdForm({}); setShowStdForm(true); };
  const openStdEdit = (s: InterviewStandard) => {
    setEditingStdId(s.id);
    setStdForm({ name: s.name, description: s.description || '', position: s.position || '', criteria: s.criteria || '', status: s.status || '启用' });
    setShowStdForm(true);
  };
  const handleStdDelete = async (s: InterviewStandard) => {
    if (!window.confirm(`确定删除面试标准 "${s.name}"？`)) return;
    try { await interviewStandardApi.delete(s.id); loadData(); } catch { setError('删除失败'); }
  };
  const handleStdSubmit = async () => {
    if (!stdForm.name) return;
    const data = { name: stdForm.name, description: stdForm.description, position: stdForm.position, criteria: stdForm.criteria, status: stdForm.status || '启用' };
    try {
      if (editingStdId) {
        await interviewStandardApi.update(editingStdId, data);
      } else {
        await interviewStandardApi.create(data);
      }
    } catch { setError(editingStdId ? '更新失败' : '创建失败'); return; }
    setShowStdForm(false); setStdForm({}); setEditingStdId(null); loadData();
  };

  // Empowerment CRUD handlers
  const openEmpCreate = () => { setEditingEmpId(null); setEmpForm({}); setShowEmpForm(true); };
  const openEmpEdit = (e: InterviewerEmpowerment) => {
    setEditingEmpId(e.id);
    setEmpForm({ title: e.title, description: e.description || '', targetAudience: e.targetAudience || '', content: e.content || '', status: e.status || '进行中' });
    setShowEmpForm(true);
  };
  const handleEmpDelete = async (e: InterviewerEmpowerment) => {
    if (!window.confirm(`确定删除赋能项目 "${e.title}"？`)) return;
    try { await interviewerEmpowermentApi.delete(e.id); loadData(); } catch { setError('删除失败'); }
  };
  const handleEmpSubmit = async () => {
    if (!empForm.title) return;
    const data = { title: empForm.title, description: empForm.description, targetAudience: empForm.targetAudience, content: empForm.content, status: empForm.status || '进行中' };
    try {
      if (editingEmpId) {
        await interviewerEmpowermentApi.update(editingEmpId, data);
      } else {
        await interviewerEmpowermentApi.create(data);
      }
    } catch { setError(editingEmpId ? '更新失败' : '创建失败'); return; }
    setShowEmpForm(false); setEmpForm({}); setEditingEmpId(null); loadData();
  };

  const renderContent = () => {
    if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>加载中...</div>;
    switch (activeTab) {
      case '/ivo/standard': return <StandardTab standards={standards} onEdit={openStdEdit} onDelete={handleStdDelete} onAdd={openStdCreate} />;
      case '/ivo/empower': return <EmpowerTab empowerments={empowerments} onEdit={openEmpEdit} onDelete={handleEmpDelete} onAdd={openEmpCreate} />;
      default: return <StandardTab standards={standards} onEdit={openStdEdit} onDelete={handleStdDelete} onAdd={openStdCreate} />;
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100%', backgroundColor: 'var(--bg-hover)' }}>
      <div style={{ width: 220, background: 'var(--white)', borderRight: '1px solid var(--border-color)', padding: '12px 0', flexShrink: 0, overflow: 'auto' }}>
        <div style={{ padding: '0 16px 12px', fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>面试运营系统</div>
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
          <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 600 }}>{titles[activeTab] || '面试运营系统'}</h2>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>面试运营系统 / {titles[activeTab]}</span>
        </div>
        {renderContent()}
      </div>
      <FormModal
        visible={showStdForm}
        title={editingStdId ? '编辑面试标准' : '新建面试标准'}
        fields={standardFields}
        form={stdForm}
        setForm={setStdForm}
        onClose={() => { setShowStdForm(false); setEditingStdId(null); setStdForm({}); }}
        onConfirm={handleStdSubmit}
      />
      <FormModal
        visible={showEmpForm}
        title={editingEmpId ? '编辑赋能项目' : '新建赋能项目'}
        fields={empowermentFields}
        form={empForm}
        setForm={setEmpForm}
        onClose={() => { setShowEmpForm(false); setEditingEmpId(null); setEmpForm({}); }}
        onConfirm={handleEmpSubmit}
      />
    </div>
  );
}

function StandardTab({ standards, onEdit, onDelete, onAdd }: { standards: InterviewStandard[]; onEdit: (s: InterviewStandard) => void; onDelete: (s: InterviewStandard) => void; onAdd: () => void }) {
  return (
    <div>
      <div style={{ marginBottom: 12, display: 'flex', justifyContent: 'flex-end' }}>
        <button onClick={onAdd} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>+ 新建标准</button>
      </div>
      {standards.length === 0 ? (
        <div style={{ background: 'var(--white)', borderRadius: 8, padding: 40, textAlign: 'center', color: 'var(--text-muted)', border: '1px solid var(--content-bg)' }}>暂无面试标准</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
          {standards.map(s => (
            <div key={s.id} style={{ background: 'var(--white)', borderRadius: 8, padding: 20, border: '1px solid var(--content-bg)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h4 style={{ margin: 0, fontSize: 14, fontWeight: 500 }}>{s.name}</h4>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 11, background: s.status === '启用' ? '#f0fff4' : 'var(--content-bg)', color: s.status === '启用' ? 'var(--success)' : 'var(--text-muted)' }}>{s.status}</span>
                  <button style={linkBtn} onClick={() => onEdit(s)}>编辑</button>
                  <button style={{ ...linkBtn, color: 'var(--danger)' }} onClick={() => onDelete(s)}>删除</button>
                </div>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{s.description}</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8 }}>适用岗位：{s.position}</div>
              <div style={{ fontSize: 12, color: 'var(--text-primary)', background: 'var(--bg-subtle)', padding: '8px 12px', borderRadius: 4, lineHeight: 1.8 }}>
                {s.criteria.split('、').map((c, i) => <div key={i}>{c}</div>)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function EmpowerTab({ empowerments, onEdit, onDelete, onAdd }: { empowerments: InterviewerEmpowerment[]; onEdit: (e: InterviewerEmpowerment) => void; onDelete: (e: InterviewerEmpowerment) => void; onAdd: () => void }) {
  return (
    <div>
      <div style={{ marginBottom: 12, display: 'flex', justifyContent: 'flex-end' }}>
        <button onClick={onAdd} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>+ 新建赋能</button>
      </div>
      {empowerments.length === 0 ? (
        <div style={{ background: 'var(--white)', borderRadius: 8, padding: 40, textAlign: 'center', color: 'var(--text-muted)', border: '1px solid var(--content-bg)' }}>暂无赋能项目</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
          {empowerments.map(e => (
            <div key={e.id} style={{ background: 'var(--white)', borderRadius: 8, padding: 20, border: '1px solid var(--content-bg)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h4 style={{ margin: 0, fontSize: 14, fontWeight: 500 }}>{e.title}</h4>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 11, background: e.status === '进行中' ? '#fff7e6' : '#f0fff4', color: e.status === '进行中' ? '#f7ba1e' : 'var(--success)' }}>{e.status}</span>
                  <button style={linkBtn} onClick={() => onEdit(e)}>编辑</button>
                  <button style={{ ...linkBtn, color: 'var(--danger)' }} onClick={() => onDelete(e)}>删除</button>
                </div>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{e.description}</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8 }}>目标受众：{e.targetAudience}</div>
              <div style={{ fontSize: 12, color: 'var(--text-primary)', background: 'var(--bg-subtle)', padding: '8px 12px', borderRadius: 4, lineHeight: 1.8 }}>
                {e.content.split('\n').map((line, i) => <div key={i}>{line}</div>)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
