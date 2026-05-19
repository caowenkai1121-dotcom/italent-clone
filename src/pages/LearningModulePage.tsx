import { useState, useEffect } from 'react';
import { learningResourceApi, trainingPlanApi, trainingImplApi, examApi, type LearningResource, type TrainingPlan, type TrainingImplementation, type Exam } from '../api/client';
import ModuleSettings from '../components/ModuleSettings';
import FormModal, { type FormField } from '../components/shared/FormModal';

interface Props {
  currentPath: string;
  onNavigate: (path: string) => void;
}

const tabs = [
  { key: '/learning/workbench', label: '工作台', icon: '🖥️' },
  { key: '/learning/resource', label: '资源管理', icon: '📚' },
  { key: '/learning/plan', label: '培训计划', icon: '📋' },
  { key: '/learning/impl', label: '培训实施', icon: '🎓' },
  { key: '/learning/exam', label: '考试管理', icon: '📝' },
  { key: '/learning/teacher', label: '师资管理', icon: '👨‍🏫' },
  { key: '/learning/reports', label: '数据报表', icon: '📊' },
  { key: '/learning/dashboard', label: '数据看板', icon: '📈' },
  { key: '/learning/ops', label: '运营中心', icon: '🔧' },
  { key: '/learning/settings', label: '设置', icon: '⚙️' },
];

const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12, borderBottom: '1px solid var(--border-color)' };
const td: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap', borderBottom: '1px solid var(--content-bg)' };

const statusStyle: Record<string, { color: string; bg: string }> = {
  '已发布': { color: 'var(--success)', bg: '#e8f8ef' },
  '进行中': { color: 'var(--primary-color)', bg: '#e8f3ff' },
  '草稿': { color: 'var(--text-muted)', bg: 'var(--content-bg)' },
  '待启动': { color: '#f7ba1e', bg: '#fff7e6' },
  '已完成': { color: 'var(--success)', bg: '#e8f8ef' },
  '已结束': { color: 'var(--text-secondary)', bg: 'var(--content-bg)' },
  '待开始': { color: 'var(--primary-color)', bg: '#e8f3ff' },
};

const titles: Record<string, string> = {
  '/learning/workbench': '工作台',
  '/learning/resource': '资源管理',
  '/learning/plan': '培训计划',
  '/learning/impl': '培训实施',
  '/learning/exam': '考试管理',
  '/learning/teacher': '师资管理',
  '/learning/reports': '数据报表',
  '/learning/dashboard': '数据看板',
  '/learning/ops': '运营中心',
  '/learning/settings': '设置',
};

