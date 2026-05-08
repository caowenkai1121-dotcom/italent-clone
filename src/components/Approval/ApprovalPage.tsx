import { useState } from 'react';
import './Approval.css';

interface ApprovalPageProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

interface ApprovalItem {
  id: number;
  title: string;
  applicant: string;
  type: string;
  date: string;
  status: 'pending' | 'done' | 'applied';
  urgency: 'normal' | 'urgent';
}

const mockItems: ApprovalItem[] = [
  { id: 1, title: '张三的年假申请（5天）', applicant: '张三', type: '请假审批', date: '2026-05-08', status: 'pending', urgency: 'urgent' },
  { id: 2, title: '李四的报销申请（差旅费￥3,200）', applicant: '李四', type: '报销审批', date: '2026-05-08', status: 'pending', urgency: 'normal' },
  { id: 3, title: '王五的出差申请（上海3天）', applicant: '王五', type: '出差审批', date: '2026-05-07', status: 'pending', urgency: 'urgent' },
  { id: 4, title: '赵六的加班申请（5/9-5/10）', applicant: '赵六', type: '加班审批', date: '2026-05-07', status: 'pending', urgency: 'normal' },
  { id: 5, title: '孙七的外出申请（半天）', applicant: '孙七', type: '公出审批', date: '2026-05-07', status: 'pending', urgency: 'normal' },
  { id: 6, title: '陈八的调岗申请（技术部→产品部）', applicant: '陈八', type: '调动审批', date: '2026-05-06', status: 'done', urgency: 'normal' },
  { id: 7, title: '周九的转正申请', applicant: '周九', type: '转正审批', date: '2026-05-06', status: 'done', urgency: 'normal' },
  { id: 8, title: '吴十的合同续签审批', applicant: '吴十', type: '合同审批', date: '2026-05-05', status: 'done', urgency: 'urgent' },
  { id: 9, title: '我的请假申请（年假3天）', applicant: 'admin', type: '请假审批', date: '2026-05-04', status: 'applied', urgency: 'normal' },
  { id: 10, title: '我的加班申请（5/1）', applicant: 'admin', type: '加班审批', date: '2026-05-01', status: 'applied', urgency: 'normal' },
];

const delegateData = [
  { id: 1, delegator: '李总监', delegate: 'admin', scope: '请假审批', startDate: '2026-05-10', endDate: '2026-05-15', status: '生效中' },
  { id: 2, delegator: '张总', delegate: 'admin', scope: '全部审批', startDate: '2026-04-20', endDate: '2026-04-25', status: '已过期' },
];

const commonOpinions = [
  { id: 1, text: '同意，请按流程执行', usedCount: 23 },
  { id: 2, text: '已审核，建议批准', usedCount: 18 },
  { id: 3, text: '材料齐全，予以通过', usedCount: 15 },
  { id: 4, text: '请补充相关证明材料后重新提交', usedCount: 12 },
  { id: 5, text: '建议进一步评估后决定', usedCount: 8 },
];

const subTabs = [
  { name: '我的待办', path: '/approval/todo', count: mockItems.filter(i => i.status === 'pending').length },
  { name: '我的申请', path: '/approval/apply', count: mockItems.filter(i => i.status === 'applied').length },
  { name: '我的委托', path: '/approval/delegate', count: delegateData.filter(d => d.status === '生效中').length },
  { name: '常用审批意见', path: '/approval/common' },
];

const statusTabs = ['待处理', '已处理', '已申请'];

