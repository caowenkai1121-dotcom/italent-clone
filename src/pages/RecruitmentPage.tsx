import { useState } from 'react';
const demands = [
  { id: 1, position: '高级前端工程师', dept: '技术部', count: 2, priority: '紧急', status: '招聘中', date: '2026-05-08', candidates: 5 },
  { id: 2, position: '产品经理', dept: '产品部', count: 1, priority: '普通', status: '招聘中', date: '2026-05-06', candidates: 3 },
  { id: 3, position: 'UI设计师', dept: '设计部', count: 1, priority: '紧急', status: '已关闭', date: '2026-04-20', candidates: 8 },
  { id: 4, position: 'Java后端', dept: '技术部', count: 3, priority: '普通', status: '招聘中', date: '2026-05-02', candidates: 12 },
];

const resumes = [
  { id: 1, name: '张小明', position: '高级前端工程师', exp: '5年', edu: '本科', school: '北京大学', status: '筛选通过', date: '2026-05-08' },
  { id: 2, name: '李小红', position: '产品经理', exp: '3年', edu: '硕士', school: '清华大学', status: '待筛选', date: '2026-05-07' },
  { id: 3, name: '王大伟', position: 'UI设计师', exp: '4年', edu: '本科', school: '中央美院', status: '面试中', date: '2026-05-06' },
  { id: 4, name: '陈小芳', position: 'Java后端', exp: '6年', edu: '硕士', school: '上海交大', status: '已录用', date: '2026-05-05' },
  { id: 5, name: '刘建国', position: '高级前端工程师', exp: '7年', edu: '本科', school: '浙江大学', status: '待筛选', date: '2026-05-04' },
];

const interviews = [
  { id: 1, name: '张小明', position: '高级前端工程师', round: '初面', time: '2026-05-10 10:00', interviewer: '李总监', status: '待面试' },
  { id: 2, name: '王大伟', position: 'UI设计师', round: '二面', time: '2026-05-09 14:30', interviewer: '王总监', status: '待面试' },
  { id: 3, name: '陈小芳', position: 'Java后端', round: '终面', time: '2026-05-05 09:00', interviewer: '张总', status: '已完成' },
];

const subTabs = [
  { key: 'demand', label: '我提报的需求' },
  { key: 'resume', label: '筛选简历' },
  { key: 'interview', label: '我的面试' },
];

interface RecruitmentPageProps {
  currentPath?: string;
  onNavigate?: (path: string) => void;
}

