import { useState, useEffect, useCallback } from 'react';
import { recruitApi, campusJobApi, type RecruitResume, type RecruitInterview, type CampusJob } from '../api/client';
import ModuleSettings from '../components/ModuleSettings';
import FormModal, { type FormField } from '../components/shared/FormModal';

interface Props {
  currentPath: string;
  onNavigate: (path: string) => void;
}

const tabs = [
  { key: '/campus/home', label: '首页', icon: '🏠' },
  { key: '/campus/dashboard', label: '数据看板', icon: '📊' },
  { key: '/campus/job', label: '职位', icon: '💼' },
  { key: '/campus/candidate', label: '应聘者管理', icon: '👥' },
  { key: '/campus/interview', label: '面试管理', icon: '🎯' },
  { key: '/campus/settings', label: '设置', icon: '⚙️' },
];

const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12, borderBottom: '1px solid var(--border-color)' };
const td: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap', borderBottom: '1px solid var(--content-bg)' };

export default function CampusModulePage({ currentPath, onNavigate }: Props) {
  const [resumes, setResumes] = useState<RecruitResume[]>([]);
  const [interviews, setInterviews] = useState<RecruitInterview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      recruitApi.resumes({}).catch(() => [] as RecruitResume[]),
      recruitApi.interviews({}).catch(() => [] as RecruitInterview[]),
    ]).then(([r, i]) => {
      if (!cancelled) { setResumes(r); setInterviews(i); setLoading(false); }
    });
    return () => { cancelled = true; };
  }, []);

  const activeTab = currentPath.startsWith('/campus/') ? currentPath : '/campus/home';
  const titles: Record<string, string> = {
    '/campus/home': '校招管理系统',
    '/campus/dashboard': '数据看板',
    '/campus/job': '职位管理',
    '/campus/candidate': '应聘者管理',
    '/campus/interview': '面试管理',
    '/campus/settings': '校招设置',
  };

  const stats = [
    { label: '投递量', value: resumes.length || 0, color: 'var(--primary-color)' },
    { label: '面试中', value: interviews.filter(i => i.status === '待面试' || i.status === '面试中').length, color: '#f7ba1e' },
    { label: '通过', value: interviews.filter(i => i.status === '通过' || i.status === '已通过').length, color: 'var(--success)' },
    { label: '未通过', value: interviews.filter(i => i.status === '未通过' || i.status === '已拒绝').length, color: 'var(--danger)' },
  ];

  const renderContent = () => {
    if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>加载中...</div>;
    switch (activeTab) {
      case '/campus/home': return <CampusHome stats={stats} resumes={resumes} interviews={interviews} />;
      case '/campus/dashboard': return <CampusDashboard resumes={resumes} interviews={interviews} stats={stats} />;
      case '/campus/job': return <CampusJobTable />;
      case '/campus/candidate': return <CandidateTable resumes={resumes} />;
      case '/campus/interview': return <InterviewTable interviews={interviews} />;
      case '/campus/settings': return <CampusSettings />;
      default: return <CampusHome stats={stats} resumes={resumes} interviews={interviews} />;
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100%', backgroundColor: 'var(--bg-hover)' }}>
      <div style={{ width: 220, background: 'var(--white)', borderRight: '1px solid var(--border-color)', padding: '12px 0', flexShrink: 0 }}>
        <div style={{ padding: '0 16px 12px', fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>校招管理</div>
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
          <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 600 }}>{titles[activeTab] || '校招管理'}</h2>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>校招管理系统 / {titles[activeTab]}</span>
        </div>
        {renderContent()}
      </div>
    </div>
  );
}

