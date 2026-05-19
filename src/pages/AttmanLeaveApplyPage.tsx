import { useState, useEffect, useMemo } from 'react';
import { leaveApi, type LeaveRecord } from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';

interface Props { onNavigate: (path: string) => void; }

interface LeaveRecordExt extends LeaveRecord {
  department?: string;
}

const leaveTypes = ['年假', '事假', '病假', '婚假', '产假', '陪产假', '丧假', '调休'];
const statusTabs = ['全部', '待审批', '已通过', '已拒绝'];
const pageSizes = [10, 20, 50];

const leavePalette: Record<string, string> = {
  '年假': '#3370ff', '事假': '#14c9c9', '病假': '#ff7d00', '婚假': '#f53f3f',
  '产假': '#722ed1', '陪产假': '#00b42a', '丧假': '#f7ba1e', '调休': '#7b61ff',
};

const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12 };
const td: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' };
const filterInput: React.CSSProperties = { padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, outline: 'none', background: 'var(--white)' };
const cardStyle: React.CSSProperties = { background: 'var(--white)', borderRadius: 8, padding: '14px 16px', border: '1px solid var(--content-bg)', textAlign: 'center' };
const sectionBox: React.CSSProperties = { background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)', marginBottom: 20 };
const btnSm: React.CSSProperties = { padding: '3px 10px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 11, color: 'var(--text-secondary)' };

const statusColors: Record<string, { bg: string; fg: string; border: string }> = {
  '已通过': { bg: '#e8ffea', fg: '#00b42a', border: '#b7eb8f' },
  '已拒绝': { bg: '#fff2f0', fg: '#f53f3f', border: '#ffccc7' },
  '待审批': { bg: '#fff7e6', fg: '#d46b08', border: '#ffe58f' },
};

const modalFields: FormField[] = [
  { key: 'realName', label: '申请人', type: 'text', required: true, placeholder: '请输入申请人姓名' },
  { key: 'department', label: '部门', type: 'text', placeholder: '请输入部门' },
  { key: 'leaveType', label: '休假类型', type: 'select', options: leaveTypes, required: true },
  { key: 'startDate', label: '开始日期', type: 'date', required: true },
  { key: 'endDate', label: '结束日期', type: 'date', required: true },
  { key: 'days', label: '时长(天)', type: 'number' },
  { key: 'reason', label: '事由', type: 'textarea', placeholder: '请填写请假事由' },
];

const emptyForm: Record<string, string> = { realName: '', department: '', leaveType: '年假', startDate: '', endDate: '', days: '1', reason: '' };

export default function AttmanLeaveApplyPage({ onNavigate }: Props) {
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<LeaveRecordExt[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Filter state
  const [statusFilter, setStatusFilter] = useState('全部');
  const [leaveTypeFilter, setLeaveTypeFilter] = useState('');
  const [nameSearch, setNameSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Pagination state
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // Modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  // Error auto-dismiss after 5 seconds
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);

  // Load all leave records from API
  const load = () => {
    setLoading(true);
    leaveApi.list()
      .then(res => { setRecords((res.data || []) as LeaveRecordExt[]); setLoading(false); })
      .catch(() => { setError('请假记录加载失败'); setLoading(false); });
  };
  useEffect(() => { load(); }, []);

  // Reset to first page whenever any filter changes
  useEffect(() => { setPage(1); }, [statusFilter, leaveTypeFilter, nameSearch, dateFrom, dateTo]);

  const hasActiveFilters = statusFilter !== '全部' || leaveTypeFilter !== '' || nameSearch !== '' || dateFrom !== '' || dateTo !== '';

  const clearFilters = () => {
    setStatusFilter('全部'); setLeaveTypeFilter(''); setNameSearch('');
    setDateFrom(''); setDateTo(''); setPage(1);
  };

  // Apply all active filters to records
  const filtered = useMemo(() => records.filter(r => {
    if (statusFilter !== '全部' && r.status !== statusFilter) return false;
    if (leaveTypeFilter && r.leaveType !== leaveTypeFilter) return false;
    if (nameSearch && !(r.realName || '').includes(nameSearch)) return false;
    if (dateFrom && r.startDate < dateFrom) return false;
    if (dateTo && r.endDate > dateTo) return false;
    return true;
  }), [records, statusFilter, leaveTypeFilter, nameSearch, dateFrom, dateTo]);

  // Stat card computations
  const totalLeaveCount = records.length;
  const annualLeaveUsed = records.filter(r => r.leaveType === '年假').length;
  const pendingCount = records.filter(r => r.status === '待审批').length;
  const approvedCount = records.filter(r => r.status === '已通过').length;
  const rejectedCount = records.filter(r => r.status === '已拒绝').length;

  const cards = [
    { label: '请假总人次', value: totalLeaveCount, color: '#3370ff' },
    { label: '年假使用', value: annualLeaveUsed, color: '#00b42a' },
    { label: '待审批', value: pendingCount, color: '#ff7d00' },
    { label: '已通过', value: approvedCount, color: 'var(--success)' },
  ];

  // Leave type distribution for horizontal bars
  const distribution = useMemo(() => {
    const items = leaveTypes.map(t => ({
      label: t, value: records.filter(r => r.leaveType === t).length,
      color: leavePalette[t] || 'var(--primary-color)',
    })).filter(it => it.value > 0);
    return items.length > 0 ? items : leaveTypes.slice(0, 3).map(t => ({
      label: t, value: 0, color: leavePalette[t] || 'var(--primary-color)',
    }));
  }, [records]);
  const distMax = Math.max(...distribution.map(d => d.value), 1);
  const distTotal = distribution.reduce((s, d) => s + d.value, 0);

  // Pagination
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);

  // Inline status badge renderer
  const statusBadge = (s: string) => {
    const c = statusColors[s] || { bg: 'var(--content-bg)', fg: 'var(--text-secondary)', border: 'var(--border-color)' };
    return <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: 4, background: c.bg, color: c.fg, border: `1px solid ${c.border}`, fontSize: 11, fontWeight: 500 }}>{s}</span>;
  };

  // Open modal for create or edit
  const openModal = (r?: LeaveRecordExt) => {
    if (r) {
      setEditingId(r.id);
      setForm({
        realName: r.realName || '', department: r.department || '', leaveType: r.leaveType || '年假',
        startDate: r.startDate || '', endDate: r.endDate || '', days: String(r.days || 1), reason: r.reason || '',
      });
    } else {
      setEditingId(null);
      setForm({ ...emptyForm });
    }
    setModalVisible(true);
  };

  // Build API payload from form state
  const buildPayload = (): Partial<LeaveRecord> => ({
    employeeId: editingId || 0, realName: form.realName, department: form.department,
    leaveType: form.leaveType, startDate: form.startDate, endDate: form.endDate,
    days: Number(form.days) || 1, reason: form.reason,
    status: editingId ? undefined : '待审批',
  } as Partial<LeaveRecord>);

  // Validate and submit the form modal
  const handleModalConfirm = async () => {
    if (!form.realName.trim()) { setError('请填写申请人姓名'); return; }
    if (!form.leaveType) { setError('请选择休假类型'); return; }
    if (!form.startDate) { setError('请选择开始日期'); return; }
    if (!form.endDate) { setError('请选择结束日期'); return; }
    if (form.startDate && form.endDate && form.endDate < form.startDate) {
      setError('结束日期不能早于开始日期'); return;
    }
    setSubmitting(true);
    try {
      const payload = buildPayload();
      if (editingId != null) { await leaveApi.update(editingId, payload); }
      else { await leaveApi.create(payload); }
      setModalVisible(false); load();
    } catch { setError(editingId != null ? '更新失败，请稍后重试' : '提交失败，请稍后重试'); }
    finally { setSubmitting(false); }
  };

  // Approve or reject a pending leave record
  const handleStatus = async (id: number, status: '已通过' | '已拒绝') => {
    try { await leaveApi.update(id, { status } as Partial<LeaveRecord>); load(); }
    catch { setError('审批操作失败'); }
  };

  // Delete with confirmation dialog
  const handleDelete = async (id: number) => {
    if (!window.confirm('确认删除此请假记录？此操作不可撤销。')) return;
    try { await leaveApi.delete(id); load(); } catch { setError('删除失败'); }
  };
  const tabLabels = ['请假申请', '加班申请', '出差申请', '公出申请', '补签申请', '调休申请', '销假申请', '申请记录'];
  const [activeApplyTab, setActiveApplyTab] = useState(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => { setToastMsg(msg); setTimeout(() => setToastMsg(null), 2000); };

  // Form state for leave application (tab 0)
  const [leaveType, setLeaveType] = useState('请选择请假类型');
  const [leaveDateFrom, setLeaveDateFrom] = useState('');
  const [leaveDateTo, setLeaveDateTo] = useState('');
  const [leaveReason, setLeaveReason] = useState('');
  // Form state for overtime (tab 1)
  const [overtimeDate, setOvertimeDate] = useState('');
  const [overtimeStart, setOvertimeStart] = useState('');
  const [overtimeEnd, setOvertimeEnd] = useState('');
  const [overtimeReason, setOvertimeReason] = useState('');
  const [overtimeType, setOvertimeType] = useState('工作日加班');
  // Form state for travel (tab 2)
  const [travelDestination, setTravelDestination] = useState('');
  const [travelDateFrom, setTravelDateFrom] = useState('');
  const [travelDateTo, setTravelDateTo] = useState('');
  const [travelPurpose, setTravelPurpose] = useState('');
  const [travelBudget, setTravelBudget] = useState('');
  const [travelTransport, setTravelTransport] = useState('飞机');
  // Form state for outing (tab 3)
  const [outingDate, setOutingDate] = useState('');
  const [outingTime, setOutingTime] = useState('');
  const [outingDestination, setOutingDestination] = useState('');
  const [outingReason, setOutingReason] = useState('');
  // Form state for makeup punch (tab 4)
  const [makeupDate, setMakeupDate] = useState('');
  const [makeupReason, setMakeupReason] = useState('');
  const [makeupTimeIn, setMakeupTimeIn] = useState('');
  const [makeupTimeOut, setMakeupTimeOut] = useState('');
  // Form state for compensatory leave (tab 5)
  const [compOvertimeDate, setCompOvertimeDate] = useState('');
  const [compRestDate, setCompRestDate] = useState('');
  const [compReason, setCompReason] = useState('');
  // Form state for annual leave (tab 6)
  const [annualDateFrom, setAnnualDateFrom] = useState('');
  const [annualDateTo, setAnnualDateTo] = useState('');
  const [annualReason, setAnnualReason] = useState('');
  // Form state for cancel leave (tab 7)
  const [cancelLeaveRecord, setCancelLeaveRecord] = useState('');
  const [cancelReturnDate, setCancelReturnDate] = useState('');

  return (
    <div style={{ padding: '20px 24px', minHeight: '100%' }}>
      {toastMsg && (
        <div style={{ position: 'fixed', top: 20, left: '50%', transform: 'translateX(-50%)', background: 'var(--primary-color)', color: 'white', padding: '8px 20px', borderRadius: 4, fontSize: 13, zIndex: 9999, boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}>{toastMsg}</div>
      )}
      <h4 style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400, margin: '0 0 8px' }}>考勤管理 / {tabLabels[activeApplyTab]}</h4>
      <h2 style={{ margin: '0 0 16px', fontSize: 18, fontWeight: 600 }}>{tabLabels[activeApplyTab]}</h2>


      <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }}>
          <input type="checkbox" style={{ cursor: 'pointer' }} /> 全选
        </label>
        <button className="toolbar-btn toolbar-btn-danger" onClick={() => showToast('请选择要提交审批的记录')}>提交审批</button>
        <button className="toolbar-btn toolbar-btn-primary" onClick={() => showToast('请选择要撤回的申请')}>撤回申请</button>
        <button className="toolbar-btn toolbar-btn-default" onClick={() => showToast('请选择要催办的审批')}>催办处理</button>
      </div>
      <h4 style={{ fontSize: 14, fontWeight: 600, margin: '16px 0 8px', color: 'var(--text-primary)' }}>{tabLabels[activeApplyTab]}记录</h4>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        {activeApplyTab === 0 && <button style={{ padding: '6px 16px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--primary-color)', color: '#fff', fontSize: 12, cursor: 'pointer' }} onClick={() => setShowModal(true)}>新增</button>}
        <button className="toolbar-btn toolbar-btn-default" onClick={() => showToast('请选择CSV文件导入')}>批量导入</button>
        <button className="toolbar-btn toolbar-btn-default" onClick={() => { const csv = '类型,姓名,部门,日期,状态\n'; const b = new Blob(['﻿'+csv], {type:'text/csv'}); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = tabLabels[activeApplyTab]+'.csv'; a.click(); }}>导出Excel</button>
        <button className="toolbar-btn toolbar-btn-default" onClick={() => showToast('筛选功能')}>筛选</button>
      </div>
      <div role="tablist" style={{ display: 'flex', gap: 0, marginBottom: 16, background: 'var(--white)', borderRadius: 6, border: '1px solid var(--border-color)' }}>
        {tabLabels.map((t, i) => (
          <button key={t} role="tab" aria-selected={i === activeApplyTab} onClick={() => setActiveApplyTab(i)} style={{
            padding: '8px 18px', border: 'none', background: i === activeApplyTab ? 'var(--primary-color)' : 'transparent',
            color: i === activeApplyTab ? 'var(--white)' : 'var(--text-secondary)', fontSize: 12,
            fontWeight: i === activeApplyTab ? 600 : 400, cursor: 'pointer', borderRadius: i === activeApplyTab ? '4px' : '0',
          }}>{t}</button>
        ))}
      </div>

      {/* ===== Leave Application Form (Tab 0) ===== */}
      {activeApplyTab === 0 && (
        <div style={{ background: 'white', borderRadius: 8, border: '1px solid var(--border-color)', padding: 24, marginTop: 16 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20, color: 'var(--text-primary)' }}>请假申请</h3>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>请假类型 <span style={{color:'#f53f3f'}}>*</span></label>
            <select value={leaveType} onChange={e => setLeaveType(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
              <option>请选择请假类型</option>
              <option>年假</option><option>事假</option><option>病假</option>
              <option>婚假</option><option>产假</option><option>陪产假</option>
              <option>调休</option><option>丧假</option><option>其他</option>
            </select>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>开始日期 <span style={{color:'#f53f3f'}}>*</span></label>
              <input type="date" value={leaveDateFrom} onChange={e => setLeaveDateFrom(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>结束日期 <span style={{color:'#f53f3f'}}>*</span></label>
              <input type="date" value={leaveDateTo} onChange={e => setLeaveDateTo(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
            </div>
          </div>
          <div style={{ marginBottom: 16, padding: '8px 12px', background: '#f0f4ff', borderRadius: 4, fontSize: 13, color: 'var(--primary-color)' }}>
            请假天数: <strong>0</strong> 天
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>请假事由 <span style={{color:'#f53f3f'}}>*</span></label>
            <textarea rows={4} value={leaveReason} onChange={e => setLeaveReason(e.target.value)} placeholder="请输入请假事由..." style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, resize: 'vertical' }} />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>附件</label>
            <div style={{ border: '1px dashed var(--border-color)', borderRadius: 4, padding: '20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
              📎 点击或拖拽文件到此处上传
            </div>
          </div>
          <div style={{ marginBottom: 20, padding: 12, background: '#fffbe6', borderRadius: 4, border: '1px solid #ffe58f' }}>
            <div style={{ fontSize: 12, color: '#ad8b00', marginBottom: 4 }}>审批流程预览</div>
            <div style={{ fontSize: 13, color: 'var(--text-primary)' }}>直属上级 → 部门负责人 → HR审批</div>
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <button onClick={() => showToast('请假申请已提交')} style={{ padding: '8px 24px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>提交申请</button>
            <button onClick={() => showToast('草稿已保存')} style={{ padding: '8px 24px', background: 'white', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>保存草稿</button>
            <button onClick={() => { setLeaveType('请选择请假类型'); setLeaveDateFrom(''); setLeaveDateTo(''); setLeaveReason(''); }} style={{ padding: '8px 24px', background: 'white', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>重置</button>
          </div>
        </div>
      )}

      {/* ===== Overtime Application Form (Tab 1) ===== */}
      {activeApplyTab === 1 && (
        <div style={{ background: 'white', borderRadius: 8, border: '1px solid var(--border-color)', padding: 24, marginTop: 16 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20, color: 'var(--text-primary)' }}>加班申请</h3>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>加班类型 <span style={{color:'#f53f3f'}}>*</span></label>
            <select value={overtimeType} onChange={e => setOvertimeType(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
              <option>工作日加班</option><option>休息日加班</option><option>节假日加班</option>
            </select>
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>加班日期 <span style={{color:'#f53f3f'}}>*</span></label>
            <input type="date" value={overtimeDate} onChange={e => setOvertimeDate(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>开始时间 <span style={{color:'#f53f3f'}}>*</span></label>
              <input type="time" value={overtimeStart} onChange={e => setOvertimeStart(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>结束时间 <span style={{color:'#f53f3f'}}>*</span></label>
              <input type="time" value={overtimeEnd} onChange={e => setOvertimeEnd(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
            </div>
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>加班事由 <span style={{color:'#f53f3f'}}>*</span></label>
            <textarea rows={4} value={overtimeReason} onChange={e => setOvertimeReason(e.target.value)} placeholder="请输入加班事由..." style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, resize: 'vertical' }} />
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <button onClick={() => showToast('加班申请已提交')} style={{ padding: '8px 24px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>提交申请</button>
            <button onClick={() => showToast('草稿已保存')} style={{ padding: '8px 24px', background: 'white', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>保存草稿</button>
            <button onClick={() => { setOvertimeDate(''); setOvertimeStart(''); setOvertimeEnd(''); setOvertimeReason(''); setOvertimeType('工作日加班'); }} style={{ padding: '8px 24px', background: 'white', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>重置</button>
          </div>
        </div>
      )}

      {/* ===== Travel Application Form (Tab 2) ===== */}
      {activeApplyTab === 2 && (
        <div style={{ background: 'white', borderRadius: 8, border: '1px solid var(--border-color)', padding: 24, marginTop: 16 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20, color: 'var(--text-primary)' }}>出差申请</h3>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>出差目的地 <span style={{color:'#f53f3f'}}>*</span></label>
            <input value={travelDestination} onChange={e => setTravelDestination(e.target.value)} placeholder="请输入目的地城市" style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>开始日期 <span style={{color:'#f53f3f'}}>*</span></label>
              <input type="date" value={travelDateFrom} onChange={e => setTravelDateFrom(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>结束日期 <span style={{color:'#f53f3f'}}>*</span></label>
              <input type="date" value={travelDateTo} onChange={e => setTravelDateTo(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
            </div>
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>交通工具</label>
            <select value={travelTransport} onChange={e => setTravelTransport(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
              <option>飞机</option><option>高铁</option><option>火车</option><option>汽车</option><option>其他</option>
            </select>
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>出差事由 <span style={{color:'#f53f3f'}}>*</span></label>
            <textarea rows={3} value={travelPurpose} onChange={e => setTravelPurpose(e.target.value)} placeholder="请输入出差事由..." style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, resize: 'vertical' }} />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>预算金额</label>
            <input value={travelBudget} onChange={e => setTravelBudget(e.target.value)} placeholder="请输入预算金额（元）" style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <button onClick={() => showToast('出差申请已提交')} style={{ padding: '8px 24px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>提交申请</button>
            <button onClick={() => showToast('草稿已保存')} style={{ padding: '8px 24px', background: 'white', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>保存草稿</button>
            <button onClick={() => { setTravelDestination(''); setTravelDateFrom(''); setTravelDateTo(''); setTravelPurpose(''); setTravelBudget(''); setTravelTransport('飞机'); }} style={{ padding: '8px 24px', background: 'white', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>重置</button>
          </div>
        </div>
      )}

      {/* ===== Outing Application Form (Tab 3) ===== */}
      {activeApplyTab === 3 && (
        <div style={{ background: 'white', borderRadius: 8, border: '1px solid var(--border-color)', padding: 24, marginTop: 16 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20, color: 'var(--text-primary)' }}>公出申请</h3>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>公出日期 <span style={{color:'#f53f3f'}}>*</span></label>
            <input type="date" value={outingDate} onChange={e => setOutingDate(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>公出时间</label>
            <input type="time" value={outingTime} onChange={e => setOutingTime(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>目的地 <span style={{color:'#f53f3f'}}>*</span></label>
            <input value={outingDestination} onChange={e => setOutingDestination(e.target.value)} placeholder="请输入目的地" style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>公出事由 <span style={{color:'#f53f3f'}}>*</span></label>
            <textarea rows={3} value={outingReason} onChange={e => setOutingReason(e.target.value)} placeholder="请输入公出事由..." style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, resize: 'vertical' }} />
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <button onClick={() => showToast('公出申请已提交')} style={{ padding: '8px 24px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>提交申请</button>
            <button onClick={() => showToast('草稿已保存')} style={{ padding: '8px 24px', background: 'white', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>保存草稿</button>
            <button onClick={() => { setOutingDate(''); setOutingTime(''); setOutingDestination(''); setOutingReason(''); }} style={{ padding: '8px 24px', background: 'white', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>重置</button>
          </div>
        </div>
      )}

      {/* ===== Makeup Punch Form (Tab 4) ===== */}
      {activeApplyTab === 4 && (
        <div style={{ background: 'white', borderRadius: 8, border: '1px solid var(--border-color)', padding: 24, marginTop: 16 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20, color: 'var(--text-primary)' }}>补签申请</h3>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>漏签日期 <span style={{color:'#f53f3f'}}>*</span></label>
            <input type="date" value={makeupDate} onChange={e => setMakeupDate(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>签到时间 <span style={{color:'#f53f3f'}}>*</span></label>
              <input type="time" value={makeupTimeIn} onChange={e => setMakeupTimeIn(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>签退时间 <span style={{color:'#f53f3f'}}>*</span></label>
              <input type="time" value={makeupTimeOut} onChange={e => setMakeupTimeOut(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
            </div>
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>补签原因 <span style={{color:'#f53f3f'}}>*</span></label>
            <textarea rows={3} value={makeupReason} onChange={e => setMakeupReason(e.target.value)} placeholder="请说明漏签原因..." style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, resize: 'vertical' }} />
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <button onClick={() => showToast('补签申请已提交')} style={{ padding: '8px 24px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>提交申请</button>
            <button onClick={() => { setMakeupDate(''); setMakeupTimeIn(''); setMakeupTimeOut(''); setMakeupReason(''); }} style={{ padding: '8px 24px', background: 'white', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>重置</button>
          </div>
        </div>
      )}

      {/* ===== Compensatory Leave Form (Tab 5) ===== */}
      {activeApplyTab === 5 && (
        <div style={{ background: 'white', borderRadius: 8, border: '1px solid var(--border-color)', padding: 24, marginTop: 16 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20, color: 'var(--text-primary)' }}>调休申请</h3>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>加班日期（参考） <span style={{color:'#f53f3f'}}>*</span></label>
            <input type="date" value={compOvertimeDate} onChange={e => setCompOvertimeDate(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>调休日期 <span style={{color:'#f53f3f'}}>*</span></label>
            <input type="date" value={compRestDate} onChange={e => setCompRestDate(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>调休原因</label>
            <textarea rows={3} value={compReason} onChange={e => setCompReason(e.target.value)} placeholder="请输入调休原因..." style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, resize: 'vertical' }} />
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <button onClick={() => showToast('调休申请已提交')} style={{ padding: '8px 24px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>提交申请</button>
            <button onClick={() => { setCompOvertimeDate(''); setCompRestDate(''); setCompReason(''); }} style={{ padding: '8px 24px', background: 'white', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>重置</button>
          </div>
        </div>
      )}

      {/* ===== Cancel Leave Form (Tab 6) ===== */}
      {activeApplyTab === 6 && (
        <div style={{ background: 'white', borderRadius: 8, border: '1px solid var(--border-color)', padding: 24, marginTop: 16 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20, color: 'var(--text-primary)' }}>销假申请</h3>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>原请假记录 <span style={{color:'#f53f3f'}}>*</span></label>
            <select value={cancelLeaveRecord} onChange={e => setCancelLeaveRecord(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
              <option value="">请选择原请假记录</option>
              {records.filter(r => r.status === '已通过').map(r => (
                <option key={r.id} value={String(r.id)}>{r.leaveType} - {r.startDate} 至 {r.endDate} ({r.days}天)</option>
              ))}
            </select>
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>实际返岗日期 <span style={{color:'#f53f3f'}}>*</span></label>
            <input type="date" value={cancelReturnDate} onChange={e => setCancelReturnDate(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <button onClick={() => showToast('销假申请已提交')} style={{ padding: '8px 24px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>提交申请</button>
            <button onClick={() => { setCancelLeaveRecord(''); setCancelReturnDate(''); }} style={{ padding: '8px 24px', background: 'white', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>重置</button>
          </div>
        </div>
      )}

      {activeApplyTab === 7 && (<>
      {/* Error banner with auto-dismiss */}
      {error && (
        <div style={{ marginBottom: 12, padding: '8px 14px', background: '#fff2f0', border: '1px solid #ffccc7', borderRadius: 6, color: '#f53f3f', fontSize: 12 }}>
          {error}
        </div>
      )}

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {cards.map(c => (
          <div key={c.label} style={cardStyle}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{c.label}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: c.color }}>{c.value}<span style={{ fontSize: 12, fontWeight: 400 }}> 人次</span></div>
          </div>
        ))}
      </div>

      {/* Summary hint line */}
      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 20, marginTop: -8 }}>
        共 {totalLeaveCount} 条请假记录，待审批 {pendingCount} 条，已通过 {approvedCount} 条，已拒绝 {rejectedCount} 条
      </div>

      {/* Leave type distribution bars */}
      <div style={sectionBox}>
        <h4 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 500 }}>休假类型分布</h4>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)', fontSize: 12 }}>加载中...</div>
        ) : distTotal === 0 ? (
          <div style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)', fontSize: 12 }}>
            暂无请假数据，提交请假申请后将在此展示分布
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {distribution.map(d => (
              <div key={d.label} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12 }}>
                <span style={{ width: 56, color: 'var(--text-secondary)', flexShrink: 0 }}>{d.label}</span>
                <div style={{ flex: 1, height: 22, background: 'var(--content-bg)', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${Math.max((d.value / distMax) * 100, d.value > 0 ? 4 : 0)}%`, background: d.color, borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 8, minWidth: d.value > 0 ? 40 : 0, transition: 'width 0.3s ease' }}>
                    {d.value > 0 && <span style={{ fontSize: 11, color: '#fff', fontWeight: 500 }}>{d.value}人次</span>}
                  </div>
                </div>
              </div>
            ))}
            <div style={{ borderTop: '1px solid var(--content-bg)', paddingTop: 10, marginTop: 4, display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-secondary)' }}>
              <span>合计</span>
              <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{distTotal} 人次</span>
            </div>
          </div>
        )}
      </div>

      {/* Filter bar */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, alignItems: 'center', flexWrap: 'wrap' }}>
        {statusTabs.map(tab => (
          <button key={tab} onClick={() => setStatusFilter(tab)} style={{
            padding: '6px 14px', borderRadius: 4, cursor: 'pointer', fontSize: 12,
            border: `1px solid ${statusFilter === tab ? 'var(--primary-color)' : 'var(--border-color)'}`,
            background: statusFilter === tab ? 'var(--primary-color)' : 'var(--white)',
            color: statusFilter === tab ? '#fff' : 'var(--text-secondary)',
          }}>{tab}</button>
        ))}
        <select value={leaveTypeFilter} onChange={e => setLeaveTypeFilter(e.target.value)} style={filterInput}>
          <option value="">全部类型</option>
          {leaveTypes.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <input placeholder="搜索申请人" value={nameSearch} onChange={e => setNameSearch(e.target.value)} style={{ ...filterInput, width: 140 }} />
        <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} style={filterInput} />
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>至</span>
        <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} style={filterInput} />
        {hasActiveFilters && (
          <button onClick={clearFilters} style={{ padding: '6px 14px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 12, color: 'var(--text-secondary)' }}>
            清除筛选
          </button>
        )}
      </div>

      {/* Action bar */}
      <div style={{ marginBottom: 12, display: 'flex', gap: 12, alignItems: 'center' }}>
        <button onClick={() => openModal()} style={{ padding: '8px 18px', background: 'var(--primary-color)', color: '#fff', border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer', fontWeight: 500 }}>
          + 新建请假
        </button>
        {hasActiveFilters && <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>筛选结果：{filtered.length} 条</span>}
      </div>

      {/* Table */}
      <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
        <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--content-bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 14, fontWeight: 500 }}>请假记录</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共 {filtered.length} 条{hasActiveFilters ? '（已筛选）' : ''}</span>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 64, color: 'var(--text-muted)', fontSize: 13 }}>
            <span style={{ display: 'inline-block', width: 24, height: 24, borderRadius: '50%', border: '3px solid var(--content-bg)', borderTopColor: 'var(--primary-color)', verticalAlign: 'middle', marginRight: 8, animation: 'spin 0.8s linear infinite' }} />
            加载中...
          </div>
        ) : filtered.length > 0 ? (
          <>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--bg-subtle)' }}>
                  <th style={th}>申请人</th><th style={th}>部门</th><th style={th}>休假类型</th><th style={th}>开始日期</th><th style={th}>结束日期</th><th style={th}>时长</th><th style={th}>事由</th><th style={th}>状态</th><th style={{ ...th, textAlign: 'center' }}>操作</th><th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>审批人</th>
              </tr></thead>
              <tbody>
                {paged.map(r => (
                  <tr key={r.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                    <td style={{ ...td, fontWeight: 500, color: 'var(--primary-color)', cursor: 'pointer' }} onClick={() => onNavigate(`/org/employee/${r.employeeId}`)}>{r.realName || '-'}</td>
                    <td style={td}>{r.department || '-'}</td>
                    <td style={td}>{r.leaveType}</td>
                    <td style={td}>{r.startDate}</td>
                    <td style={td}>{r.endDate}</td>
                    <td style={td}>{r.days}天</td>
                    <td style={{ ...td, maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.reason || '-'}</td>
                    <td style={td}>{statusBadge(r.status)}</td>
                    <td style={{ ...td, textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: 4, justifyContent: 'center', flexWrap: 'wrap' }}>
                        {r.status === '待审批' && (<>
                          <button onClick={() => handleStatus(r.id, '已通过')} style={{ padding: '3px 10px', border: '1px solid #b7eb8f', borderRadius: 4, background: '#e8ffea', color: '#00b42a', cursor: 'pointer', fontSize: 11 }}>通过</button>
                          <button onClick={() => handleStatus(r.id, '已拒绝')} style={{ padding: '3px 10px', border: '1px solid #ffccc7', borderRadius: 4, background: '#fff2f0', color: '#f53f3f', cursor: 'pointer', fontSize: 11 }}>拒绝</button>
                        </>)}
                        <button onClick={() => openModal(r)} style={btnSm}>编辑</button>
                        <button onClick={() => handleDelete(r.id)} style={btnSm}>删除</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Enhanced pagination */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 20px', borderTop: '1px solid var(--content-bg)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共 {filtered.length} 条</span>
                <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }} style={{ padding: '4px 8px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 11, background: 'var(--white)', outline: 'none' }}>
                  {pageSizes.map(s => <option key={s} value={s}>{s}条/页</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <button disabled={safePage <= 1} onClick={() => setPage(p => p - 1)} style={pageBtn(safePage <= 1)}>上一页</button>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>第 {safePage}/{totalPages} 页</span>
                <button disabled={safePage >= totalPages} onClick={() => setPage(p => p + 1)} style={pageBtn(safePage >= totalPages)}>下一页</button>
              </div>
            </div>
          </>
        ) : (
          <div style={{ textAlign: 'center', padding: 64, color: 'var(--text-muted)', fontSize: 13 }}>
            {hasActiveFilters ? '筛选无匹配结果，请调整筛选条件' : '暂无请假记录，点击上方"新建请假"按钮创建'}
          </div>
        )}
      </div>

      {/* FormModal for create / edit */}
      <FormModal
        visible={modalVisible}
        title={editingId != null ? '编辑请假申请' : '新建请假申请'}
        onClose={() => { if (!submitting) setModalVisible(false); }}
        fields={modalFields}
        form={form}
        setForm={setForm}
        onConfirm={handleModalConfirm}
        confirmText={submitting ? '提交中...' : editingId != null ? '保存' : '提交'}
      />

      {/* Spinner keyframe animation */}
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    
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
      </>)}
    </div>
  );
}

function pageBtn(disabled: boolean): React.CSSProperties {
  return {
    padding: '4px 10px', border: '1px solid var(--border-color)', borderRadius: 4,
    background: disabled ? 'var(--content-bg)' : '#fff', cursor: disabled ? 'not-allowed' : 'pointer',
    fontSize: 12, color: disabled ? 'var(--text-muted)' : 'var(--text-primary)', opacity: disabled ? 0.5 : 1,
  };
}