export default function RecruitmentPage({ currentPath = '/recruitment/demand', onNavigate }: RecruitmentPageProps) {
  const activeTab = currentPath === '/recruitment/resume' ? 'resume' : currentPath === '/recruitment/interview' ? 'interview' : 'demand';
  const [demandStatus, setDemandStatus] = useState('全部状态');
  const [resumeSearch, setResumeSearch] = useState('');
  const [resumeStatus, setResumeStatus] = useState('全部状态');
  const [showNewDemand, setShowNewDemand] = useState(false);
  const [feedbackInterview, setFeedbackInterview] = useState<typeof interviews[0] | null>(null);
  const [rescheduledIds, setRescheduledIds] = useState<Set<number>>(new Set());
  const [feedbackForm, setFeedbackForm] = useState<Record<string, string>>({});
  const [demandForm, setDemandForm] = useState<Record<string, string>>({});

  const filteredDemands = demands.filter(d => demandStatus === '全部状态' || d.status === demandStatus);
  const filteredResumes = resumes.filter(r => {
    if (resumeStatus !== '全部状态' && r.status !== resumeStatus) return false;
    if (resumeSearch && !r.name.includes(resumeSearch) && !r.position.includes(resumeSearch)) return false;
    return true;
  });

  return (
    <div style={{ height: '100%', maxWidth: 1200, margin: '0 auto' }}>
      <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>我的招聘</h3>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
        {[
          { label: '招聘中需求', value: demands.filter(d => d.status === '招聘中').length, color: '#3370ff', bg: '#f0f4ff', icon: '📋' },
          { label: '待处理简历', value: resumes.filter(r => r.status === '待筛选').length, color: '#ff7d00', bg: '#fff7e6', icon: '📄' },
          { label: '待面试', value: interviews.filter(iv => iv.status === '待面试').length, color: '#00b42a', bg: '#f0fff4', icon: '🎯' },
          { label: '本月入职', value: resumes.filter(r => r.status === '已录用').length, color: '#722ed1', bg: '#f5f0ff', icon: '✅' },
        ].map(s => (
          <div key={s.label} style={{
            background: 'white', borderRadius: 8, padding: 14, border: '1px solid var(--border-color)',
            display: 'flex', alignItems: 'center', gap: 12
          }}>
            <div style={{ width: 40, height: 40, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, background: s.bg }}>{s.icon}</div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.label}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: s.color }}>{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 0, marginBottom: 16, background: 'white', borderRadius: '8px 8px 0 0', borderBottom: '1px solid var(--border-color)' }}>
        {subTabs.map(tab => (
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
                <option>全部状态</option><option>招聘中</option><option>已关闭</option>
              </select>
            </div>
            <button onClick={() => setShowNewDemand(true)} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>+ 提报需求</button>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', background: '#fafbfc' }}>
                <th style={thStyle}>职位</th><th style={thStyle}>部门</th><th style={thStyle}>人数</th><th style={thStyle}>优先级</th><th style={thStyle}>状态</th><th style={thStyle}>提报日期</th><th style={thStyle}>候选人</th><th style={thStyle}>操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredDemands.map(d => (
                <tr key={d.id} style={{ borderBottom: '1px solid #f5f6f7' }}>
                  <td style={{ ...tdStyle, fontWeight: 500 }}>{d.position}</td>
                  <td style={{ ...tdStyle, color: 'var(--text-secondary)' }}>{d.dept}</td>
                  <td style={tdStyle}>{d.count}人</td>
                  <td style={tdStyle}><span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 11, background: d.priority === '紧急' ? '#fff2f0' : '#fff7e6', color: d.priority === '紧急' ? '#f53f3f' : '#ff7d00' }}>{d.priority}</span></td>
                  <td style={tdStyle}><span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 12, background: d.status === '招聘中' ? '#f0fff4' : '#f5f6f7', color: d.status === '招聘中' ? '#00b42a' : 'var(--text-muted)' }}>{d.status}</span></td>
                  <td style={{ ...tdStyle, color: 'var(--text-muted)', fontSize: 12 }}>{d.date}</td>
                  <td style={{ ...tdStyle, color: 'var(--primary-color)' }}>{d.candidates}人</td>
                  <td style={tdStyle}><a onClick={() => onNavigate?.('/recruitment/resume')} style={{ color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12 }}>查看</a></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'resume' && (
        <div style={{ background: 'white', borderRadius: 8 }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', gap: 12 }}>
            <input value={resumeSearch} onChange={e => setResumeSearch(e.target.value)} placeholder="搜索候选人姓名" style={{ padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, width: 180 }} />
            <select value={resumeStatus} onChange={e => setResumeStatus(e.target.value)} style={{ padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, color: 'var(--text-secondary)' }}>
              <option>全部状态</option><option>待筛选</option><option>筛选通过</option><option>面试中</option><option>已录用</option>
            </select>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', background: '#fafbfc' }}>
                <th style={thStyle}>姓名</th><th style={thStyle}>应聘职位</th><th style={thStyle}>工作经验</th><th style={thStyle}>学历</th><th style={thStyle}>毕业院校</th><th style={thStyle}>状态</th><th style={thStyle}>投递日期</th><th style={thStyle}>操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredResumes.map(r => (
                <tr key={r.id} style={{ borderBottom: '1px solid #f5f6f7' }}>
                  <td style={{ ...tdStyle, fontWeight: 500 }}>{r.name}</td>
                  <td style={{ ...tdStyle, color: 'var(--text-secondary)' }}>{r.position}</td>
                  <td style={tdStyle}>{r.exp}</td>
                  <td style={tdStyle}>{r.edu}</td>
                  <td style={{ ...tdStyle, color: 'var(--text-secondary)' }}>{r.school}</td>
                  <td style={tdStyle}>
                    <span style={{
                      padding: '2px 8px', borderRadius: 3, fontSize: 12,
                      background: r.status === '已录用' ? '#f0fff4' : r.status === '面试中' ? '#fff7e6' : r.status === '筛选通过' ? '#f0f4ff' : '#f5f6f7',
                      color: r.status === '已录用' ? '#00b42a' : r.status === '面试中' ? '#ff7d00' : r.status === '筛选通过' ? '#3370ff' : 'var(--text-muted)'
                    }}>{r.status}</span>
                  </td>
                  <td style={{ ...tdStyle, color: 'var(--text-muted)', fontSize: 12 }}>{r.date}</td>
                  <td style={tdStyle}><a onClick={() => onNavigate?.('/recruitment/interview')} style={{ color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12 }}>查看简历</a></td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'right' }}>共 {filteredResumes.length} 份简历</div>
        </div>
      )}

      {activeTab === 'interview' && (
        <div style={{ background: 'white', borderRadius: 8 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', background: '#fafbfc' }}>
                <th style={thStyle}>候选人</th><th style={thStyle}>应聘职位</th><th style={thStyle}>面试轮次</th><th style={thStyle}>面试时间</th><th style={thStyle}>面试官</th><th style={thStyle}>状态</th><th style={thStyle}>操作</th>
              </tr>
            </thead>
            <tbody>
              {interviews.map(iv => (
                <tr key={iv.id} style={{ borderBottom: '1px solid #f5f6f7' }}>
                  <td style={{ ...tdStyle, fontWeight: 500 }}>{iv.name}</td>
                  <td style={{ ...tdStyle, color: 'var(--text-secondary)' }}>{iv.position}</td>
                  <td style={tdStyle}>{iv.round}</td>
                  <td style={{ ...tdStyle, fontSize: 12 }}>{iv.time}</td>
                  <td style={tdStyle}>{iv.interviewer}</td>
                  <td style={tdStyle}>
                    <span style={{
                      padding: '2px 8px', borderRadius: 3, fontSize: 12,
                      background: iv.status === '已完成' ? '#f5f6f7' : '#fff7e6',
                      color: iv.status === '已完成' ? 'var(--text-muted)' : '#ff7d00'
                    }}>{iv.status}</span>
                  </td>
                  <td style={tdStyle}>
                    <a onClick={() => setFeedbackInterview(iv)} style={{ color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, marginRight: 10 }}>填写评价</a>
                    <a onClick={() => setRescheduledIds(prev => { const next = new Set(prev); if (next.has(iv.id)) next.delete(iv.id); else next.add(iv.id); return next; })} style={{ color: rescheduledIds.has(iv.id) ? '#00b42a' : 'var(--text-muted)', cursor: 'pointer', fontSize: 12 }}>{rescheduledIds.has(iv.id) ? '已改期' : '改期'}</a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>面试评价 - {feedbackInterview.name}</h3>
            <div style={{ background: '#fafbfc', borderRadius: 8, padding: 12, marginBottom: 16, fontSize: 13 }}>
              <div>应聘职位：{feedbackInterview.position} · {feedbackInterview.round}</div>
              <div style={{ marginTop: 4, color: 'var(--text-muted)' }}>面试官：{feedbackInterview.interviewer} · {feedbackInterview.time}</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: '面试结果', type: 'select', options: ['通过', '待定', '不通过'] },
                { label: '评价内容', type: 'textarea', placeholder: '请填写面试评价...' },
              ].map(f => (
                <div key={f.label} style={{ display: 'flex', alignItems: f.type === 'textarea' ? 'flex-start' : 'center', gap: 12 }}>
                  <span style={{ width: 72, fontSize: 13, color: 'var(--text-muted)', flexShrink: 0, paddingTop: f.type === 'textarea' ? 8 : 0 }}>{f.label}</span>
                  {f.type === 'select' ? (
                    <select value={feedbackForm[f.label] || ''} onChange={e => setFeedbackForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
                      {(f as { options?: string[] }).options?.map(o => <option key={o}>{o}</option>)}
                    </select>
                  ) : (
                    <textarea rows={3} placeholder={f.placeholder} value={feedbackForm[f.label] || ''} onChange={e => setFeedbackForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, resize: 'vertical' }} />
                  )}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
              <button onClick={() => { setFeedbackForm({}); setFeedbackInterview(null); }} style={{ padding: '8px 20px', border: '1px solid var(--border-color)', borderRadius: 6, background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)' }}>取消</button>
              <button onClick={() => { setFeedbackForm({}); setFeedbackInterview(null); }} style={{ padding: '8px 20px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer' }}>提交</button>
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
                { label: '所属部门', type: 'select', options: ['技术部', '产品部', '设计部', '市场部', '运营部'] },
                { label: '招聘人数', type: 'text', placeholder: '输入人数' },
                { label: '优先级', type: 'select', options: ['普通', '紧急'] },
                { label: '岗位要求', type: 'textarea', placeholder: '描述岗位要求和职责' },
              ].map(f => (
                <div key={f.label} style={{ display: 'flex', alignItems: f.type === 'textarea' ? 'flex-start' : 'center', gap: 12 }}>
                  <span style={{ width: 72, fontSize: 13, color: 'var(--text-muted)', flexShrink: 0, paddingTop: f.type === 'textarea' ? 8 : 0 }}>{f.label}</span>
                  {f.type === 'select' ? (
                    <select value={demandForm[f.label] || ''} onChange={e => setDemandForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
                      {(f as { options?: string[] }).options?.map(o => <option key={o}>{o}</option>)}
                    </select>
                  ) : f.type === 'textarea' ? (
                    <textarea rows={3} placeholder={f.placeholder} value={demandForm[f.label] || ''} onChange={e => setDemandForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, resize: 'vertical' }} />
                  ) : (
                    <input type="text" placeholder={f.placeholder} value={demandForm[f.label] || ''} onChange={e => setDemandForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
                  )}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
              <button onClick={() => { setDemandForm({}); setShowNewDemand(false); }} style={{ padding: '8px 20px', border: '1px solid var(--border-color)', borderRadius: 6, background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)' }}>取消</button>
              <button onClick={() => { setDemandForm({}); setShowNewDemand(false); }} style={{ padding: '8px 20px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer' }}>提交</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const thStyle: React.CSSProperties = { padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 };
const tdStyle: React.CSSProperties = { padding: '12px 16px', fontSize: 13 };
