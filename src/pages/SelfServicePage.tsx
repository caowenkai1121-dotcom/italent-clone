import { useState } from 'react';

const serviceItems = [
  { name: '离职申请', icon: '🚪', desc: '提交离职流程', category: '人事' },
  { name: '转正申请', icon: '✅', desc: '试用期转正', category: '人事' },
  { name: '调动申请', icon: '🔄', desc: '岗位/部门调动', category: '人事' },
  { name: '请假申请', icon: '🏖', desc: '事假/病假/年假', category: '考勤' },
  { name: '加班申请', icon: '⏰', desc: '加班申请与调休', category: '考勤' },
  { name: '出差申请', icon: '✈️', desc: '出差与差旅报销', category: '考勤' },
  { name: '公出申请', icon: '🚶', desc: '外出办事申请', category: '考勤' },
  { name: '补卡申请', icon: '💳', desc: '忘记打卡补卡', category: '考勤' },
  { name: '用章申请', icon: '🔖', desc: '公章/合同章使用', category: '行政' },
  { name: '证明开具', icon: '📜', desc: '在职/收入证明申请', category: '人事' },
  { name: '物资申领', icon: '📦', desc: '办公用品/设备申领', category: '行政' },
  { name: '会议室预约', icon: '🏢', desc: '预定会议室', category: '行政' },
];

const records = [
  { id: 1, name: '请假申请', type: '年假', date: '2026-05-08', from: '2026-05-10', to: '2026-05-12', status: '审批中', approver: '张总' },
  { id: 2, name: '出差申请', type: '短期出差', date: '2026-05-06', from: '2026-05-15', to: '2026-05-17', status: '已通过', approver: '张总' },
  { id: 3, name: '加班申请', type: '工作日加班', date: '2026-05-05', from: '2026-05-05', to: '2026-05-05', status: '已通过', approver: '李总监' },
  { id: 4, name: '补卡申请', type: '上班漏打卡', date: '2026-05-03', from: '2026-05-03', to: '-', status: '已驳回', approver: '李总监' },
  { id: 5, name: '转正申请', type: '试用期转正', date: '2026-04-28', from: '2026-05-10', to: '-', status: '已通过', approver: '张总' },
];

