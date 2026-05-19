import { useState, useEffect, useCallback } from 'react';
import PageIcon from '../components/shared/PageIcons';
import FormModal, { type FormField } from '../components/shared/FormModal';
import { recruitApi, orgApi, dictionaryApi } from '../api/client';
import type { RecruitDemand, RecruitResume, RecruitInterview } from '../api/client';

interface RecruitmentPageProps {
  currentPath?: string;
  onNavigate?: (path: string) => void;
}

export default function RecruitmentPage({ currentPath = '/recruitment/demand', onNavigate }: RecruitmentPageProps) {
  const activeTab = currentPath === '/recruitment/resume' ? 'resume' : currentPath === '/recruitment/interview' ? 'interview' : 'demand';

  // Demand state
  const [demands, setDemands] = useState<RecruitDemand[]>([]);
  const [demandStatus, setDemandStatus] = useState('全部状态');
  const [demandLoading, setDemandLoading] = useState(true);
  const [showNewDemand, setShowNewDemand] = useState(false);
  const [demandForm, setDemandForm] = useState<Record<string, string>>({});

  // Resume state
  const [resumes, setResumes] = useState<RecruitResume[]>([]);
  const [resumeSearch, setResumeSearch] = useState('');
  const [resumeStatus, setResumeStatus] = useState('全部状态');
  const [resumeLoading, setResumeLoading] = useState(true);

  // Interview state
  const [interviews, setInterviews] = useState<RecruitInterview[]>([]);
  const [interviewLoading, setInterviewLoading] = useState(true);
  const [feedbackInterview, setFeedbackInterview] = useState<RecruitInterview | null>(null);
  const [feedbackForm, setFeedbackForm] = useState<Record<string, string>>({});
  const [deptOptions, setDeptOptions] = useState<string[]>([]);
  const [dict, setDict] = useState<Record<string, string[]>>({});

  // Edit modal state
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingEntity, setEditingEntity] = useState<'demand' | 'resume' | 'interview' | null>(null);
  const [editForm, setEditForm] = useState<Record<string, string>>({});

  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);
  useEffect(() => {
    dictionaryApi.grouped().then(res => setDict(res.data || {})).catch(() => {});
  }, []);

  const loadData = useCallback(() => {
    setDemandLoading(true);
    setResumeLoading(true);
    setInterviewLoading(true);
    recruitApi.demands().then(d => { setDemands(d); }).catch(() => {}).finally(() => setDemandLoading(false));
    recruitApi.resumes().then(d => { setResumes(d); }).catch(() => {}).finally(() => setResumeLoading(false));
    recruitApi.interviews().then(d => { setInterviews(d); }).catch(() => {}).finally(() => setInterviewLoading(false));
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  useEffect(() => {
    orgApi.departments().then(depts => {
      setDeptOptions((Array.isArray(depts) ? depts : []).map((d: any) => d.name).filter(Boolean));
    }).catch(() => {});
  }, []);

  const filteredDemands = demands.filter(d => demandStatus === '全部状态' || d.status === demandStatus);
  const filteredResumes = resumes.filter(r => {
    if (resumeStatus !== '全部状态' && r.status !== resumeStatus) return false;
    if (resumeSearch && !r.candidateName.includes(resumeSearch) && !r.applyPosition.includes(resumeSearch)) return false;
    return true;
  });

  const handleSubmitDemand = async () => {
    await recruitApi.createDemand({
      positionName: demandForm['招聘职位'] || '',
      departmentName: demandForm['所属部门'] || '',
      count: parseInt(demandForm['招聘人数'] || '1'),
      urgency: demandForm['优先级'] || '普通',
    });
    setDemandForm({});
    setShowNewDemand(false);
    loadData();
  };

  const handleSubmitFeedback = async () => {
    if (!feedbackInterview) return;
    await recruitApi.updateInterview(feedbackInterview.id, {
      status: feedbackForm['面试结果'] || '已完成',
      feedback: feedbackForm['评价内容'] || '',
    });
    setFeedbackForm({});
    setFeedbackInterview(null);
    loadData();
  };

  const openEditDemand = (d: RecruitDemand) => {
    setEditingEntity('demand');
    setEditingId(d.id);
    setEditForm({ positionName: d.positionName, departmentName: d.departmentName, count: String(d.count), urgency: d.urgency, status: d.status });
    setShowForm(true);
  };

  const openEditResume = (r: RecruitResume) => {
    setEditingEntity('resume');
    setEditingId(r.id);
    setEditForm({ candidateName: r.candidateName, applyPosition: r.applyPosition, education: r.education, source: r.source, status: r.status });
    setShowForm(true);
  };

  const openEditInterview = (iv: RecruitInterview) => {
    setEditingEntity('interview');
    setEditingId(iv.id);
    setEditForm({ candidateName: iv.candidateName, positionName: iv.positionName, interviewDate: iv.interviewDate, interviewTime: iv.interviewTime, interviewer: iv.interviewer, status: iv.status });
    setShowForm(true);
  };

  const handleDeleteDemand = async (d: RecruitDemand) => {
    if (!window.confirm(`确定删除需求「${d.positionName}」？`)) return;
    try { await recruitApi.deleteDemand(d.id); loadData(); } catch { setError('删除失败'); }
  };

  const handleDeleteResume = async (r: RecruitResume) => {
    if (!window.confirm(`确定删除简历「${r.candidateName}」？`)) return;
    try { await recruitApi.deleteResume(r.id); loadData(); } catch { setError('删除失败'); }
  };

  const handleDeleteInterview = async (iv: RecruitInterview) => {
    if (!window.confirm(`确定删除面试「${iv.candidateName}」？`)) return;
    try { await recruitApi.deleteInterview(iv.id); loadData(); } catch { setError('删除失败'); }
  };

  const handleEditSubmit = async () => {
    try {
      if (editingEntity === 'demand' && editingId) {
        await recruitApi.updateDemand(editingId, {
          positionName: editForm['positionName'] || '',
          departmentName: editForm['departmentName'] || '',
          count: parseInt(editForm['count'] || '1'),
          urgency: editForm['urgency'] || '普通',
          status: editForm['status'] || '招聘中',
        });
      } else if (editingEntity === 'resume' && editingId) {
        await recruitApi.updateResume(editingId, {
          candidateName: editForm['candidateName'] || '',
          applyPosition: editForm['applyPosition'] || '',
          education: editForm['education'] || '',
          source: editForm['source'] || '',
          status: editForm['status'] || '待筛选',
        });
      } else if (editingEntity === 'interview' && editingId) {
        await recruitApi.updateInterview(editingId, {
          candidateName: editForm['candidateName'] || '',
          positionName: editForm['positionName'] || '',
          interviewDate: editForm['interviewDate'] || '',
          interviewTime: editForm['interviewTime'] || '',
          interviewer: editForm['interviewer'] || '',
          status: editForm['status'] || '待面试',
        });
      }
    } catch { setError('更新失败'); return; }
    setShowForm(false); setEditingId(null); setEditingEntity(null); setEditForm({});
    loadData();
  };

  return (
    <div style={{ height: '100%', maxWidth: 1200, margin: '0 auto' }}>
      <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>我的招聘</h3>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
        {[
          { label: '招聘中需求', value: demands.filter(d => d.status === '招聘中').length, color: 'var(--primary-color)', bg: '#f0f4ff' },
          { label: '待处理简历', value: resumes.filter(r => r.status === '待筛选').length, color: 'var(--warning)', bg: '#fff7e6' },
          { label: '待面试', value: interviews.filter(iv => iv.status === '待面试').length, color: 'var(--success)', bg: '#f0fff4' },
          { label: '本月入职', value: resumes.filter(r => r.status === '已录用').length, color: '#722ed1', bg: '#f5f0ff' },
        ].map(s => (
          <div key={s.label} style={{
            background: 'white', borderRadius: 8, padding: 14, border: '1px solid var(--border-color)',
            display: 'flex', alignItems: 'center', gap: 12
          }}>
            <div style={{ width: 40, height: 40, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', background: s.bg }}><PageIcon name={s.label} size={20} /></div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.label}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: s.color }}>{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 0, marginBottom: 16, background: 'white', borderRadius: '8px 8px 0 0', borderBottom: '1px solid var(--border-color)' }}>
        {[
          { key: 'demand', label: '我提报的需求' },
          { key: 'resume', label: '筛选简历' },
          { key: 'interview', label: '我的面试' },
        ].map(tab => (
          <button key={tab.key} onClick={() => onNavigate?.(`/recruitment/${tab.key}`)} style={{
            padding: '10px 20px', background: 'none', border: 'none', fontSize: 13,
            color: activeTab === tab.key ? 'var(--primary-color)' : 'var(--text-secondary)',
            fontWeight: activeTab === tab.key ? 500 : 400, cursor: 'pointer',
            borderBottom: activeTab === tab.key ? '2px solid var(--primary-color)' : '2px solid transparent'
          }}>{tab.label}</button>
        ))}
      </div>

      {activeTab === 'demand' && (
        <div style={{ background: 'white', borderRadius: 8 }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: 12 }}>
              <select value={demandStatus} onChange={e => setDemandStatus(e.target.value)} style={{ padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, color: 'var(--text-secondary)' }}>
                <option>全部状态</option>
                {(dict.demandStatus || ['招聘中', '已关闭', '审批中']).map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
            <button onClick={() => setShowNewDemand(true)} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>+ 提报需求</button>
          </div>
          {demandLoading ? <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>加载中...</div> : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', background: 'var(--bg-disabled)' }}>
                  <th style={thStyle}>职位</th><th style={thStyle}>部门</th><th style={thStyle}>人数</th><th style={thStyle}>优先级</th><th style={thStyle}>状态</th><th style={thStyle}>提报日期</th><th style={thStyle}>提报人</th><th style={thStyle}>操作</th>
                </tr>
              </thead>
              <tbody>
                {filteredDemands.length === 0 ? (
                  <tr><td colSpan={8} style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>暂无招聘需求</td></tr>
                ) : (
                  filteredDemands.map(d => (
                    <tr key={d.id} style={{ borderBottom: '1px solid var(--bg-hover)' }}>
                      <td style={{ ...tdStyle, fontWeight: 500 }}>{d.positionName}</td>
                      <td style={{ ...tdStyle, color: 'var(--text-secondary)' }}>{d.departmentName}</td>
                      <td style={tdStyle}>{d.count}人</td>
                      <td style={tdStyle}><span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 11, background: d.urgency === '紧急' ? '#fff2f0' : '#fff7e6', color: d.urgency === '紧急' ? 'var(--danger)' : 'var(--warning)' }}>{d.urgency}</span></td>
                      <td style={tdStyle}><span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 12, background: d.status === '招聘中' ? '#f0fff4' : d.status === '审批中' ? '#fff7e6' : 'var(--bg-hover)', color: d.status === '招聘中' ? 'var(--success)' : d.status === '审批中' ? 'var(--warning)' : 'var(--text-muted)' }}>{d.status}</span></td>
                      <td style={{ ...tdStyle, color: 'var(--text-muted)', fontSize: 12 }}>{d.createdAt?.substring(0, 10)}</td>
                      <td style={{ ...tdStyle, color: 'var(--text-secondary)' }}>{d.realName || '-'}</td>
                      <td style={tdStyle}>
                        <a onClick={() => onNavigate?.('/recruitment/resume')} style={{ color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, marginRight: 8 }}>查看</a>
                        <button onClick={() => openEditDemand(d)} style={{ ...linkBtn }}>编辑</button>
                        <button onClick={() => handleDeleteDemand(d)} style={{ ...linkBtn, color: 'var(--danger)' }}>删除</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      )}

      {activeTab === 'resume' && (
        <div style={{ background: 'white', borderRadius: 8 }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', gap: 12 }}>
            <input value={resumeSearch} onChange={e => setResumeSearch(e.target.value)} placeholder="搜索候选人姓名" style={{ padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, width: 180 }} />
            <select value={resumeStatus} onChange={e => setResumeStatus(e.target.value)} style={{ padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, color: 'var(--text-secondary)' }}>
              <option>全部状态</option>
              {(dict.resumeStatus || ['待筛选', '筛选通过', '面试中', '已录用']).map(o => <option key={o}>{o}</option>)}
            </select>
          </div>
          {resumeLoading ? <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>加载中...</div> : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', background: 'var(--bg-disabled)' }}>
                  <th style={thStyle}>姓名</th><th style={thStyle}>应聘职位</th><th style={thStyle}>学历</th><th style={thStyle}>来源</th><th style={thStyle}>状态</th><th style={thStyle}>投递日期</th><th style={thStyle}>操作</th>
                </tr>
              </thead>
              <tbody>
                {filteredResumes.length === 0 ? (
                  <tr><td colSpan={7} style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>暂无简历</td></tr>
                ) : (
                  filteredResumes.map(r => (
                    <tr key={r.id} style={{ borderBottom: '1px solid var(--bg-hover)' }}>
                      <td style={{ ...tdStyle, fontWeight: 500 }}>{r.candidateName}</td>
                      <td style={{ ...tdStyle, color: 'var(--text-secondary)' }}>{r.applyPosition}</td>
                      <td style={tdStyle}>{r.education}</td>
                      <td style={{ ...tdStyle, color: 'var(--text-secondary)', fontSize: 12 }}>{r.source}</td>
                      <td style={tdStyle}>
                        <span style={{
                          padding: '2px 8px', borderRadius: 3, fontSize: 12,
                          background: r.status === '已录用' ? '#f0fff4' : r.status === '面试中' ? '#fff7e6' : r.status === '筛选通过' ? '#f0f4ff' : 'var(--bg-hover)',
                          color: r.status === '已录用' ? 'var(--success)' : r.status === '面试中' ? 'var(--warning)' : r.status === '筛选通过' ? 'var(--primary-color)' : 'var(--text-muted)'
                        }}>{r.status}</span>
                      </td>
                      <td style={{ ...tdStyle, color: 'var(--text-muted)', fontSize: 12 }}>{r.createdAt?.substring(0, 10)}</td>
                      <td style={tdStyle}>
                        <a onClick={() => onNavigate?.('/recruitment/interview')} style={{ color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, marginRight: 8 }}>查看简历</a>
                        <button onClick={() => openEditResume(r)} style={{ ...linkBtn }}>编辑</button>
                        <button onClick={() => handleDeleteResume(r)} style={{ ...linkBtn, color: 'var(--danger)' }}>删除</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
          <div style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'right' }}>共 {filteredResumes.length} 份简历</div>
        </div>
      )}

      {activeTab === 'interview' && (
        <div style={{ background: 'white', borderRadius: 8 }}>
          {interviewLoading ? <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>加载中...</div> : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', background: 'var(--bg-disabled)' }}>
                  <th style={thStyle}>候选人</th><th style={thStyle}>应聘职位</th><th style={thStyle}>面试时间</th><th style={thStyle}>面试官</th><th style={thStyle}>状态</th><th style={thStyle}>操作</th>
                </tr>
              </thead>
              <tbody>
                {interviews.length === 0 ? (
                  <tr><td colSpan={6} style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>暂无面试安排</td></tr>
                ) : (
                  interviews.map(iv => (
                    <tr key={iv.id} style={{ borderBottom: '1px solid var(--bg-hover)' }}>
                      <td style={{ ...tdStyle, fontWeight: 500 }}>{iv.candidateName}</td>
                      <td style={{ ...tdStyle, color: 'var(--text-secondary)' }}>{iv.positionName}</td>
                      <td style={{ ...tdStyle, fontSize: 12 }}>{iv.interviewDate} {iv.interviewTime?.substring(0, 5)}</td>
                      <td style={tdStyle}>{iv.interviewer}</td>
                      <td style={tdStyle}>
                        <span style={{
                          padding: '2px 8px', borderRadius: 3, fontSize: 12,
                          background: iv.status === '已完成' ? 'var(--bg-hover)' : '#fff7e6',
                          color: iv.status === '已完成' ? 'var(--text-muted)' : 'var(--warning)'
                        }}>{iv.status}</span>
                      </td>
                      <td style={tdStyle}>
                        {iv.status !== '已完成' && (
                          <a onClick={() => setFeedbackInterview(iv)} style={{ color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, marginRight: 8 }}>填写评价</a>
                        )}
                        {iv.status === '已完成' && iv.feedback && (
                          <span style={{ fontSize: 12, color: 'var(--text-muted)', marginRight: 8 }}>{iv.feedback.substring(0, 20)}...</span>
                        )}
                        <button onClick={() => openEditInterview(iv)} style={{ ...linkBtn }}>编辑</button>
                        <button onClick={() => handleDeleteInterview(iv)} style={{ ...linkBtn, color: 'var(--danger)' }}>删除</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
          <div style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'right' }}>共 {interviews.length} 场面试</div>
        </div>
      )}

      {feedbackInterview && (
        <div onClick={() => setFeedbackInterview(null)} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'white', borderRadius: 12, width: 460, padding: 28,
            boxShadow: '0 8px 40px rgba(0,0,0,0.12)'
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>面试评价 - {feedbackInterview.candidateName}</h3>
            <div style={{ background: 'var(--bg-disabled)', borderRadius: 8, padding: 12, marginBottom: 16, fontSize: 13 }}>
              <div>应聘职位：{feedbackInterview.positionName} · 面试官：{feedbackInterview.interviewer}</div>
              <div style={{ marginTop: 4, color: 'var(--text-muted)' }}>{feedbackInterview.interviewDate} {feedbackInterview.interviewTime?.substring(0, 5)}</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ width: 72, fontSize: 13, color: 'var(--text-muted)', flexShrink: 0 }}>面试结果</span>
                <select value={feedbackForm['面试结果'] || ''} onChange={e => setFeedbackForm(prev => ({ ...prev, ['面试结果']: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
                  <option>通过</option><option>待定</option><option>不通过</option>
                </select>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <span style={{ width: 72, fontSize: 13, color: 'var(--text-muted)', flexShrink: 0, paddingTop: 8 }}>评价内容</span>
                <textarea rows={3} placeholder="请填写面试评价..." value={feedbackForm['评价内容'] || ''} onChange={e => setFeedbackForm(prev => ({ ...prev, ['评价内容']: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, resize: 'vertical' }} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
              <button onClick={() => { setFeedbackForm({}); setFeedbackInterview(null); }} style={{ padding: '8px 20px', border: '1px solid var(--border-color)', borderRadius: 6, background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)' }}>取消</button>
              <button onClick={handleSubmitFeedback} style={{ padding: '8px 20px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer' }}>提交</button>
            </div>
          </div>
        </div>
      )}

      {showNewDemand && (
        <div onClick={() => setShowNewDemand(false)} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'white', borderRadius: 12, width: 460, padding: 28,
            boxShadow: '0 8px 40px rgba(0,0,0,0.12)'
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>提报招聘需求</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: '招聘职位', type: 'text', placeholder: '输入职位名称' },
                { label: '所属部门', type: 'select', options: deptOptions },
                { label: '招聘人数', type: 'text', placeholder: '输入人数' },
                { label: '优先级', type: 'select', options: (dict.urgency || ['普通', '紧急']) },
              ].map(f => (
                <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ width: 72, fontSize: 13, color: 'var(--text-muted)', flexShrink: 0 }}>{f.label}</span>
                  {f.type === 'select' ? (
                    <select value={demandForm[f.label] || ''} onChange={e => setDemandForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
                      {(f as { options?: string[] }).options?.map(o => <option key={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input type="text" placeholder={(f as { placeholder?: string }).placeholder} value={demandForm[f.label] || ''} onChange={e => setDemandForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
                  )}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
              <button onClick={() => { setDemandForm({}); setShowNewDemand(false); }} style={{ padding: '8px 20px', border: '1px solid var(--border-color)', borderRadius: 6, background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)' }}>取消</button>
              <button onClick={handleSubmitDemand} style={{ padding: '8px 20px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer' }}>提交</button>
            </div>
          </div>
        </div>
      )}

      <FormModal
        visible={showForm}
        title={editingEntity === 'demand' ? '编辑需求' : editingEntity === 'resume' ? '编辑简历' : '编辑面试'}
        fields={
          editingEntity === 'demand' ? demandFields.map(f => f.key === 'departmentName' ? { ...f, options: deptOptions.length > 0 ? deptOptions : f.options } : f) :
          editingEntity === 'resume' ? resumeFields :
          interviewFields
        }
        form={editForm}
        setForm={setEditForm}
        onClose={() => { setShowForm(false); setEditingId(null); setEditingEntity(null); setEditForm({}); }}
        onConfirm={handleEditSubmit}
      />
    </div>
  );
}

const linkBtn: React.CSSProperties = { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: '2px 6px' };

const demandFields: FormField[] = [
  { key: 'positionName', label: '职位名称', required: true },
  { key: 'departmentName', label: '所属部门', type: 'select', options: [] },
  { key: 'count', label: '招聘人数', type: 'number' },
  { key: 'urgency', label: '优先级', type: 'select', options: ['普通', '紧急'] },
  { key: 'status', label: '状态', type: 'select', options: ['招聘中', '已关闭', '审批中'] },
];

const resumeFields: FormField[] = [
  { key: 'candidateName', label: '候选人姓名', required: true },
  { key: 'applyPosition', label: '应聘职位', required: true },
  { key: 'education', label: '学历' },
  { key: 'source', label: '来源' },
  { key: 'status', label: '状态', type: 'select', options: ['待筛选', '筛选通过', '面试中', '已录用'] },
];

const interviewFields: FormField[] = [
  { key: 'candidateName', label: '候选人', required: true },
  { key: 'positionName', label: '应聘职位', required: true },
  { key: 'interviewDate', label: '面试日期', type: 'date' },
  { key: 'interviewTime', label: '面试时间', type: 'text', placeholder: 'HH:mm' },
  { key: 'interviewer', label: '面试官' },
  { key: 'status', label: '状态', type: 'select', options: ['待面试', '已完成', '已取消'] },
];

const thStyle: React.CSSProperties = { padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 };
const tdStyle: React.CSSProperties = { padding: '12px 16px', fontSize: 13 };
