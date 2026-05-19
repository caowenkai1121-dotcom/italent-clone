import { useState, useEffect } from 'react';
import { myRecruitApi } from '../api/client';
import PageToolbar from '../components/PageToolbar';

interface JobPosting {
  id: number; title: string; departmentName: string; headcount: number;
  salary: string; location: string; status: string; publishDate: string;
  urgency?: string; employeeId?: number;
}

interface ReferralRecord {
  id: number; candidateName: string; position: string; referralDate: string;
  interviewStatus: string; bonusAmount: number; bonusStatus: string;
  offerStatus?: string; employeeId?: number;
}

interface RecruitInterview {
  id: number; candidateName: string; positionName: string; interviewDate: string;
  interviewTime: string; interviewer: string; status: string; feedback: string;
  employeeId?: number;
}

const STATUS_BADGE: Record<string, { bg: string; color: string }> = {
  '发布中': { bg: '#e8f3ff', color: '#3370ff' },
  '已关闭': { bg: '#fff2f0', color: '#f53f3f' },
  '暂停': { bg: '#fff7e6', color: '#ff7d00' },
  '待面试': { bg: '#f0f4ff', color: '#3370ff' },
  '面试中': { bg: '#e8f3ff', color: '#3370ff' },
  '已通过': { bg: '#f0fff4', color: '#00b42a' },
  '未通过': { bg: '#fff2f0', color: '#f53f3f' },
  '已录用': { bg: '#f0fff4', color: '#00b42a' },
  '待发放': { bg: '#fff7e6', color: '#ff7d00' },
  '已完成': { bg: '#f0fff4', color: '#00b42a' },
  '已发放': { bg: '#f0fff4', color: '#00b42a' },
  '未发放': { bg: '#fff2f0', color: '#f53f3f' },
  '进行中': { bg: '#e8f3ff', color: '#3370ff' },
  '待反馈': { bg: '#fff7e6', color: '#ff7d00' },
};

function StatusBadge({ status }: { status: string }) {
  const s = STATUS_BADGE[status] || { bg: '#f5f6f7', color: '#86909c' };
  return (
    <span style={{
      display: 'inline-block', padding: '2px 8px', borderRadius: 4,
      fontSize: 11, fontWeight: 500, background: s.bg, color: s.color,
      whiteSpace: 'nowrap',
    }}>{status || '-'}</span>
  );
}