export default function SelfServicePage() {
  const [activeTab, setActiveTab] = useState<'apply' | 'records'>('apply');
  const [filter, setFilter] = useState('全部');
  const [recordSearch, setRecordSearch] = useState('');
  const [selectedService, setSelectedService] = useState<typeof serviceItems[0] | null>(null);
  const [applyStep, setApplyStep] = useState<'detail' | 'form'>('detail');
  const [formData, setFormData] = useState<Record<string, string>>({});

  return (
    <div style={{ height: '100%', maxWidth: 1100, margin: '0 auto' }}>
      <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>自助申请</h3>

      <div style={{ display: 'flex', gap: 0, marginBottom: 16, background: 'white', borderRadius: '8px 8px 0 0', borderBottom: '1px solid var(--border-color)' }}>
        {[{ key: 'apply', label: '发起申请' }, { key: 'records', label: '申请记录' }].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key as typeof activeTab)} style={{
            padding: '10px 20px', background: 'none', border: 'none', fontSize: 13,
            color: activeTab === tab.key ? 'var(--primary-color)' : 'var(--text-secondary)',
            fontWeight: activeTab === tab.key ? 500 : 400, cursor: 'pointer',
            borderBottom: activeTab === tab.key ? '2px solid var(--primary-color)' : '2px solid transparent'
          }}>{tab.label}</button>
        ))}
      </div>

      {activeTab === 'apply' ? (
        <div>
          <div style={{ background: 'white', borderRadius: 8, padding: 24, marginBottom: 16 }}>
            <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>人事申请</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
              {serviceItems.filter(s => s.category === '人事').map(item => (
                <div key={item.name} onClick={() => setSelectedService(item)} style={{
                  padding: 20, border: '1px solid var(--border-color)', borderRadius: 8,
                  cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s'
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--primary-color)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 8px rgba(51,112,255,0.1)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-color)'; (e.currentTarget as HTMLElement).style.boxShadow = 'none'; }}
                >
                  <span style={{ fontSize: 32, display: 'block', marginBottom: 8 }}>{item.icon}</span>
                  <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 4 }}>{item.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.desc}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ background: 'white', borderRadius: 8, padding: 24, marginBottom: 16 }}>
            <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>考勤申请</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
              {serviceItems.filter(s => s.category === '考勤').map(item => (
                <div key={item.name} onClick={() => setSelectedService(item)} style={{
                  padding: 20, border: '1px solid var(--border-color)', borderRadius: 8,
                  cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s'
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--primary-color)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 8px rgba(51,112,255,0.1)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-color)'; (e.currentTarget as HTMLElement).style.boxShadow = 'none'; }}
                >
                  <span style={{ fontSize: 32, display: 'block', marginBottom: 8 }}>{item.icon}</span>
                  <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 4 }}>{item.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.desc}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ background: 'white', borderRadius: 8, padding: 24 }}>
            <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>行政申请</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
              {serviceItems.filter(s => s.category === '行政').map(item => (
                <div key={item.name} onClick={() => setSelectedService(item)} style={{
                  padding: 20, border: '1px solid var(--border-color)', borderRadius: 8,
                  cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s'
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--primary-color)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 8px rgba(51,112,255,0.1)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-color)'; (e.currentTarget as HTMLElement).style.boxShadow = 'none'; }}
                >
                  <span style={{ fontSize: 32, display: 'block', marginBottom: 8 }}>{item.icon}</span>
                  <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 4 }}>{item.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div style={{ background: 'white', borderRadius: 8 }}>
          <div style={{ padding: '14px 20px', display: 'flex', gap: 12, borderBottom: '1px solid var(--border-color)' }}>
            {['全部', '审批中', '已通过', '已驳回'].map(f => (
              <button key={f} onClick={() => setFilter(f)} style={{
                padding: '5px 14px', background: filter === f ? 'var(--primary-color)' : '#f5f6f7',
                color: filter === f ? 'white' : 'var(--text-secondary)', border: 'none',
                borderRadius: 4, fontSize: 12, cursor: 'pointer'
              }}>{f}</button>
            ))}
            <input placeholder="搜索申请" value={recordSearch} onChange={e => setRecordSearch(e.target.value)} style={{ marginLeft: 'auto', padding: '5px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, width: 160 }} />
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', background: '#fafbfc' }}>
                <th style={thStyle}>申请类型</th><th style={thStyle}>类型</th><th style={thStyle}>提交日期</th><th style={thStyle}>起止时间</th><th style={thStyle}>审批人</th><th style={thStyle}>状态</th>
              </tr>
            </thead>
            <tbody>
              {records
                .filter(r => filter === '全部' || r.status === filter)
                .filter(r => !recordSearch || r.name.toLowerCase().includes(recordSearch.toLowerCase()) || r.type.toLowerCase().includes(recordSearch.toLowerCase()) || r.approver.toLowerCase().includes(recordSearch.toLowerCase()))
                .map(r => (
                <tr key={r.id} style={{ borderBottom: '1px solid #f5f6f7' }}>
                  <td style={{ ...tdStyle, fontWeight: 500 }}>{r.name}</td>
                  <td style={tdStyle}>{r.type}</td>
                  <td style={{ ...tdStyle, color: 'var(--text-muted)', fontSize: 12 }}>{r.date}</td>
                  <td style={{ ...tdStyle, fontSize: 12 }}>{r.from} ~ {r.to}</td>
                  <td style={tdStyle}>{r.approver}</td>
                  <td style={tdStyle}>
                    <span style={{
                      padding: '2px 8px', borderRadius: 3, fontSize: 12,
                      background: r.status === '已通过' ? '#f0fff4' : r.status === '审批中' ? '#fff7e6' : '#fff2f0',
                      color: r.status === '已通过' ? '#00b42a' : r.status === '审批中' ? '#ff7d00' : '#f53f3f'
                    }}>{r.status}</span>
                  </td>
                </tr>
              ))}
              {(() => {
                const filteredCount = records.filter(r => {
                  if (filter !== '全部' && r.status !== filter) return false;
                  if (recordSearch && !r.name.toLowerCase().includes(recordSearch.toLowerCase()) && !r.type.toLowerCase().includes(recordSearch.toLowerCase()) && !r.approver.toLowerCase().includes(recordSearch.toLowerCase())) return false;
                  return true;
                }).length;
                return filteredCount === 0 ? (
                  <tr><td colSpan={6} style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>暂无匹配的申请记录</td></tr>
                ) : null;
              })()}
            </tbody>
          </table>
          <div style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'right' }}>
            共 {records.filter(r => {
              if (filter !== '全部' && r.status !== filter) return false;
              if (recordSearch && !r.name.toLowerCase().includes(recordSearch.toLowerCase()) && !r.type.toLowerCase().includes(recordSearch.toLowerCase()) && !r.approver.toLowerCase().includes(recordSearch.toLowerCase())) return false;
              return true;
            }).length} 条记录
          </div>
        </div>
      )}

      {selectedService && applyStep === 'detail' && (
        <div onClick={() => { setSelectedService(null); setApplyStep('detail'); }} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'white', borderRadius: 12, padding: 32, width: 420,
            boxShadow: '0 8px 40px rgba(0,0,0,0.12)'
          }}>
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <span style={{ fontSize: 48, display: 'block', marginBottom: 12 }}>{selectedService.icon}</span>
              <h3 style={{ fontSize: 18, fontWeight: 600, margin: '0 0 8px' }}>{selectedService.name}</h3>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', margin: 0 }}>{selectedService.desc}</p>
            </div>
            <div style={{ background: '#f7f8fa', borderRadius: 8, padding: 16, marginBottom: 20 }}>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>流程说明</div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                1. 填写申请表单并提交<br />
                2. 直属上级审批<br />
                3. 部门负责人审批<br />
                4. HR确认归档
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <button onClick={() => { setSelectedService(null); setApplyStep('detail'); }} style={{
                padding: '8px 24px', border: '1px solid var(--border-color)', borderRadius: 6,
                background: 'white', fontSize: 14, cursor: 'pointer', color: 'var(--text-secondary)'
              }}>取消</button>
              <button onClick={() => setApplyStep('form')} style={{
                padding: '8px 24px', border: 'none', borderRadius: 6,
                background: 'var(--primary-color)', color: 'white', fontSize: 14, cursor: 'pointer'
              }}>开始申请</button>
            </div>
          </div>
        </div>
      )}

      {selectedService && applyStep === 'form' && (
        <div onClick={() => { setSelectedService(null); setApplyStep('detail'); }} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'white', borderRadius: 12, padding: 28, width: 460,
            boxShadow: '0 8px 40px rgba(0,0,0,0.12)'
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>{selectedService.name}</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {selectedService.name === '请假申请' ? (
                <>
                  {[
                    { label: '请假类型', type: 'select', options: ['年假', '事假', '病假', '婚假', '产假'] },
                    { label: '开始日期', type: 'date' },
                    { label: '结束日期', type: 'date' },
                    { label: '请假原因', type: 'textarea', placeholder: '请输入请假原因' },
                  ].map(f => (
                    <div key={f.label} style={{ display: 'flex', alignItems: f.type === 'textarea' ? 'flex-start' : 'center', gap: 12 }}>
                      <span style={{ width: 72, fontSize: 13, color: 'var(--text-muted)', flexShrink: 0, paddingTop: f.type === 'textarea' ? 8 : 0 }}>{f.label}</span>
                      {f.type === 'select' ? (
                        <select value={formData[f.label] || ''} onChange={e => setFormData(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
                          {(f as { options?: string[] }).options?.map(o => <option key={o}>{o}</option>)}
                        </select>
                      ) : f.type === 'textarea' ? (
                        <textarea rows={3} placeholder={(f as { placeholder?: string }).placeholder} value={formData[f.label] || ''} onChange={e => setFormData(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, resize: 'vertical' }} />
                      ) : (
                        <input type={f.type} value={formData[f.label] || ''} onChange={e => setFormData(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
                      )}
                    </div>
                  ))}
                </>
              ) : selectedService.name === '出差申请' ? (
                <>
                  {[
                    { label: '目的地', type: 'text', placeholder: '请输入出差目的地' },
                    { label: '开始日期', type: 'date' },
                    { label: '结束日期', type: 'date' },
                    { label: '出差事由', type: 'textarea', placeholder: '请输入出差事由' },
                  ].map(f => (
                    <div key={f.label} style={{ display: 'flex', alignItems: f.type === 'textarea' ? 'flex-start' : 'center', gap: 12 }}>
                      <span style={{ width: 72, fontSize: 13, color: 'var(--text-muted)', flexShrink: 0, paddingTop: f.type === 'textarea' ? 8 : 0 }}>{f.label}</span>
                      {f.type === 'textarea' ? (
                        <textarea rows={3} placeholder={(f as { placeholder?: string }).placeholder} value={formData[f.label] || ''} onChange={e => setFormData(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, resize: 'vertical' }} />
                      ) : (
                        <input type={f.type} placeholder={(f as { placeholder?: string }).placeholder} value={formData[f.label] || ''} onChange={e => setFormData(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
                      )}
                    </div>
                  ))}
                </>
              ) : (
                <div style={{ padding: '20px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                  <div style={{ marginBottom: 12 }}>请填写{selectedService.name}相关信息</div>
                  <textarea rows={4} placeholder="申请说明" value={formData['申请说明'] || ''} onChange={e => setFormData(prev => ({ ...prev, '申请说明': e.target.value }))} style={{ width: '100%', padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, resize: 'vertical' }} />
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
              <button onClick={() => setApplyStep('detail')} style={{
                padding: '8px 20px', border: '1px solid var(--border-color)', borderRadius: 6,
                background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)'
              }}>上一步</button>
              <button onClick={() => { setSelectedService(null); setApplyStep('detail'); }} style={{
                padding: '8px 20px', background: 'var(--primary-color)', color: 'white',
                border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer'
              }}>提交申请</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const thStyle: React.CSSProperties = { padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 };
const tdStyle: React.CSSProperties = { padding: '12px 16px', fontSize: 13 };
