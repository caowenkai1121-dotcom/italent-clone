import { useState } from 'react';

const signList = [
  { id: '1', title: '劳动合同（2026年度）', status: '待签署', date: '2026-05-08', type: '合同', deadline: '2026-05-15' },
  { id: '2', title: '保密协议', status: '已完成', date: '2026-04-15', type: '协议', deadline: '-' },
  { id: '3', title: '竞业限制协议', status: '已完成', date: '2026-03-20', type: '协议', deadline: '-' },
  { id: '4', title: '薪资调整确认书', status: '已完成', date: '2026-03-01', type: '确认书', deadline: '-' },
  { id: '5', title: '绩效考核确认书（Q1）', status: '待签署', date: '2026-04-10', type: '确认书', deadline: '2026-05-20' },
  { id: '6', title: '知识产权归属协议', status: '已完成', date: '2026-02-15', type: '协议', deadline: '-' },
  { id: '7', title: '员工手册确认书', status: '已过期', date: '2026-01-10', type: '确认书', deadline: '2026-01-25' },
];

const tabs = ['全部', '待签署', '已完成', '已过期'];

export default function SignPage() {
  const [activeTab, setActiveTab] = useState('全部');
  const [signSearch, setSignSearch] = useState('');
  const [signingItem, setSigningItem] = useState<typeof signList[0] | null>(null);
  const filtered = (activeTab === '全部' ? signList : signList.filter(s => s.status === activeTab))
    .filter(s => !signSearch || s.title.toLowerCase().includes(signSearch.toLowerCase()));

  return (
    <div style={{ height: '100%', maxWidth: 1100, margin: '0 auto' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
        {[
          { label: '待签署', value: signList.filter(s => s.status === '待签署').length, color: '#ff7d00', bg: '#fff7e6' },
          { label: '已完成', value: signList.filter(s => s.status === '已完成').length, color: '#00b42a', bg: '#f0fff4' },
          { label: '已过期', value: signList.filter(s => s.status === '已过期').length, color: '#f53f3f', bg: '#fff2f0' },
          { label: '总计', value: signList.length, color: '#3370ff', bg: '#f0f4ff' },
        ].map(s => (
          <div key={s.label} style={{ background: 'white', borderRadius: 8, padding: 14, border: '1px solid var(--border-color)', textAlign: 'center' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontSize: 24, fontWeight: 700, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div style={{ background: 'white', borderRadius: 8 }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600 }}>我的签署</h3>
            <input placeholder="搜索文件" value={signSearch} onChange={e => setSignSearch(e.target.value)} style={{
              padding: '5px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, width: 180
            }} />
          </div>
          <div style={{ display: 'flex', gap: 0 }}>
            {tabs.map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)} style={{
                padding: '8px 18px', background: 'none', border: 'none', fontSize: 13,
                color: activeTab === tab ? 'var(--primary-color)' : 'var(--text-secondary)',
                fontWeight: activeTab === tab ? 500 : 400, cursor: 'pointer',
                borderBottom: activeTab === tab ? '2px solid var(--primary-color)' : '2px solid transparent'
              }}>{tab}</button>
            ))}
          </div>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', background: '#fafbfc' }}>
              <th style={thStyle}>文件名称</th>
              <th style={thStyle}>类型</th>
              <th style={thStyle}>状态</th>
              <th style={thStyle}>签署日期</th>
              <th style={thStyle}>截止日期</th>
              <th style={thStyle}>操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(item => (
              <tr key={item.id} style={{ borderBottom: '1px solid #f5f6f7' }}>
                <td style={{ ...tdStyle, fontWeight: 500 }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="#3370ff" style={{ verticalAlign: 'middle', marginRight: 8 }}>
                    <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/>
                  </svg>
                  {item.title}
                </td>
                <td style={{ ...tdStyle, color: 'var(--text-secondary)' }}>{item.type}</td>
                <td style={tdStyle}>
                  <span style={{
                    padding: '2px 8px', borderRadius: 10, fontSize: 12,
                    background: item.status === '待签署' ? '#fff7e6' : item.status === '已完成' ? '#f0fff4' : '#fff2f0',
                    color: item.status === '待签署' ? '#ff7d00' : item.status === '已完成' ? '#00b42a' : '#f53f3f'
                  }}>{item.status}</span>
                </td>
                <td style={{ ...tdStyle, color: 'var(--text-muted)', fontSize: 12 }}>{item.date}</td>
                <td style={{ ...tdStyle, color: 'var(--text-muted)', fontSize: 12 }}>{item.deadline}</td>
                <td style={tdStyle}>
                  <button onClick={() => item.status === '待签署' ? setSigningItem(item) : null} style={{
                    padding: '5px 14px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12,
                    cursor: 'pointer', background: 'white',
                    color: item.status === '待签署' ? 'var(--primary-color)' : 'var(--text-secondary)'
                  }}>
                    {item.status === '待签署' ? '立即签署' : item.status === '已过期' ? '查看' : '查看'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ padding: '12px 20px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'right' }}>
          共 {filtered.length} 条记录
        </div>
      </div>

      {signingItem && (
        <div onClick={() => setSigningItem(null)} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'white', borderRadius: 12, width: 520, padding: 32,
            boxShadow: '0 8px 40px rgba(0,0,0,0.12)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="#3370ff">
                  <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/>
                </svg>
                <div>
                  <h3 style={{ fontSize: 16, fontWeight: 600 }}>{signingItem.title}</h3>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{signingItem.type} · 截止 {signingItem.deadline}</span>
                </div>
              </div>
              <button onClick={() => setSigningItem(null)} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: 'var(--text-muted)', padding: 4, lineHeight: 1 }}>×</button>
            </div>
            <div style={{ border: '1px dashed var(--border-color)', borderRadius: 8, padding: 32, marginBottom: 20, textAlign: 'center', background: '#fafbfc' }}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="#c9cdd4">
                <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
              </svg>
              <p style={{ marginTop: 12, fontSize: 13, color: 'var(--text-muted)' }}>请在下方签名区域进行电子签名</p>
              <div style={{ marginTop: 16, height: 80, border: '1px solid var(--border-color)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#c9cdd4', fontSize: 13 }}>手写签名区域</div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button onClick={() => setSigningItem(null)} style={{ padding: '8px 22px', border: '1px solid var(--border-color)', borderRadius: 6, background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)' }}>取消</button>
              <button onClick={() => setSigningItem(null)} style={{ padding: '8px 22px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer' }}>确认签署</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const thStyle: React.CSSProperties = { padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 };
const tdStyle: React.CSSProperties = { padding: '12px 16px', fontSize: 13 };