export default function LearningModulePage({ currentPath, onNavigate }: Props) {
  const [resources, setResources] = useState<LearningResource[]>([]);
  const [plans, setPlans] = useState<TrainingPlan[]>([]);
  const [impls, setImpls] = useState<TrainingImplementation[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      learningResourceApi.list().catch(() => ({ data: [] as LearningResource[], total: 0 })),
      trainingPlanApi.list().catch(() => ({ data: [] as TrainingPlan[], total: 0 })),
      trainingImplApi.list().catch(() => ({ data: [] as TrainingImplementation[], total: 0 })),
      examApi.list().catch(() => ({ data: [] as Exam[], total: 0 })),
    ]).then(([r, p, i, e]) => {
      if (!cancelled) { setResources(r.data); setPlans(p.data); setImpls(i.data); setExams(e.data); setLoading(false); }
    });
    return () => { cancelled = true; };
  }, []);

  const refreshResources = () => learningResourceApi.list().then(res => setResources(res.data)).catch(() => {});
  const refreshPlans = () => trainingPlanApi.list().then(res => setPlans(res.data)).catch(() => {});
  const refreshImpls = () => trainingImplApi.list().then(res => setImpls(res.data)).catch(() => {});
  const refreshExams = () => examApi.list().then(res => setExams(res.data)).catch(() => {});

  const activeTab = currentPath.startsWith('/learning/') ? currentPath : '/learning/workbench';

  const renderContent = () => {
    if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>加载中...</div>;
    switch (activeTab) {
      case '/learning/workbench': return <Workbench resources={resources} plans={plans} impls={impls} exams={exams} />;
      case '/learning/resource': return <ResourceTable resources={resources} onRefresh={refreshResources} />;
      case '/learning/plan': return <PlanTable plans={plans} onRefresh={refreshPlans} />;
      case '/learning/impl': return <ImplTable impls={impls} onRefresh={refreshImpls} />;
      case '/learning/exam': return <ExamTable exams={exams} onRefresh={refreshExams} />;
      case '/learning/teacher': return <ModuleSettings title="师资管理" description="讲师库管理、师资认证、授课记录" moduleKey="learning-teacher" fields={[{ key: 'enableCertification', label: '启用认证', type: 'toggle' }, { key: 'minTeachingHours', label: '最低授课时数', type: 'number', defaultValue: '20' }, { key: 'autoEvaluate', label: '自动评估', type: 'toggle' }, { key: 'teacherLevels', label: '师资等级', type: 'select', options: ['初级', '中级', '高级', '资深', '专家'] }]} />;
      case '/learning/reports': return <ModuleSettings title="数据报表" description="培训报表、学习统计和效果分析" moduleKey="learning-reports" fields={[{ key: 'autoGenerateReport', label: '自动生成报表', type: 'toggle' }, { key: 'reportFrequency', label: '报表频率', type: 'select', options: ['每日', '每周', '每月', '每季度'], defaultValue: '每月' }, { key: 'includeCompletionRate', label: '包含完成率', type: 'toggle' }, { key: 'includeSatisfaction', label: '包含满意度', type: 'toggle' }]} />;
      case '/learning/dashboard': return <Dashboard resources={resources} plans={plans} exams={exams} />;
      case '/learning/ops': return <ModuleSettings title="运营中心" description="培训推广、通知管理、社群运营" moduleKey="learning-ops" fields={[{ key: 'enablePushNotification', label: '启用推送通知', type: 'toggle' }, { key: 'enableEmailDigest', label: '启用邮件摘要', type: 'toggle' }, { key: 'digestFrequency', label: '摘要频率', type: 'select', options: ['每日', '每周', '每月'], defaultValue: '每周' }, { key: 'enableCommunity', label: '启用社群', type: 'toggle' }]} />;
      case '/learning/settings': return <ModuleSettings title="设置" description="培训系统配置、权限设置和基础数据" moduleKey="learning" fields={[{ key: 'requireManagerApprove', label: '需要主管审批', type: 'toggle' }, { key: 'maxCoursesPerEmployee', label: '每人最多课程数', type: 'number', defaultValue: '10' }, { key: 'defaultTrainingHours', label: '默认培训学时', type: 'number', defaultValue: '40' }, { key: 'enableSelfRegistration', label: '允许自主报名', type: 'toggle' }]} />;
      default: return <Workbench resources={resources} plans={plans} impls={impls} exams={exams} />;
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100%', backgroundColor: 'var(--bg-hover)' }}>
      <div style={{ width: 220, background: 'var(--white)', borderRight: '1px solid var(--border-color)', padding: '12px 0', flexShrink: 0, overflow: 'auto' }}>
        <div style={{ padding: '0 16px 12px', fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>学习管理</div>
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
          <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 600 }}>{titles[activeTab] || '学习管理'}</h2>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>学习管理系统 / {titles[activeTab]}</span>
        </div>
        {renderContent()}
      </div>
    </div>
  );
}

