import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { signApi, type SignItem } from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';
import PageToolbar from '../components/PageToolbar';

const tabs = ['全部', '待签署', '已完成', '已过期'];

const signFields: FormField[] = [
  { key: 'documentName', label: '文件名称', required: true },
  { key: 'documentType', label: '类型', placeholder: '例如：劳动合同' },
  { key: 'status', label: '状态', type: 'select', options: ['待签署', '已完成', '已过期'] },
  { key: 'signDate', label: '签署日期', type: 'date' },
  { key: 'expireDate', label: '截止日期', type: 'date' },
  { key: 'realName', label: '签署人' },
];

const quickTemplates = [
  { label: '劳动合同模板', documentType: '劳动合同', documentName: '劳动合同' },
  { label: '保密协议模板', documentType: '保密协议', documentName: '保密协议' },
  { label: '竞业协议模板', documentType: '竞业协议', documentName: '竞业协议' },
  { label: '实习协议模板', documentType: '实习协议', documentName: '实习协议' },
];

const statusCfg: Record<string, { bg: string; color: string }> = {
  '待签署': { bg: '#fff7e6', color: 'var(--warning)' },
  '已完成': { bg: '#f0fff4', color: 'var(--success)' },
  '已过期': { bg: '#fff2f0', color: 'var(--danger)' },
};

