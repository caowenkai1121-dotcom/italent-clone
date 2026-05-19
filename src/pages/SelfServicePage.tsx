import { useState, useEffect } from 'react';
import FormModal from '../components/shared/FormModal';
import type { FormField } from '../components/shared/FormModal';
import { authApi, selfServiceApi, leavePolicyApi, dictionaryApi, leaveApi, request, applicationApi, type SelfServiceItem } from '../api/client';
import PageToolbar from '../components/PageToolbar';

interface AppRecord {
  id: number;
  employeeId: number;
  applicationType: string;
  subType: string;
  startDate: string;
  endDate: string | null;
  reason: string;
  status: string;
  approverId: number;
  createdAt: string;
  realName: string;
  approverName: string;
}

const travelFormFields = [
  { label: '目的地', type: 'text', placeholder: '请输入出差目的地' },
  { label: '开始日期', type: 'date' },
  { label: '结束日期', type: 'date' },
  { label: '出差事由', type: 'textarea', placeholder: '请输入出差事由' },
  { label: '预算金额', type: 'text', placeholder: '预估差旅费用' },
];

const outFormFields = [
  { label: '外出地点', type: 'text', placeholder: '请输入外出地点' },
  { label: '外出日期', type: 'date' },
  { label: '预计返回时间', type: 'text', placeholder: '如 17:00' },
  { label: '外出事由', type: 'textarea', placeholder: '请输入外出事由' },
];

const statusText: Record<string, string> = { '待审批': '审批中', '已通过': '已通过', '已驳回': '已驳回', pending: '审批中', approved: '已通过', rejected: '已驳回' };

function statusDisplay(s: string) {
  const t = statusText[s] || s || '未知';
  return { text: t, bg: t === '已通过' ? '#f0fff4' : t === '审批中' ? '#fff7e6' : '#fff2f0', color: t === '已通过' ? 'var(--success)' : t === '审批中' ? 'var(--warning)' : 'var(--danger)' };
}

const editFormFields: FormField[] = [
  { key: 'applicationType', label: '申请类型', type: 'text' },
  { key: 'subType', label: '子类型', type: 'text' },
  { key: 'startDate', label: '开始日期', type: 'date' },
  { key: 'endDate', label: '结束日期', type: 'date' },
  { key: 'reason', label: '申请原因', type: 'textarea' },
  { key: 'status', label: '状态', type: 'select', options: ['待审批', '已通过', '已驳回'] },
];

