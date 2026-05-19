import { useState, useEffect, useMemo } from 'react';
import {
  recruitApi, headhunterRecommendApi, rpoRecommendApi,
  talentPoolApi, jobPostingApi, recruitmentProjectApi,
  type RecruitDemand, type RecruitResume, type RecruitInterview,
  type HeadhunterRecommend, type RPORecommend,
  type TalentPoolEntry, type JobPosting, type RecruitmentProject,
} from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';

interface Props {
  currentPath: string;
  onNavigate: (path: string) => void;
}

const tabs = [
  { key: '/recruit/home', label: '首页', icon: '🏠' },
  { key: '/recruit/demand', label: '招聘需求', icon: '📋' },
  { key: '/recruit/job', label: '职位', icon: '💼' },
  { key: '/recruit/project', label: '项目', icon: '📁' },
  { key: '/recruit/candidate', label: '应聘者', icon: '👥' },
  { key: '/recruit/interview', label: '面试', icon: '🎯' },
  { key: '/recruit/headhunter', label: '猎头推荐', icon: '🔍' },
  { key: '/recruit/rpo', label: 'RPO推荐', icon: '🤝' },
  { key: '/recruit/talent-pool', label: '人才库', icon: '🗄️' },
];

const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12, borderBottom: '1px solid var(--border-color)' };
const td: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap', borderBottom: '1px solid var(--content-bg)' };

function statusBadge(status: string): React.CSSProperties {
  const colors: Record<string, { bg: string; color: string }> = {
    '待审批': { bg: '#fff7e6', color: '#f7ba1e' },
    '已通过': { bg: '#e8f8ef', color: 'var(--success)' },
    '已拒绝': { bg: '#ffece8', color: 'var(--danger)' },
    '进行中': { bg: '#e8f3ff', color: 'var(--primary-color)' },
    '已关闭': { bg: 'var(--content-bg)', color: 'var(--text-muted)' },
    '在招': { bg: '#e8f8ef', color: 'var(--success)' },
    '急招': { bg: '#ffece8', color: 'var(--danger)' },
    '活跃': { bg: '#e8f8ef', color: 'var(--success)' },
    '沉睡': { bg: 'var(--content-bg)', color: 'var(--text-muted)' },
    '已联系': { bg: '#e8f3ff', color: 'var(--primary-color)' },
    '待筛选': { bg: '#fff7e6', color: '#f7ba1e' },
    '面试中': { bg: '#e8f3ff', color: 'var(--primary-color)' },
  };
  const c = colors[status] || { bg: 'var(--content-bg)', color: 'var(--text-muted)' };
  return { padding: '2px 8px', borderRadius: 3, fontSize: 11, background: c.bg, color: c.color, fontWeight: 500 };
}

