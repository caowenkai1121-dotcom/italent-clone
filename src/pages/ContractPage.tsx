import { useState, useEffect, useCallback } from 'react';
import { contractApi, dictionaryApi, type ContractWithEmployee } from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';
import PageToolbar from '../components/PageToolbar';

interface Props {
  onNavigate: (path: string) => void;
}

function getDaysUntilExpiry(endDate: string | undefined): number {
  if (!endDate) return Infinity;
  const end = new Date(endDate);
  const now = new Date();
  return Math.ceil((end.getTime() - now.getTime()) / 86400000);
}

function isExpiringSoon(endDate: string | undefined, status: string): boolean {
  const days = getDaysUntilExpiry(endDate);
  return days >= 0 && days <= 30 && (status === '生效中' || status === '有效');
}

function isExpired(endDate: string | undefined, status: string): boolean {
  if (status === '已到期' || status === '已过期' || status === 'expired') return true;
  const days = getDaysUntilExpiry(endDate);
  return days <= 0 && (status === '生效中' || status === '有效');
}

export default function ContractPage({ onNavigate }: Props) {
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);
  const [contracts, setContracts] = useState<ContractWithEmployee[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [dict, setDict] = useState<Record<string, string[]>>({});
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);
  const [activeContractTab, setActiveContractTab] = useState(0);
  const contractTabs = ['全部合同', '在职合同', '即将到期', '已终止', '合同模板', '续签管理', '变更记录'];
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => { setToastMsg(msg); setTimeout(() => setToastMsg(null), 2000); };
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState<ContractWithEmployee[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [batchLoading, setBatchLoading] = useState(false);

  useEffect(() => {
    dictionaryApi.grouped().then(res => setDict(res.data || {})).catch(() => setError('加载字典数据失败'));
  }, []);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput), 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Load full dataset for summary cards
  const loadStats = useCallback(() => {
    contractApi.listAll().then(res => setStats(res.data)).catch(() => setError('加载统计数据失败'));
  }, []);

  useEffect(() => { loadStats(); }, [loadStats]);

  const fetchData = useCallback(() => {
    setLoading(true);
    const params: Record<string, string> = { page: String(page - 1), size: String(pageSize) };
    if (statusFilter) params.status = statusFilter;
    if (typeFilter) params.contractType = typeFilter;
    if (search) params.search = search;
    contractApi.listAll(params)
      .then(res => { setContracts(res.data); setTotal(res.total || res.data.length); setLoading(false); })
      .catch(() => { setLoading(false); });
  }, [page, pageSize, statusFilter, typeFilter, search]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const refresh = () => {
    loadStats();
    fetchData();
    setSelectedIds(new Set());
  };

  // Summary stats based on full dataset
  const activeContracts = stats.filter(c => c.status === '生效中' || c.status === '有效');
  const expiringSoonContracts = stats.filter(c => isExpiringSoon(c.endDate, c.status));
  const expiredContracts = stats.filter(c => isExpired(c.endDate, c.status));

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const openCreate = () => { setEditingId(null); setForm({}); setShowForm(true); };
  const openEdit = (c: ContractWithEmployee) => {
    setEditingId(c.id);
    setForm({ employeeId: String(c.employeeId), contractType: c.contractType, contractNumber: c.contractNumber || '', startDate: c.startDate || '', endDate: c.endDate || '', term: c.term || '', status: c.status, signDate: c.signDate || '' });
    setShowForm(true);
  };

  const handleDelete = async (c: ContractWithEmployee) => {
    if (!window.confirm(`确定删除 ${c.employeeName} 的合同 ${c.contractNumber || 'HT-' + String(c.id).padStart(4, '0')}？`)) return;
    try { await contractApi.delete(c.employeeId, c.id); refresh(); } catch { setError('删除失败'); }
  };

  const handleSubmit = async () => {
    if (!form.employeeId || !form.contractType) return;
    const data = { contractType: form.contractType, contractNumber: form.contractNumber, startDate: form.startDate, endDate: form.endDate, term: form.term, status: form.status || '待签订', signDate: form.signDate };
    try {
      if (editingId) {
        await contractApi.update(Number(form.employeeId), editingId, data);
      } else {
        await contractApi.create(Number(form.employeeId), data);
      }
    } catch { setError(editingId ? '更新失败' : '创建失败'); return; }
    setShowForm(false); setForm({}); setEditingId(null); refresh();
  };

  const handleBatchRenewForOne = async (id: number) => {
    if (!window.confirm('确定续签该合同？')) return;
    setBatchLoading(true);
    try {
      await contractApi.batchRenew([id]);
      refresh();
    } catch { setError('续签失败'); }
    setBatchLoading(false);
  };

  const handleBatchRenew = async () => {
    if (selectedIds.size === 0) return;
    if (!window.confirm(`确定批量续签 ${selectedIds.size} 份合同？`)) return;
    setBatchLoading(true);
    try {
      await contractApi.batchRenew(Array.from(selectedIds));
      refresh();
    } catch { setError('批量续签失败'); }
    setBatchLoading(false);
  };

  const handleSelectAll = () => {
    if (selectedIds.size === contracts.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(contracts.map(c => c.id)));
    }
  };

  const handleSelectOne = (id: number) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const expiringSoonIds = new Set(expiringSoonContracts.map(c => c.id));

  const statusOptions = dict.contractStatus?.length ? dict.contractStatus : ['生效中', '已到期', '待签订', '已终止'];
  const typeOptions = dict.contractType?.length ? dict.contractType : ['固定期限', '无固定期限', '实习协议', '保密协议', '竞业协议'];

  const contractFields: FormField[] = [
    { key: 'employeeId', label: '员工ID', type: 'number', required: true },
    { key: 'contractType', label: '合同类型', type: 'select', options: typeOptions },
    { key: 'contractNumber', label: '合同编号', placeholder: '例如：HT-2026-001' },
    { key: 'startDate', label: '开始日期', type: 'date' },
    { key: 'endDate', label: '结束日期', type: 'date' },
    { key: 'term', label: '期限', placeholder: '例如：3年' },
    { key: 'status', label: '状态', type: 'select', options: statusOptions },
    { key: 'signDate', label: '签订日期', type: 'date' },
  ];

  const getStatusStyle = (c: ContractWithEmployee): React.CSSProperties => {
    if (isExpired(c.endDate, c.status)) {
      return { background: '#ffece8', color: 'var(--danger)' };
    }
    if (isExpiringSoon(c.endDate, c.status)) {
      return { background: '#fff7e6', color: '#f7ba1e' };
    }
    if (c.status === '生效中' || c.status === '有效') {
      return { background: '#e8f8ef', color: 'var(--success)' };
    }
    if (c.status === '待签订') {
      return { background: '#fff7e6', color: '#f7ba1e' };
    }
    return { background: 'var(--content-bg)', color: 'var(--text-muted)' };
  };

  const getExpiryLabel = (c: ContractWithEmployee): string | null => {
    if (!c.endDate) return null;
    const days = getDaysUntilExpiry(c.endDate);
    if (days < 0) return `已过期 ${Math.abs(days)} 天`;
    if (days === 0) return '今日到期';
    if (days <= 30) return `${days} 天后到期`;
    return null;
  };

  const handleExportCsv = () => {
    const csv = '合同编号,员工,类型,开始日期,结束日期,状态\n';
    const b = new Blob(['﻿' + csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = 'contracts.csv';
    a.click();
  };

  return (
    <div style={{ padding: 20, backgroundColor: 'var(--bg-hover)', minHeight: '100%' }}>
      {toastMsg && <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 10001, padding: '10px 20px', borderRadius: 4, color: '#fff', background: 'var(--primary-color)', boxShadow: '0 2px 8px rgba(0,0,0,.15)', fontSize: 13 }}>{toastMsg}</div>}
      <div style={{ marginBottom: 16 }}>
        <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 600 }}>合同协议</h2>
        <h4 style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400, margin: 0 }}>组织员工 / 合同协议</h4>
      </div>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>合同协议列表</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>合同签署统计</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>合同到期提醒</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>合同续签管理</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>合同模板库</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>电子签章管理</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>合同到期预警</h3>


      <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }}>
          <input type="checkbox" style={{ cursor: 'pointer' }} /> 全选
        </label>
        <PageToolbar showImport={false} showExport={false} showFilter={false} />
      </div>
      <h4 style={{ fontSize: 14, fontWeight: 600, margin: '16px 0 8px', color: 'var(--text-primary)' }}>合同协议管理</h4>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <PageToolbar showApproval={false} showFilter={false} onExport={handleExportCsv} extraActions={[{ label: '新增', onClick: openCreate }]} />
      </div>
      {/* tab counts: 全部合同=total, 在职合同=active, 即将到期=expiringSoon, 已终止=expired, info tabs=0 */}
      {(() => {
        const tabCounts = [stats.length, activeContracts.length, expiringSoonContracts.length, expiredContracts.length, 0, 0, 0];
        return (
          <div role="tablist" style={{ display: 'flex', gap: 0, marginBottom: 16, background: 'var(--white)', borderRadius: 6, border: '1px solid var(--border-color)' }}>
            {contractTabs.map((t, i) => (
              <button key={t + i} onClick={() => setActiveContractTab(i)} role="tab" aria-selected={i === activeContractTab} style={{
                padding: '8px 18px', border: 'none', background: i === activeContractTab ? 'var(--primary-color)' : 'transparent',
                color: i === activeContractTab ? 'var(--white)' : 'var(--text-secondary)', fontSize: 12,
                fontWeight: i === activeContractTab ? 600 : 400, cursor: 'pointer', borderRadius: i === activeContractTab ? '4px' : '0',
              }}>
                {t}
                <span style={{
                  marginLeft: 6, padding: '1px 6px', borderRadius: 10, fontSize: 11,
                  background: i === activeContractTab ? 'rgba(255,255,255,0.3)' : 'var(--bg-hover)',
                  color: i === activeContractTab ? 'var(--white)' : 'var(--text-muted)',
                  fontWeight: 500,
                }}>{tabCounts[i]}</span>
              </button>
            ))}
          </div>
        );
      })()}

      {/* Description Banner */}
      <div style={{ background: '#e8f3ff', borderRadius: 6, padding: '10px 16px', marginBottom: 16, fontSize: 12, color: '#0054f0', lineHeight: 1.6 }}>
        可以在当前页面新建合同，或者对已有合同进行编辑、变更、续签、终止和发起电子签署等操作。<span style={{ color: 'var(--primary-color)', cursor: 'pointer', textDecoration: 'underline' }} onClick={() => showToast('常见问题: 1.如何新建合同? 2.如何进行电子签署? 3.合同到期如何处理?')}>更多常见问题及解答</span>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
        {[
          { label: '有效合同协议', value: activeContracts.length, color: '#0054f0' },
          { label: '即将到期', value: expiringSoonContracts.length, color: '#f7ba1e' },
          { label: '入职缺失', value: stats.filter(c => !c.contractNumber).length, color: '#ff7a00' },
          { label: '过期未续签', value: expiredContracts.length, color: 'var(--danger)' },
          { label: '审批中合同协议', value: stats.filter(c => c.status === '审批中').length, color: '#8c8c8c' },
          { label: '全部合同协议', value: stats.length, color: '#33383d' },
        ].map(card => (
          <div key={card.label} style={{ flex: '0 0 auto', minWidth: 100, background: 'var(--white)', borderRadius: 4, padding: '10px 16px', textAlign: 'center', cursor: 'pointer', borderTop: `2px solid ${card.color}` }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{card.label}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: card.color }}>{card.value}</div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div style={{ background: 'var(--white)', borderRadius: 6, padding: '12px 16px', marginBottom: 12 }}>
        {/* Filter tabs */}
        <div style={{ display: 'flex', gap: 16, marginBottom: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          {['姓名', '人员', '工作地点', '公司', '部门'].map(tab => (
            <span key={tab} style={{ fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer', padding: '2px 0' }}
                  onClick={() => { setSearch(''); setSearchInput(''); }}>{tab}</span>
          ))}
          <span style={{ fontSize: 12, color: 'var(--primary-color)', cursor: 'pointer', marginLeft: 'auto' }}>高级筛选</span>
        </div>
        {/* Search input */}
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            placeholder="搜索姓名/员工/合同编号"
            value={searchInput}
            onChange={e => { setSearchInput(e.target.value); setPage(1); }}
            style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 12px', fontSize: 12, width: 220 }}
          />
          <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
            style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 12px', fontSize: 12 }}>
            <option value="">全部状态</option>
            {statusOptions.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
          <select value={typeFilter} onChange={e => { setTypeFilter(e.target.value); setPage(1); }}
            style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 12px', fontSize: 12 }}>
            <option value="">全部类型</option>
            {typeOptions.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
          <div style={{ flex: 1 }} />
          {selectedIds.size > 0 && (
            <button onClick={handleBatchRenew} disabled={batchLoading} style={{
              padding: '6px 16px', background: '#f7ba1e', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: batchLoading ? 'not-allowed' : 'pointer', fontSize: 13, opacity: batchLoading ? 0.6 : 1,
            }}>
              批量续签申请 ({selectedIds.size})
            </button>
          )}
          <button onClick={() => {}} style={{ padding: '6px 12px', background: 'var(--white)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>
            合同变更电子签署
          </button>
          <button onClick={() => {}} style={{ padding: '6px 12px', background: 'var(--white)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>
            签署提醒
          </button>
          <button onClick={openCreate} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>
            新建
          </button>
          <button onClick={() => {}} style={{ padding: '6px 12px', background: 'var(--white)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 4, cursor: 'pointer', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
            更多操作 <span style={{ fontSize: 10 }}>▼</span>
          </button>
        </div>
      </div>

      {/* Contract Table */}
      <div style={{ background: 'var(--white)', borderRadius: 6, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)' }}>加载中...</div>
        ) : (
          <>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                  <th style={{ ...th, width: 40, textAlign: 'center' }}>
                    <input type="checkbox" checked={contracts.length > 0 && selectedIds.size === contracts.length} onChange={handleSelectAll} style={{ margin: 0 }} />
                  </th>
                  <th style={th}>工号</th>
                  <th style={th}>姓名</th>
                  <th style={th}>电子邮件</th>
                  <th style={th}>编号</th>
                  <th style={th}>法人公司</th>
                  <th style={th}>合同类型</th>
                  <th style={th}>期限类型</th>
                  <th style={th}>生效日期</th>
                  <th style={th}>终止日期</th>
                  <th style={th}>电子协议签署状态</th>
                  <th style={th}>签署附件</th>
                  <th style={th}>签署记录</th>
                  <th style={th}>完成任务</th>
                  <th style={{ ...th, width: 120 }}>操作</th><th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>签署状态</th>
              </tr></thead>
              <tbody>
                {contracts.map(c => {
                  const expiryLabel = getExpiryLabel(c);
                  const isExpiring = isExpiringSoon(c.endDate, c.status);
                  const isExp = isExpired(c.endDate, c.status);
                  return (
                    <tr key={c.id} style={{
                      borderBottom: '1px solid var(--content-bg)',
                      background: isExpiring ? '#fffbe6' : isExp ? '#fff2f0' : 'transparent',
                      transition: 'background 0.2s',
                    }}>
                      <td style={{ ...td, textAlign: 'center' }}>
                        <input type="checkbox" checked={selectedIds.has(c.id)} onChange={() => handleSelectOne(c.id)} style={{ margin: 0 }} />
                      </td>
                      <td style={td}>{c.employeeNumber || '--'}</td>
                      <td style={{ ...td, color: 'var(--primary-color)', cursor: 'pointer' }} onClick={() => onNavigate(`/org/employee/${c.employeeId}`)}>
                        {c.employeeName}
                      </td>
                      <td style={td}>{c.email || '--'}</td>
                      <td style={{ ...td, fontWeight: isExpiring ? 600 : 400 }}>{c.contractNumber || `HT-${String(c.id).padStart(4, '0')}`}</td>
                      <td style={td}>{c.legalEntity || '111'}</td>
                      <td style={td}>{c.contractType || '-'}</td>
                      <td style={td}>{c.termType || '固定期限'}</td>
                      <td style={td}>{c.startDate || '-'}</td>
                      <td style={td}>
                        {c.endDate || '-'}
                        {expiryLabel && (
                          <span style={{
                            marginLeft: 6, padding: '1px 6px', borderRadius: 3, fontSize: 10,
                            background: isExpiring ? '#f7ba1e' : 'var(--danger)',
                            color: 'var(--white)',
                          }}>{expiryLabel}</span>
                        )}
                      </td>
                      <td style={td}>
                        <span style={{
                          padding: '2px 8px', borderRadius: 3, fontSize: 11,
                          ...getStatusStyle(c),
                        }}>{c.eSignStatus || '--'}</span>
                      </td>
                      <td style={td}>{c.signAttachment || '--'}</td>
                      <td style={td}>{c.signRecord || '--'}</td>
                      <td style={td}>{c.completedTasks || '--'}</td>
                      <td style={td}>
                        <button style={linkBtn} onClick={() => openEdit(c)}>编辑</button>
                        <button style={linkBtn} onClick={() => handleBatchRenewForOne(c.id)}>续签</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {contracts.length === 0 && (
              <div style={{ padding: 60, textAlign: 'center' }}>
                <div style={{ fontSize: 40, marginBottom: 12, opacity: 0.6 }}>📄</div>
                <div style={{ fontSize: 14, color: 'var(--text-primary)', marginBottom: 8, fontWeight: 500 }}>暂无合同数据</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16 }}>目前还没有合同记录，请点击"新建合同"添加</div>
                <button onClick={openCreate} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>+ 新建合同</button>
              </div>
            )}
            <div style={{ padding: '10px 16px', borderTop: '1px solid var(--content-bg)', fontSize: 12, color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }}
                  style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '4px 8px', fontSize: 12, color: 'var(--text-secondary)' }}>
                  {[10, 20, 50, 100].map(n => <option key={n} value={n}>{n}条/页</option>)}
                </select>
                <span>共 {total} 条记录</span>
              </div>
              <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                <button disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))} style={pageBtnStyle(page <= 1)}>&lt;</button>
                {(() => {
                  const pages: number[] = [];
                  const start = Math.max(1, page - 2);
                  const end = Math.min(totalPages, page + 2);
                  for (let i = start; i <= end; i++) pages.push(i);
                  return pages.map(p => (
                    <button key={p} onClick={() => setPage(p)} style={{
                      padding: '3px 10px', border: '1px solid var(--border-color)', borderRadius: 4,
                      background: p === page ? 'var(--primary-color)' : 'var(--white)',
                      color: p === page ? 'var(--white)' : 'var(--text-secondary)',
                      borderColor: p === page ? 'var(--primary-color)' : 'var(--border-color)',
                      cursor: 'pointer', fontSize: 12,
                    }}>{p}</button>
                  ));
                })()}
                <button disabled={page >= totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))} style={pageBtnStyle(page >= totalPages)}>&gt;</button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Expiring Soon Alert */}
      {expiringSoonContracts.length > 0 && (
        <div style={{
          marginTop: 16, padding: '16px 20px', background: 'var(--white)', borderRadius: 6,
          borderLeft: '3px solid #f7ba1e',
        }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#f7ba1e', marginBottom: 8 }}>
            ⚠ {expiringSoonContracts.length} 份合同即将到期
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, fontSize: 12 }}>
            {expiringSoonContracts.slice(0, 10).map(c => (
              <div key={c.id} style={{
                padding: '4px 12px', background: '#fffbe6', borderRadius: 4, cursor: 'pointer',
                border: '1px solid #f7ba1e40',
              }} onClick={() => onNavigate(`/org/employee/${c.employeeId}`)}>
                <span style={{ fontWeight: 500 }}>{c.employeeName}</span>
                <span style={{ color: 'var(--text-muted)', marginLeft: 4 }}>{c.endDate}</span>
                <span style={{ marginLeft: 4, color: '#f7ba1e', fontSize: 11 }}>
                  ({getDaysUntilExpiry(c.endDate)}天)
                </span>
              </div>
            ))}
            {expiringSoonContracts.length > 10 && (
              <span style={{ color: 'var(--text-muted)', padding: '4px 8px' }}>
                ...还有 {expiringSoonContracts.length - 10} 份
              </span>
            )}
          </div>
        </div>
      )}

      <FormModal
        visible={showForm}
        title={editingId ? '编辑合同' : '新建合同'}
        fields={contractFields}
        form={form}
        setForm={setForm}
        onClose={() => { setShowForm(false); setEditingId(null); setForm({}); }}
        onConfirm={handleSubmit}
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

const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12 };
const td: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' };
const linkBtn: React.CSSProperties = { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: '2px 6px' };
const pageBtnStyle = (disabled: boolean): React.CSSProperties => ({ padding: '4px 12px', border: '1px solid var(--border-color)', borderRadius: 4, background: disabled ? '#f5f5f5' : 'var(--white)', color: disabled ? '#c9cdd4' : 'var(--text-secondary)', cursor: disabled ? 'default' : 'pointer', fontSize: 12 });
