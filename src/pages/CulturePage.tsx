import { useState } from 'react';

const tabs = [
  { key: '/culture/blessing', label: '祝福管理', icon: '🎉' },
  { key: '/culture/medal', label: '企业勋章管理', icon: '🏅' },
  { key: '/culture/tag', label: '企业标签管理', icon: '🏷' },
  { key: '/culture/reward', label: '打赏管理', icon: '💝' },
];

const medals = [
  { name: '最佳新人', level: '金', count: 5, icon: '🌟', desc: '授予表现突出的新员工' },
  { name: '优秀员工', level: '金', count: 12, icon: '🏆', desc: '授予年度表现优秀的员工' },
  { name: '技术创新', level: '银', count: 3, icon: '💡', desc: '授予有技术突破的团队' },
  { name: '团队合作', level: '银', count: 8, icon: '🤝', desc: '授予跨部门合作标杆' },
  { name: '服务之星', level: '铜', count: 20, icon: '⭐', desc: '授予客户服务优秀的员工' },
];

const blessingData = [
  { id: 1, name: '张三', event: '生日快乐', date: '2026-05-08', msg: '祝工作顺利，生活美满！', type: 'birthday' },
  { id: 2, name: '李四', event: '入职周年', date: '2026-05-06', msg: '感谢你3年的贡献与付出！', type: 'anniversary' },
  { id: 3, name: '王五', event: '晋升', date: '2026-05-05', msg: '恭喜晋升为高级工程师！', type: 'promotion' },
  { id: 4, name: '赵六', event: '入职周年', date: '2026-05-01', msg: '感谢你5年的辛勤工作！', type: 'anniversary' },
];

const tagData = [
  { id: 1, name: '技术专家', color: '#3370ff', users: 15 },
  { id: 2, name: '金牌导师', color: '#ff7d00', users: 8 },
  { id: 3, name: '创新先锋', color: '#00b42a', users: 5 },
  { id: 4, name: '服务之星', color: '#722ed1', users: 12 },
  { id: 5, name: '安全卫士', color: '#f53f3f', users: 3 },
];

const rewardData = [
  { id: 1, from: '张三', to: '李四', amount: 50, reason: '协助解决技术难题', time: '2026-05-08 10:30' },
  { id: 2, from: '王五', to: '赵六', amount: 30, reason: '优秀的客户服务', time: '2026-05-07 15:20' },
  { id: 3, from: '李四', to: '张三', amount: 100, reason: '项目攻坚贡献突出', time: '2026-05-06 09:00' },
  { id: 4, from: 'admin', to: '王五', amount: 88, reason: '年度技术创新奖', time: '2026-05-05 14:00' },
];

export default function CulturePage({ currentPath = '/culture/blessing', onNavigate }: { currentPath?: string; onNavigate?: (path: string) => void }) {
  return (
    <div style={{ height: '100%', maxWidth: 1100, margin: '0 auto' }}>
      <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>文化激励</h3>

      <div style={{ display: 'flex', gap: 0, marginBottom: 16, background: 'white', borderRadius: '8px 8px 0 0', borderBottom: '1px solid var(--border-color)' }}>
        {tabs.map(tab => (
          <button key={tab.key} onClick={() => onNavigate?.(tab.key)} style={{
            padding: '10px 20px', background: 'none', border: 'none', fontSize: 13,
            color: currentPath === tab.key ? 'var(--primary-color)' : 'var(--text-secondary)',
            fontWeight: currentPath === tab.key ? 500 : 400, cursor: 'pointer',
            borderBottom: currentPath === tab.key ? '2px solid var(--primary-color)' : '2px solid transparent'
          }}>{tab.icon} {tab.label}</button>
        ))}
      </div>

      {currentPath === '/culture/blessing' && <BlessingTab />}
      {currentPath === '/culture/medal' && <MedalTab />}
      {currentPath === '/culture/tag' && <TagTab />}
      {currentPath === '/culture/reward' && <RewardTab />}
    </div>
  );
}