function CampusHome({ stats, resumes, interviews }: { stats: {label:string;value:number;color:string}[], resumes: RecruitResume[], interviews: RecruitInterview[] }) {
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
          <h4 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 500 }}>最新投递</h4>
          {resumes.slice(0, 5).map(r => (
            <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--bg-hover)', fontSize: 13 }}>
              <span style={{ fontWeight: 500 }}>{r.candidateName}</span>
              <span style={{ color: 'var(--text-muted)' }}>{r.applyPosition}</span>
              <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>{r.createdAt?.slice(0, 10) || '-'}</span>
            </div>
          ))}
        </div>
        <div style={{ background: 'var(--white)', borderRadius: 8, padding: 20, border: '1px solid var(--content-bg)' }}>
          <h4 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 500 }}>近期面试</h4>
          {interviews.slice(0, 5).map(i => (
            <div key={i.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--bg-hover)', fontSize: 13 }}>
              <span style={{ fontWeight: 500 }}>{i.candidateName}</span>
              <span style={{ color: 'var(--text-muted)' }}>{i.positionName}</span>
              <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>{i.interviewDate || '-'}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CampusDashboard({ resumes, interviews, stats }: { resumes: RecruitResume[], interviews: RecruitInterview[], stats: {label:string;value:number;color:string}[] }) {
  const bachelors = resumes.filter(r => r.education === '本科').length;
  const masters = resumes.filter(r => r.education === '硕士').length;
  const doctors = resumes.filter(r => r.education === '博士').length;
  const others = resumes.length - bachelors - masters - doctors;
  const educationDist = [
    { label: '本科', count: bachelors, color: 'var(--primary-color)' },
    { label: '硕士', count: masters, color: 'var(--success)' },
    { label: '博士', count: doctors, color: '#f7ba1e' },
    { label: '其他', count: others, color: 'var(--text-muted)' },
  ];
  const total = educationDist.reduce((s, d) => s + d.count, 0);
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {stats.map(s => (
          <div key={s.label} style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', textAlign: 'center', border: '1px solid var(--content-bg)' }}>
            <div style={{ fontSize: 24, fontWeight: 600, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>
      <div style={{ background: 'var(--white)', borderRadius: 8, padding: 20, border: '1px solid var(--content-bg)' }}>
        <h4 style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 500 }}>学历分布</h4>
        <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
          {educationDist.map(d => (
            <div key={d.label} style={{ flex: 1, textAlign: 'center' }}>
              <div style={{ fontSize: 20, fontWeight: 600, color: d.color }}>{d.count}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{d.label}</div>
              <div style={{ marginTop: 8, height: 4, background: 'var(--content-bg)', borderRadius: 2, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${total > 0 ? (d.count / total * 100).toFixed(0) : 0}%`, background: d.color, borderRadius: 2 }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CampusJobTable() {
  const [jobs, setJobs] = useState<CampusJob[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});

  const refreshJobs = useCallback(() => {
    campusJobApi.list().then(res => { setJobs(res.data || []); }).catch(() => {});
  }, []);

  useEffect(() => { refreshJobs(); }, [refreshJobs]);

  const openCreate = () => { setEditingId(null); setForm({}); setShowForm(true); };
  const openEdit = (j: CampusJob) => {
    setEditingId(j.id);
    setForm({ title: j.title, department: j.department, location: j.location, quota: String(j.quota), status: j.status });
    setShowForm(true);
  };
  const handleDelete = async (j: CampusJob) => {
    if (!window.confirm(`确定删除岗位「${j.title}」？`)) return;
    try { await campusJobApi.delete(j.id); refreshJobs(); } catch { alert('删除失败'); }
  };
  const handleSubmit = async () => {
    if (!form.title) return;
    const data: Partial<CampusJob> = { title: form.title, department: form.department, location: form.location, quota: Number(form.quota) || 0, status: form.status || '招聘中' };
    try {
      if (editingId) {
        await campusJobApi.update(editingId, data);
      } else {
        await campusJobApi.create(data);
      }
    } catch { alert(editingId ? '更新失败' : '发布失败'); return; }
    setShowForm(false); setForm({}); setEditingId(null); refreshJobs();
  };

  const jobFields: FormField[] = [
    { key: 'title', label: '岗位名称', required: true, placeholder: '校招岗位名称' },
    { key: 'department', label: '部门', placeholder: '所属部门' },
    { key: 'location', label: '工作地点', placeholder: '城市名称' },
    { key: 'quota', label: '招聘人数', type: 'number' },
    { key: 'status', label: '状态', type: 'select', options: ['招聘中', '已截止', '草稿'] },
  ];

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { label: '发布岗位', value: String(jobs.length), color: 'var(--primary-color)' },
          { label: '总需求人数', value: String(jobs.reduce((s, j) => s + (j.quota || 0), 0)), color: 'var(--success)' },
          { label: '总申请数', value: String(jobs.reduce((s, j) => s + (j.applicants || 0), 0)), color: '#f7ba1e' },
          { label: '平均竞争比', value: jobs.length > 0 ? '1:' + (jobs.reduce((s, j) => s + (j.applicants || 0), 0) / Math.max(1, jobs.reduce((s, j) => s + (j.quota || 0), 0))).toFixed(0) : '-', color: 'var(--danger)' },
        ].map(s => (
          <div key={s.label} style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontSize: 24, fontWeight: 600, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>
      <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--content-bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 14, fontWeight: 500 }}>岗位列表</span>
          <button onClick={openCreate} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>+ 发布校招职位</button>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr style={{ background: 'var(--bg-subtle)' }}>
            <th style={th}>岗位名称</th><th style={th}>部门</th><th style={th}>工作地点</th><th style={th}>招聘人数</th><th style={th}>申请人数</th><th style={th}>竞争比</th><th style={th}>状态</th><th style={{ ...th, width: 120 }}>操作</th>
          </tr></thead>
          <tbody>
            {jobs.map(j => (
              <tr key={j.id}>
                <td style={{ ...td, fontWeight: 500 }}>{j.title}</td>
                <td style={td}>{j.department}</td>
                <td style={td}>{j.location}</td>
                <td style={td}>{j.quota}</td>
                <td style={td}>{j.applicants}</td>
                <td style={td}>1:{Math.max(1, j.quota || 1) ? (j.applicants / Math.max(1, j.quota)).toFixed(0) : '0'}</td>
                <td style={td}><span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 11, background: j.status === '招聘中' ? '#e8f3ff' : 'var(--content-bg)', color: j.status === '招聘中' ? 'var(--primary-color)' : 'var(--text-muted)' }}>{j.status}</span></td>
                <td style={td}>
                  <button style={{ background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: '2px 6px' }} onClick={() => openEdit(j)}>编辑</button>
                  <button style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontSize: 12, padding: '2px 6px' }} onClick={() => handleDelete(j)}>删除</button>
                </td>
              </tr>
            ))}
            {jobs.length === 0 && <tr><td colSpan={8} style={{ ...td, textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>暂无校招岗位，请先发布职位</td></tr>}
          </tbody>
        </table>
      </div>
      <FormModal visible={showForm} title={editingId ? '编辑校招职位' : '发布校招职位'} fields={jobFields} form={form} setForm={setForm}
        onClose={() => { setShowForm(false); setEditingId(null); setForm({}); }}
        onConfirm={handleSubmit}
      />
    </div>
  );
}

function CandidateTable({ resumes }: { resumes: RecruitResume[] }) {
  return (
    <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr style={{ background: 'var(--bg-subtle)' }}>
          <th style={th}>姓名</th><th style={th}>性别</th><th style={th}>学历</th><th style={th}>应聘岗位</th><th style={th}>来源</th><th style={th}>状态</th><th style={th}>投递时间</th>
        </tr></thead>
        <tbody>
          {resumes.map(r => (
            <tr key={r.id}><td style={{ ...td, fontWeight: 500 }}>{r.candidateName}</td><td style={td}>{r.gender}</td><td style={td}>{r.education}</td><td style={td}>{r.applyPosition}</td><td style={td}>{r.source}</td><td style={td}>{r.status}</td><td style={td}>{r.createdAt?.slice(0, 10) || '-'}</td></tr>
          ))}
          {resumes.length === 0 && <tr><td colSpan={7} style={{ ...td, textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>暂无应聘者</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

function InterviewTable({ interviews }: { interviews: RecruitInterview[] }) {
  return (
    <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr style={{ background: 'var(--bg-subtle)' }}>
          <th style={th}>候选人</th><th style={th}>岗位</th><th style={th}>面试日期</th><th style={th}>面试官</th><th style={th}>状态</th><th style={th}>反馈</th>
        </tr></thead>
        <tbody>
          {interviews.map(i => (
            <tr key={i.id}><td style={{ ...td, fontWeight: 500 }}>{i.candidateName}</td><td style={td}>{i.positionName}</td><td style={td}>{i.interviewDate} {i.interviewTime}</td><td style={td}>{i.interviewer}</td><td style={td}>{i.status}</td><td style={td}>{i.feedback || '-'}</td></tr>
          ))}
          {interviews.length === 0 && <tr><td colSpan={6} style={{ ...td, textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>暂无面试安排</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

function CampusSettings() {
  return <ModuleSettings title="校招设置" description="面试轮次、评价标准、院校管理和招聘批次配置" moduleKey="campus"
    fields={[
      { key: 'interviewRounds', label: '面试轮次', type: 'select', options: ['1轮', '2轮', '3轮', '4轮'], defaultValue: '3轮' },
      { key: 'autoScreen', label: '简历自动筛选', type: 'toggle', defaultValue: 'true' },
      { key: 'targetSchools', label: '目标院校', type: 'textarea', placeholder: '每行一个院校名称', defaultValue: '清华大学\n北京大学\n复旦大学\n上海交通大学\n浙江大学' },
      { key: 'batchName', label: '当前招聘批次', type: 'text', defaultValue: '2026秋季校招' },
      { key: 'maxOffersPerDay', label: '单日Offer上限', type: 'number', defaultValue: '20' },
      { key: 'evaluationTemplate', label: '评价模板', type: 'select', options: ['技术岗位模板', '产品岗位模板', '综合岗位模板'], defaultValue: '技术岗位模板' },
    ]} />;
}
