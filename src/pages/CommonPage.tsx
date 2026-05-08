import { useState } from 'react';

const tabs = [
  { key: '/common/transfer', label: '我要调动', icon: '🔄', desc: '提交岗位/部门调动申请' },
  { key: '/common/vacation', label: '我要休假', icon: '🏖', desc: '提交年假/事假/病假申请' },
  { key: '/common/travel', label: '我要出差', icon: '✈️', desc: '提交出差申请及差旅报销' },
  { key: '/common/out', label: '我要公出', icon: '🚶', desc: '提交外出办事申请' },
];

const transferFields = [
  { label: '申请人', value: 'admin', type: 'text' },
  { label: '现部门', value: '技术部', type: 'text' },
  { label: '目标部门', value: '', type: 'select', options: ['产品部', '设计部', '市场部', '运营部'] },
  { label: '目标岗位', value: '', type: 'text' },
  { label: '调动原因', value: '', type: 'textarea' },
  { label: '期望日期', value: '', type: 'date' },
];

const vacationFields = [
  { label: '申请人', value: 'admin', type: 'text' },
  { label: '请假类型', value: '', type: 'select', options: ['年假', '事假', '病假', '婚假', '产假', '陪产假', '丧假'] },
  { label: '开始时间', value: '', type: 'date' },
  { label: '结束时间', value: '', type: 'date' },
  { label: '请假天数', value: '', type: 'text' },
  { label: '请假原因', value: '', type: 'textarea' },
];

const travelFields = [
  { label: '申请人', value: 'admin', type: 'text' },
  { label: '出差地点', value: '', type: 'text' },
  { label: '开始时间', value: '', type: 'date' },
  { label: '结束时间', value: '', type: 'date' },
  { label: '出差事由', value: '', type: 'textarea' },
  { label: '预算金额', value: '', type: 'text' },
];

const outFields = [
  { label: '申请人', value: 'admin', type: 'text' },
  { label: '外出地点', value: '', type: 'text' },
  { label: '外出时间', value: '', type: 'date' },
  { label: '预计返回', value: '', type: 'date' },
  { label: '外出事由', value: '', type: 'textarea' },
];

const fieldConfigs: Record<string, { label: string; value: string; type: string; options?: string[] }[]> = {
  '/common/transfer': transferFields,
  '/common/vacation': vacationFields,
  '/common/travel': travelFields,
  '/common/out': outFields,
};

export default function CommonPage({ currentPath = '/common', onNavigate }: { currentPath?: string; onNavigate?: (path: string) => void }) {
  const active = tabs.find(t => t.key === currentPath) || tabs[0];
  const fields = fieldConfigs[currentPath] || transferFields;
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    fields.forEach(f => { init[f.label] = f.value || ''; });
    return init;
  });

  if (submitted) {
    return (
      <div style={{ height: '100%', maxWidth: 800, margin: '0 auto' }}>
        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>常用功能</h3>
        <div style={{ background: 'white', borderRadius: 8, padding: '60px 24px', textAlign: 'center' }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#f0fff4', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="#00b42a"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
          </div>
          <h4 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>申请已提交</h4>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 24 }}>你的{active.label}申请已成功提交，请等待审批。</p>
          <button onClick={() => setSubmitted(false)} style={{
            padding: '8px 28px', background: 'var(--primary-color)', color: 'white',
            border: 'none', borderRadius: 4, fontSize: 14, cursor: 'pointer'
          }}>返回</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ height: '100%', maxWidth: 800, margin: '0 auto' }}>
      <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>常用功能</h3>

      <div style={{ display: 'flex', gap: 0, marginBottom: 16, background: 'white', borderRadius: '8px 8px 0 0', borderBottom: '1px solid var(--border-color)' }}>
        {tabs.map(tab => (
          <button key={tab.key} onClick={() => onNavigate?.(tab.key)} style={{
            padding: '10px 18px', background: 'none', border: 'none', fontSize: 13,
            color: currentPath === tab.key ? 'var(--primary-color)' : 'var(--text-secondary)',
            fontWeight: currentPath === tab.key ? 500 : 400, cursor: 'pointer',
            borderBottom: currentPath === tab.key ? '2px solid var(--primary-color)' : '2px solid transparent',
            display: 'flex', alignItems: 'center', gap: 6
          }}>{tab.icon} {tab.label}</button>
        ))}
      </div>

      <div style={{ background: 'white', borderRadius: 8, padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20, padding: '12px 16px', background: '#fafbfc', borderRadius: 6 }}>
          <span style={{ fontSize: 24 }}>{active.icon}</span>
          <div>
            <div style={{ fontSize: 15, fontWeight: 600 }}>{active.label}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{active.desc}</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '14px 0', fontSize: 13, maxWidth: 500 }}>
          {fields.map(f => (
            <div key={f.label} style={{ display: 'contents' }}>
              <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>{f.label}</span>
              {f.type === 'select' ? (
                <select value={formData[f.label] || ''} onChange={e => setFormData(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
                  <option value="">请选择</option>
                  {f.options?.map(o => <option key={o}>{o}</option>)}
                </select>
              ) : f.type === 'textarea' ? (
                <textarea rows={3} placeholder="请输入" value={formData[f.label] || ''} onChange={e => setFormData(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, resize: 'vertical' }} />
              ) : f.type === 'date' ? (
                <input type="date" value={formData[f.label] || ''} onChange={e => setFormData(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
              ) : (
                <input readOnly={!!f.value} value={f.value || formData[f.label] || ''} onChange={e => setFormData(prev => ({ ...prev, [f.label]: e.target.value }))} placeholder="请输入" style={{
                  padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13,
                  background: f.value ? '#fafbfc' : 'white', color: f.value ? 'var(--text-secondary)' : undefined
                }} />
              )}
            </div>
          ))}
        </div>

        <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
          <button onClick={() => setSubmitted(true)} style={{
            padding: '8px 28px', background: 'var(--primary-color)', color: 'white',
            border: 'none', borderRadius: 4, fontSize: 14, cursor: 'pointer'
          }}>提交申请</button>
          <button onClick={() => onNavigate?.('/')} style={{
            padding: '8px 28px', background: 'white', color: 'var(--text-secondary)',
            border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 14, cursor: 'pointer'
          }}>取消</button>
        </div>
      </div>
    </div>
  );
}