export default function ApprovalPage({ currentPath, onNavigate }: ApprovalPageProps) {
  const [activeStatusTab, setActiveStatusTab] = useState('待处理');
  const [page, setPage] = useState(1);
  const [processingItem, setProcessingItem] = useState<ApprovalItem | null>(null);
  const [showDelegate, setShowDelegate] = useState(false);
  const [showOpinion, setShowOpinion] = useState(false);
  const [opinionEditedIds, setOpinionEditedIds] = useState<Set<number>>(new Set());
  const [opinionDeletedIds, setOpinionDeletedIds] = useState<Set<number>>(new Set());
  const [approvalComment, setApprovalComment] = useState('');
  const [approvalSearch, setApprovalSearch] = useState('');
  const [opinionText, setOpinionText] = useState('');
  const [delegateForm, setDelegateForm] = useState<Record<string, string>>({});
  const pageSize = 5;

  const statusFilter = activeStatusTab === '待处理' ? 'pending' : activeStatusTab === '已处理' ? 'done' : 'applied';
  const filteredItems = mockItems.filter(i => i.status === statusFilter)
    .filter(i => !approvalSearch || i.title.includes(approvalSearch) || i.applicant.includes(approvalSearch) || i.type.includes(approvalSearch));
  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const pagedItems = filteredItems.slice((page - 1) * pageSize, page * pageSize);
  const counts = { pending: mockItems.filter(i => i.status === 'pending').length, done: mockItems.filter(i => i.status === 'done').length, applied: mockItems.filter(i => i.status === 'applied').length };

  return (
    <div className="approval-page">
      <div className="approval-sidebar">
        <div className="approval-menu">
          {subTabs.map(tab => (
            <div
              key={tab.name}
              className={`approval-menu-item ${currentPath === tab.path ? 'active' : ''}`}
              onClick={() => onNavigate(tab.path)}
            >
              <span>{tab.name}</span>
              {tab.count !== undefined && tab.count > 0 && <span className="badge">{tab.count}</span>}
            </div>
          ))}
        </div>
      </div>
      <div className="approval-main">
        {(currentPath === '/approval/todo' || currentPath === '/approval' || currentPath === '/approval/apply') && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 14 }}>
              {[
                { label: '待处理', count: counts.pending, color: '#ff7d00', bg: '#fff7e6' },
                { label: '已处理', count: counts.done, color: '#00b42a', bg: '#f0fff4' },
                { label: '已申请', count: counts.applied, color: '#3370ff', bg: '#f0f4ff' },
              ].map(s => (
                <div key={s.label} style={{
                  background: 'white', borderRadius: 8, padding: '14px 18px',
                  display: 'flex', alignItems: 'center', gap: 12, border: '1px solid var(--border-color)'
                }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: 8, display: 'flex', alignItems: 'center',
                    justifyContent: 'center', fontSize: 18, background: s.bg, color: s.color
                  }}>{s.count}</div>
                  <div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.label}</div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: s.color }}>{s.count}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="approval-toolbar">
              <div className="approval-tabs">
                {statusTabs.map(t => (
                  <button key={t} className={`approval-tab ${t === activeStatusTab ? 'active' : ''}`} onClick={() => { setActiveStatusTab(t); setPage(1); }}>
                    {t}
                  </button>
                ))}
              </div>
              <div className="approval-search">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="#86909c">
                  <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
                </svg>
                <input type="text" placeholder="搜索内容/发起人" value={approvalSearch} onChange={e => { setApprovalSearch(e.target.value); setPage(1); }} />
                <button className="approval-center-btn" onClick={() => onNavigate('/approval/todo')}>
                  待办中心
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 3h-4.18C14.4 1.84 13.3 1 12 1S9.6 1.84 9.18 3H5C3.9 3 3 3.9 3 5v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm-2 14l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/>
                  </svg>
                </button>
              </div>
            </div>
            {filteredItems.length === 0 ? (
          <div className="approval-empty">
            <svg width="60" height="60" viewBox="0 0 120 120" fill="#e5e6eb">
              <rect width="120" height="120" rx="12"/>
              <rect x="40" y="35" width="40" height="4" rx="2" fill="#c9cdd4"/>
              <rect x="35" y="48" width="50" height="4" rx="2" fill="#c9cdd4"/>
              <rect x="38" y="61" width="44" height="4" rx="2" fill="#c9cdd4"/>
            </svg>
            <p className="empty-title">暂无{activeStatusTab}</p>
            <p className="empty-desc">成功是清晨醒来，对自己的人生充满期待。</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {pagedItems.map(item => (
              <div key={item.id} onClick={() => item.status === 'pending' ? setProcessingItem(item) : null} style={{
                display: 'flex', alignItems: 'center', padding: '16px 0', borderBottom: '1px solid #f5f6f7',
                cursor: 'pointer'
              }}>
                <div style={{
                  width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', fontSize: 14, fontWeight: 500, marginRight: 14, flexShrink: 0,
                  background: item.status === 'pending' ? '#fff7e6' : item.status === 'done' ? '#f0fff4' : '#f0f4ff',
                  color: item.status === 'pending' ? '#ff7d00' : item.status === 'done' ? '#00b42a' : '#3370ff'
                }}>
                  {item.applicant[0]}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 8 }}>
                    {item.title}
                    {item.urgency === 'urgent' && (
                      <span style={{ padding: '1px 6px', background: '#fff2f0', color: '#f53f3f', borderRadius: 3, fontSize: 11, fontWeight: 400 }}>紧急</span>
                    )}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                    {item.type} · {item.applicant} · {item.date}
                  </div>
                </div>
                <button onClick={() => item.status === 'pending' ? setProcessingItem(item) : null} style={{
                  padding: '5px 16px', borderRadius: 4, fontSize: 12, cursor: 'pointer',
                  border: '1px solid ' + (item.status === 'pending' ? 'var(--primary-color)' : 'var(--border-color)'),
                  background: item.status === 'pending' ? 'var(--primary-color)' : 'white',
                  color: item.status === 'pending' ? 'white' : 'var(--text-secondary)'
                }}>
                  {item.status === 'pending' ? '处理' : '查看'}
                </button>
              </div>
            ))}
            <div style={{ padding: '12px 0', fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span>共 {filteredItems.length} 条记录</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <button disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))} style={pageBtnStyle(page <= 1)}>&lt;</button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                    <button key={p} onClick={() => setPage(p)} style={{
                      padding: '4px 10px', fontSize: 12, borderRadius: 4, cursor: 'pointer',
                      border: p === page ? '1px solid var(--primary-color)' : '1px solid var(--border-color)',
                      background: p === page ? 'var(--primary-color)' : 'white',
                      color: p === page ? 'white' : 'var(--text-secondary)'
                    }}>{p}</button>
                  ))}
                  <button disabled={page >= totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))} style={pageBtnStyle(page >= totalPages)}>&gt;</button>
                </div>
              </div>
            </div>
          </div>
        )}
        </>
      )}

      {currentPath === '/approval/delegate' && (
        <div>
          <div style={{ padding: '14px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 14, fontWeight: 500 }}>委托记录</span>
            <button onClick={() => { setDelegateForm({}); setShowDelegate(true); }} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>+ 新建委托</button>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', background: '#fafbfc' }}>
                <th style={{ padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 }}>委托人</th>
                <th style={{ padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 }}>被委托人</th>
                <th style={{ padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 }}>委托范围</th>
                <th style={{ padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 }}>生效日期</th>
                <th style={{ padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 }}>状态</th>
              </tr>
            </thead>
            <tbody>
              {delegateData.map(d => (
                <tr key={d.id} style={{ borderBottom: '1px solid #f5f6f7' }}>
                  <td style={{ padding: '12px 16px', fontSize: 13 }}>{d.delegator}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13 }}>{d.delegate}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text-secondary)' }}>{d.scope}</td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)' }}>{d.startDate} ~ {d.endDate}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 12, background: d.status === '生效中' ? '#f0fff4' : '#f5f6f7', color: d.status === '生效中' ? '#00b42a' : 'var(--text-muted)' }}>{d.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ padding: '12px 0', fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' }}>共 {delegateData.length} 条记录</div>
        </div>
      )}

      {currentPath === '/approval/common' && (
        <div>
          <div style={{ padding: '14px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 14, fontWeight: 500 }}>常用审批意见</span>
            <button onClick={() => setShowOpinion(true)} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>+ 新增意见</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {commonOpinions.map((o, i) => (
              <div key={o.id} style={{ padding: '14px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: i < commonOpinions.length - 1 ? '1px solid #f5f6f7' : 'none' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ width: 24, height: 24, borderRadius: '50%', background: '#f0f4ff', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>{o.id}</span>
                  <span style={{ fontSize: 14 }}>{o.text}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>使用 {o.usedCount} 次</span>
                  <a onClick={() => setOpinionEditedIds(prev => { const next = new Set(prev); if (next.has(o.id)) next.delete(o.id); else next.add(o.id); return next; })} style={{ color: opinionEditedIds.has(o.id) ? '#00b42a' : 'var(--primary-color)', cursor: 'pointer', fontSize: 12, marginRight: 12 }}>{opinionEditedIds.has(o.id) ? '已编辑' : '编辑'}</a>
                  <a onClick={() => setOpinionDeletedIds(prev => { const next = new Set(prev); if (next.has(o.id)) next.delete(o.id); else next.add(o.id); return next; })} style={{ color: opinionDeletedIds.has(o.id) ? '#f53f3f' : 'var(--text-muted)', cursor: 'pointer', fontSize: 12, textDecoration: opinionDeletedIds.has(o.id) ? 'line-through' : 'none' }}>{opinionDeletedIds.has(o.id) ? '已删除' : '删除'}</a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showOpinion && (
        <div onClick={() => setShowOpinion(false)} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'white', borderRadius: 12, width: 420, padding: 28,
            boxShadow: '0 8px 40px rgba(0,0,0,0.12)'
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>新增审批意见</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <span style={{ width: 56, fontSize: 13, color: 'var(--text-muted)', paddingTop: 8 }}>意见</span>
                <textarea rows={3} placeholder="输入常用的审批意见" value={opinionText} onChange={e => setOpinionText(e.target.value)} style={{ flex: 1, padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, resize: 'vertical' }} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
              <button onClick={() => { setOpinionText(''); setShowOpinion(false); }} style={{ padding: '8px 20px', border: '1px solid var(--border-color)', borderRadius: 6, background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)' }}>取消</button>
              <button onClick={() => { setOpinionText(''); setShowOpinion(false); }} style={{ padding: '8px 20px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer' }}>保存</button>
            </div>
          </div>
        </div>
      )}

      {showDelegate && (
        <div onClick={() => setShowDelegate(false)} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'white', borderRadius: 12, width: 460, padding: 28,
            boxShadow: '0 8px 40px rgba(0,0,0,0.12)'
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>新建委托</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: '委托人', type: 'text', value: 'admin' },
                { label: '被委托人', type: 'text', placeholder: '请选择被委托人' },
                { label: '委托范围', type: 'select', options: ['全部审批', '请假审批', '报销审批', '出差审批', '加班审批'] },
                { label: '开始日期', type: 'date' },
                { label: '结束日期', type: 'date' },
              ].map(f => (
                <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ width: 80, fontSize: 13, color: 'var(--text-muted)', flexShrink: 0 }}>{f.label}</span>
                  {f.type === 'select' ? (
                    <select value={delegateForm[f.label] || ''} onChange={e => setDelegateForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
                      {(f as { options?: string[] }).options?.map(o => <option key={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input type={f.type} value={delegateForm[f.label] || (f as { value?: string }).value || ''} onChange={e => setDelegateForm(prev => ({ ...prev, [f.label]: e.target.value }))} placeholder={(f as { placeholder?: string }).placeholder} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
                  )}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
              <button onClick={() => { setDelegateForm({}); setShowDelegate(false); }} style={{ padding: '8px 20px', border: '1px solid var(--border-color)', borderRadius: 6, background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)' }}>取消</button>
              <button onClick={() => { setDelegateForm({}); setShowDelegate(false); }} style={{ padding: '8px 20px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer' }}>确认</button>
            </div>
          </div>
        </div>
      )}

      {processingItem && (
        <div onClick={() => setProcessingItem(null)} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'white', borderRadius: 12, width: 500, padding: 28,
            boxShadow: '0 8px 40px rgba(0,0,0,0.12)'
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>审批处理</h3>
            <div style={{ background: '#fafbfc', borderRadius: 8, padding: 16, marginBottom: 16 }}>
              <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 6 }}>{processingItem.title}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {processingItem.type} · {processingItem.applicant} · {processingItem.date}
                {processingItem.urgency === 'urgent' && <span style={{ padding: '1px 6px', background: '#fff2f0', color: '#f53f3f', borderRadius: 3, fontSize: 11, marginLeft: 8 }}>紧急</span>}
              </div>
            </div>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>审批意见</div>
              <textarea rows={3} placeholder="请输入审批意见（可选）" value={approvalComment} onChange={e => setApprovalComment(e.target.value)} style={{
                width: '100%', padding: '8px 12px', border: '1px solid var(--border-color)',
                borderRadius: 4, fontSize: 13, resize: 'vertical', boxSizing: 'border-box'
              }} />
            </div>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>常用意见</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {commonOpinions.slice(0, 3).map(o => (
                  <span key={o.id} onClick={() => setApprovalComment(o.text)} style={{
                    padding: '4px 10px', background: '#f5f6f7', borderRadius: 4, fontSize: 12,
                    cursor: 'pointer', color: 'var(--text-secondary)'
                  }}>{o.text}</span>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button onClick={() => setProcessingItem(null)} style={{
                padding: '8px 22px', border: '1px solid var(--border-color)', borderRadius: 6,
                background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)'
              }}>驳回</button>
              <button onClick={() => setProcessingItem(null)} style={{
                padding: '8px 22px', background: 'var(--primary-color)', color: 'white',
                border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer'
              }}>同意</button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

function pageBtnStyle(disabled: boolean): React.CSSProperties {
  return {
    padding: '4px 8px', fontSize: 12, borderRadius: 4, cursor: disabled ? 'default' : 'pointer',
    border: '1px solid var(--border-color)', background: 'white', color: disabled ? '#c9cdd4' : 'var(--text-secondary)'
  };
}