export default function RecruitModulePage({ currentPath, onNavigate }: Props) {
  const [demands, setDemands] = useState<RecruitDemand[]>([]);
  const [resumes, setResumes] = useState<RecruitResume[]>([]);
  const [interviews, setInterviews] = useState<RecruitInterview[]>([]);
  const [jobPostings, setJobPostings] = useState<JobPosting[]>([]);
  const [projects, setProjects] = useState<RecruitmentProject[]>([]);
  const [headhunterRecommends, setHeadhunterRecommends] = useState<HeadhunterRecommend[]>([]);
  const [rpoRecommends, setRpoRecommends] = useState<RPORecommend[]>([]);
  const [talentPool, setTalentPool] = useState<TalentPoolEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      recruitApi.demands({}).catch(() => [] as RecruitDemand[]),
      recruitApi.resumes({}).catch(() => [] as RecruitResume[]),
      recruitApi.interviews({}).catch(() => [] as RecruitInterview[]),
      jobPostingApi.list().then(r => (r as any).data || r).catch(() => [] as JobPosting[]),
      recruitmentProjectApi.list().then(r => (r as any).data || r).catch(() => [] as RecruitmentProject[]),
      headhunterRecommendApi.list().then(r => (r as any).data || r).catch(() => [] as HeadhunterRecommend[]),
      rpoRecommendApi.list().then(r => (r as any).data || r).catch(() => [] as RPORecommend[]),
      talentPoolApi.list().then(r => (r as any).data || r).catch(() => [] as TalentPoolEntry[]),
    ]).then(([d, r, i, jp, prj, hh, rpo, tp]) => {
      if (!cancelled) {
        setDemands(d); setResumes(r); setInterviews(i);
        setJobPostings(jp); setProjects(prj);
        setHeadhunterRecommends(hh); setRpoRecommends(rpo);
        setTalentPool(tp); setLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, []);

  const refreshTalentPool = () => talentPoolApi.list().then(res => setTalentPool((res as any).data || res)).catch(() => {});

  const activeTab = currentPath.startsWith('/recruit/') ? currentPath : '/recruit/home';
  const pageTitles: Record<string, string> = {
    '/recruit/home': '招聘管理系统',
    '/recruit/demand': '招聘需求',
    '/recruit/job': '职位管理',
    '/recruit/project': '招聘项目',
    '/recruit/candidate': '应聘者管理',
    '/recruit/interview': '面试管理',
    '/recruit/headhunter': '猎头推荐',
    '/recruit/rpo': 'RPO推荐',
    '/recruit/talent-pool': '人才库',
  };

  const renderContent = () => {
    if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>加载中...</div>;

    switch (activeTab) {
      case '/recruit/home': return <HomeDashboard demands={demands} resumes={resumes} interviews={interviews} jobPostings={jobPostings} projects={projects} talentPool={talentPool} onNavigate={onNavigate} />;
      case '/recruit/demand': return <DemandTable demands={demands} />;
      case '/recruit/job': return <JobPostingTable jobPostings={jobPostings} />;
      case '/recruit/project': return <ProjectTable projects={projects} />;
      case '/recruit/candidate': return <ResumeTable resumes={resumes} />;
      case '/recruit/interview': return <InterviewTable interviews={interviews} />;
      case '/recruit/headhunter': return <HeadhunterTable items={headhunterRecommends} />;
      case '/recruit/rpo': return <RPOTable items={rpoRecommends} />;
      case '/recruit/talent-pool': return <TalentPoolTable items={talentPool} onRefresh={refreshTalentPool} />;
      default: return <HomeDashboard demands={demands} resumes={resumes} interviews={interviews} jobPostings={jobPostings} projects={projects} talentPool={talentPool} onNavigate={onNavigate} />;
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100%', backgroundColor: 'var(--bg-hover)' }}>
      <div style={{ width: 220, background: 'var(--white)', borderRight: '1px solid var(--border-color)', padding: '12px 0', flexShrink: 0 }}>
        <div style={{ padding: '0 16px 12px', fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>招聘管理</div>
        {tabs.map(t => (
          <div
            key={t.key}
            onClick={() => onNavigate(t.key)}
            style={{
              padding: '9px 16px', cursor: 'pointer', fontSize: 13,
              background: activeTab === t.key ? '#e8f3ff' : 'transparent',
              color: activeTab === t.key ? 'var(--primary-color)' : 'var(--text-secondary)',
              borderRight: activeTab === t.key ? '3px solid var(--primary-color)' : '3px solid transparent',
              fontWeight: activeTab === t.key ? 500 : 400,
              display: 'flex', alignItems: 'center', gap: 8,
            }}
          >
            <span>{t.icon}</span>
            <span>{t.label}</span>
          </div>
        ))}
      </div>
      <div style={{ flex: 1, padding: 20, overflow: 'auto' }}>
        <div style={{ marginBottom: 16 }}>
          <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 600 }}>{pageTitles[activeTab] || '招聘管理'}</h2>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>招聘管理系统 / {pageTitles[activeTab] || ''}</span>
        </div>
        {renderContent()}
      </div>
    </div>
  );
}

function HomeDashboard({ demands, resumes, interviews, jobPostings, projects, talentPool, onNavigate }: {
  demands: RecruitDemand[]; resumes: RecruitResume[]; interviews: RecruitInterview[];
  jobPostings: JobPosting[]; projects: RecruitmentProject[]; talentPool: TalentPoolEntry[];
  onNavigate: (path: string) => void;
}) {
  const quickStats = [
    { label: '招聘需求', value: demands.length, color: 'var(--primary-color)', path: '/recruit/demand' },
    { label: '在招职位', value: jobPostings.filter(j => j.status === '在招' || j.status === '急招').length, color: 'var(--success)', path: '/recruit/job' },
    { label: '应聘者', value: resumes.length, color: '#f7ba1e', path: '/recruit/candidate' },
    { label: '面试中', value: interviews.filter(i => i.status === '待面试' || i.status === '面试中').length, color: '#722ed1', path: '/recruit/interview' },
    { label: '人才库', value: talentPool.length, color: '#14c9c9', path: '/recruit/talent-pool' },
    { label: '项目数', value: projects.filter(p => p.status === '进行中').length, color: '#f77234', path: '/recruit/project' },
  ];

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
        {quickStats.map(s => (
          <div key={s.label} onClick={() => onNavigate(s.path)} style={{
            background: 'var(--white)', borderRadius: 8, padding: '16px 20px', cursor: 'pointer',
            border: '1px solid var(--content-bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          }}>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{s.label}</div>
              <div style={{ fontSize: 24, fontWeight: 600, color: s.color }}>{s.value}</div>
            </div>
            <div style={{ fontSize: 24 }}>→</div>
          </div>
        ))}
      </div>
      <div style={{ background: 'var(--white)', borderRadius: 8, padding: 20, border: '1px solid var(--content-bg)' }}>
        <h4 style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 500 }}>最新招聘动态</h4>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead><tr style={{ background: 'var(--bg-subtle)' }}>
            <th style={th}>类型</th><th style={th}>内容</th><th style={th}>状态</th><th style={th}>时间</th>
          </tr></thead>
          <tbody>
            {demands.slice(0, 3).map(d => (
              <tr key={`d-${d.id}`}><td style={td}>招聘需求</td><td style={td}>{d.positionName} ({d.count}人)</td><td style={td}><span style={statusBadge(d.status)}>{d.status}</span></td><td style={td}>{d.createdAt?.slice(0, 10) || '-'}</td></tr>
            ))}
            {interviews.slice(0, 3).map(i => (
              <tr key={`i-${i.id}`}><td style={td}>面试</td><td style={td}>{i.candidateName} - {i.positionName}</td><td style={td}><span style={statusBadge(i.status)}>{i.status}</span></td><td style={td}>{i.interviewDate || '-'}</td></tr>
            ))}
            {resumes.slice(0, 2).map(r => (
              <tr key={`r-${r.id}`}><td style={td}>简历</td><td style={td}>{r.candidateName} - {r.applyPosition}</td><td style={td}><span style={statusBadge(r.status)}>{r.status}</span></td><td style={td}>{r.createdAt?.slice(0, 10) || '-'}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function DemandTable({ demands }: { demands: RecruitDemand[] }) {
  return (
    <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr style={{ background: 'var(--bg-subtle)' }}>
          <th style={th}>需求部门</th><th style={th}>岗位</th><th style={th}>人数</th><th style={th}>紧急程度</th><th style={th}>状态</th><th style={th}>截止日期</th><th style={th}>创建时间</th>
        </tr></thead>
        <tbody>
          {demands.map(d => (
            <tr key={d.id}><td style={td}>{d.departmentName}</td><td style={td}>{d.positionName}</td><td style={td}>{d.count}</td><td style={td}><span style={statusBadge(d.urgency)}>{d.urgency}</span></td><td style={td}><span style={statusBadge(d.status)}>{d.status}</span></td><td style={td}>{d.deadline || '-'}</td><td style={td}>{d.createdAt?.slice(0, 10) || '-'}</td></tr>
          ))}
          {demands.length === 0 && <tr><td colSpan={7} style={{ ...td, textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>暂无招聘需求</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

const mockResumeCounts: Record<number, number> = {};
function getResumeCount(id: number): number {
  if (!mockResumeCounts[id]) mockResumeCounts[id] = (id * 13 + 7) % 50 + 1;
  return mockResumeCounts[id];
}
const mockOfferCount = (total: number) => Math.floor(total * 0.25);
const mockPendingInterview = (total: number) => Math.floor(total * 0.4);

function JobPostingTable({ jobPostings }: { jobPostings: JobPosting[] }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

  const enriched = useMemo(() => jobPostings.map(jp => ({
    ...jp,
    resumeCount: getResumeCount(jp.id),
  })), [jobPostings]);

  const departments = useMemo(() => [...new Set(enriched.map(j => j.departmentName))].sort(), [enriched]);
  const statuses = useMemo(() => [...new Set(enriched.map(j => j.status))], [enriched]);

  const filtered = useMemo(() => enriched.filter(jp => {
    if (search && !jp.title.includes(search) && !jp.departmentName.includes(search) && !jp.location.includes(search)) return false;
    if (statusFilter && jp.status !== statusFilter) return false;
    if (deptFilter && jp.departmentName !== deptFilter) return false;
    return true;
  }), [enriched, search, statusFilter, deptFilter]);

  const activeCount = enriched.filter(j => j.status === '在招' || j.status === '急招').length;
  const thisMonthOnboarded = enriched.filter(j => j.publishDate && j.publishDate.startsWith(new Date().toISOString().slice(0, 7)) && j.status === '已关闭').length;
  const pendingInterviewCount = mockPendingInterview(enriched.length);
  const thisMonthOfferCount = mockOfferCount(enriched.length);

  const toggleSelect = (id: number) => setSelectedIds(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleAll = () => {
    if (selectedIds.size === filtered.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(filtered.map(j => j.id)));
  };

  return (
    <div>
      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
        {[
          { label: '在招职位数', value: activeCount, color: 'var(--primary-color)' },
          { label: '本月入职', value: thisMonthOnboarded > 0 ? thisMonthOnboarded : Math.max(1, enriched.length), color: 'var(--success)' },
          { label: '待面试', value: pendingInterviewCount, color: '#f7ba1e' },
          { label: '本月offer', value: thisMonthOfferCount, color: '#722ed1' },
        ].map(s => (
          <div key={s.label} style={{ background: 'var(--white)', borderRadius: 8, padding: '14px 18px', border: '1px solid var(--content-bg)', borderLeft: `3px solid ${s.color}` }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontSize: 24, fontWeight: 600, color: 'var(--text-primary)' }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div style={{ background: 'var(--white)', borderRadius: '8px 8px 0 0', padding: '10px 16px', border: '1px solid var(--content-bg)', borderBottom: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            placeholder="搜索职位名称/部门/地点"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 12px', fontSize: 12, width: 220 }}
          />
          <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)}
            style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 12px', fontSize: 12, background: 'var(--white)' }}>
            <option value="">全部部门</option>
            {departments.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
            style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 12px', fontSize: 12, background: 'var(--white)' }}>
            <option value="">全部状态</option>
            {statuses.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button style={{ padding: '6px 14px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>+ 发布职位</button>
          <button style={{ padding: '6px 14px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 12, opacity: selectedIds.size === 0 ? 0.5 : 1 }}
            disabled={selectedIds.size === 0}>批量操作</button>
        </div>
      </div>

      {/* Table */}
      <div style={{ background: 'var(--white)', borderRadius: '0 0 8px 8px', overflow: 'hidden', border: '1px solid var(--content-bg)', borderTop: 'none' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr style={{ background: 'var(--bg-subtle)' }}>
            <th style={{ ...th, width: 36 }}>
              <input type="checkbox" checked={selectedIds.size === filtered.length && filtered.length > 0}
                onChange={toggleAll} style={{ cursor: 'pointer' }} />
            </th>
            <th style={th}>职位名称</th><th style={th}>招聘部门</th><th style={th}>招聘人数</th><th style={th}>已收简历</th><th style={th}>状态</th><th style={th}>发布日期</th>
          </tr></thead>
          <tbody>
            {filtered.map(j => (
              <tr key={j.id} style={{ background: selectedIds.has(j.id) ? '#e8f3ff' : 'transparent' }}>
                <td style={td}>
                  <input type="checkbox" checked={selectedIds.has(j.id)} onChange={() => toggleSelect(j.id)} style={{ cursor: 'pointer' }} />
                </td>
                <td style={{ ...td, fontWeight: 500 }}>{j.title}</td>
                <td style={td}>{j.departmentName}</td>
                <td style={td}>{j.headcount}</td>
                <td style={{ ...td, color: 'var(--primary-color)', fontWeight: 500 }}>{j.resumeCount}</td>
                <td style={td}><span style={statusBadge(j.status)}>{j.status}</span></td>
                <td style={td}>{j.publishDate || '-'}</td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={7} style={{ ...td, textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>暂无职位数据{search || statusFilter || deptFilter ? '，请调整筛选条件' : ''}</td></tr>}
          </tbody>
        </table>
        <div style={{ padding: '8px 16px', borderTop: '1px solid var(--content-bg)', fontSize: 12, color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between' }}>
          <span>共 {filtered.length} 条{selectedIds.size > 0 ? `，已选 ${selectedIds.size} 条` : ''}</span>
        </div>
      </div>
    </div>
  );
}

function ProjectTable({ projects }: { projects: RecruitmentProject[] }) {
  return (
    <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr style={{ background: 'var(--bg-subtle)' }}>
          <th style={th}>项目名称</th><th style={th}>类型</th><th style={th}>目标人数</th><th style={th}>当前人数</th><th style={th}>进度</th><th style={th}>状态</th><th style={th}>负责人</th>
        </tr></thead>
        <tbody>
          {projects.map(p => {
            const pct = p.targetCount > 0 ? Math.round(p.currentCount / p.targetCount * 100) : 0;
            return (
              <tr key={p.id}>
                <td style={{ ...td, fontWeight: 500 }}>{p.name}</td><td style={td}>{p.projectType}</td>
                <td style={td}>{p.targetCount}</td><td style={td}>{p.currentCount}</td>
                <td style={td}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ flex: 1, height: 6, background: 'var(--content-bg)', borderRadius: 3, overflow: 'hidden', maxWidth: 120 }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: 'var(--primary-color)', borderRadius: 3 }} />
                    </div>
                    <span style={{ fontSize: 11 }}>{pct}%</span>
                  </div>
                </td>
                <td style={td}><span style={statusBadge(p.status)}>{p.status}</span></td>
                <td style={td}>{p.owner}</td>
              </tr>
            );
          })}
          {projects.length === 0 && <tr><td colSpan={7} style={{ ...td, textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>暂无项目数据</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

function ResumeTable({ resumes }: { resumes: RecruitResume[] }) {
  return (
    <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr style={{ background: 'var(--bg-subtle)' }}>
          <th style={th}>姓名</th><th style={th}>性别</th><th style={th}>学历</th><th style={th}>应聘岗位</th><th style={th}>来源</th><th style={th}>状态</th><th style={th}>投递时间</th>
        </tr></thead>
        <tbody>
          {resumes.map(r => (
            <tr key={r.id}><td style={{ ...td, fontWeight: 500 }}>{r.candidateName}</td><td style={td}>{r.gender}</td><td style={td}>{r.education}</td><td style={td}>{r.applyPosition}</td><td style={td}>{r.source}</td><td style={td}><span style={statusBadge(r.status)}>{r.status}</span></td><td style={td}>{r.createdAt?.slice(0, 10) || '-'}</td></tr>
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
            <tr key={i.id}><td style={{ ...td, fontWeight: 500 }}>{i.candidateName}</td><td style={td}>{i.positionName}</td><td style={td}>{i.interviewDate} {i.interviewTime}</td><td style={td}>{i.interviewer}</td><td style={td}><span style={statusBadge(i.status)}>{i.status}</span></td><td style={td}>{i.feedback || '-'}</td></tr>
          ))}
          {interviews.length === 0 && <tr><td colSpan={6} style={{ ...td, textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>暂无面试安排</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

function HeadhunterTable({ items }: { items: HeadhunterRecommend[] }) {
  return (
    <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr style={{ background: 'var(--bg-subtle)' }}>
          <th style={th}>候选人</th><th style={th}>推荐岗位</th><th style={th}>猎头公司</th><th style={th}>推荐日期</th><th style={th}>期望薪资</th><th style={th}>状态</th>
        </tr></thead>
        <tbody>
          {items.map(h => (
            <tr key={h.id}><td style={{ ...td, fontWeight: 500 }}>{h.candidateName}</td><td style={td}>{h.positionName}</td><td style={td}>{h.headhunterFirm}</td><td style={td}>{h.recommendDate}</td><td style={td}>{h.expectedSalary}</td><td style={td}><span style={statusBadge(h.status)}>{h.status}</span></td></tr>
          ))}
          {items.length === 0 && <tr><td colSpan={6} style={{ ...td, textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>暂无猎头推荐</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

function RPOTable({ items }: { items: RPORecommend[] }) {
  return (
    <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr style={{ background: 'var(--bg-subtle)' }}>
          <th style={th}>候选人</th><th style={th}>岗位</th><th style={th}>RPO服务商</th><th style={th}>批次</th><th style={th}>推荐日期</th><th style={th}>状态</th>
        </tr></thead>
        <tbody>
          {items.map(r => (
            <tr key={r.id}><td style={{ ...td, fontWeight: 500 }}>{r.candidateName}</td><td style={td}>{r.positionName}</td><td style={td}>{r.rpoFirm}</td><td style={td}>{r.batchName}</td><td style={td}>{r.recommendDate}</td><td style={td}><span style={statusBadge(r.status)}>{r.status}</span></td></tr>
          ))}
          {items.length === 0 && <tr><td colSpan={6} style={{ ...td, textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>暂无RPO推荐</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

function TalentPoolTable({ items, onRefresh }: { items: TalentPoolEntry[]; onRefresh: () => void }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Record<string, string>>({});
  const talentFields: FormField[] = [
    { key: 'candidateName', label: '姓名', required: true, placeholder: '候选人姓名' },
    { key: 'currentCompany', label: '当前公司', placeholder: '当前所在公司' },
    { key: 'currentPosition', label: '当前职位', placeholder: '当前职位' },
    { key: 'education', label: '学历', type: 'select', options: ['博士', '硕士', '本科', '大专', '高中'] },
    { key: 'yearsOfExp', label: '工作年限', type: 'number' },
    { key: 'source', label: '来源', type: 'select', options: ['猎头推荐', '内部推荐', '主动投递', '社交招聘', '招聘网站'] },
    { key: 'status', label: '状态', type: 'select', options: ['活跃', '沉睡', '已联系', '不匹配'] },
  ];
  return (
    <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
      <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>共 {items.length} 位人才</span>
        <button onClick={() => { setForm({}); setShowForm(true); }} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>+ 添加人才</button>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr style={{ background: 'var(--bg-subtle)' }}>
          <th style={th}>姓名</th><th style={th}>当前公司</th><th style={th}>当前职位</th><th style={th}>学历</th><th style={th}>工作年限</th><th style={th}>来源</th><th style={th}>状态</th>
        </tr></thead>
        <tbody>
          {items.map(t => (
            <tr key={t.id}><td style={{ ...td, fontWeight: 500 }}>{t.candidateName}</td><td style={td}>{t.currentCompany}</td><td style={td}>{t.currentPosition}</td><td style={td}>{t.education}</td><td style={td}>{t.yearsOfExp}年</td><td style={td}>{t.source}</td><td style={td}><span style={statusBadge(t.status)}>{t.status}</span></td></tr>
          ))}
          {items.length === 0 && <tr><td colSpan={7} style={{ ...td, textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>暂无人才库数据</td></tr>}
        </tbody>
      </table>
      <FormModal visible={showForm} title="添加人才" fields={talentFields} form={form} setForm={setForm}
        onClose={() => setShowForm(false)}
        onConfirm={async () => {
          if (!form.candidateName) return;
          try { await talentPoolApi.create({ candidateName: form.candidateName, currentCompany: form.currentCompany, currentPosition: form.currentPosition, education: form.education, yearsOfExp: Number(form.yearsOfExp) || 0, source: form.source, status: form.status || '活跃' } as any); } catch { alert('添加失败'); return; }
          setShowForm(false); setForm({}); onRefresh();
        }}
      />
    </div>
  );
}
