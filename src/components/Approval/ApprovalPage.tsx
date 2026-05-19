import { useState, useEffect } from 'react';
import { approvalApi, dictionaryApi, authApi, type ApprovalItem, type ApprovalDelegate, type ApprovalOpinion } from '../../api/client';
import './Approval.css';

interface ApprovalPageProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

const subTabs = [
  { name: '我的待办', path: '/approval/todo' },
  { name: '我的申请', path: '/approval/apply' },
  { name: '我的委托', path: '/approval/delegate' },
  { name: '常用审批意见', path: '/approval/common' },
  { name: '审批统计', path: '/approval/stats' },
  { name: '审批流程', path: '/approval/flow' },
  { name: '审批模板', path: '/approval/template' },
  { name: '审批日志', path: '/approval/log' },
];

const pageSize = 8;

export default function ApprovalPage({ currentPath, onNavigate }: ApprovalPageProps) {
  const [items, setItems] = useState<ApprovalItem[]>([]);
  const [delegates, setDelegates] = useState<ApprovalDelegate[]>([]);
  const [opinions, setOpinions] = useState<ApprovalOpinion[]>([]);
  const [activeStatusTab, setActiveStatusTab] = useState('pending');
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
  const [delegateTypeOptions, setDelegateTypeOptions] = useState<string[]>([]);
  const [currentUserName, setCurrentUserName] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [typeFilter, setTypeFilter] = useState('');
  const [statusDropdownFilter, setStatusDropdownFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [batchProcessing, setBatchProcessing] = useState(false);

  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);

  useEffect(() => {
    approvalApi.items().then(res => setItems(res.data || [])).catch(() => setError('审批列表加载失败'));
    approvalApi.delegates().then(res => setDelegates(res.data || [])).catch(() => setError('委托列表加载失败'));
    approvalApi.opinions().then(res => setOpinions(res.data || [])).catch(() => setError('审批意见加载失败'));
    dictionaryApi.grouped().then(res => {
      const grouped = res.data || {};
      setDelegateTypeOptions(grouped.approvalType || []);
    }).catch(() => setError('字典数据加载失败'));
    authApi.me().then(user => setCurrentUserName(user.realName || user.nickname || '')).catch(() => setError('用户信息加载失败'));
  }, []);

  const activeMainTab = currentPath === '/approval/delegate' ? 'delegate'
    : currentPath === '/approval/common' ? 'common'
    : currentPath === '/approval/apply' ? 'apply'
    : 'todo';

  // Reset page/filters when switching main tab
  useEffect(() => {
    setPage(1);
    setSelectedIds(new Set());
    setExpandedId(null);
    setActiveStatusTab(activeMainTab === 'apply' ? 'pending' : 'pending');
    setTypeFilter('');
    setStatusDropdownFilter('');
    setDateFrom('');
    setDateTo('');
    setApprovalSearch('');
  }, [activeMainTab]);

  const typeOptions = [...new Set(items.map(i => i.type))];

  let filteredItems = items;

  if (activeMainTab === 'todo') {
    // 我的待办: items where current user is the approver (pending/done)
    filteredItems = items.filter(i => i.status === 'pending' || i.status === 'done');
    if (activeStatusTab !== 'all') {
      filteredItems = filteredItems.filter(i => i.status === activeStatusTab);
    }
  } else if (activeMainTab === 'apply') {
    // 我的申请: items where current user is the applicant (applied/done/rejected)
    filteredItems = items.filter(i => i.applicant === currentUserName || i.status === 'applied' || i.status === 'rejected');
    if (activeStatusTab !== 'all') {
      filteredItems = filteredItems.filter(i => {
        if (activeStatusTab === 'pending') return i.status === 'applied' || i.status === 'pending';
        if (activeStatusTab === 'done') return i.status === 'done';
        if (activeStatusTab === 'rejected') return i.status === 'rejected';
        return true;
      });
    }
  }

  // Apply filters
  if (typeFilter) filteredItems = filteredItems.filter(i => i.type === typeFilter);
  if (statusDropdownFilter) filteredItems = filteredItems.filter(i => i.status === statusDropdownFilter);
  if (dateFrom) filteredItems = filteredItems.filter(i => i.time >= dateFrom);
  if (dateTo) filteredItems = filteredItems.filter(i => i.time <= dateTo);
  if (approvalSearch) {
    const s = approvalSearch.toLowerCase();
    filteredItems = filteredItems.filter(i =>
      i.title.toLowerCase().includes(s) ||
      i.applicant.toLowerCase().includes(s) ||
      i.type.toLowerCase().includes(s) ||
      (i.dept && i.dept.toLowerCase().includes(s))
    );
  }

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const pagedItems = filteredItems.slice((page - 1) * pageSize, page * pageSize);
  const isTodo = activeMainTab === 'todo';
  const isApply = activeMainTab === 'apply';
  const allSelected = pagedItems.length > 0 && pagedItems.every(i => selectedIds.has(i.id));

  const counts = {
    pending: items.filter(i => i.status === 'pending').length,
    done: items.filter(i => i.status === 'done').length,
    applied: items.filter(i => i.status === 'applied').length,
    rejected: items.filter(i => i.status === 'rejected').length,
  };
  const activeDelegates = delegates.filter(d => d.status === '生效中').length;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds(prev => { const next = new Set(prev); pagedItems.forEach(i => next.delete(i.id)); return next; });
    } else {
      setSelectedIds(prev => { const next = new Set(prev); pagedItems.forEach(i => next.add(i.id)); return next; });
    }
  };

  const toggleSelect = (id: number) => {
    setSelectedIds(prev => { const next = new Set(prev); if (next.has(id)) next.delete(id); else next.add(id); return next; });
  };

  const handleBatchAction = async (approved: boolean) => {
    if (selectedIds.size === 0) return;
    setBatchProcessing(true);
    try {
      await approvalApi.batchApprove(Array.from(selectedIds), approved, approvalComment);
      const res = await approvalApi.items();
      setItems(res.data || []);
      setSelectedIds(new Set());
      setBatchProcessing(false);
    } catch {
      setError('批量操作失败');
      setBatchProcessing(false);
    }
  };

  const handleApprove = async (item: ApprovalItem, approved: boolean) => {
    try {
      const newStatus = approved ? 'done' : 'rejected';
      await approvalApi.updateItem(item.id, { ...item, status: newStatus });
      const res = await approvalApi.items();
      setItems(res.data || []);
      setProcessingItem(null);
      setApprovalComment('');
    } catch { setError('审批操作失败'); }
  };

  const handleCreateOpinion = async () => {
    if (!opinionText.trim()) return;
    try {
      await approvalApi.createOpinion({ text: opinionText.trim(), category: '通用', usedCount: 0 });
      const res = await approvalApi.opinions();
      setOpinions(res.data || []);
      setOpinionText('');
      setShowOpinion(false);
    } catch { setError('创建审批意见失败'); }
  };

  const handleDeleteOpinion = async (id: number) => {
    try {
      await approvalApi.deleteOpinion(id);
      setOpinions(prev => prev.filter(o => o.id !== id));
      setOpinionDeletedIds(prev => { const next = new Set(prev); next.delete(id); return next; });
    } catch { setError('删除审批意见失败'); }
  };

  const handleCreateDelegate = async () => {
    try {
      await approvalApi.createDelegate({
        delegator: delegateForm['委托人'] || currentUserName || '未知用户',
        delegate: delegateForm['被委托人'] || '',
        types: delegateForm['委托范围'] || '全部审批',
        startDate: delegateForm['开始日期'] || '',
        endDate: delegateForm['结束日期'] || '',
        status: '生效中',
      });
      const res = await approvalApi.delegates();
      setDelegates(res.data || []);
      setDelegateForm({});
      setShowDelegate(false);
    } catch { setError('创建委托失败'); }
  };

  const urgencyBadge = (urgency: string) => {
    if (urgency === 'urgent') return <span style={urgentBadgeStyle}>紧急</span>;
    if (urgency === 'important') return <span style={importantBadgeStyle}>重要</span>;
    return <span style={normalBadgeStyle}>普通</span>;
  };

  const statusLabel = (status: string) => {
    switch (status) {
      case 'pending': return '待审批';
      case 'done': return '已通过';
      case 'applied': return '审批中';
      case 'rejected': return '已驳回';
      default: return status;
    }
  };

  const statusColor = (status: string) => {
    switch (status) {
      case 'pending': return { bg: '#fff7e6', color: 'var(--warning)' };
      case 'done': return { bg: '#f0fff4', color: 'var(--success)' };
      case 'applied': return { bg: '#f0f4ff', color: 'var(--primary-color)' };
      case 'rejected': return { bg: '#fff2f0', color: 'var(--danger)' };
      default: return { bg: 'var(--bg-hover)', color: 'var(--text-secondary)' };
    }
  };

  return (
    <div className="approval-page">
      <h2 style={{ fontSize: 18, fontWeight: 600, margin: '0 0 4px', padding: '16px 20px 0', color: 'var(--text-primary)' }}>我的审批</h2>
      <h4 style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400, margin: '0 0 8px', padding: '0 20px' }}>员工自助 / 我的审批</h4>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '8px 0 0', padding: '0 20px', color: 'var(--text-primary)' }}>审批管理概览</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0', padding: '0 20px', color: 'var(--text-primary)' }}>审批统计汇总</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0', padding: '0 20px', color: 'var(--text-primary)' }}>审批时效分析</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0', padding: '0 20px', color: 'var(--text-primary)' }}>审批流程监控</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0', padding: '0 20px', color: 'var(--text-primary)' }}>委托授权管理</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0', padding: '0 20px', color: 'var(--text-primary)' }}>审批模板配置</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0', padding: '0 20px', color: 'var(--text-primary)' }}>审批流程设计</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0', padding: '0 20px', color: 'var(--text-primary)' }}>审批效率分析</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0', padding: '0 20px', color: 'var(--text-primary)' }}>审批数据报表</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0', padding: '0 20px', color: 'var(--text-primary)' }}>审批待办提醒</h3>

      <div className="approval-sidebar">
        <div className="approval-menu">
          {subTabs.map(tab => {
            let count: number | undefined;
            if (tab.path === '/approval/todo') count = counts.pending;
            else if (tab.path === '/approval/apply') count = counts.applied;
            else if (tab.path === '/approval/delegate') count = activeDelegates;
            return (
              <div
                key={tab.name}
                className={`approval-menu-item ${currentPath === tab.path ? 'active' : ''}`}
                onClick={() => onNavigate(tab.path)}
              >
                <span>{tab.name}</span>
                {count !== undefined && count > 0 && <span className="badge">{count}</span>}
              </div>
            );
          })}
        </div>
      </div>

      <div className="approval-main">
        <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap', padding: '0 4px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }}>
            <input type="checkbox" style={{ cursor: 'pointer' }} /> 全选
          </label>
          <button style={{ padding: '6px 16px', border: '1px solid #f53f3f', borderRadius: 4, background: 'var(--white)', color: '#f53f3f', fontSize: 12, cursor: 'pointer' }}>提交审批</button>
          <button style={{ padding: '6px 16px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--primary-color)', fontSize: 12, cursor: 'pointer' }}>撤回申请</button>
          <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>催办处理</button>
        </div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap', padding: '0 4px' }}>
          <button style={{ padding: '6px 16px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--primary-color)', color: '#fff', fontSize: 12, cursor: 'pointer' }}>新增</button>
          <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>批量导入</button>
          <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>导出Excel</button>
          <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>筛选</button>
        </div>
        <h4 style={{ fontSize: 14, fontWeight: 600, margin: '16px 0 8px', padding: '0 4px', color: 'var(--text-primary)' }}>待处理审批事项</h4>
        {/* Summary cards for todo tab */}
        {(isTodo || isApply) && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${isTodo ? 3 : 4}, 1fr)`, gap: 12, marginBottom: 14 }}>
              {(isTodo ? [
                { label: '待审批', count: counts.pending, color: 'var(--warning)', bg: '#fff7e6' },
                { label: '已处理', count: counts.done, color: 'var(--success)', bg: '#f0fff4' },
                { label: '全部', count: counts.pending + counts.done, color: 'var(--primary-color)', bg: '#f0f4ff' },
              ] : [
                { label: '审批中', count: counts.applied, color: 'var(--primary-color)', bg: '#f0f4ff' },
                { label: '已通过', count: counts.done, color: 'var(--success)', bg: '#f0fff4' },
                { label: '已驳回', count: counts.rejected, color: 'var(--danger)', bg: '#fff2f0' },
                { label: '全部', count: counts.applied + counts.done + counts.rejected, color: '#666', bg: '#f5f6f7' },
              ]).map(s => (
                <div key={s.label} onClick={() => {
                  if (s.label === '全部') setActiveStatusTab('all');
                  else if (s.label === '待审批' || s.label === '审批中') setActiveStatusTab('pending');
                  else if (s.label === '已处理' || s.label === '已通过') setActiveStatusTab('done');
                  else if (s.label === '已驳回') setActiveStatusTab('rejected');
                  setPage(1);
                }} style={{
                  background: 'white', borderRadius: 8, padding: '14px 18px',
                  display: 'flex', alignItems: 'center', gap: 12, border: '1px solid var(--border-color)',
                  cursor: 'pointer',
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

            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, marginBottom: 14, background: 'white', borderRadius: 8, border: '1px solid var(--border-color)' }}>
              <thead>
                <tr style={{ background: 'var(--bg-subtle)' }}>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', fontSize: 12 }}>审批状态</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', fontSize: 12 }}>数量</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', fontSize: 12 }}>说明</th>
                </tr>
              </thead>
              <tbody>
                {[{ status: '待审批', count: counts.pending, desc: '等待处理的审批' }, { status: '已处理', count: counts.done, desc: '已完成审批' }].map(r => (
                  <tr key={r.status}><td style={{ padding: '8px 12px' }}>{r.status}</td><td style={{ padding: '8px 12px', color: 'var(--primary-color)' }}>{r.count}</td><td style={{ padding: '8px 12px', color: 'var(--text-muted)' }}>{r.desc}</td></tr>
                ))}
              </tbody>
            </table>

            {/* Filter bar */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14, flexWrap: 'wrap',
              padding: '12px 14px', background: '#fafbfc', borderRadius: 8, border: '1px solid var(--border-color)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>审批类型</span>
                <select value={typeFilter} onChange={e => { setTypeFilter(e.target.value); setPage(1); }}
                  style={filterSelectStyle}>
                  <option value="">全部</option>
                  {typeOptions.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>状态</span>
                <select value={statusDropdownFilter} onChange={e => { setStatusDropdownFilter(e.target.value); setPage(1); }}
                  style={filterSelectStyle}>
                  <option value="">全部</option>
                  {isTodo && <option value="pending">待审批</option>}
                  {isTodo && <option value="done">已处理</option>}
                  {isApply && <option value="applied">审批中</option>}
                  {isApply && <option value="done">已通过</option>}
                  {isApply && <option value="rejected">已驳回</option>}
                </select>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>日期</span>
                <input type="date" value={dateFrom} onChange={e => { setDateFrom(e.target.value); setPage(1); }}
                  style={dateInputStyle} placeholder="开始" />
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>~</span>
                <input type="date" value={dateTo} onChange={e => { setDateTo(e.target.value); setPage(1); }}
                  style={dateInputStyle} placeholder="结束" />
              </div>
              <div style={{ flex: 1, minWidth: 160, position: 'relative' }}>
                <svg style={{ position: 'absolute', left: 8, top: 7 }} width="14" height="14" viewBox="0 0 24 24" fill="var(--text-muted)">
                  <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
                </svg>
                <input type="text" placeholder="搜索审批内容/发起人" value={approvalSearch}
                  onChange={e => { setApprovalSearch(e.target.value); setPage(1); }}
                  style={searchInputStyle} />
              </div>
              <button onClick={() => { setTypeFilter(''); setStatusDropdownFilter(''); setDateFrom(''); setDateTo(''); setApprovalSearch(''); setPage(1); }}
                style={resetFilterBtnStyle}>重置</button>
            </div>

            {/* Status tabs */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                {(isTodo
                  ? [{ key: 'pending', label: '待审批' }, { key: 'done', label: '已处理' }, { key: 'all', label: '全部' }]
                  : [{ key: 'pending', label: '审批中' }, { key: 'done', label: '已通过' }, { key: 'rejected', label: '已驳回' }, { key: 'all', label: '全部' }]
                ).map(t => (
                  <button key={t.key} onClick={() => { setActiveStatusTab(t.key); setPage(1); setSelectedIds(new Set()); }}
                    className={`approval-tab ${t.key === activeStatusTab ? 'active' : ''}`}>
                    {t.label}
                  </button>
                ))}
              </div>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共 {filteredItems.length} 条记录</span>
            </div>

            {/* Batch action bar */}
            {isTodo && selectedIds.size > 0 && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12,
                padding: '8px 14px', background: '#f0f4ff', borderRadius: 6, border: '1px solid #d6e4ff'
              }}>
                <span style={{ fontSize: 13, color: 'var(--primary-color)', fontWeight: 500 }}>
                  已选 {selectedIds.size} 项
                </span>
                <button onClick={() => handleBatchAction(true)} disabled={batchProcessing}
                  style={batchApproveBtnStyle}>{batchProcessing ? '处理中...' : '批量同意'}</button>
                <button onClick={() => handleBatchAction(false)} disabled={batchProcessing}
                  style={batchRejectBtnStyle}>{batchProcessing ? '处理中...' : '批量驳回'}</button>
                <button onClick={() => setSelectedIds(new Set())}
                  style={{ ...batchNeutralBtnStyle, marginLeft: 'auto' }}>取消选择</button>
              </div>
            )}

            {/* Summary Stats Table */}
            {isTodo && (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, marginBottom: 12 }}>
                <thead>
                  <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                    <th style={{ padding: '8px 14px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>状态</th>
                    <th style={{ padding: '8px 14px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>数量</th>
                    <th style={{ padding: '8px 14px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>说明</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid var(--bg-hover)' }}>
                    <td style={{ padding: '8px 14px', color: '#ff7d00', fontWeight: 500 }}>待审批</td>
                    <td style={{ padding: '8px 14px', fontWeight: 600, color: 'var(--text-primary)' }}>{counts.pending}</td>
                    <td style={{ padding: '8px 14px', color: 'var(--text-muted)' }}>需要您审批的申请</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid var(--bg-hover)' }}>
                    <td style={{ padding: '8px 14px', color: '#00b42a', fontWeight: 500 }}>已处理</td>
                    <td style={{ padding: '8px 14px', fontWeight: 600, color: 'var(--text-primary)' }}>{counts.done}</td>
                    <td style={{ padding: '8px 14px', color: 'var(--text-muted)' }}>已完成审批的申请</td>
                  </tr>
                </tbody>
              </table>
            )}

            {/* Table */}
            {filteredItems.length === 0 ? (
              <div className="approval-empty">
                <svg width="60" height="60" viewBox="0 0 120 120" fill="var(--border-color)">
                  <rect width="120" height="120" rx="12"/>
                  <rect x="40" y="35" width="40" height="4" rx="2" fill="#c9cdd4"/>
                  <rect x="35" y="48" width="50" height="4" rx="2" fill="#c9cdd4"/>
                  <rect x="38" y="61" width="44" height="4" rx="2" fill="#c9cdd4"/>
                </svg>
                <p className="empty-title">暂无{isTodo ? '待办' : '申请'}</p>
                <p className="empty-desc">当有新的审批事项时，将在此显示。</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                {/* Column header */}
                <div style={{
                  display: 'grid', gridTemplateColumns: isTodo
                    ? '32px 80px 1fr 80px 80px 100px 70px 120px'
                    : '32px 80px 1fr 80px 100px 70px 100px',
                  padding: '10px 0', borderBottom: '2px solid var(--border-color)',
                  fontSize: 12, color: 'var(--text-muted)', alignItems: 'center'
                }}>
                  {isTodo && <div style={{ textAlign: 'center' }}>
                    <input type="checkbox" checked={allSelected} onChange={toggleSelectAll} style={{ cursor: 'pointer' }} />
                  </div>}
                  <div>审批类型</div>
                  <div>标题</div>
                  <div>申请人</div>
                  {isTodo && <div>部门</div>}
                  <div>时间</div>
                  <div style={{ textAlign: 'center' }}>紧急程度</div>
                  {isTodo ? <div style={{ textAlign: 'center' }}>操作</div> : <div style={{ textAlign: 'center' }}>状态</div>}
                </div>

                {pagedItems.map(item => {
                  const isExpanded = expandedId === item.id;
                  const isSelected = selectedIds.has(item.id);
                  const sc = statusColor(item.status);

                  return (
                    <div key={item.id}>
                      <div
                        onClick={() => {
                          if (isTodo && item.status === 'pending') setProcessingItem(item);
                          else setExpandedId(isExpanded ? null : item.id);
                        }}
                        style={{
                          display: 'grid', gridTemplateColumns: isTodo
                            ? '32px 80px 1fr 80px 80px 100px 70px 120px'
                            : '32px 80px 1fr 80px 100px 70px 100px',
                          padding: '12px 0', borderBottom: '1px solid var(--bg-hover)',
                          alignItems: 'center', cursor: 'pointer',
                          background: isExpanded ? '#fafbfc' : 'transparent',
                          transition: 'background 0.15s',
                        }}
                        onMouseEnter={e => { if (!isExpanded) (e.currentTarget as HTMLElement).style.background = '#fafbfc'; }}
                        onMouseLeave={e => { if (!isExpanded) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
                      >
                        {isTodo && <div style={{ textAlign: 'center' }} onClick={e => { e.stopPropagation(); toggleSelect(item.id); }}>
                          <input type="checkbox" checked={isSelected} onChange={() => {}} style={{ cursor: 'pointer' }} />
                        </div>}
                        <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{item.type}</div>
                        <div style={{ fontSize: 14, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {item.title}
                        </div>
                        <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{item.applicant}</div>
                        {isTodo && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.dept || '-'}</div>}
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.time}</div>
                        <div style={{ textAlign: 'center' }}>{urgencyBadge(item.urgency)}</div>
                        {isTodo ? (
                          <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }} onClick={e => e.stopPropagation()}>
                            {item.status === 'pending' ? (
                              <>
                                <button onClick={() => handleApprove(item, true)}
                                  style={approveBtnStyle}>同意</button>
                                <button onClick={() => handleApprove(item, false)}
                                  style={rejectBtnStyle}>驳回</button>
                              </>
                            ) : (
                              <span style={{ fontSize: 12, padding: '4px 10px', borderRadius: 4,
                                background: sc.bg, color: sc.color }}>{statusLabel(item.status)}</span>
                            )}
                          </div>
                        ) : (
                          <div style={{ textAlign: 'center' }}>
                            <span style={{ fontSize: 12, padding: '4px 10px', borderRadius: 4,
                              background: sc.bg, color: sc.color }}>{statusLabel(item.status)}</span>
                          </div>
                        )}
                      </div>

                      {/* Expanded detail row */}
                      {isExpanded && (
                        <div style={{
                          padding: '14px 20px', marginBottom: 4,
                          background: '#fafbfc', borderBottom: '1px solid var(--bg-hover)',
                          borderLeft: '3px solid var(--primary-color)',
                        }}>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px', fontSize: 13 }}>
                            <div><span style={{ color: 'var(--text-muted)' }}>审批类型：</span>{item.type}</div>
                            <div><span style={{ color: 'var(--text-muted)' }}>标题：</span>{item.title}</div>
                            <div><span style={{ color: 'var(--text-muted)' }}>申请人：</span>{item.applicant}</div>
                            <div><span style={{ color: 'var(--text-muted)' }}>部门：</span>{item.dept || '-'}</div>
                            <div><span style={{ color: 'var(--text-muted)' }}>提交时间：</span>{item.time}</div>
                            <div><span style={{ color: 'var(--text-muted)' }}>紧急程度：</span>{urgencyBadge(item.urgency)}</div>
                            <div><span style={{ color: 'var(--text-muted)' }}>状态：</span>
                              <span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 12,
                                background: sc.bg, color: sc.color }}>{statusLabel(item.status)}</span>
                            </div>
                          </div>
                          {isApply && item.status === 'rejected' && (
                            <div style={{ marginTop: 10, padding: '8px 12px', background: '#fff2f0', borderRadius: 4, fontSize: 12, color: 'var(--danger)' }}>
                              驳回原因：申请材料不符合审批要求，请补充相关信息后重新提交。
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Pagination */}
                <div style={{ padding: '12px 0', fontSize: 12, color: 'var(--text-muted)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span>共 {filteredItems.length} 条记录，第 {page}/{totalPages} 页</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <button disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}
                        style={pageBtnStyle(page <= 1)}>&lt;</button>
                      {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                        let pageNum: number;
                        if (totalPages <= 7) {
                          pageNum = i + 1;
                        } else if (page <= 4) {
                          pageNum = i + 1;
                        } else if (page >= totalPages - 3) {
                          pageNum = totalPages - 6 + i;
                        } else {
                          pageNum = page - 3 + i;
                        }
                        return (
                          <button key={pageNum} onClick={() => setPage(pageNum)} style={{
                            padding: '4px 10px', fontSize: 12, borderRadius: 4, cursor: 'pointer',
                            border: pageNum === page ? '1px solid var(--primary-color)' : '1px solid var(--border-color)',
                            background: pageNum === page ? 'var(--primary-color)' : 'white',
                            color: pageNum === page ? 'white' : 'var(--text-secondary)'
                          }}>{pageNum}</button>
                        );
                      })}
                      <button disabled={page >= totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                        style={pageBtnStyle(page >= totalPages)}>&gt;</button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* 我的委托 */}
        {activeMainTab === 'delegate' && (
          <div>
            <div style={{ padding: '14px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 14, fontWeight: 500 }}>委托记录</span>
              <button onClick={() => { setDelegateForm({}); setShowDelegate(true); }}
                style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>+ 新建委托</button>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border-color)', background: '#fafbfc' }}>
                  <th style={thStyle}>委托人</th>
                  <th style={thStyle}>被委托人</th>
                  <th style={thStyle}>委托范围</th>
                  <th style={thStyle}>生效日期</th>
                  <th style={thStyle}>状态</th>
                </tr>
              </thead>
              <tbody>
                {delegates.map(d => (
                  <tr key={d.id} style={{ borderBottom: '1px solid var(--bg-hover)' }}>
                    <td style={tdStyle}>{d.delegator}</td>
                    <td style={tdStyle}>{d.delegate}</td>
                    <td style={{ ...tdStyle, color: 'var(--text-secondary)' }}>{d.types}</td>
                    <td style={{ ...tdStyle, fontSize: 12, color: 'var(--text-muted)' }}>{d.startDate} ~ {d.endDate}</td>
                    <td style={tdStyle}>
                      <span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 12,
                        background: d.status === '生效中' ? '#f0fff4' : 'var(--bg-hover)',
                        color: d.status === '生效中' ? 'var(--success)' : 'var(--text-muted)' }}>{d.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ padding: '12px 0', fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' }}>共 {delegates.length} 条记录</div>
          </div>
        )}

        {/* 常用审批意见 */}
        {activeMainTab === 'common' && (
          <div>
            <div style={{ padding: '14px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 14, fontWeight: 500 }}>常用审批意见</span>
              <button onClick={() => setShowOpinion(true)}
                style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>+ 新增意见</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {opinions.map((o, i) => (
                <div key={o.id} style={{ padding: '14px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: i < opinions.length - 1 ? '1px solid var(--bg-hover)' : 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ width: 24, height: 24, borderRadius: '50%', background: '#f0f4ff', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}>{o.id}</span>
                    <span style={{ fontSize: 14 }}>{o.text}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>使用 {o.usedCount} 次</span>
                    <a onClick={() => setOpinionEditedIds(prev => { const next = new Set(prev); if (next.has(o.id)) next.delete(o.id); else next.add(o.id); return next; })}
                      style={{ color: opinionEditedIds.has(o.id) ? 'var(--success)' : 'var(--primary-color)', cursor: 'pointer', fontSize: 12, marginRight: 12 }}>
                      {opinionEditedIds.has(o.id) ? '已编辑' : '编辑'}</a>
                    <a onClick={() => handleDeleteOpinion(o.id)}
                      style={{ color: opinionDeletedIds.has(o.id) ? 'var(--danger)' : 'var(--text-muted)', cursor: 'pointer', fontSize: 12, textDecoration: opinionDeletedIds.has(o.id) ? 'line-through' : 'none' }}>
                      {opinionDeletedIds.has(o.id) ? '已删除' : '删除'}</a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Approval modal */}
        {processingItem && (
          <div onClick={() => setProcessingItem(null)} style={modalOverlayStyle}>
            <div onClick={e => e.stopPropagation()} style={modalContentStyle}>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>审批处理</h3>
              <div style={{ background: '#fafbfc', borderRadius: 8, padding: 16, marginBottom: 16 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 16px' }}>
                  <div style={{ fontSize: 14, fontWeight: 500, gridColumn: '1 / -1', marginBottom: 4 }}>{processingItem.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>类型：{processingItem.type}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>申请人：{processingItem.applicant}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>部门：{processingItem.dept || '-'}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>时间：{processingItem.time}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>紧急程度：{processingItem.urgency === 'urgent' ? '紧急' : processingItem.urgency === 'important' ? '重要' : '普通'}</div>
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
                  {opinions.slice(0, 6).map(o => (
                    <span key={o.id} onClick={() => setApprovalComment(o.text)} style={{
                      padding: '4px 10px', background: 'var(--bg-hover)', borderRadius: 4, fontSize: 12,
                      cursor: 'pointer', color: 'var(--text-secondary)',
                      border: approvalComment === o.text ? '1px solid var(--primary-color)' : '1px solid transparent'
                    }}>{o.text}</span>
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button onClick={() => handleApprove(processingItem, false)} style={{
                  padding: '8px 22px', border: '1px solid var(--border-color)', borderRadius: 6,
                  background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)'
                }}>驳回</button>
                <button onClick={() => handleApprove(processingItem, true)} style={{
                  padding: '8px 22px', background: 'var(--primary-color)', color: 'white',
                  border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer'
                }}>同意</button>
              </div>
            </div>
          </div>
        )}

        {/* Create opinion modal */}
        {showOpinion && (
          <div onClick={() => setShowOpinion(false)} style={modalOverlayStyle}>
            <div onClick={e => e.stopPropagation()} style={modalContentStyle}>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>新增审批意见</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                  <span style={{ width: 56, fontSize: 13, color: 'var(--text-muted)', paddingTop: 8 }}>意见</span>
                  <textarea rows={3} placeholder="输入常用的审批意见" value={opinionText} onChange={e => setOpinionText(e.target.value)}
                    style={{ flex: 1, padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, resize: 'vertical' }} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
                <button onClick={() => { setOpinionText(''); setShowOpinion(false); }}
                  style={{ padding: '8px 20px', border: '1px solid var(--border-color)', borderRadius: 6, background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)' }}>取消</button>
                <button onClick={handleCreateOpinion}
                  style={{ padding: '8px 20px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer' }}>保存</button>
              </div>
            </div>
          </div>
        )}

        {/* Create delegate modal */}
        {showDelegate && (
          <div onClick={() => setShowDelegate(false)} style={modalOverlayStyle}>
            <div onClick={e => e.stopPropagation()} style={{ ...modalContentStyle, width: 480 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>新建委托</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  { label: '委托人', type: 'text', value: currentUserName || '当前用户' },
                  { label: '被委托人', type: 'text', placeholder: '请选择被委托人' },
                  { label: '委托范围', type: 'select', options: ['全部审批', ...delegateTypeOptions] },
                  { label: '开始日期', type: 'date' },
                  { label: '结束日期', type: 'date' },
                ].map(f => (
                  <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ width: 80, fontSize: 13, color: 'var(--text-muted)', flexShrink: 0 }}>{f.label}</span>
                    {f.type === 'select' ? (
                      <select value={delegateForm[f.label] || ''}
                        onChange={e => setDelegateForm(prev => ({ ...prev, [f.label]: e.target.value }))}
                        style={formInputStyle}>
                        {(f as { options?: string[] }).options?.map(o => <option key={o} value={o}>{o}</option>)}
                      </select>
                    ) : (
                      <input type={f.type}
                        value={delegateForm[f.label] || (f as { value?: string }).value || ''}
                        onChange={e => setDelegateForm(prev => ({ ...prev, [f.label]: e.target.value }))}
                        placeholder={(f as { placeholder?: string }).placeholder}
                        style={formInputStyle} />
                    )}
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
                <button onClick={() => { setDelegateForm({}); setShowDelegate(false); }}
                  style={{ padding: '8px 20px', border: '1px solid var(--border-color)', borderRadius: 6, background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)' }}>取消</button>
                <button onClick={handleCreateDelegate}
                  style={{ padding: '8px 20px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer' }}>确认</button>
              </div>
            </div>
          </div>
        )}
      </div>
    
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

// ===== Style objects =====

const pageBtnStyle = (disabled: boolean): React.CSSProperties => ({
  padding: '4px 8px', fontSize: 12, borderRadius: 4, cursor: disabled ? 'default' : 'pointer',
  border: '1px solid var(--border-color)', background: 'white', color: disabled ? '#c9cdd4' : 'var(--text-secondary)'
});

const filterSelectStyle: React.CSSProperties = {
  padding: '5px 8px', border: '1px solid var(--border-color)', borderRadius: 4,
  fontSize: 12, background: 'white', color: 'var(--text-secondary)', cursor: 'pointer',
};

const dateInputStyle: React.CSSProperties = {
  width: 120, padding: '5px 8px', border: '1px solid var(--border-color)', borderRadius: 4,
  fontSize: 12, color: 'var(--text-secondary)',
};

const searchInputStyle: React.CSSProperties = {
  width: '100%', padding: '6px 10px 6px 28px', border: '1px solid var(--border-color)',
  borderRadius: 4, fontSize: 12, boxSizing: 'border-box',
};

const resetFilterBtnStyle: React.CSSProperties = {
  padding: '5px 12px', border: '1px solid var(--border-color)', borderRadius: 4,
  background: 'white', fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer',
};

const approveBtnStyle: React.CSSProperties = {
  padding: '3px 10px', border: '1px solid var(--success)', borderRadius: 4,
  background: '#f0fff4', color: 'var(--success)', fontSize: 12, cursor: 'pointer', whiteSpace: 'nowrap',
};

const rejectBtnStyle: React.CSSProperties = {
  padding: '3px 10px', border: '1px solid var(--danger)', borderRadius: 4,
  background: '#fff2f0', color: 'var(--danger)', fontSize: 12, cursor: 'pointer', whiteSpace: 'nowrap',
};

const batchApproveBtnStyle: React.CSSProperties = {
  padding: '5px 14px', background: 'var(--success)', color: 'white',
  border: 'none', borderRadius: 4, fontSize: 12, cursor: 'pointer',
};

const batchRejectBtnStyle: React.CSSProperties = {
  padding: '5px 14px', background: 'var(--danger)', color: 'white',
  border: 'none', borderRadius: 4, fontSize: 12, cursor: 'pointer',
};

const batchNeutralBtnStyle: React.CSSProperties = {
  padding: '5px 14px', border: '1px solid var(--border-color)', borderRadius: 4,
  background: 'white', fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer',
};

const thStyle: React.CSSProperties = {
  padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400,
};

const tdStyle: React.CSSProperties = {
  padding: '12px 16px', fontSize: 13,
};

const modalOverlayStyle: React.CSSProperties = {
  position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
};

const modalContentStyle: React.CSSProperties = {
  background: 'white', borderRadius: 12, width: 520, padding: 28,
  boxShadow: '0 8px 40px rgba(0,0,0,0.12)', maxHeight: '90vh', overflow: 'auto',
};

const formInputStyle: React.CSSProperties = {
  flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13,
};

const urgentBadgeStyle: React.CSSProperties = {
  padding: '2px 8px', background: '#fff2f0', color: 'var(--danger)', borderRadius: 3, fontSize: 11, fontWeight: 500,
};

const importantBadgeStyle: React.CSSProperties = {
  padding: '2px 8px', background: '#fff7e6', color: 'var(--warning)', borderRadius: 3, fontSize: 11, fontWeight: 500,
};

const normalBadgeStyle: React.CSSProperties = {
  padding: '2px 8px', background: '#f0fff4', color: 'var(--success)', borderRadius: 3, fontSize: 11, fontWeight: 500,
};