export default function SignPage() {
  const [activeTab, setActiveTab] = useState('全部');
  const [signSearch, setSignSearch] = useState('');
  const [signingItem, setSigningItem] = useState<SignItem | null>(null);
  const [signs, setSigns] = useState<SignItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [signing, setSigning] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Signature pad
  const [sigActive, setSigActive] = useState(false);
  const [sigDrawn, setSigDrawn] = useState(false);
  const sigCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sigDrawingRef = useRef(false);
  const sigLastRef = useRef<{ x: number; y: number } | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2500);
  }, []);

  const fetchSigns = useCallback(() => {
    setLoading(true); setError('');
    signApi.list().then(data => { setSigns(data); setLoading(false); }).catch(() => { setError('加载签署记录失败'); setLoading(false); });
  }, []);

  useEffect(() => { fetchSigns(); }, [fetchSigns]);

  const refresh = () => { setSelectedIds(new Set()); fetchSigns(); };
  const openCreate = () => { setEditingId(null); setForm({}); setShowForm(true); };
  const openEdit = (s: SignItem) => {
    setEditingId(s.id);
    setForm({ documentName: s.documentName, documentType: s.documentType || '', status: s.status, signDate: s.signDate || '', expireDate: s.expireDate || '', realName: s.realName || '' });
    setShowForm(true);
  };
  const openTpl = (tpl: typeof quickTemplates[number]) => {
    setEditingId(null);
    setForm({ documentName: tpl.documentName, documentType: tpl.documentType, status: '待签署', signDate: '', expireDate: '', realName: '' });
    setShowForm(true);
  };

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`确定删除签署记录「${name}」？`)) return;
    try { await signApi.delete(id); refresh(); showToast(`已删除「${name}」`); } catch { showToast('删除失败', 'error'); }
  };

  const handleSubmit = async () => {
    if (!form.documentName) return;
    const data: Partial<SignItem> = { documentName: form.documentName, documentType: form.documentType, status: form.status || '待签署', signDate: form.signDate || null, expireDate: form.expireDate || null, realName: form.realName };
    try {
      if (editingId) { await signApi.update(editingId, data); } else { await signApi.create(data); }
    } catch { showToast(editingId ? '更新失败' : '创建失败', 'error'); return; }
    setShowForm(false); setForm({}); setEditingId(null); refresh();
    showToast(editingId ? '编辑成功' : '新建成功');
  };

  const filtered = useMemo(() => {
    const q = signSearch.toLowerCase();
    return (activeTab === '全部' ? signs : signs.filter(s => s.status === activeTab)).filter(s =>
      !signSearch || s.documentName.toLowerCase().includes(q) || (s.documentType && s.documentType.toLowerCase().includes(q)) || (s.realName && s.realName.toLowerCase().includes(q))
    );
  }, [signs, activeTab, signSearch]);

  const counts = useMemo(() => ({
    pending: signs.filter(s => s.status === '待签署').length,
    done: signs.filter(s => s.status === '已完成').length,
    expired: signs.filter(s => s.status === '已过期').length,
    total: signs.length,
  }), [signs]);
  const signRate = counts.total > 0 ? ((counts.done / counts.total) * 100).toFixed(1) : '0.0';
  const barMax = Math.max(counts.pending, counts.done, counts.expired, 1);

  const toggleSelect = (id: number) => setSelectedIds(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const selectable = useMemo(() => filtered.filter(s => s.status === '待签署'), [filtered]);
  const allChecked = selectable.length > 0 && selectable.every(s => selectedIds.has(s.id));
  const toggleAll = () => {
    if (selectable.length === 0) return;
    const n = new Set(selectedIds);
    allChecked ? selectable.forEach(s => n.delete(s.id)) : selectable.forEach(s => n.add(s.id));
    setSelectedIds(n);
  };

  const batchSign = async () => {
    const toSign = signs.filter(s => selectedIds.has(s.id) && s.status === '待签署');
    if (toSign.length === 0) { showToast('没有可批量签署的记录', 'error'); return; }
    if (!window.confirm(`确认批量签署选中的 ${toSign.length} 条记录？`)) return;
    let fail = 0;
    for (const s of toSign) { try { await signApi.updateStatus(s.id, '已完成'); } catch { fail++; } }
    refresh();
    fail > 0 ? showToast(`${toSign.length - fail} 条签署成功，${fail} 条失败`, 'error') : showToast(`已批量签署 ${toSign.length} 条记录`);
  };

  const batchDelete = async () => {
    const toDelete = signs.filter(s => selectedIds.has(s.id));
    if (toDelete.length === 0) { showToast('没有选中的记录', 'error'); return; }
    if (!window.confirm(`确认删除选中的 ${toDelete.length} 条记录？`)) return;
    let fail = 0;
    for (const s of toDelete) { try { await signApi.delete(s.id); } catch { fail++; } }
    refresh();
    fail > 0 ? showToast(`删除 ${toDelete.length - fail} 条，${fail} 条失败`, 'error') : showToast(`已批量删除 ${toDelete.length} 条记录`);
  };

  // Signature canvas
  const openSignModal = (item: SignItem) => { setSigningItem(item); setSigActive(false); setSigDrawn(false); };
  const closeSignModal = () => { setSigningItem(null); setSigActive(false); setSigDrawn(false); };

  useEffect(() => {
    if (sigCanvasRef.current && sigActive) { const c = sigCanvasRef.current, r = c.getBoundingClientRect(); c.width = r.width; c.height = r.height; }
  }, [sigActive]);

  const sigStart = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!signingItem) return;
    setSigActive(true); sigDrawingRef.current = true; setSigDrawn(true);
    const c = sigCanvasRef.current; if (!c) return;
    const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    sigLastRef.current = { x, y };
    const ctx = c.getContext('2d'); if (ctx) { ctx.beginPath(); ctx.arc(x, y, 1, 0, Math.PI * 2); ctx.fillStyle = 'var(--text-primary)'; ctx.fill(); }
  };
  const sigMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!sigDrawingRef.current || !sigCanvasRef.current) return;
    const c = sigCanvasRef.current, r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const ctx = c.getContext('2d');
    if (ctx) { ctx.beginPath(); ctx.moveTo(sigLastRef.current?.x ?? x, sigLastRef.current?.y ?? y); ctx.lineTo(x, y); ctx.strokeStyle = 'var(--text-primary)'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
    sigLastRef.current = { x, y };
  };
  const sigEnd = () => { sigDrawingRef.current = false; sigLastRef.current = null; };
  const sigClear = () => {
    const c = sigCanvasRef.current; if (!c) return;
    c.getContext('2d')?.clearRect(0, 0, c.width, c.height);
    setSigDrawn(false); setSigActive(false);
  };

  const handleSign = async () => {
    if (!signingItem) return;
    setSigning(true);
    try { await signApi.updateStatus(signingItem.id, '已完成'); showToast(`「${signingItem.documentName}」签署完成`); closeSignModal(); fetchSigns(); } catch { setError('签署失败，请重试'); } finally { setSigning(false); }
  };

  const statCards = [
    { label: '签署总数', value: counts.total, color: 'var(--primary-color)' },
    { label: '待签署', value: counts.pending, color: 'var(--warning)' },
    { label: '已完成', value: counts.done, color: 'var(--success)' },
    { label: '签署率', value: signRate + '%', color: 'var(--primary-color)' },
  ];

  const noData = filtered.length === 0 && !loading && !error;

  const handleExportCsv = () => {
    const csv = '文件名称,类型,签署人,签署日期,截止日期,状态\n';
    const b = new Blob(['﻿' + csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = 'signs.csv';
    a.click();
  };

  return (
    <div style={{ padding: '0 20px 20px', height: '100%', maxWidth: 1200, margin: '0 auto' }}>
      {/* Toast */}
      {toast && (
        <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 10001, padding: '10px 20px', borderRadius: 4, color: '#fff', background: toast.type === 'success' ? '#52c41a' : '#ff4d4f', boxShadow: '0 2px 8px rgba(0,0,0,.15)', fontSize: 13 }}>{toast.message}</div>
      )}

      {/* Breadcrumb + title */}
      <div style={{ marginBottom: 12 }}>
        <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 600, color: 'var(--text-primary)' }}>电子签署</h2>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>组织员工 / 电子签署</span>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
        {statCards.map(s => (
          <div key={s.label} style={{ background: 'white', borderRadius: 8, padding: '14px 16px', border: '1px solid var(--border-color)', textAlign: 'center' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontSize: 24, fontWeight: 700, color: s.color }}>{loading ? '-' : s.value}</div>
          </div>
        ))}
      </div>

      {/* Sign statistics bar */}
      <div style={{ background: 'white', borderRadius: 8, padding: '14px 16px', marginBottom: 16, border: '1px solid var(--border-color)' }}>
        <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 10 }}>签署进度分布</div>
        <div style={{ display: 'flex', height: 24, borderRadius: 4, overflow: 'hidden', marginBottom: 8 }}>
          {barMax === 0 ? (
            <div style={{ flex: 1, background: 'var(--bg-disabled)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: 'var(--text-muted)' }}>暂无数据</div>
          ) : (
            <>
              <div style={{ flex: counts.pending, background: 'var(--warning)', minWidth: counts.pending > 0 ? 2 : 0, transition: 'flex 0.3s' }} />
              <div style={{ flex: counts.done, background: 'var(--success)', minWidth: counts.done > 0 ? 2 : 0, transition: 'flex 0.3s' }} />
              <div style={{ flex: counts.expired, background: 'var(--danger)', minWidth: counts.expired > 0 ? 2 : 0, transition: 'flex 0.3s' }} />
            </>
          )}
        </div>
        <div style={{ display: 'flex', gap: 16, fontSize: 11, color: 'var(--text-muted)' }}>
          {(['待签署', '已完成', '已过期'] as const).map(st => {
            const c = { '待签署': counts.pending, '已完成': counts.done, '已过期': counts.expired }[st];
            const sc = statusCfg[st];
            return <span key={st} style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ width: 8, height: 8, borderRadius: 2, background: sc.color, display: 'inline-block' }} /> {st} {c}</span>;
          })}
        </div>
      </div>

      {/* Quick-sign templates */}
      <div style={{ background: 'white', borderRadius: 8, padding: '14px 16px', marginBottom: 16, border: '1px solid var(--border-color)' }}>
        <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 10 }}>快速签署模板</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {quickTemplates.map(tpl => (
            <button key={tpl.label} onClick={() => openTpl(tpl)} style={tplBtnStyle}>{tpl.label}</button>
          ))}
        </div>
      </div>

      {/* Page Toolbar */}
      <div style={{ marginBottom: 16 }}>
        <PageToolbar showFilter={false} onExport={handleExportCsv} extraActions={[{ label: '新建签署', onClick: openCreate }]} />
      </div>

      {/* Main table card */}
      <div style={{ background: 'white', borderRadius: 8, border: '1px solid var(--border-color)' }}>
        {/* Header */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: 14, fontWeight: 600 }}>签署记录</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <input placeholder="搜索文件名称、类型或签署人" value={signSearch} onChange={e => setSignSearch(e.target.value)} style={searchStyle} />
              <button onClick={fetchSigns} disabled={loading} style={{ padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, cursor: 'pointer', background: 'white', color: 'var(--text-secondary)' }}>刷新</button>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: 0 }}>
              {tabs.map(tab => (
                <button key={tab} onClick={() => { setActiveTab(tab); setSelectedIds(new Set()); }} style={{
                  padding: '8px 18px', background: 'none', border: 'none', fontSize: 13, color: activeTab === tab ? 'var(--primary-color)' : 'var(--text-secondary)', fontWeight: activeTab === tab ? 500 : 400, cursor: 'pointer', borderBottom: activeTab === tab ? '2px solid var(--primary-color)' : '2px solid transparent', transition: 'all 0.2s',
                }}>{tab}</button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {selectedIds.size > 0 && (
                <>
                  <button onClick={batchSign} style={batchPrimaryBtnStyle}>批量签署 ({selectedIds.size})</button>
                  <button onClick={batchDelete} style={batchDangerBtnStyle}>批量删除</button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div style={{ padding: 80, textAlign: 'center' }}>
            <div style={{ width: 24, height: 24, border: '3px solid var(--border-color)', borderTopColor: 'var(--primary-color)', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>加载中...</div>
          </div>
        ) : error ? (
          <div style={{ padding: 60, textAlign: 'center' }}>
            <div style={{ fontSize: 28, color: 'var(--danger)', marginBottom: 12 }}>!</div>
            <div style={{ fontSize: 13, color: 'var(--danger)', marginBottom: 8 }}>{error}</div>
            <button onClick={fetchSigns} style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, cursor: 'pointer', background: 'white', color: 'var(--text-secondary)' }}>重试</button>
          </div>
        ) : (
          <>
            <div style={{ padding: '8px 20px', fontSize: 12, color: 'var(--text-muted)' }}>共 {filtered.length} 条记录</div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', background: 'var(--bg-disabled)' }}>
                  <th style={{ ...thStyle, width: 44 }}><input type="checkbox" checked={allChecked} onChange={toggleAll} disabled={selectable.length === 0} style={{ cursor: selectable.length === 0 ? 'not-allowed' : 'pointer' }} /></th>
                  <th style={thStyle}>文件名称</th>
                  <th style={thStyle}>类型</th>
                  <th style={thStyle}>签署人</th>
                  <th style={thStyle}>签署日期</th>
                  <th style={thStyle}>截止日期</th>
                  <th style={thStyle}>状态</th>
                  <th style={{ ...thStyle, width: 210 }}>操作</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(item => (
                  <tr key={item.id} style={{ borderBottom: '1px solid var(--bg-hover)', background: selectedIds.has(item.id) ? 'rgba(0,84,240,0.04)' : undefined }}>
                    <td style={tdStyle}><input type="checkbox" checked={selectedIds.has(item.id)} onChange={() => toggleSelect(item.id)} style={{ cursor: 'pointer' }} /></td>
                    <td style={{ ...tdStyle, fontWeight: 500 }}>
                      <span onClick={() => { if (item.status === '待签署') openSignModal(item); }} style={{ cursor: item.status === '待签署' ? 'pointer' : 'default', color: item.status === '待签署' ? 'var(--primary-color)' : 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style={{ flexShrink: 0 }}><path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>
                        {item.documentName}
                      </span>
                    </td>
                    <td style={tdStyle}>{item.documentType ? <span style={typeBadgeStyle}>{item.documentType}</span> : <span style={{ color: 'var(--text-muted)' }}>-</span>}</td>
                    <td style={tdStyle}>{item.realName || '-'}</td>
                    <td style={{ ...tdStyle, color: 'var(--text-muted)', fontSize: 12 }}>{item.signDate || '-'}</td>
                    <td style={{ ...tdStyle, color: 'var(--text-muted)', fontSize: 12 }}>{item.expireDate || '-'}</td>
                    <td style={tdStyle}><span style={{ padding: '2px 10px', borderRadius: 10, fontSize: 12, fontWeight: 500, background: statusCfg[item.status]?.bg || 'var(--bg-disabled)', color: statusCfg[item.status]?.color || 'var(--text-muted)' }}>{item.status}</span></td>
                    <td style={tdStyle}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button onClick={() => item.status === '待签署' ? openSignModal(item) : null} style={{ padding: '5px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, cursor: 'pointer', background: 'white', color: item.status === '待签署' ? 'var(--primary-color)' : 'var(--text-muted)' }}>{item.status === '待签署' ? '签署' : '查看'}</button>
                        <button onClick={() => openEdit(item)} style={{ ...actionBtnStyle, color: 'var(--primary-color)' }}>编辑</button>
                        <button onClick={() => handleDelete(item.id, item.documentName)} style={{ ...actionBtnStyle, color: 'var(--danger)' }}>删除</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {noData && (
                  <tr><td colSpan={8} style={{ padding: 60, textAlign: 'center' }}>
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="var(--text-muted)" style={{ display: 'block', margin: '0 auto 8px', opacity: 0.3 }}><path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm-1 2l5 5h-5V4zM8 13h8v2H8v-2zm0 4h8v2H8v-2z"/></svg>
                    <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>{activeTab !== '全部' ? `暂无「${activeTab}」的签署记录` : '暂无签署记录'}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>点击「新建签署」创建您的第一条签署记录</div>
                  </td></tr>
                )}
              </tbody>
            </table>
            <div style={{ padding: '12px 20px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'right', borderTop: '1px solid var(--bg-hover)' }}>共 {filtered.length} 条记录{selectedIds.size > 0 && `，已选 ${selectedIds.size} 条`}</div>
          </>
        )}
      </div>

      {/* Sign modal */}
      {signingItem && (
        <div onClick={closeSignModal} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div onClick={e => e.stopPropagation()} style={{ background: 'white', borderRadius: 12, width: 560, maxHeight: '90vh', overflow: 'auto', boxShadow: '0 8px 40px rgba(0,0,0,0.12)' }}>
            {/* Modal header */}
            <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="var(--primary-color)"><path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>
                <div><h3 style={{ fontSize: 15, fontWeight: 600, margin: 0 }}>{signingItem.documentName}</h3><span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{signingItem.documentType || '未分类'}{signingItem.expireDate && ` · 截止 ${signingItem.expireDate}`}</span></div>
              </div>
              <button onClick={closeSignModal} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: 'var(--text-muted)', padding: 4, lineHeight: 1 }}>×</button>
            </div>
            {/* Document preview + signature pad */}
            <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--bg-hover)' }}>
              <div style={{ border: '1px dashed var(--border-color)', borderRadius: 8, padding: 24, textAlign: 'center', background: 'var(--bg-disabled)', marginBottom: 16, minHeight: 80 }}>
                <svg width="40" height="40" viewBox="0 0 24 24" fill="#c9cdd4" style={{ marginBottom: 8 }}><path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{signingItem.documentName}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>签署人：{signingItem.realName || '待指定'}</div>
              </div>
              <div style={{ marginBottom: 6 }}>
                <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 8 }}>电子签名区域</div>
                <div style={{ border: `2px solid ${sigDrawn ? 'var(--success)' : 'var(--border-color)'}`, borderRadius: 8, overflow: 'hidden', background: '#fafbfc', transition: 'border-color 0.2s' }}>
                  <canvas ref={sigCanvasRef} onMouseDown={sigStart} onMouseMove={sigMove} onMouseUp={sigEnd} onMouseLeave={sigEnd}
                    style={{ display: sigActive ? 'block' : 'none', width: '100%', height: 100, cursor: 'crosshair' }} />
                  {!sigActive && !sigDrawn && (
                    <div style={{ height: 100, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#c9cdd4', fontSize: 12, cursor: 'pointer' }} onClick={() => setSigActive(true)}>
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="#c9cdd4" style={{ marginBottom: 6 }}><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
                      <span>点击此处绘制您的电子签名</span>
                    </div>
                  )}
                </div>
              </div>
              {sigDrawn && <button onClick={sigClear} style={{ padding: '4px 12px', border: 'none', borderRadius: 4, fontSize: 11, cursor: 'pointer', background: 'var(--bg-disabled)', color: 'var(--text-muted)' }}>清除签名</button>}
            </div>
            {/* Modal footer */}
            <div style={{ padding: '16px 24px', display: 'flex', gap: 10, justifyContent: 'flex-end', background: 'var(--bg-hover)', borderRadius: '0 0 12px 12px' }}>
              <button onClick={closeSignModal} style={{ padding: '8px 22px', border: '1px solid var(--border-color)', borderRadius: 6, background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)' }}>取消</button>
              <button onClick={handleSign} disabled={signing} style={{ padding: '8px 22px', background: signing ? '#94bfff' : 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 6, fontSize: 13, cursor: signing ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
                {signing ? '签署中...' : (<><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/></svg>确认签署</>)}
              </button>
            </div>
          </div>
        </div>
      )}

      <FormModal visible={showForm} title={editingId ? '编辑签署' : '新建签署'} fields={signFields} form={form} setForm={setForm}
        onClose={() => { setShowForm(false); setEditingId(null); setForm({}); }} onConfirm={handleSubmit} />
    </div>
  );
}

const thStyle: React.CSSProperties = { padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 };
const tdStyle: React.CSSProperties = { padding: '12px 16px', fontSize: 13 };
const actionBtnStyle: React.CSSProperties = { padding: '5px 10px', border: 'none', borderRadius: 4, fontSize: 12, cursor: 'pointer', background: 'none' };
const tplBtnStyle: React.CSSProperties = { padding: '6px 14px', border: '1px solid var(--border-color)', borderRadius: 6, fontSize: 12, cursor: 'pointer', background: 'var(--bg-disabled)', color: 'var(--text-secondary)', transition: 'all 0.2s' };
const searchStyle: React.CSSProperties = { padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, width: 220, outline: 'none' };
const batchPrimaryBtnStyle: React.CSSProperties = { padding: '6px 14px', border: '1px solid var(--primary-color)', borderRadius: 4, fontSize: 12, cursor: 'pointer', background: 'var(--primary-color)', color: '#fff' };
const batchDangerBtnStyle: React.CSSProperties = { padding: '6px 14px', border: '1px solid var(--danger)', borderRadius: 4, fontSize: 12, cursor: 'pointer', background: 'white', color: 'var(--danger)' };
const typeBadgeStyle: React.CSSProperties = { padding: '2px 8px', background: '#f0f4ff', color: 'var(--primary-color)', borderRadius: 10, fontSize: 12 };