function BlessingTab() {
  const typeLabels: Record<string, string> = { birthday: '生日', anniversary: '周年', promotion: '晋升' };
  const typeColors: Record<string, string> = { birthday: '#ff7d00', anniversary: '#3370ff', promotion: '#00b42a' };
  const [filter, setFilter] = useState('全部');
  const [showSend, setShowSend] = useState(false);
  const [blessingSearch, setBlessingSearch] = useState('');
  const [blessingForm, setBlessingForm] = useState<Record<string, string>>({});
  const filterMap: Record<string, string> = { '生日祝福': 'birthday', '入职周年': 'anniversary', '晋升祝贺': 'promotion' };
  const filteredBlessings = blessingData
    .filter(b => filter === '全部' || b.type === filterMap[filter])
    .filter(b => !blessingSearch || b.name.toLowerCase().includes(blessingSearch.toLowerCase()));

  return (
    <div>
      <div style={{ display: 'flex', gap: 14, marginBottom: 16 }}>
        {['全部', '生日祝福', '入职周年', '晋升祝贺'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: '6px 16px', background: filter === f ? 'var(--primary-color)' : 'white',
            color: filter === f ? 'white' : 'var(--text-secondary)', border: filter === f ? 'none' : '1px solid var(--border-color)',
            borderRadius: 4, fontSize: 13, cursor: 'pointer'
          }}>{f}</button>
        ))}
        <input placeholder="搜索接收人" value={blessingSearch} onChange={e => setBlessingSearch(e.target.value)} style={{
          padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, width: 160
        }} />
        <button onClick={() => setShowSend(true)} style={{ marginLeft: 'auto', padding: '6px 16px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>+ 发送祝福</button>
      </div>
      <div style={{ background: 'white', borderRadius: 8 }}>
        {filteredBlessings.length === 0 ? (
          <div style={{ padding: '60px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>暂无匹配的祝福记录</div>
        ) : (
          filteredBlessings.map((b, i, arr) => (
          <div key={b.id} style={{
            padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 14,
            borderBottom: i < arr.length - 1 ? '1px solid #f5f6f7' : 'none'
          }}>
            <div style={{
              width: 40, height: 40, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: (typeColors[b.type] || '#86909c') + '15', fontSize: 20
            }}>
              {b.type === 'birthday' ? '🎂' : b.type === 'anniversary' ? '🎊' : '🎖'}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 2 }}>
                {b.name} - {b.event}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{b.msg}</div>
            </div>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{b.date}</span>
            <span style={{
              padding: '2px 8px', borderRadius: 3, fontSize: 11,
              background: (typeColors[b.type] || '#86909c') + '15',
              color: typeColors[b.type] || '#86909c'
            }}>{typeLabels[b.type]}</span>
          </div>
        )))}
      </div>

      {showSend && (
        <div onClick={() => setShowSend(false)} style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 1000,
          display: "flex", alignItems: "center", justifyContent: "center"
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: "white", borderRadius: 12, width: 460, padding: 28,
            boxShadow: "0 8px 40px rgba(0,0,0,0.12)"
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>发送祝福</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[
                { label: "接收人", type: "text", placeholder: "请选择同事" },
                { label: "祝福类型", type: "select", options: ["生日祝福", "入职周年", "晋升祝贺"] },
                { label: "祝福日期", type: "date" },
                { label: "祝福语", type: "textarea", placeholder: "写下你的祝福..." },
              ].map(f => (
                <div key={f.label} style={{ display: "flex", alignItems: f.type === "textarea" ? "flex-start" : "center", gap: 12 }}>
                  <span style={{ width: 80, fontSize: 13, color: "var(--text-muted)", flexShrink: 0, paddingTop: f.type === "textarea" ? 8 : 0 }}>{f.label}</span>
                  {f.type === "select" ? (
                    <select value={blessingForm[f.label] || ''} onChange={e => setBlessingForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: "7px 12px", border: "1px solid var(--border-color)", borderRadius: 4, fontSize: 13 }}>
                      {(f as { options?: string[] }).options?.map(o => <option key={o}>{o}</option>)}
                    </select>
                  ) : f.type === "textarea" ? (
                    <textarea rows={3} placeholder={(f as { placeholder?: string }).placeholder} value={blessingForm[f.label] || ''} onChange={e => setBlessingForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{
                      flex: 1, padding: "8px 12px", border: "1px solid var(--border-color)",
                      borderRadius: 4, fontSize: 13, resize: "vertical"
                    }} />
                  ) : (
                    <input type={f.type} placeholder={(f as { placeholder?: string }).placeholder} value={blessingForm[f.label] || ''} onChange={e => setBlessingForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{
                      flex: 1, padding: "7px 12px", border: "1px solid var(--border-color)",
                      borderRadius: 4, fontSize: 13
                    }} />
                  )}
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 20 }}>
              <button onClick={() => { setBlessingForm({}); setShowSend(false); }} style={{
                padding: "8px 20px", border: "1px solid var(--border-color)", borderRadius: 6,
                background: "white", fontSize: 13, cursor: "pointer", color: "var(--text-secondary)"
              }}>取消</button>
              <button onClick={() => { setBlessingForm({}); setShowSend(false); }} style={{
                padding: "8px 20px", background: "var(--primary-color)", color: "white",
                border: "none", borderRadius: 6, fontSize: 13, cursor: "pointer"
              }}>发送</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MedalTab() {
  const [showNewMedal, setShowNewMedal] = useState(false);
  const [selectedMedal, setSelectedMedal] = useState<typeof medals[0] | null>(null);
  const [medalForm, setMedalForm] = useState<Record<string, string>>({});
  return (
    <div>
      <div style={{ display: 'flex', gap: 14, marginBottom: 16 }}>
        <button onClick={() => setShowNewMedal(true)} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>+ 新建勋章</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
        {medals.map(m => (
          <div key={m.name} onClick={() => setSelectedMedal(m)} style={{
            background: 'white', borderRadius: 8, padding: 20, display: 'flex',
            alignItems: 'center', gap: 16, border: '1px solid var(--border-color)',
            cursor: 'pointer', transition: 'box-shadow 0.2s'
          }}
          onMouseEnter={e => (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)'}
          onMouseLeave={e => (e.currentTarget as HTMLElement).style.boxShadow = 'none'}
          >
            <div style={{
              width: 52, height: 52, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 28,
              background: m.level === '金' ? '#fff7e6' : m.level === '银' ? '#f5f6f7' : '#fff7e6'
            }}>{m.icon}</div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <span style={{ fontSize: 15, fontWeight: 600 }}>{m.name}</span>
                <span style={{
                  padding: '1px 6px', borderRadius: 3, fontSize: 11,
                  background: m.level === '金' ? '#fff7e6' : m.level === '银' ? '#f5f6f7' : '#fff7e6',
                  color: m.level === '金' ? '#ff7d00' : m.level === '银' ? '#86909c' : '#c9cdd4'
                }}>{m.level}</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 2 }}>{m.desc}</div>
              <div style={{ fontSize: 12, color: 'var(--primary-color)' }}>{m.count}人获得</div>
            </div>
          </div>
        ))}
      </div>

      {showNewMedal && (
        <div onClick={() => setShowNewMedal(false)} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'white', borderRadius: 12, width: 400, padding: 28,
            boxShadow: '0 8px 40px rgba(0,0,0,0.12)'
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>新建勋章</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: '勋章名称', type: 'text', placeholder: '输入勋章名称' },
                { label: '等级', type: 'select', options: ['金', '银', '铜'] },
                { label: '描述', type: 'textarea', placeholder: '勋章说明' },
              ].map(f => (
                <div key={f.label} style={{ display: 'flex', alignItems: f.type === 'textarea' ? 'flex-start' : 'center', gap: 12 }}>
                  <span style={{ width: 72, fontSize: 13, color: 'var(--text-muted)', flexShrink: 0, paddingTop: f.type === 'textarea' ? 8 : 0 }}>{f.label}</span>
                  {f.type === 'select' ? (
                    <select value={medalForm[f.label] || ''} onChange={e => setMedalForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
                      {(f as { options?: string[] }).options?.map(o => <option key={o}>{o}</option>)}
                    </select>
                  ) : f.type === 'textarea' ? (
                    <textarea rows={2} placeholder={f.placeholder} value={medalForm[f.label] || ''} onChange={e => setMedalForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, resize: 'vertical' }} />
                  ) : (
                    <input type="text" placeholder={f.placeholder} value={medalForm[f.label] || ''} onChange={e => setMedalForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
                  )}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
              <button onClick={() => { setMedalForm({}); setShowNewMedal(false); }} style={{ padding: '8px 20px', border: '1px solid var(--border-color)', borderRadius: 6, background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)' }}>取消</button>
              <button onClick={() => { setMedalForm({}); setShowNewMedal(false); }} style={{ padding: '8px 20px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer' }}>创建</button>
            </div>
          </div>
        </div>
      )}
      {selectedMedal && (
        <div onClick={() => setSelectedMedal(null)} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'white', borderRadius: 12, width: 420, padding: 28,
            boxShadow: '0 8px 40px rgba(0,0,0,0.12)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 26,
                  background: selectedMedal.level === '金' ? '#fff7e6' : selectedMedal.level === '银' ? '#f5f6f7' : '#fff7e6'
                }}>{selectedMedal.icon}</div>
                <div>
                  <h3 style={{ fontSize: 16, fontWeight: 600 }}>{selectedMedal.name}</h3>
                  <span style={{
                    padding: '1px 6px', borderRadius: 3, fontSize: 11,
                    background: selectedMedal.level === '金' ? '#fff7e6' : selectedMedal.level === '银' ? '#f5f6f7' : '#fff7e6',
                    color: selectedMedal.level === '金' ? '#ff7d00' : selectedMedal.level === '银' ? '#86909c' : '#c9cdd4'
                  }}>{selectedMedal.level}勋章</span>
                </div>
              </div>
              <button onClick={() => setSelectedMedal(null)} style={{
                background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: 'var(--text-muted)', padding: 4
              }}>×</button>
            </div>
            <div style={{ background: '#fafbfc', borderRadius: 8, padding: 16, marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
                <span style={{ color: 'var(--text-muted)' }}>描述</span>
                <span>{selectedMedal.desc}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span style={{ color: 'var(--text-muted)' }}>获得人数</span>
                <span style={{ color: 'var(--primary-color)', fontWeight: 500 }}>{selectedMedal.count}人</span>
              </div>
            </div>
            <button onClick={() => setSelectedMedal(null)} style={{
              width: '100%', padding: '8px 20px', background: 'var(--primary-color)', color: 'white',
              border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer'
            }}>关闭</button>
          </div>
        </div>
      )}
    </div>
  );
}

function TagTab() {
  const [showNewTag, setShowNewTag] = useState(false);
  const [deletedTagIds, setDeletedTagIds] = useState<Set<number>>(new Set());
  const [tagForm, setTagForm] = useState<Record<string, string>>({});
  return (
    <div>
      <div style={{ display: 'flex', gap: 14, marginBottom: 16 }}>
        <button onClick={() => setShowNewTag(true)} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>+ 新建标签</button>
      </div>
      <div style={{ background: 'white', borderRadius: 8 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', background: '#fafbfc' }}>
              <th style={thStyle}>标签名称</th><th style={thStyle}>颜色</th><th style={thStyle}>使用人数</th><th style={thStyle}>操作</th>
            </tr>
          </thead>
          <tbody>
            {tagData.map(t => (
              <tr key={t.id} style={{ borderBottom: '1px solid #f5f6f7' }}>
                <td style={tdStyle}>
                  <span style={{ padding: '3px 10px', borderRadius: 4, fontSize: 12, background: t.color + '15', color: t.color, fontWeight: 500 }}>{t.name}</span>
                </td>
                <td style={tdStyle}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 16, height: 16, borderRadius: 3, background: t.color }} />
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{t.color}</span>
                  </div>
                </td>
                <td style={tdStyle}>{t.users}人</td>
                <td style={tdStyle}>
                  <a onClick={() => setDeletedTagIds(prev => { const next = new Set(prev); next.add(t.id); return next; })} style={{ color: deletedTagIds.has(t.id) ? '#00b42a' : 'var(--primary-color)', cursor: 'pointer', fontSize: 12, marginRight: 12 }}>编辑</a>
                  <a onClick={() => setDeletedTagIds(prev => { const next = new Set(prev); if (next.has(t.id)) next.delete(t.id); else next.add(t.id); return next; })} style={{ color: deletedTagIds.has(t.id) ? '#f53f3f' : 'var(--text-muted)', cursor: 'pointer', fontSize: 12 }}>{deletedTagIds.has(t.id) ? '已删除' : '删除'}</a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showNewTag && (
        <div onClick={() => setShowNewTag(false)} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'white', borderRadius: 12, width: 400, padding: 28,
            boxShadow: '0 8px 40px rgba(0,0,0,0.12)'
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>新建标签</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: '标签名称', type: 'text', placeholder: '输入标签名称' },
                { label: '标签颜色', type: 'text', placeholder: '例如：#3370ff' },
                { label: '描述', type: 'textarea', placeholder: '标签说明' },
              ].map(f => (
                <div key={f.label} style={{ display: 'flex', alignItems: f.type === 'textarea' ? 'flex-start' : 'center', gap: 12 }}>
                  <span style={{ width: 72, fontSize: 13, color: 'var(--text-muted)', flexShrink: 0, paddingTop: f.type === 'textarea' ? 8 : 0 }}>{f.label}</span>
                  {f.type === 'textarea' ? (
                    <textarea rows={2} placeholder={f.placeholder} value={tagForm[f.label] || ''} onChange={e => setTagForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, resize: 'vertical' }} />
                  ) : (
                    <input type="text" placeholder={f.placeholder} value={tagForm[f.label] || ''} onChange={e => setTagForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
                  )}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
              <button onClick={() => { setTagForm({}); setShowNewTag(false); }} style={{ padding: '8px 20px', border: '1px solid var(--border-color)', borderRadius: 6, background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)' }}>取消</button>
              <button onClick={() => { setTagForm({}); setShowNewTag(false); }} style={{ padding: '8px 20px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer' }}>创建</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function RewardTab() {
  const [showReward, setShowReward] = useState(false);
  const [rewardSearch, setRewardSearch] = useState('');
  const [rewardForm, setRewardForm] = useState<Record<string, string>>({});
  const filteredRewards = rewardData.filter(r =>
    !rewardSearch || r.from.toLowerCase().includes(rewardSearch.toLowerCase()) || r.to.toLowerCase().includes(rewardSearch.toLowerCase()) || r.reason.toLowerCase().includes(rewardSearch.toLowerCase())
  );
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 16 }}>
        {[
          { label: '累计打赏金额', value: '¥1,268', color: '#3370ff' },
          { label: '本月打赏', value: '¥268', color: '#00b42a' },
          { label: '打赏次数', value: '45', color: '#ff7d00' },
          { label: '参与人数', value: '38', color: '#722ed1' },
        ].map(s => (
          <div key={s.label} style={{ background: 'white', borderRadius: 8, padding: 16 }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>{s.label}</div>
            <div style={{ fontSize: 24, fontWeight: 700, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, gap: 12 }}>
        <input placeholder="搜索打赏记录" value={rewardSearch} onChange={e => setRewardSearch(e.target.value)} style={{
          padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, width: 200
        }} />
        <button onClick={() => setShowReward(true)} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>+ 打赏同事</button>
      </div>

      <div style={{ background: 'white', borderRadius: 8 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', background: '#fafbfc' }}>
              <th style={thStyle}>打赏人</th><th style={thStyle}>被打赏人</th><th style={thStyle}>金额</th><th style={thStyle}>原因</th><th style={thStyle}>时间</th>
            </tr>
          </thead>
          <tbody>
            {filteredRewards.length === 0 ? (
              <tr><td colSpan={5} style={{ padding: '40px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>暂无匹配记录</td></tr>
            ) : (
              filteredRewards.map(r => (
                <tr key={r.id} style={{ borderBottom: '1px solid #f5f6f7' }}>
                  <td style={tdStyle}>{r.from}</td>
                  <td style={{ ...tdStyle, fontWeight: 500 }}>{r.to}</td>
                  <td style={{ ...tdStyle, color: '#ff7d00', fontWeight: 600 }}>¥{r.amount}</td>
                  <td style={{ ...tdStyle, color: 'var(--text-secondary)', fontSize: 12 }}>{r.reason}</td>
                  <td style={{ ...tdStyle, color: 'var(--text-muted)', fontSize: 12 }}>{r.time}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <div style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'right' }}>共 {filteredRewards.length} 条记录</div>
      </div>

      {showReward && (
        <div onClick={() => setShowReward(false)} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'white', borderRadius: 12, width: 440, padding: 28,
            boxShadow: '0 8px 40px rgba(0,0,0,0.12)'
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>打赏同事</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: '被打赏人', type: 'text', placeholder: '请选择同事' },
                { label: '金额', type: 'text', placeholder: '输入打赏金额（元）' },
                { label: '打赏原因', type: 'textarea', placeholder: '说说为什么打赏...' },
              ].map(f => (
                <div key={f.label} style={{ display: 'flex', alignItems: f.type === 'textarea' ? 'flex-start' : 'center', gap: 12 }}>
                  <span style={{ width: 80, fontSize: 13, color: 'var(--text-muted)', flexShrink: 0, paddingTop: f.type === 'textarea' ? 8 : 0 }}>{f.label}</span>
                  {f.type === 'textarea' ? (
                    <textarea rows={3} placeholder={f.placeholder} value={rewardForm[f.label] || ''} onChange={e => setRewardForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, resize: 'vertical' }} />
                  ) : (
                    <input type="text" placeholder={f.placeholder} value={rewardForm[f.label] || ''} onChange={e => setRewardForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
                  )}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
              <button onClick={() => { setRewardForm({}); setShowReward(false); }} style={{ padding: '8px 20px', border: '1px solid var(--border-color)', borderRadius: 6, background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)' }}>取消</button>
              <button onClick={() => { setRewardForm({}); setShowReward(false); }} style={{ padding: '8px 20px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer' }}>确认打赏</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const thStyle: React.CSSProperties = { padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 };
const tdStyle: React.CSSProperties = { padding: '12px 16px', fontSize: 13 };