export default function MyRecruitmentPage() {
  const [tab, setTab] = useState<'jobs' | 'referrals' | 'interviews'>('jobs');
  const employeeId = 1;
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => { setToastMsg(msg); setTimeout(() => setToastMsg(null), 2000); };

  // Job postings
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [jobsError, setJobsError] = useState<string | null>(null);

  // Referrals
  const [referrals, setReferrals] = useState<ReferralRecord[]>([]);
  const [refLoading, setRefLoading] = useState(true);
  const [refError, setRefError] = useState<string | null>(null);

  // Interviews
  const [interviews, setInterviews] = useState<RecruitInterview[]>([]);
  const [intLoading, setIntLoading] = useState(true);
  const [intError, setIntError] = useState<string | null>(null);

  useEffect(() => {
    myRecruitApi.jobPostings({ employeeId })
      .then(res => { setJobs(res.data); setJobsLoading(false); })
      .catch(() => { setJobsError('职位加载失败'); setJobsLoading(false); });
  }, []);

  useEffect(() => {
    myRecruitApi.referrals({ employeeId })
      .then(res => { setReferrals(res.data); setRefLoading(false); })
      .catch(() => { setRefError('内推加载失败'); setRefLoading(false); });
  }, []);

  useEffect(() => {
    myRecruitApi.interviews({ employeeId })
      .then(res => { setInterviews(res.data); setIntLoading(false); })
      .catch(() => { setIntError('面试加载失败'); setIntLoading(false); });
  }, []);

  const activeJobs = jobs.filter(j => j.status === '发布中').length;
  const pendingInterviews = interviews.filter(i => i.status === '待面试' || i.status === '面试中').length;
  const hiredCount = interviews.filter(i => i.status === '已录用').length;

  const tabs = [
    { key: 'jobs' as const, label: '我的职位', count: jobs.length },
    { key: 'referrals' as const, label: '我的内推', count: referrals.length },
    { key: 'interviews' as const, label: '我的面试', count: interviews.length },
  ];

  const handleExportCsv = () => {
    const csv = '职位名称,部门,招聘人数,薪酬,地点,状态,发布日期\n';
    const b = new Blob(['﻿' + csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = 'recruitment.csv';
    a.click();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: 20, background: '#f5f6f7', minHeight: 'calc(100vh - 160px)' }}>
      {toastMsg && <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 10001, padding: '10px 20px', borderRadius: 4, color: '#fff', background: '#3370ff', boxShadow: '0 2px 8px rgba(0,0,0,.15)', fontSize: 13 }}>{toastMsg}</div>}
      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        {[
          { label: '发布中职位', value: activeJobs, color: '#3370ff', bg: '#e8f3ff' },
          { label: '本月内推', value: referrals.length, color: '#722ed1', bg: '#f5f0ff' },
          { label: '待面试', value: pendingInterviews, color: '#ff7d00', bg: '#fff7e6' },
          { label: '已录用', value: hiredCount, color: '#00b42a', bg: '#f0fff4' },
        ].map(card => (
          <div key={card.label} style={{
            background: '#fff', borderRadius: 8, padding: '16px 20px',
            border: '1px solid #e5e6eb', display: 'flex', alignItems: 'center', gap: 12
          }}>
            <div style={{
              width: 44, height: 44, borderRadius: 10, background: card.bg,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 20, fontWeight: 700, color: card.color
            }}>{card.value}</div>
            <div>
              <div style={{ fontSize: 12, color: '#86909c' }}>{card.label}</div>
              <div style={{ fontSize: 18, fontWeight: 600, color: '#1d2129' }}>{card.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Page Toolbar */}
      <div style={{ marginBottom: 0 }}>
        <PageToolbar showFilter={false} onExport={handleExportCsv} />
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, borderBottom: '2px solid #e5e6eb' }}>
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} style={{
            padding: '10px 20px', border: 'none', background: 'transparent',
            fontSize: 14, fontWeight: tab === t.key ? 600 : 400,
            color: tab === t.key ? '#3370ff' : '#4e5969',
            cursor: 'pointer', borderBottom: tab === t.key ? '2px solid #3370ff' : '2px solid transparent',
            marginBottom: -2,
          }}>{t.label} ({t.count})</button>
        ))}
      </div>

      {/* Tab Content */}
      <div style={{ background: '#fff', borderRadius: 8, border: '1px solid #e5e6eb', overflow: 'hidden' }}>
        {tab === 'jobs' && (
          <>
            {jobsLoading ? (
              <div style={{ padding: 40, textAlign: 'center', color: '#86909c', fontSize: 13 }}>加载中...</div>
            ) : jobsError ? (
              <div style={{ padding: 40, textAlign: 'center', color: '#f53f3f', fontSize: 13 }}>{jobsError}</div>
            ) : jobs.length === 0 ? (
              <div style={{ padding: 40, textAlign: 'center', color: '#86909c', fontSize: 13 }}>暂无职位数据</div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ background: '#fafbfc', borderBottom: '1px solid #e5e6eb' }}>
                    <th style={thStyle}>职位名称</th>
                    <th style={thStyle}>部门</th>
                    <th style={thStyle}>招聘人数</th>
                    <th style={thStyle}>薪酬</th>
                    <th style={thStyle}>地点</th>
                    <th style={thStyle}>状态</th>
                    <th style={thStyle}>发布日期</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.map(row => (
                    <tr key={row.id} style={{ borderBottom: '1px solid #f2f3f5' }}>
                      <td style={tdStyle}><span style={{ color: '#3370ff', fontWeight: 500 }}>{row.title}</span></td>
                      <td style={tdStyle}>{row.departmentName || '-'}</td>
                      <td style={tdStyle}>{row.headcount || 0}</td>
                      <td style={tdStyle}>{row.salary || '-'}</td>
                      <td style={tdStyle}>{row.location || '-'}</td>
                      <td style={tdStyle}><StatusBadge status={row.status} /></td>
                      <td style={tdStyle}>{row.publishDate || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}

        {tab === 'referrals' && (
          <>
            {refLoading ? (
              <div style={{ padding: 40, textAlign: 'center', color: '#86909c', fontSize: 13 }}>加载中...</div>
            ) : refError ? (
              <div style={{ padding: 40, textAlign: 'center', color: '#f53f3f', fontSize: 13 }}>{refError}</div>
            ) : referrals.length === 0 ? (
              <div style={{ padding: 40, textAlign: 'center', color: '#86909c', fontSize: 13 }}>暂无内推数据</div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ background: '#fafbfc', borderBottom: '1px solid #e5e6eb' }}>
                    <th style={thStyle}>候选人</th>
                    <th style={thStyle}>推荐职位</th>
                    <th style={thStyle}>部门</th>
                    <th style={thStyle}>推荐时间</th>
                    <th style={thStyle}>面试状态</th>
                    <th style={thStyle}>奖金</th>
                    <th style={thStyle}>状态</th>
                  </tr>
                </thead>
                <tbody>
                  {referrals.map(row => (
                    <tr key={row.id} style={{ borderBottom: '1px solid #f2f3f5' }}>
                      <td style={tdStyle}>{row.candidateName}</td>
                      <td style={tdStyle}>{row.position}</td>
                      <td style={tdStyle}>-</td>
                      <td style={tdStyle}>{row.referralDate || '-'}</td>
                      <td style={tdStyle}><StatusBadge status={row.interviewStatus} /></td>
                      <td style={tdStyle}>{row.bonusAmount ? `¥${row.bonusAmount}` : '-'}</td>
                      <td style={tdStyle}><StatusBadge status={row.bonusStatus} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}

        {tab === 'interviews' && (
          <>
            {intLoading ? (
              <div style={{ padding: 40, textAlign: 'center', color: '#86909c', fontSize: 13 }}>加载中...</div>
            ) : intError ? (
              <div style={{ padding: 40, textAlign: 'center', color: '#f53f3f', fontSize: 13 }}>{intError}</div>
            ) : interviews.length === 0 ? (
              <div style={{ padding: 40, textAlign: 'center', color: '#86909c', fontSize: 13 }}>暂无面试数据</div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ background: '#fafbfc', borderBottom: '1px solid #e5e6eb' }}>
                    <th style={thStyle}>候选人</th>
                    <th style={thStyle}>应聘职位</th>
                    <th style={thStyle}>面试时间</th>
                    <th style={thStyle}>面试官</th>
                    <th style={thStyle}>状态</th>
                    <th style={thStyle}>反馈</th>
                  </tr>
                </thead>
                <tbody>
                  {interviews.map(row => (
                    <tr key={row.id} style={{ borderBottom: '1px solid #f2f3f5' }}>
                      <td style={tdStyle}>{row.candidateName}</td>
                      <td style={tdStyle}>{row.positionName}</td>
                      <td style={tdStyle}>{row.interviewDate}{row.interviewTime ? ' ' + row.interviewTime : ''}</td>
                      <td style={tdStyle}>{row.interviewer || '-'}</td>
                      <td style={tdStyle}><StatusBadge status={row.status} /></td>
                      <td style={tdStyle}>{row.feedback || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}
      </div>
    </div>
  );
}

const thStyle: React.CSSProperties = {
  padding: '10px 14px', textAlign: 'left', fontWeight: 600, fontSize: 12,
  color: '#4e5969', whiteSpace: 'nowrap',
};

const tdStyle: React.CSSProperties = {
  padding: '10px 14px', color: '#1d2129',
};