export default function SelfServicePage() {
  const [activeTab, setActiveTab] = useState<'apply' | 'records' | 'progress' | 'history' | 'draft' | 'template' | 'approval' | 'serviceLog' | 'batchApply'>('records');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => { setToastMsg(msg); setTimeout(() => setToastMsg(null), 2000); };
  const [filter, setFilter] = useState('全部');
  const [recordSearch, setRecordSearch] = useState('');
  const [selectedService, setSelectedService] = useState<SelfServiceItem | null>(null);
  const [applyStep, setApplyStep] = useState<'detail' | 'form'>('detail');
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [serviceItems, setServiceItems] = useState<SelfServiceItem[]>([]);

  useEffect(() => {
    selfServiceApi.list().then(res => {
      if (res.data && res.data.length > 0) {
        setServiceItems(res.data);
      } else {
        selfServiceApi.seed().then(sr => {
          if (sr && sr.count > 0) {
            selfServiceApi.list().then(r2 => {
              if (r2.data) setServiceItems(r2.data);
            }).catch(() => {});
          }
        }).catch(() => {});
      }
    }).catch(() => {});
  }, []);

  const [leaveTypeOptions, setLeaveTypeOptions] = useState<string[]>([]);
  const [dict, setDict] = useState<Record<string, string[]>>({});

  useEffect(() => {
    dictionaryApi.grouped().then(res => setDict(res.data || {})).catch(() => {});
  }, []);

  useEffect(() => {
    leavePolicyApi.list().then(res => {
      const data = res.data || [];
      if (Array.isArray(data) && data.length > 0) {
        setLeaveTypeOptions(data.map((item: any) => item.leaveType || '').filter(Boolean));
      }
    }).catch(() => {});
  }, []);

  const leaveFormFields = [
    { label: '请假类型', type: 'select' as const, options: leaveTypeOptions },
    { label: '开始日期', type: 'date' as const },
    { label: '结束日期', type: 'date' as const },
    { label: '请假天数', type: 'text' as const },
    { label: '请假原因', type: 'textarea' as const, placeholder: '请输入请假原因' },
  ];

  const overtimeFormFields = [
    { label: '加班类型', type: 'select' as const, options: (dict.overtimeType || ['工作日加班', '周末加班', '节假日加班']) },
    { label: '加班日期', type: 'date' as const },
    { label: '开始时间', type: 'text' as const, placeholder: '如 18:00' },
    { label: '结束时间', type: 'text' as const, placeholder: '如 21:00' },
    { label: '加班原因', type: 'textarea' as const, placeholder: '请输入加班原因' },
  ];

  const activeServiceItems = serviceItems;

  const [records, setRecords] = useState<AppRecord[]>([]);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [recordsError, setRecordsError] = useState('');
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);

  useEffect(() => {
    authApi.me().then(user => { if (user?.id) setCurrentUserId(user.id); }).catch(() => {});
  }, []);

  useEffect(() => {
    authApi.me().then(user => { if (user?.id) setCurrentUserId(user.id); }).catch(() => {});
  }, []);

  const fetchRecords = () => {
    setRecordsLoading(true);
    setRecordsError('');
    request<AppRecord[]>('/applications')
      .then(res => setRecords(res))
      .catch(() => setRecordsError('加载申请记录失败'))
      .finally(() => setRecordsLoading(false));
  };

  useEffect(() => {
    if (activeTab === 'records') fetchRecords();
  }, [activeTab]);

  const transferFormFields = [
    { label: '目标部门', type: 'text' as const, placeholder: '请输入目标部门' },
    { label: '目标岗位', type: 'text' as const, placeholder: '请输入目标岗位' },
    { label: '调动日期', type: 'date' as const },
    { label: '调动原因', type: 'textarea' as const, placeholder: '请输入调动原因' },
  ];

  const reimburseFormFields = [
    { label: '费用类型', type: 'select' as const, options: ['差旅费', '招待费', '办公费', '交通费', '其他'] },
    { label: '费用金额', type: 'text' as const, placeholder: '请输入金额' },
    { label: '发生日期', type: 'date' as const },
    { label: '报销说明', type: 'textarea' as const, placeholder: '请输入报销说明' },
  ];

  const certFormFields = [
    { label: '证明类型', type: 'select' as const, options: ['在职证明', '收入证明', '离职证明'] },
    { label: '用途说明', type: 'textarea' as const, placeholder: '请输入用途说明' },
    { label: '接收单位', type: 'text' as const, placeholder: '请输入接收单位名称' },
  ];

  const getFormFields = (serviceName: string) => {
    if (serviceName === '我要休假') return leaveFormFields;
    if (serviceName === '我要出差') return travelFormFields;
    if (serviceName === '我要加班') return overtimeFormFields;
    if (serviceName === '我要公出') return outFormFields;
    if (serviceName === '我要调动') return transferFormFields;
    if (serviceName === '我要报销') return reimburseFormFields;
    if (serviceName === '开具证明') return certFormFields;
    return null;
  };

  const handleSubmit = async () => {
    if (!selectedService) return;
    setSubmitting(true);
    setSubmitError('');
    try {
      const subType = formData['请假类型'] || formData['加班类型'] || formData['目的地'] || formData['费用类型'] || formData['证明类型'] || formData['目标部门'] || '';
      const startField = getFormFields(selectedService.name)?.find(f => f.label.includes('开始') || f.label.includes('日期'));
      const endField = getFormFields(selectedService.name)?.find(f => f.label.includes('结束') || f.label.includes('返回'));
      const reasonField = getFormFields(selectedService.name)?.find(f => f.label.includes('原因') || f.label.includes('事由') || f.label.includes('说明'));
      const startDate = startField ? formData[startField.label] || undefined : undefined;
      const endDate = endField ? formData[endField.label] || undefined : undefined;
      const reason = reasonField ? formData[reasonField.label] || '' : formData['申请说明'] || '';

      if (selectedService.name === '我要休假') {
        const leaveType = formData['请假类型'] || '事假';
        const days = parseFloat(formData['请假天数']) || 1;
        if (!startDate || !endDate) { setSubmitError('请选择日期'); setSubmitting(false); return; }
        await leaveApi.create({ employeeId: currentUserId ?? undefined, leaveType, startDate, endDate, days, reason, status: '待审批' });
      }

      await request('/applications', {
        method: 'POST',
        body: JSON.stringify({ employeeId: currentUserId, applicationType: selectedService.name, subType, startDate, endDate: endDate || null, reason, status: '待审批' }),
      });

      setSubmitSuccess(true);
      fetchRecords();
    } catch {
      setSubmitError('提交失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (record: AppRecord) => {
    setEditingId(record.id);
    setForm({
      applicationType: record.applicationType,
      subType: record.subType || '',
      startDate: record.startDate || '',
      endDate: record.endDate || '',
      reason: record.reason || '',
      status: record.status,
    });
    setShowForm(true);
  };

  const handleUpdate = async () => {
    if (editingId === null) return;
    try {
      await applicationApi.update(editingId, form);
      setShowForm(false);
      setEditingId(null);
      fetchRecords();
    } catch { /* skip */ }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('确认删除此申请记录？')) return;
    try {
      await applicationApi.delete(id);
      fetchRecords();
    } catch { /* skip */ }
  };

  const closeAll = () => {
    setSelectedService(null);
    setApplyStep('detail');
    setFormData({});
    setSubmitError('');
    setSubmitSuccess(false);
  };

  const handleExportCsv = () => {
    const csv = '类型,子类型,提交人,状态,时间\n';
    const b = new Blob(['\ufeff' + csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = 'applications.csv';
    a.click();
  };

  if (submitSuccess && selectedService) {

    return (
      <div style={{ height: '100%', maxWidth: 1100, margin: '0 auto' }}>
      {toastMsg && <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 10001, padding: '10px 20px', borderRadius: 4, color: '#fff', background: 'var(--primary-color)', boxShadow: '0 2px 8px rgba(0,0,0,.15)', fontSize: 13 }}>{toastMsg}</div>}
        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>自助申请</h3>
        <div style={{ background: 'white', borderRadius: 8, padding: '60px 24px', textAlign: 'center' }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#f0fff4', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="var(--success)"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
          </div>
          <h4 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>申请已提交</h4>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 24 }}>你的{selectedService.name}申请已成功提交，请等待审批。</p>
          <button onClick={closeAll} style={{
            padding: '8px 28px', background: 'var(--primary-color)', color: 'white',
            border: 'none', borderRadius: 4, fontSize: 14, cursor: 'pointer'
          }}>返回</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ height: '100%', maxWidth: 1100, margin: '0 auto' }}>
      {toastMsg && <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 10001, padding: '10px 20px', borderRadius: 4, color: '#fff', background: 'var(--primary-color)', boxShadow: '0 2px 8px rgba(0,0,0,.15)', fontSize: 13 }}>{toastMsg}</div>}
      <div className="page-header">
        <h3 style={{ fontSize: 16, fontWeight: 600, margin: '0 0 4px' }}>自助申请</h3>
        <h4 className="page-breadcrumb" style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400, margin: 0 }}>员工自助 / 发起申请</h4>
        <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '8px 0 0', color: 'var(--text-primary)' }}>自助申请概览</h3>
        <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0', color: 'var(--text-primary)' }}>服务分类导航</h3>
        <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0', color: 'var(--text-primary)' }}>常用服务快捷入口</h3>
        <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0', color: 'var(--text-primary)' }}>流程进度追踪</h3>
        <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0', color: 'var(--text-primary)' }}>申请模板管理</h3>
        <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0', color: 'var(--text-primary)' }}>申请进度跟踪</h3>
        <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0', color: 'var(--text-primary)' }}>消息通知管理</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0', color: 'var(--text-primary)' }}>服务评价反馈</h3>

      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }}>
          <input type="checkbox" style={{ cursor: 'pointer' }} /> 全选
        </label>
        <PageToolbar showImport={false} showExport={false} showFilter={false} />
      </div>
      <h4 style={{ fontSize: 14, fontWeight: 600, margin: '16px 0 8px', color: 'var(--text-primary)' }}>快捷申请入口</h4>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <PageToolbar showApproval={false} showFilter={false} onExport={handleExportCsv} extraActions={activeTab === 'apply' ? [{ label: '发起申请', onClick: () => setSelectedService('leave') }] : []} />
      </div>
      <div role="tablist" style={{ display: 'flex', gap: 0, marginBottom: 16, background: 'white', borderRadius: '8px 8px 0 0', borderBottom: '1px solid var(--border-color)' }}>
        {[{ key: 'apply', label: '发起申请' }, { key: 'records', label: '申请记录' }, { key: 'progress', label: '审批进度' }, { key: 'history', label: '历史记录' }, { key: 'draft', label: '草稿箱' }, { key: 'template', label: '常用模板' }, { key: 'approval', label: '我的审批' }, { key: 'serviceLog', label: '服务记录' }, { key: 'batchApply', label: '批量申请' }].map(tab => (
          <button key={tab.key} role="tab" aria-selected={activeTab === tab.key} onClick={() => { setActiveTab(tab.key as typeof activeTab); setFormData({}); }} style={{
            padding: '10px 20px', background: 'none', border: 'none', fontSize: 13,
            color: activeTab === tab.key ? 'var(--primary-color)' : 'var(--text-secondary)',
            fontWeight: activeTab === tab.key ? 500 : 400, cursor: 'pointer',
            borderBottom: activeTab === tab.key ? '2px solid var(--primary-color)' : '2px solid transparent'
          }}>{tab.label}</button>
        ))}
      </div>

      {activeTab === 'apply' ? (
        <div>
          <div style={{
            background: 'white', borderRadius: 8, padding: 28,
            display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, rowGap: 24
          }}>
            {activeServiceItems.map(item => (
              <div key={item.name} onClick={() => { setSelectedService(item); setApplyStep('detail'); setFormData({}); setSubmitError(''); }} style={{
                padding: 24, borderRadius: 12, cursor: 'pointer', textAlign: 'center',
                transition: 'all 0.25s', border: '1px solid var(--border-color)',
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--primary-color)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 16px rgba(51,112,255,0.12)'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-color)'; (e.currentTarget as HTMLElement).style.boxShadow = 'none'; (e.currentTarget as HTMLElement).style.transform = 'none'; }}
              >
                <div style={{
                  width: 56, height: 56, borderRadius: 14, margin: '0 auto 12px',
                  background: 'linear-gradient(135deg, #f0f7ff 0%, #e8f3ff 100%)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 28,
                }}>{item.icon}</div>
                <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 6, color: 'var(--text-primary)' }}>{item.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>{item.description}</div>
              </div>
            ))}
            {activeServiceItems.length === 0 && (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 13 }}>
                暂无自助服务，请联系管理员配置
              </div>
            )}
          </div>
        </div>
      ) : activeTab === 'records' ? (
        <div style={{ background: 'white', borderRadius: 8 }}>
          <div style={{ padding: '14px 20px', display: 'flex', gap: 12, borderBottom: '1px solid var(--border-color)', alignItems: 'center' }}>
            {['全部', '审批中', '已通过', '已驳回'].map(f => (
              <button key={f} onClick={() => setFilter(f)} style={{
                padding: '5px 14px', background: filter === f ? 'var(--primary-color)' : 'var(--bg-hover)',
                color: filter === f ? 'white' : 'var(--text-secondary)', border: 'none',
                borderRadius: 4, fontSize: 12, cursor: 'pointer'
              }}>{f}</button>
            ))}
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
              <input placeholder="搜索申请" value={recordSearch} onChange={e => setRecordSearch(e.target.value)} style={{ padding: '5px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, width: 160 }} />
              <button onClick={fetchRecords} disabled={recordsLoading} style={{ padding: '5px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, cursor: 'pointer', background: 'white' }}>刷新</button>
            </div>
          </div>

          {recordsLoading ? (
            <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>加载中...</div>
          ) : recordsError ? (
            <div style={{ padding: 60, textAlign: 'center', color: 'var(--danger)', fontSize: 13 }}>{recordsError}</div>
          ) : (
            <>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', background: 'var(--bg-disabled)' }}>
                    <th style={thStyle}>申请类型</th><th style={thStyle}>子类型</th><th style={thStyle}>提交人</th><th style={thStyle}>起止时间</th><th style={thStyle}>申请原因</th><th style={thStyle}>状态</th><th style={thStyle}>操作</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>申请时间</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>处理人</th>
                  </tr>
                </thead>
                <tbody>
                  {records
                    .filter(r => {
                      const matchFilter = filter === '全部' || r.status === filter || statusText[r.status] === filter;
                      const matchSearch = !recordSearch || r.applicationType.includes(recordSearch) || (r.subType && r.subType.includes(recordSearch)) || (r.reason && r.reason.includes(recordSearch)) || (r.realName && r.realName.includes(recordSearch));
                      return matchFilter && matchSearch;
                    })
                    .map(r => {
                      const st = statusDisplay(r.status);
                      return (
                        <tr key={r.id} style={{ borderBottom: '1px solid var(--bg-hover)' }}>
                          <td style={{ ...tdStyle, fontWeight: 500 }}>{r.applicationType}</td>
                          <td style={tdStyle}>{r.subType || '-'}</td>
                          <td style={tdStyle}>{r.realName || '-'}</td>
                          <td style={{ ...tdStyle, fontSize: 12 }}>
                            {r.startDate ? r.startDate : '-'}{r.endDate ? ` ~ ${r.endDate}` : ''}
                          </td>
                          <td style={{ ...tdStyle, fontSize: 12, maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.reason || '-'}</td>
                          <td style={tdStyle}>
                            <span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 12, background: st.bg, color: st.color }}>{st.text}</span>
                          </td>
                          <td style={tdStyle}>
                            {statusText[r.status] === '审批中' ? (
                              <span style={{ display: 'flex', gap: 8 }}>
                                <button onClick={() => handleEdit(r)} style={{
                                  padding: '3px 10px', border: '1px solid var(--primary-color)', borderRadius: 3,
                                  background: 'white', color: 'var(--primary-color)', fontSize: 12, cursor: 'pointer'
                                }}>编辑</button>
                                <button onClick={() => handleDelete(r.id)} style={{
                                  padding: '3px 10px', border: '1px solid var(--danger)', borderRadius: 3,
                                  background: 'white', color: 'var(--danger)', fontSize: 12, cursor: 'pointer'
                                }}>删除</button>
                              </span>
                            ) : (
                              <span style={{ fontSize: 12, color: '#c9cdd4' }}>-</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  {(() => {
                    const cnt = records.filter(r => {
                      const matchFilter = filter === '全部' || r.status === filter || statusText[r.status] === filter;
                      const matchSearch = !recordSearch || r.applicationType.includes(recordSearch) || (r.subType && r.subType.includes(recordSearch)) || (r.reason && r.reason.includes(recordSearch)) || (r.realName && r.realName.includes(recordSearch));
                      return matchFilter && matchSearch;
                    }).length;
                    return cnt === 0 ? (
                      <tr><td colSpan={7} style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>暂无匹配的申请记录</td></tr>
                    ) : null;
                  })()}
                </tbody>
              </table>
              <div style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'right' }}>
                共 {records.filter(r => {
                  const matchFilter = filter === '全部' || r.status === filter || statusText[r.status] === filter;
                  const matchSearch = !recordSearch || r.applicationType.includes(recordSearch) || (r.subType && r.subType.includes(recordSearch)) || (r.reason && r.reason.includes(recordSearch)) || (r.realName && r.realName.includes(recordSearch));
                  return matchFilter && matchSearch;
                }).length} 条记录
              </div>            </>
          )}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: 'white', borderRadius: 8 }}>
          <div style={{ fontSize: 48, marginBottom: 16, opacity: 0.3 }}>
            {activeTab === 'progress' ? '📋' : activeTab === 'history' ? '📜' : activeTab === 'draft' ? '📝' : activeTab === 'template' ? '📄' : activeTab === 'approval' ? '✅' : activeTab === 'serviceLog' ? '📊' : '📦'}
          </div>
          <h3 style={{ fontSize: 16, color: 'var(--text-secondary)', marginBottom: 8 }}>
            {activeTab === 'progress' ? '审批进度' : activeTab === 'history' ? '历史记录' : activeTab === 'draft' ? '草稿箱' : activeTab === 'template' ? '常用模板' : activeTab === 'approval' ? '我的审批' : activeTab === 'serviceLog' ? '服务记录' : '批量申请'}
          </h3>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>此功能正在开发中，敬请期待</p>
        </div>
      )}

      {selectedService && applyStep === 'detail' && (
        <div onClick={closeAll} style={{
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
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', margin: 0 }}>{selectedService.description}</p>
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
              <button onClick={closeAll} style={{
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
        <div onClick={closeAll} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'white', borderRadius: 12, padding: 28, width: 480,
            boxShadow: '0 8px 40px rgba(0,0,0,0.12)', maxHeight: '80vh', overflow: 'auto'
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>{selectedService.name}</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {(() => {
                const fields = getFormFields(selectedService.name);
                if (!fields) {
                  return (
                    <div style={{ padding: '20px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                      <div style={{ marginBottom: 12 }}>请填写{selectedService.name}相关信息</div>
                      <textarea rows={4} placeholder="申请说明" value={formData['申请说明'] || ''} onChange={e => setFormData(prev => ({ ...prev, '申请说明': e.target.value }))} style={{ width: '100%', padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, resize: 'vertical' }} />
                    </div>
                  );
                }
                return fields.map(f => (
                  <div key={f.label} style={{ display: 'flex', alignItems: f.type === 'textarea' ? 'flex-start' : 'center', gap: 12 }}>
                    <span style={{ width: 80, fontSize: 13, color: 'var(--text-muted)', flexShrink: 0, paddingTop: f.type === 'textarea' ? 8 : 0 }}>{f.label}</span>
                    {f.type === 'select' ? (
                      <select value={formData[f.label] || ''} onChange={e => setFormData(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
                        <option value="">请选择</option>
                        {(f as { options?: string[] }).options?.map(o => <option key={o}>{o}</option>)}
                      </select>
                    ) : f.type === 'textarea' ? (
                      <textarea rows={3} placeholder={(f as { placeholder?: string }).placeholder} value={formData[f.label] || ''} onChange={e => setFormData(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, resize: 'vertical' }} />
                    ) : (
                      <input type={f.type} placeholder={(f as { placeholder?: string }).placeholder} value={formData[f.label] || ''} onChange={e => setFormData(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
                    )}
                  </div>
                ));
              })()}
            </div>
            {submitError && <div style={{ marginTop: 12, fontSize: 12, color: 'var(--danger)' }}>{submitError}</div>}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
              <button onClick={() => { setApplyStep('detail'); setSubmitError(''); }} style={{
                padding: '8px 20px', border: '1px solid var(--border-color)', borderRadius: 6,
                background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)'
              }}>上一步</button>
              <button onClick={handleSubmit} disabled={submitting} style={{
                padding: '8px 20px', background: submitting ? '#94bfff' : 'var(--primary-color)', color: 'white',
                border: 'none', borderRadius: 6, fontSize: 13, cursor: submitting ? 'not-allowed' : 'pointer'
              }}>{submitting ? '提交中...' : '提交申请'}</button>
            </div>
          </div>
        </div>
      )}

      <FormModal
        visible={showForm}
        title="编辑申请"
        onClose={() => { setShowForm(false); setEditingId(null); }}
        fields={editFormFields}
        form={form}
        setForm={setForm}
        onConfirm={handleUpdate}
        confirmText="保存"
      />
    
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border-color)' }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>刷新</button>
          <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>打印</button>
        </div>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共 0 条记录</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button style={{ padding: '6px 16px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--primary-color)', color: '#fff', fontSize: 12, cursor: 'pointer' }}>确认</button>
          <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>取消</button>
        </div>
      </div>
    </div>
  );
}

const thStyle: React.CSSProperties = { padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 };
const tdStyle: React.CSSProperties = { padding: '12px 16px', fontSize: 13 };