function Workbench({ resources, plans, impls, exams }: { resources: LearningResource[]; plans: TrainingPlan[]; impls: TrainingImplementation[]; exams: Exam[] }) {
  const stats = [
    { label: '课程资源', value: resources.length, color: 'var(--primary-color)' },
    { label: '培训计划', value: plans.length, color: 'var(--success)' },
    { label: '实施中', value: impls.filter(i => i.status === '进行中').length, color: '#f7ba1e' },
    { label: '考试场次', value: exams.length, color: 'var(--danger)' },
  ];
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {stats.map(s => (
          <div key={s.label} style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontSize: 24, fontWeight: 600, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div style={{ background: 'var(--white)', borderRadius: 8, padding: 20, border: '1px solid var(--content-bg)' }}>
          <h4 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 500 }}>最新课程</h4>
          {resources.slice(0, 5).map(r => (
            <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--bg-hover)', fontSize: 13 }}>
              <span style={{ fontWeight: 500 }}>{r.title}</span>
              <span style={{ color: 'var(--text-muted)' }}>{r.teacher}</span>
              <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>{r.createdAt}</span>
            </div>
          ))}
        </div>
        <div style={{ background: 'var(--white)', borderRadius: 8, padding: 20, border: '1px solid var(--content-bg)' }}>
          <h4 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 500 }}>近期培训</h4>
          {impls.slice(0, 5).map(i => (
            <div key={i.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--bg-hover)', fontSize: 13 }}>
              <span style={{ fontWeight: 500 }}>{i.sessionName}</span>
              <span style={{ color: 'var(--text-muted)' }}>{i.trainer}</span>
              <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>{i.startDate}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Dashboard({ resources, plans: _plans, exams }: { resources: LearningResource[]; plans: TrainingPlan[]; exams: Exam[] }) {
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { label: '在线课程', value: resources.filter(r => r.resourceType === 'course').length },
          { label: '视频课', value: resources.filter(r => r.resourceType === 'video').length },
          { label: '文档资料', value: resources.filter(r => r.resourceType === 'document').length },
        ].map(s => (
          <div key={s.label} style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', textAlign: 'center', border: '1px solid var(--content-bg)' }}>
            <div style={{ fontSize: 24, fontWeight: 600, color: 'var(--primary-color)' }}>{s.value}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>
      <div style={{ background: 'var(--white)', borderRadius: 8, padding: 20, border: '1px solid var(--content-bg)' }}>
        <h4 style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 500 }}>考试通过率</h4>
        {exams.filter(e => e.participantCount > 0).map(e => (
          <div key={e.id} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, fontSize: 12 }}>
            <span style={{ width: 200, fontWeight: 500 }}>{e.title}</span>
            <div style={{ flex: 1, height: 6, background: 'var(--content-bg)', borderRadius: 3, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${(e.passCount / e.participantCount * 100).toFixed(0)}%`, background: 'var(--success)', borderRadius: 3 }} />
            </div>
            <span style={{ color: 'var(--text-secondary)', minWidth: 80, textAlign: 'right' }}>{e.passCount}/{e.participantCount} ({(e.passCount / e.participantCount * 100).toFixed(0)}%)</span>
          </div>
        ))}
        {exams.filter(e => e.participantCount > 0).length === 0 && <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 20 }}>暂无考试数据</div>}
      </div>
    </div>
  );
}

function ResourceTable({ resources, onRefresh }: { resources: LearningResource[]; onRefresh: () => void }) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);
  const resourceFields: FormField[] = [
    { key: 'title', label: '标题', required: true, placeholder: '课程标题' },
    { key: 'resourceType', label: '类型', type: 'select', options: ['course', 'video', 'document', 'audio', 'live'] },
    { key: 'category', label: '分类', type: 'select', options: ['技术', '管理', '销售', '财务', '法律', '产品', '设计'] },
    { key: 'teacher', label: '讲师', placeholder: '讲师姓名' },
    { key: 'duration', label: '时长', placeholder: '例如：2小时' },
    { key: 'status', label: '状态', type: 'select', options: ['草稿', '已发布', '已归档'] },
  ];

  const openCreate = () => { setEditingId(null); setForm({}); setShowForm(true); };
  const openEdit = (r: LearningResource) => {
    setEditingId(r.id);
    setForm({ title: r.title, resourceType: r.resourceType, category: r.category, teacher: r.teacher, duration: r.duration, status: r.status });
    setShowForm(true);
  };
  const handleDelete = async (r: LearningResource) => {
    if (!window.confirm(`确定删除资源「${r.title}」？`)) return;
    try { await learningResourceApi.delete(r.id); onRefresh(); } catch { setError('删除失败'); }
  };
  const handleSubmit = async () => {
    if (!form.title) return;
    const data: Partial<LearningResource> = { title: form.title, resourceType: form.resourceType, category: form.category, teacher: form.teacher, duration: form.duration, status: form.status || '草稿' };
    try {
      if (editingId) {
        await learningResourceApi.update(editingId, data);
      } else {
        await learningResourceApi.create(data);
      }
    } catch { setError(editingId ? '更新失败' : '创建失败'); return; }
    setShowForm(false); setForm({}); setEditingId(null); onRefresh();
  };
  return (
    <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
      {error && <div className="error-banner">{error}</div>}
      <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--content-bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span style={{ fontSize: 14, fontWeight: 500 }}>课程资源</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>共 {resources.length} 个资源</span>
        </div>
        <button onClick={openCreate} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>+ 上传资源</button>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr style={{ background: 'var(--bg-subtle)' }}>
          <th style={th}>标题</th><th style={th}>类型</th><th style={th}>分类</th><th style={th}>讲师</th><th style={th}>时长</th><th style={th}>浏览</th><th style={th}>状态</th><th style={th}>操作</th>
        </tr></thead>
        <tbody>
          {resources.map(r => {
            const s = statusStyle[r.status] || { color: 'var(--text-muted)', bg: 'var(--content-bg)' };
            return (
              <tr key={r.id}>
                <td style={{ ...td, fontWeight: 500 }}>{r.title}</td>
                <td style={td}>{r.resourceType}</td>
                <td style={td}>{r.category}</td>
                <td style={td}>{r.teacher}</td>
                <td style={td}>{r.duration}</td>
                <td style={td}>{r.viewCount}</td>
                <td style={td}><span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 11, color: s.color, background: s.bg }}>{r.status}</span></td>
                <td style={td}>
                  <button onClick={() => openEdit(r)} style={{ background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: 0 }}>编辑</button>
                  <button onClick={() => handleDelete(r)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontSize: 12, padding: 0, marginLeft: 8 }}>删除</button>
                </td>
              </tr>
            );
          })}
          {resources.length === 0 && <tr><td colSpan={8} style={{ ...td, textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>暂无课程资源</td></tr>}
        </tbody>
      </table>
      <FormModal visible={showForm} title={editingId ? '编辑资源' : '新建资源'} fields={resourceFields} form={form} setForm={setForm}
        onClose={() => { setShowForm(false); setEditingId(null); setForm({}); }}
        onConfirm={handleSubmit}
      />
    </div>
  );
}

function PlanTable({ plans, onRefresh }: { plans: TrainingPlan[]; onRefresh: () => void }) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);
  const planFields: FormField[] = [
    { key: 'name', label: '计划名称', required: true, placeholder: '培训计划名称' },
    { key: 'targetAudience', label: '目标群体', type: 'select', options: ['全体员工', '新员工', '管理层', '技术人员', '销售人员'] },
    { key: 'startDate', label: '开始日期', type: 'date' },
    { key: 'endDate', label: '结束日期', type: 'date' },
    { key: 'owner', label: '负责人', placeholder: '负责人姓名' },
    { key: 'status', label: '状态', type: 'select', options: ['草稿', '进行中', '已完成', '已结束'] },
  ];

  const openCreate = () => { setEditingId(null); setForm({}); setShowForm(true); };
  const openEdit = (p: TrainingPlan) => {
    setEditingId(p.id);
    setForm({ name: p.name, targetAudience: p.targetAudience, startDate: p.startDate, endDate: p.endDate, owner: p.owner, status: p.status });
    setShowForm(true);
  };
  const handleDelete = async (p: TrainingPlan) => {
    if (!window.confirm(`确定删除计划「${p.name}」？`)) return;
    try { await trainingPlanApi.delete(p.id); onRefresh(); } catch { setError('删除失败'); }
  };
  const handleSubmit = async () => {
    if (!form.name) return;
    const data: Partial<TrainingPlan> = { name: form.name, targetAudience: form.targetAudience, startDate: form.startDate, endDate: form.endDate, owner: form.owner, status: form.status || '草稿' };
    try {
      if (editingId) {
        await trainingPlanApi.update(editingId, data);
      } else {
        await trainingPlanApi.create(data);
      }
    } catch { setError(editingId ? '更新失败' : '创建失败'); return; }
    setShowForm(false); setForm({}); setEditingId(null); onRefresh();
  };
  return (
    <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
      {error && <div className="error-banner">{error}</div>}
      <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--content-bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span style={{ fontSize: 14, fontWeight: 500 }}>培训计划</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>共 {plans.length} 个计划</span>
        </div>
        <button onClick={openCreate} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>+ 新建计划</button>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr style={{ background: 'var(--bg-subtle)' }}>
          <th style={th}>计划名称</th><th style={th}>目标群体</th><th style={th}>起止日期</th><th style={th}>负责人</th><th style={th}>参训人数</th><th style={th}>状态</th><th style={th}>创建时间</th><th style={th}>操作</th>
        </tr></thead>
        <tbody>
          {plans.map(p => {
            const s = statusStyle[p.status] || { color: 'var(--text-muted)', bg: 'var(--content-bg)' };
            return (
              <tr key={p.id}>
                <td style={{ ...td, fontWeight: 500 }}>{p.name}</td>
                <td style={td}>{p.targetAudience}</td>
                <td style={td}>{p.startDate} ~ {p.endDate}</td>
                <td style={td}>{p.owner}</td>
                <td style={td}>{p.participantCount}</td>
                <td style={td}><span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 11, color: s.color, background: s.bg }}>{p.status}</span></td>
                <td style={td}>{p.createdAt}</td>
                <td style={td}>
                  <button onClick={() => openEdit(p)} style={{ background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: 0 }}>编辑</button>
                  <button onClick={() => handleDelete(p)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontSize: 12, padding: 0, marginLeft: 8 }}>删除</button>
                </td>
              </tr>
            );
          })}
          {plans.length === 0 && <tr><td colSpan={8} style={{ ...td, textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>暂无培训计划</td></tr>}
        </tbody>
      </table>
      <FormModal visible={showForm} title={editingId ? '编辑计划' : '新建计划'} fields={planFields} form={form} setForm={setForm}
        onClose={() => { setShowForm(false); setEditingId(null); setForm({}); }}
        onConfirm={handleSubmit}
      />
    </div>
  );
}

function ImplTable({ impls, onRefresh }: { impls: TrainingImplementation[]; onRefresh: () => void }) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);
  const implFields: FormField[] = [
    { key: 'sessionName', label: '培训主题', required: true, placeholder: '培训活动名称' },
    { key: 'planName', label: '所属计划', placeholder: '关联的培训计划' },
    { key: 'trainer', label: '讲师', placeholder: '讲师姓名' },
    { key: 'location', label: '地点', placeholder: '培训地点' },
    { key: 'startDate', label: '开始日期', type: 'date' },
    { key: 'endDate', label: '结束日期', type: 'date' },
    { key: 'maxAttendees', label: '上限人数', type: 'number' },
    { key: 'status', label: '状态', type: 'select', options: ['待启动', '进行中', '已完成', '已结束'] },
  ];

  const openCreate = () => { setEditingId(null); setForm({}); setShowForm(true); };
  const openEdit = (i: TrainingImplementation) => {
    setEditingId(i.id);
    setForm({ sessionName: i.sessionName, planName: i.planName, trainer: i.trainer, location: i.location, startDate: i.startDate, endDate: i.endDate, maxAttendees: String(i.maxAttendees), status: i.status });
    setShowForm(true);
  };
  const handleDelete = async (i: TrainingImplementation) => {
    if (!window.confirm(`确定删除培训「${i.sessionName}」？`)) return;
    try { await trainingImplApi.delete(i.id); onRefresh(); } catch { setError('删除失败'); }
  };
  const handleSubmit = async () => {
    if (!form.sessionName) return;
    const data: Partial<TrainingImplementation> = { sessionName: form.sessionName, planName: form.planName, trainer: form.trainer, location: form.location, startDate: form.startDate, endDate: form.endDate, maxAttendees: Number(form.maxAttendees) || 0, status: form.status || '待启动' };
    try {
      if (editingId) {
        await trainingImplApi.update(editingId, data);
      } else {
        await trainingImplApi.create(data);
      }
    } catch { setError(editingId ? '更新失败' : '创建失败'); return; }
    setShowForm(false); setForm({}); setEditingId(null); onRefresh();
  };
  return (
    <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
      {error && <div className="error-banner">{error}</div>}
      <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--content-bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span style={{ fontSize: 14, fontWeight: 500 }}>培训实施</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>共 {impls.length} 场培训</span>
        </div>
        <button onClick={openCreate} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>+ 安排培训</button>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr style={{ background: 'var(--bg-subtle)' }}>
          <th style={th}>培训主题</th><th style={th}>所属计划</th><th style={th}>讲师</th><th style={th}>地点</th><th style={th}>日期</th><th style={th}>人数</th><th style={th}>状态</th><th style={th}>反馈</th><th style={th}>操作</th>
        </tr></thead>
        <tbody>
          {impls.map(i => {
            const s = statusStyle[i.status] || { color: 'var(--text-muted)', bg: 'var(--content-bg)' };
            return (
              <tr key={i.id}>
                <td style={{ ...td, fontWeight: 500 }}>{i.sessionName}</td>
                <td style={td}>{i.planName}</td>
                <td style={td}>{i.trainer}</td>
                <td style={td}>{i.location}</td>
                <td style={td}>{i.startDate} ~ {i.endDate}</td>
                <td style={td}>{i.attendeeCount}/{i.maxAttendees}</td>
                <td style={td}><span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 11, color: s.color, background: s.bg }}>{i.status}</span></td>
                <td style={{ ...td, maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis' }}>{i.feedback || '-'}</td>
                <td style={td}>
                  <button onClick={() => openEdit(i)} style={{ background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: 0 }}>编辑</button>
                  <button onClick={() => handleDelete(i)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontSize: 12, padding: 0, marginLeft: 8 }}>删除</button>
                </td>
              </tr>
            );
          })}
          {impls.length === 0 && <tr><td colSpan={9} style={{ ...td, textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>暂无培训记录</td></tr>}
        </tbody>
      </table>
      <FormModal visible={showForm} title={editingId ? '编辑培训' : '安排培训'} fields={implFields} form={form} setForm={setForm}
        onClose={() => { setShowForm(false); setEditingId(null); setForm({}); }}
        onConfirm={handleSubmit}
      />
    </div>
  );
}

function ExamTable({ exams, onRefresh }: { exams: Exam[]; onRefresh: () => void }) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);
  const examFields: FormField[] = [
    { key: 'title', label: '考试名称', required: true, placeholder: '考试名称' },
    { key: 'examType', label: '类型', type: 'select', options: ['笔试', '机考', '面试', '实操', '在线'] },
    { key: 'duration', label: '时长(分)', type: 'number' },
    { key: 'totalScore', label: '总分', type: 'number' },
    { key: 'passScore', label: '及格分', type: 'number' },
    { key: 'status', label: '状态', type: 'select', options: ['草稿', '待开始', '进行中', '已结束'] },
  ];

  const openCreate = () => { setEditingId(null); setForm({}); setShowForm(true); };
  const openEdit = (e: Exam) => {
    setEditingId(e.id);
    setForm({ title: e.title, examType: e.examType, duration: String(e.duration), totalScore: String(e.totalScore), passScore: String(e.passScore), status: e.status });
    setShowForm(true);
  };
  const handleDelete = async (e: Exam) => {
    if (!window.confirm(`确定删除考试「${e.title}」？`)) return;
    try { await examApi.delete(e.id); onRefresh(); } catch { setError('删除失败'); }
  };
  const handleSubmit = async () => {
    if (!form.title) return;
    const data: Partial<Exam> = { title: form.title, examType: form.examType, duration: Number(form.duration) || 0, totalScore: Number(form.totalScore) || 0, passScore: Number(form.passScore) || 0, status: form.status || '草稿' };
    try {
      if (editingId) {
        await examApi.update(editingId, data);
      } else {
        await examApi.create(data);
      }
    } catch { setError(editingId ? '更新失败' : '创建失败'); return; }
    setShowForm(false); setForm({}); setEditingId(null); onRefresh();
  };
  return (
    <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
      {error && <div className="error-banner">{error}</div>}
      <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--content-bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span style={{ fontSize: 14, fontWeight: 500 }}>考试管理</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>共 {exams.length} 场考试</span>
        </div>
        <button onClick={openCreate} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>+ 创建考试</button>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr style={{ background: 'var(--bg-subtle)' }}>
          <th style={th}>考试名称</th><th style={th}>类型</th><th style={th}>时长(分)</th><th style={th}>总分</th><th style={th}>及格分</th><th style={th}>参加/通过</th><th style={th}>状态</th><th style={th}>创建时间</th><th style={th}>操作</th>
        </tr></thead>
        <tbody>
          {exams.map(e => {
            const s = statusStyle[e.status] || { color: 'var(--text-muted)', bg: 'var(--content-bg)' };
            return (
              <tr key={e.id}>
                <td style={{ ...td, fontWeight: 500 }}>{e.title}</td>
                <td style={td}>{e.examType}</td>
                <td style={td}>{e.duration}</td>
                <td style={td}>{e.totalScore}</td>
                <td style={td}>{e.passScore}</td>
                <td style={td}>{e.participantCount}/{e.passCount}</td>
                <td style={td}><span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 11, color: s.color, background: s.bg }}>{e.status}</span></td>
                <td style={td}>{e.createdAt}</td>
                <td style={td}>
                  <button onClick={() => openEdit(e)} style={{ background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: 0 }}>编辑</button>
                  <button onClick={() => handleDelete(e)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontSize: 12, padding: 0, marginLeft: 8 }}>删除</button>
                </td>
              </tr>
            );
          })}
          {exams.length === 0 && <tr><td colSpan={9} style={{ ...td, textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>暂无考试数据</td></tr>}
        </tbody>
      </table>
      <FormModal visible={showForm} title={editingId ? '编辑考试' : '创建考试'} fields={examFields} form={form} setForm={setForm}
        onClose={() => { setShowForm(false); setEditingId(null); setForm({}); }}
        onConfirm={handleSubmit}
      />
    </div>
  );
}
