import { useState } from 'react';

export default function IntegrationPage() {
  const [msgSent, setMsgSent] = useState(false);
  const tasks = [
    { title: '了解公司文化与规章制度', desc: '学习并了解公司的文化价值观和基本规章制度', status: 'done', date: '2026-04-20' },
    { title: '完成个人信息登记', desc: '完善个人档案信息，包括教育经历、工作经历等', status: 'done', date: '2026-04-22' },
    { title: '参加新员工入职培训', desc: '参与公司组织的新员工培训课程', status: 'doing', date: '2026-04-25' },
    { title: '与导师进行首次面谈', desc: '与指定导师沟通，了解岗位职责和成长路径', status: 'todo', date: '2026-05-10' },
    { title: '制定个人发展计划', desc: '结合岗位要求，制定个人短期和长期发展计划', status: 'todo', date: '2026-05-15' },
    { title: '完成30天转正评估', desc: '入职30天后进行转正初步评估', status: 'todo', date: '2026-06-01' },
  ];

  const statusMap: Record<string, { label: string; color: string; bg: string }> = {
    done: { label: '已完成', color: '#00b42a', bg: '#f0fff4' },
    doing: { label: '进行中', color: '#3370ff', bg: '#f0f4ff' },
    todo: { label: '待开始', color: '#86909c', bg: '#f5f6f7' },
  };

  const doneCount = tasks.filter(t => t.status === 'done').length;

  return (
    <div style={{ height: '100%', maxWidth: 1100, margin: '0 auto' }}>
      <div style={{ background: 'linear-gradient(135deg, #3370ff, #5b8cff)', borderRadius: 8, padding: 24, marginBottom: 20, color: 'white' }}>
        <h3 style={{ fontSize: 20, fontWeight: 600, marginBottom: 8 }}>我的融入计划</h3>
        <p style={{ fontSize: 13, opacity: 0.9 }}>欢迎加入团队！以下是为你定制的融入计划，请按步骤完成。</p>
        <div style={{ display: 'flex', gap: 32, marginTop: 16 }}>
          <div>
            <div style={{ fontSize: 28, fontWeight: 700 }}>{doneCount}<span style={{ fontSize: 14, fontWeight: 400, opacity: 0.8 }}>/{tasks.length}</span></div>
            <div style={{ fontSize: 12, opacity: 0.8, marginTop: 4 }}>已完成</div>
          </div>
          <div style={{ width: 1, background: 'rgba(255,255,255,0.3)' }} />
          <div>
            <div style={{ fontSize: 28, fontWeight: 700 }}>{Math.round(doneCount / tasks.length * 100)}%</div>
            <div style={{ fontSize: 12, opacity: 0.8, marginTop: 4 }}>整体进度</div>
          </div>
        </div>
        <div style={{ marginTop: 12, height: 6, background: 'rgba(255,255,255,0.25)', borderRadius: 3, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${Math.round(doneCount / tasks.length * 100)}%`, background: 'white', borderRadius: 3, transition: 'width 0.5s' }} />
        </div>
      </div>

      <div style={{ background: 'white', borderRadius: 8, padding: 24, marginBottom: 20, display: 'flex', gap: 20, alignItems: 'center' }}>
        <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#f0f4ff', color: '#3370ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 600, flexShrink: 0 }}>李</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>你的入职导师</div>
          <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 2 }}>李总监</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>技术部 · 技术总监</div>
          <div style={{ marginTop: 6, fontSize: 12, color: 'var(--text-muted)' }}>首次面谈：2026-05-10 · <span style={{ color: '#3370ff', cursor: 'pointer' }} onClick={() => setMsgSent(true)}>{msgSent ? '✓ 已发送' : '发送消息'}</span></div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12, textAlign: 'center' }}>
          <div style={{ padding: '4px 12px', background: '#f0fff4', color: '#00b42a', borderRadius: 4, whiteSpace: 'nowrap' }}>✓ 已完成</div>
          <div style={{ padding: '4px 12px', background: '#f0f4ff', color: '#3370ff', borderRadius: 4, whiteSpace: 'nowrap' }}>● 进行中</div>
          <div style={{ padding: '4px 12px', background: '#f5f6f7', color: '#86909c', borderRadius: 4, whiteSpace: 'nowrap' }}>○ 待开始</div>
        </div>
      </div>

      <div style={{ background: 'var(--white)', borderRadius: 8, padding: 24 }}>
        <h4 style={{ fontSize: 15, fontWeight: 600, marginBottom: 20 }}>任务列表</h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {tasks.map((task, i) => {
            const st = statusMap[task.status];
            return (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 16,
                padding: '14px 0', borderBottom: i < tasks.length - 1 ? '1px solid #f5f6f7' : 'none'
              }}>
                <div style={{
                  width: 32, height: 32, borderRadius: '50%',
                  background: task.status === 'done' ? '#f0fff4' : task.status === 'doing' ? '#f0f4ff' : '#f5f6f7',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: st.color, fontSize: 16, flexShrink: 0
                }}>
                  {task.status === 'done' ? '✓' : task.status === 'doing' ? '●' : i + 1}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 500, color: task.status === 'todo' ? '#86909c' : '#1d2129' }}>
                    {task.title}
                  </div>
                  <div style={{ fontSize: 12, color: '#86909c', marginTop: 2 }}>{task.desc}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{
                    padding: '2px 10px', borderRadius: 10, fontSize: 12,
                    background: st.bg, color: st.color
                  }}>{st.label}</span>
                  <div style={{ fontSize: 12, color: '#86909c', marginTop: 4 }}>{task.date}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
