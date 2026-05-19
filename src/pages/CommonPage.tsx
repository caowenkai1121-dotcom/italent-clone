import { useState, useEffect } from 'react';
import { authApi, leavePolicyApi, orgApi, request } from '../api/client';
import PageIcon from '../components/shared/PageIcons';
import PageToolbar from '../components/PageToolbar';

const tabs = [
  { key: '/common/transfer', label: '我要调动', icon: '🔄', desc: '提交岗位/部门调动申请' },
  { key: '/common/vacation', label: '我要休假', icon: '🏖', desc: '提交年假/事假/病假申请' },
  { key: '/common/travel', label: '我要出差', icon: '✈️', desc: '提交出差申请及差旅报销' },
  { key: '/common/out', label: '我要公出', icon: '🚶', desc: '提交外出办事申请' },
];

export default function CommonPage({ currentPath = '/common', onNavigate }: { currentPath?: string; onNavigate?: (path: string) => void }) {
  const active = tabs.find(t => t.key === currentPath) || tabs[0];
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => { setToastMsg(msg); setTimeout(() => setToastMsg(null), 2000); };
  const [currentUser, setCurrentUser] = useState('');
  const [currentEmployeeId, setCurrentEmployeeId] = useState<number | null>(null);
  const [leaveTypes, setLeaveTypes] = useState<string[]>([]);
  const [deptOptions, setDeptOptions] = useState<string[]>([]);

  useEffect(() => {
    authApi.me().then(user => {
      setCurrentUser(user.realName || user.nickname || '');
      setCurrentEmployeeId(user.id || null);
    }).catch(() => {});
    leavePolicyApi.list().then(res => {
      setLeaveTypes((res.data || []).map((p: any) => p.leaveType));
    }).catch(() => {});
    orgApi.departments().then(depts => {
      setDeptOptions((Array.isArray(depts) ? depts : []).map((d: any) => d.name).filter(Boolean));
    }).catch(() => {});
  }, []);

  const fields: { label: string; value: string; type: string; options?: string[] }[] = (() => {
    const depts = deptOptions;
    const lTypes = leaveTypes;
    if (currentPath === '/common/transfer') return [
      { label: '申请人', value: currentUser, type: 'text' },
      { label: '现部门', value: '', type: 'text' },
      { label: '目标部门', value: '', type: 'select', options: depts },
      { label: '目标岗位', value: '', type: 'text' },
      { label: '调动原因', value: '', type: 'textarea' },
      { label: '期望日期', value: '', type: 'date' },
    ];
    if (currentPath === '/common/vacation') return [
      { label: '申请人', value: currentUser, type: 'text' },
      { label: '请假类型', value: '', type: 'select', options: lTypes },
      { label: '开始时间', value: '', type: 'date' },
      { label: '结束时间', value: '', type: 'date' },
      { label: '请假天数', value: '', type: 'text' },
      { label: '请假原因', value: '', type: 'textarea' },
    ];
    if (currentPath === '/common/travel') return [
      { label: '申请人', value: currentUser, type: 'text' },
      { label: '出差地点', value: '', type: 'text' },
      { label: '开始时间', value: '', type: 'date' },
      { label: '结束时间', value: '', type: 'date' },
      { label: '出差事由', value: '', type: 'textarea' },
      { label: '预算金额', value: '', type: 'text' },
    ];
    return [
      { label: '申请人', value: currentUser, type: 'text' },
      { label: '外出地点', value: '', type: 'text' },
      { label: '外出时间', value: '', type: 'date' },
      { label: '预计返回', value: '', type: 'date' },
      { label: '外出事由', value: '', type: 'textarea' },
    ];
  })();

  const [formData, setFormData] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    fields.forEach(f => { init[f.label] = f.value || ''; });
    return init;
  });

  const handleSubmit = async () => {
    setSubmitting(true);
    setSubmitError('');
    try {
      if (!currentEmployeeId) { setSubmitError('无法获取当前用户信息'); setSubmitting(false); return; }

      if (currentPath === '/common/vacation') {
        const leaveType = formData['请假类型'] || '事假';
        const startDate = formData['开始时间'];
        const endDate = formData['结束时间'];
        const reason = formData['请假原因'] || '';
        const days = parseFloat(formData['请假天数']) || 1;
        if (!startDate || !endDate) { setSubmitError('请选择请假日期'); setSubmitting(false); return; }
        await request('/leaves', {
          method: 'POST',
          body: JSON.stringify({ employeeId: currentEmployeeId, leaveType, startDate, endDate, days, reason, status: '待审批' }),
        });
      } else if (currentPath === '/common/transfer') {
        const toDept = formData['目标部门'];
        const toPosition = formData['目标岗位'];
        const transferDate = formData['期望日期'];
        const reason = formData['调动原因'] || '';
        if (!toDept) { setSubmitError('请选择目标部门'); setSubmitting(false); return; }
        await request('/transfer-records', {
          method: 'POST',
          body: JSON.stringify({ employeeId: currentEmployeeId, type: '调动', fromDept: formData['现部门'] || '', toDept, fromPosition: '', toPosition: toPosition || '', transferDate: transferDate || '', reason, employeeName: currentUser }),
        });
      } else if (currentPath === '/common/travel') {
        const location = formData['出差地点'];
        const startDate = formData['开始时间'];
        const endDate = formData['结束时间'];
        if (!location) { setSubmitError('请输入出差地点'); setSubmitting(false); return; }
        await request('/applications', {
          method: 'POST',
          body: JSON.stringify({ employeeId: currentEmployeeId, applicationType: '出差', subType: '国内出差', startDate, endDate, reason: `出差地点: ${location}\n出差事由: ${formData['出差事由'] || ''}\n预算: ${formData['预算金额'] || ''}`, status: '待审批' }),
        });
      } else if (currentPath === '/common/out') {
        const location = formData['外出地点'];
        const startDate = formData['外出时间'];
        const endDate = formData['预计返回'];
        if (!location) { setSubmitError('请输入外出地点'); setSubmitting(false); return; }
        await request('/applications', {
          method: 'POST',
          body: JSON.stringify({ employeeId: currentEmployeeId, applicationType: '公出', subType: '外出办事', startDate, endDate, reason: `外出地点: ${location}\n外出事由: ${formData['外出事由'] || ''}`, status: '待审批' }),
        });
      }
      setSubmitted(true);
    } catch {
      setSubmitError('提交失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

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
          <button onClick={() => { setSubmitted(false); setFormData({}); }} style={{
            padding: '8px 28px', background: 'var(--primary-color)', color: 'white',
            border: 'none', borderRadius: 4, fontSize: 14, cursor: 'pointer'
          }}>返回</button>
        </div>
      </div>
    );
  }

  const handleExportCsv = () => {
    const csv = '申请类型,申请人,状态,日期\n';
    const b = new Blob(['﻿' + csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = 'common.csv';
    a.click();
  };

  return (
    <div style={{ height: '100%', maxWidth: 800, margin: '0 auto' }}>
      {toastMsg && <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 10001, padding: '10px 20px', borderRadius: 4, color: '#fff', background: 'var(--primary-color)', boxShadow: '0 2px 8px rgba(0,0,0,.15)', fontSize: 13 }}>{toastMsg}</div>}
      <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>常用功能</h3>

      <div style={{ marginBottom: 16 }}>
        <PageToolbar showFilter={false} onExport={handleExportCsv} />
      </div>

      <div style={{ display: 'flex', gap: 0, marginBottom: 16, background: 'white', borderRadius: '8px 8px 0 0', borderBottom: '1px solid var(--border-color)' }}>
        {tabs.map(tab => (
          <button key={tab.key} onClick={() => onNavigate?.(tab.key)} style={{
            padding: '10px 18px', background: 'none', border: 'none', fontSize: 13,
            color: currentPath === tab.key ? 'var(--primary-color)' : 'var(--text-secondary)',
            fontWeight: currentPath === tab.key ? 500 : 400, cursor: 'pointer',
            borderBottom: currentPath === tab.key ? '2px solid var(--primary-color)' : '2px solid transparent',
            display: 'flex', alignItems: 'center', gap: 6
          }}><PageIcon name={tab.label} size={16} /> {tab.label}</button>
        ))}
      </div>

      <div style={{ background: 'white', borderRadius: 8, padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20, padding: '12px 16px', background: '#fafbfc', borderRadius: 6 }}>
          <PageIcon name={active.label} size={24} />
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

        <div style={{ marginTop: 24, display: 'flex', gap: 12, alignItems: 'center' }}>
          <button onClick={handleSubmit} disabled={submitting} style={{
            padding: '8px 28px', background: submitting ? '#94bfff' : 'var(--primary-color)', color: 'white',
            border: 'none', borderRadius: 4, fontSize: 14, cursor: submitting ? 'not-allowed' : 'pointer'
          }}>{submitting ? '提交中...' : '提交申请'}</button>
          <button onClick={() => onNavigate?.('/')} style={{
            padding: '8px 28px', background: 'white', color: 'var(--text-secondary)',
            border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 14, cursor: 'pointer'
          }}>取消</button>
          {submitError && <span style={{ fontSize: 12, color: 'var(--danger)' }}>{submitError}</span>}
        </div>
      </div>
    </div>
  );
}
