import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { mrsenQAApi, type MrsenQA } from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';

interface Props { currentPath: string; onNavigate: (path: string) => void; }

interface ManagedCategory { name: string; color: string; }

interface BannerItem { type: 'error' | 'success'; message: string; id: number; }

const tabs = [
  { key: '/mrsen/knowledge', label: '知识库', icon: '📚' },
  { key: '/mrsen/categories', label: '分类管理', icon: '📂' },
  { key: '/mrsen/stats', label: '数据统计', icon: '📊' },
];

const titles: Record<string, string> = {
  '/mrsen/knowledge': '知识库',
  '/mrsen/categories': '分类管理',
  '/mrsen/stats': '数据统计',
};

const CATEGORY_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#14b8a6'];

const STATUS_OPTIONS = ['启用', '禁用'];

const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12 };

const td: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' };

function pageBtn(disabled: boolean): React.CSSProperties {
  return { padding: '4px 10px', border: '1px solid var(--border-color)', borderRadius: 4, background: disabled ? 'var(--content-bg)' : '#fff', cursor: disabled ? 'not-allowed' : 'pointer', fontSize: 12, color: disabled ? 'var(--text-muted)' : 'var(--text-primary)', opacity: disabled ? 0.5 : 1 };
}

const linkBtn: React.CSSProperties = { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: '2px 6px' };

function exportCSV(qas: MrsenQA[]): void {
  const header = '问题,回答,分类,标签,作者,浏览量,状态,创建时间';
  const rows = qas.map(q =>
    `"${(q.question || '').replace(/"/g, '""')}","${(q.answer || '').replace(/"/g, '""')}","${q.category}","${q.tags}","${q.author}",${q.viewCount},"${q.status}","${q.createdAt}"`
  );
  const csv = '﻿' + header + '\n' + rows.join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `知识库问答_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click(); URL.revokeObjectURL(url);
}

function statusBadge(status: string) {
  const isActive = status === '启用';
  return <span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 11, background: isActive ? '#f0fff4' : 'var(--content-bg)', color: isActive ? 'var(--success)' : 'var(--text-muted)' }}>{status}</span>;
}

export default function MrSenModulePage({ currentPath, onNavigate }: Props) {
  const [qas, setQas] = useState<MrsenQA[]>([]);
  const [loading, setLoading] = useState(true);
  const activeTab = currentPath.startsWith('/mrsen/') ? currentPath : '/mrsen/knowledge';

  const [banners, setBanners] = useState<BannerItem[]>([]);
  const bannerSeq = useRef(0);
  const showBanner = useCallback((type: BannerItem['type'], message: string, duration: number) => {
    const id = ++bannerSeq.current;
    setBanners(prev => [...prev, { type, message, id }]);
    setTimeout(() => setBanners(prev => prev.filter(b => b.id !== id)), duration);
  }, []);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});

  const [expandedId, setExpandedId] = useState<number | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterAuthor, setFilterAuthor] = useState('');

  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [showImportModal, setShowImportModal] = useState(false);
  const [importText, setImportText] = useState('');
  const [importing, setImporting] = useState(false);

  const [managedCategories, setManagedCategories] = useState<ManagedCategory[]>(() => {
    try { const s = localStorage.getItem('mrsen_managed_categories'); return s ? JSON.parse(s) : []; } catch { return []; }
  });
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [editingCategoryIdx, setEditingCategoryIdx] = useState<number | null>(null);
  const [categoryForm, setCategoryForm] = useState<ManagedCategory>({ name: '', color: CATEGORY_COLORS[0] });

  useEffect(() => { localStorage.setItem('mrsen_managed_categories', JSON.stringify(managedCategories)); }, [managedCategories]);

  const fetchData = useCallback(() => {
    setLoading(true);
    mrsenQAApi.list().then(res => { setQas(res.data); setLoading(false); }).catch((err: Error) => { setLoading(false); showBanner('error', `加载失败: ${err.message}`, 5000); });
  }, [showBanner]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const categories = useMemo(() => [...new Set(qas.map(q => q.category).filter(Boolean))], [qas]);
  const authorList = useMemo(() => [...new Set(qas.map(q => q.author).filter(Boolean))], [qas]);

  const filteredQas = useMemo(() => {
    let r = qas;
    const q = searchQuery.trim().toLowerCase();
    if (q) r = r.filter(x => x.question.toLowerCase().includes(q) || x.tags.toLowerCase().includes(q));
    if (filterCategory) r = r.filter(x => x.category === filterCategory);
    if (filterStatus) r = r.filter(x => x.status === filterStatus);
    if (filterAuthor) r = r.filter(x => x.author === filterAuthor);
    return r;
  }, [qas, searchQuery, filterCategory, filterStatus, filterAuthor]);

  const totalPages = useMemo(() => Math.max(1, Math.ceil(filteredQas.length / pageSize)), [filteredQas.length, pageSize]);

  useEffect(() => { setPage(1); }, [searchQuery, filterCategory, filterStatus, filterAuthor]);

  const pagedQas = useMemo(() => {
    const s = (page - 1) * pageSize;
    return filteredQas.slice(s, s + pageSize);
  }, [filteredQas, page, pageSize]);

  const hasFilters = searchQuery.trim() !== '' || filterCategory !== '' || filterStatus !== '' || filterAuthor !== '';
  const clearFilters = useCallback(() => { setSearchQuery(''); setFilterCategory(''); setFilterStatus(''); setFilterAuthor(''); }, []);

  const todayStr = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const todayCount = useMemo(() => qas.filter(q => q.createdAt && q.createdAt.startsWith(todayStr)).length, [qas, todayStr]);
  const totalViews = useMemo(() => qas.reduce((s, q) => s + (q.viewCount || 0), 0), [qas]);
  const avgViews = useMemo(() => qas.length > 0 ? Math.round(totalViews / qas.length) : 0, [qas.length, totalViews]);
  const _activeCount = useMemo(() => qas.filter(q => q.status === '启用').length, [qas]);

  const statCards = useMemo(() => [
    { label: '知识条目', value: qas.length, color: 'var(--primary-color)' },
    { label: '知识分类', value: categories.length, color: 'var(--success)' },
    { label: '总浏览量', value: totalViews, color: '#f59e0b' },
    { label: '平均浏览量', value: avgViews, color: '#8b5cf6' },
    { label: '今日新增', value: todayCount, color: 'var(--danger)' },
  ], [qas.length, categories.length, totalViews, avgViews, todayCount]);

  const categoryTable = useMemo(() => categories.map(name => {
    const m = managedCategories.find(c => c.name === name);
    return { name, count: qas.filter(q => q.category === name).length, color: m ? m.color : CATEGORY_COLORS[categories.indexOf(name) % CATEGORY_COLORS.length] };
  }), [categories, qas, managedCategories]);

  const toggleSelect = useCallback((id: number) => {
    setSelectedIds(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  }, []);

  const toggleSelectAll = useCallback(() => {
    if (selectedIds.size === pagedQas.length && pagedQas.length > 0) setSelectedIds(new Set());
    else setSelectedIds(new Set(pagedQas.map(q => q.id)));
  }, [selectedIds, pagedQas]);

  const openCreate = useCallback(() => { setEditingId(null); setForm({}); setShowForm(true); }, []);
  const openEdit = useCallback((q: MrsenQA) => { setEditingId(q.id); setForm({ question: q.question, answer: q.answer, category: q.category, tags: q.tags, author: q.author, status: q.status }); setShowForm(true); }, []);

  const handleDelete = useCallback(async (q: MrsenQA) => {
    if (!window.confirm(`确定删除 "${q.question}"？`)) return;
    try { await mrsenQAApi.delete(q.id); showBanner('success', '删除成功', 3000); fetchData(); } catch (err: unknown) { showBanner('error', `删除失败: ${err instanceof Error ? err.message : '未知错误'}`, 5000); }
  }, [showBanner, fetchData]);

  const handleSubmit = useCallback(async () => {
    if (!form.question || !form.answer) { showBanner('error', '问题和回答不能为空', 5000); return; }
    const data: Partial<MrsenQA> = { question: form.question, answer: form.answer, category: form.category || '通用', tags: form.tags || '', author: form.author || '', status: form.status || '启用' };
    try {
      if (editingId) { await mrsenQAApi.update(editingId, data); showBanner('success', '更新成功', 3000); }
      else { await mrsenQAApi.create(data); showBanner('success', '创建成功', 3000); }
      setShowForm(false); setForm({}); setEditingId(null); fetchData();
    } catch (err: unknown) { showBanner('error', `${editingId ? '更新' : '创建'}失败: ${err instanceof Error ? err.message : '未知错误'}`, 5000); }
  }, [form, editingId, showBanner, fetchData]);

  const batchDelete = useCallback(async () => {
    if (selectedIds.size === 0) return;
    if (!window.confirm(`确定删除选中的 ${selectedIds.size} 条记录？`)) return;
    let failed = 0;
    for (const id of selectedIds) { try { await mrsenQAApi.delete(id); } catch { failed++; } }
    setSelectedIds(new Set()); showBanner(failed === 0 ? 'success' : 'error', `批量删除完成${failed > 0 ? '，失败 ' + failed + ' 条' : ''}`, 5000); fetchData();
  }, [selectedIds, showBanner, fetchData]);

  const batchToggleStatus = useCallback(async (status: string) => {
    if (selectedIds.size === 0) return;
    let failed = 0;
    for (const id of selectedIds) {
      const qa = qas.find(q => q.id === id);
      if (!qa) continue;
      try { await mrsenQAApi.update(id, { ...qa, status }); } catch { failed++; }
    }
    setSelectedIds(new Set()); showBanner(failed === 0 ? 'success' : 'error', `批量${status}完成${failed > 0 ? '，失败 ' + failed + ' 条' : ''}`, 5000); fetchData();
  }, [selectedIds, qas, showBanner, fetchData]);

  const handleBulkImport = useCallback(async () => {
    if (!importText.trim()) return;
    let items: Partial<MrsenQA>[];
    try { items = JSON.parse(importText); if (!Array.isArray(items)) throw new Error('数据格式错误'); } catch { showBanner('error', 'JSON 格式错误，请检查输入', 5000); return; }
    setImporting(true);
    let s = 0, f = 0;
    for (const item of items) {
      try { await mrsenQAApi.create({ question: item.question || '', answer: item.answer || '', category: item.category || '通用', tags: item.tags || '', author: item.author || '', status: item.status || '启用' }); s++; } catch { f++; }
    }
    setImporting(false); setShowImportModal(false); setImportText('');
    showBanner(s > 0 ? 'success' : 'error', `导入完成：成功 ${s} 条${f > 0 ? '，失败 ' + f + ' 条' : ''}`, 5000); fetchData();
  }, [importText, showBanner, fetchData]);

  const openAddCategory = useCallback(() => { setEditingCategoryIdx(null); setCategoryForm({ name: '', color: CATEGORY_COLORS[managedCategories.length % CATEGORY_COLORS.length] }); setShowCategoryForm(true); }, [managedCategories.length]);
  const openEditCategory = useCallback((cat: ManagedCategory) => { const i = managedCategories.findIndex(c => c.name === cat.name); setEditingCategoryIdx(i >= 0 ? i : null); setCategoryForm({ ...cat }); setShowCategoryForm(true); }, [managedCategories]);
  const submitCategory = useCallback(() => {
    if (!categoryForm.name.trim()) return;
    if (editingCategoryIdx !== null) setManagedCategories(prev => { const n = [...prev]; n[editingCategoryIdx] = categoryForm; return n; });
    else setManagedCategories(prev => [...prev, { ...categoryForm }]);
    setShowCategoryForm(false);
  }, [categoryForm, editingCategoryIdx]);
  const deleteCategory = useCallback((name: string) => { if (!window.confirm(`确定删除分类 "${name}"？`)) return; setManagedCategories(prev => prev.filter(c => c.name !== name)); }, []);

  const qaFields: FormField[] = useMemo(() => [
    { key: 'question', label: '问题', type: 'textarea', required: true },
    { key: 'answer', label: '回答', type: 'textarea', required: true },
    { key: 'category', label: '分类', placeholder: '例如：通用' },
    { key: 'tags', label: '标签', placeholder: '例如：入职,考勤' },
    { key: 'author', label: '作者', placeholder: '例如：管理员' },
    { key: 'status', label: '状态', type: 'select', options: STATUS_OPTIONS },
  ], []);

  const copyAnswer = useCallback((text: string) => {
    navigator.clipboard.writeText(text).then(() => showBanner('success', '已复制', 3000)).catch(() => showBanner('error', '复制失败', 5000));
  }, [showBanner]);

  const pageNumbers = useMemo(() => {
    const nums: number[] = [];
    let start = Math.max(1, page - 2);
    const end = Math.min(totalPages, page + 2);
    while (start <= end) nums.push(start++);
    return nums;
  }, [page, totalPages]);

  const renderContent = () => {
    if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>加载中...</div>;
    switch (activeTab) {
      case '/mrsen/knowledge':
        return (
          <KnowledgeBaseTab
            pagedQas={pagedQas} expandedId={expandedId} setExpandedId={setExpandedId}
            selectedIds={selectedIds} toggleSelect={toggleSelect} toggleSelectAll={toggleSelectAll}
            searchQuery={searchQuery} setSearchQuery={setSearchQuery}
            filterCategory={filterCategory} setFilterCategory={setFilterCategory}
            filterStatus={filterStatus} setFilterStatus={setFilterStatus}
            filterAuthor={filterAuthor} setFilterAuthor={setFilterAuthor}
            categories={categories} authorList={authorList} hasFilters={hasFilters} clearFilters={clearFilters}
            page={page} setPage={setPage} pageSize={pageSize} setPageSize={setPageSize}
            totalPages={totalPages} totalItems={filteredQas.length} pageNumbers={pageNumbers}
            openCreate={openCreate} openEdit={openEdit} handleDelete={handleDelete}
            batchDelete={batchDelete} batchToggleStatus={batchToggleStatus}
            copyAnswer={copyAnswer}
            onExportCSV={() => exportCSV(filteredQas.length > 0 ? filteredQas : qas)}
            onImport={() => setShowImportModal(true)}
          />
        );
      case '/mrsen/categories':
        return (
          <CategoryManagementTab
            categoryTable={categoryTable}
            showCategoryForm={showCategoryForm}
            categoryForm={categoryForm} setCategoryForm={setCategoryForm}
            editingCategoryIdx={editingCategoryIdx}
            openAddCategory={openAddCategory} openEditCategory={openEditCategory}
            submitCategory={submitCategory} deleteCategory={deleteCategory}
            onCloseCategoryForm={() => setShowCategoryForm(false)}
          />
        );
      case '/mrsen/stats':
        return <StatsTab qas={qas} categories={categories} />;
      default:
        return null;
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100%', backgroundColor: 'var(--bg-hover)' }}>
      <div style={{ width: 220, background: 'var(--white)', borderRight: '1px solid var(--border-color)', padding: '12px 0', flexShrink: 0, overflow: 'auto' }}>
        <div style={{ padding: '0 16px 12px', fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>Mr. Sen</div>
        {tabs.map(t => (
          <div key={t.key} onClick={() => onNavigate(t.key)} style={{ padding: '9px 16px', cursor: 'pointer', fontSize: 13, background: activeTab === t.key ? '#e8f3ff' : 'transparent', color: activeTab === t.key ? 'var(--primary-color)' : 'var(--text-secondary)', borderRight: activeTab === t.key ? '3px solid var(--primary-color)' : '3px solid transparent', fontWeight: activeTab === t.key ? 500 : 400, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>{t.icon}</span><span>{t.label}</span>
          </div>
        ))}
      </div>
      <div style={{ flex: 1, padding: 20, overflow: 'auto' }}>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>Mr. Sen / {titles[activeTab] || '知识库'}</div>
        <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 600 }}>{titles[activeTab] || '知识库'}</h2>
        {banners.map(b => (
          <div key={b.id} style={{ marginTop: 12, padding: '8px 14px', borderRadius: 6, fontSize: 13, background: b.type === 'error' ? '#fef2f2' : '#f0fdf4', color: b.type === 'error' ? 'var(--danger)' : 'var(--success)', border: `1px solid ${b.type === 'error' ? '#fecaca' : '#bbf7d0'}` }}>
            {b.message}
          </div>
        ))}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, marginTop: 16, marginBottom: 20 }}>
          {statCards.map(c => (
            <div key={c.label} style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)', textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{c.label}</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: c.color }}>{c.value}</div>
            </div>
          ))}
        </div>
        {renderContent()}
      </div>
      <FormModal visible={showForm} title={editingId ? '编辑问答' : '新建问答'} fields={qaFields} form={form} setForm={setForm} onClose={() => { setShowForm(false); setEditingId(null); setForm({}); }} onConfirm={handleSubmit} />
      {showImportModal && (
        <div className="detail-modal-overlay" onClick={() => !importing && setShowImportModal(false)}>
          <div className="detail-modal-content" onClick={e => e.stopPropagation()} style={{ width: 560 }} role="dialog" aria-label="批量导入">
            <div className="detail-modal-header"><h3>批量导入问答</h3><button className="detail-modal-close" onClick={() => !importing && setShowImportModal(false)}>&times;</button></div>
            <div style={{ padding: 20 }}>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '0 0 12px' }}>粘贴 JSON 数组，每条包含 question, answer, category, tags, author, status 字段。</p>
              <textarea value={importText} onChange={e => setImportText(e.target.value)} rows={14} style={{ width: '100%', padding: 10, border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, fontFamily: 'monospace', resize: 'vertical', boxSizing: 'border-box' }} placeholder={'[\n  {"question": "如何请假?", "answer": "请在OA系统提交请假申请。", "category": "考勤"}\n]'} />
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', padding: '12px 20px', borderTop: '1px solid var(--content-bg)' }}>
              <button onClick={() => !importing && setShowImportModal(false)} style={{ padding: '8px 20px', border: '1px solid var(--border-color)', borderRadius: 6, background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)' }}>取消</button>
              <button onClick={handleBulkImport} disabled={importing || !importText.trim()} style={{ padding: '8px 20px', background: importText.trim() && !importing ? 'var(--primary-color)' : 'var(--content-bg)', color: importText.trim() && !importing ? 'white' : 'var(--text-muted)', border: 'none', borderRadius: 6, fontSize: 13, cursor: importText.trim() && !importing ? 'pointer' : 'not-allowed' }}>{importing ? '导入中...' : '开始导入'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ========== KnowledgeBase Tab ==========
interface KnowledgeBaseTabProps {
  pagedQas: MrsenQA[];
  expandedId: number | null;
  setExpandedId: (id: number | null) => void;
  selectedIds: Set<number>;
  toggleSelect: (id: number) => void;
  toggleSelectAll: () => void;
  searchQuery: string;
  setSearchQuery: (v: string) => void;
  filterCategory: string;
  setFilterCategory: (v: string) => void;
  filterStatus: string;
  setFilterStatus: (v: string) => void;
  filterAuthor: string;
  setFilterAuthor: (v: string) => void;
  categories: string[];
  authorList: string[];
  hasFilters: boolean;
  clearFilters: () => void;
  page: number;
  setPage: (v: number) => void;
  pageSize: number;
  setPageSize: (v: number) => void;
  totalPages: number;
  totalItems: number;
  pageNumbers: number[];
  openCreate: () => void;
  openEdit: (q: MrsenQA) => void;
  handleDelete: (q: MrsenQA) => void;
  batchDelete: () => void;
  batchToggleStatus: (status: string) => void;
  copyAnswer: (text: string) => void;
  onExportCSV: () => void;
  onImport: () => void;
}

function KnowledgeBaseTab(props: KnowledgeBaseTabProps) {
  const { pagedQas, expandedId, setExpandedId, selectedIds, toggleSelect, toggleSelectAll,
    searchQuery, setSearchQuery, filterCategory, setFilterCategory, filterStatus, setFilterStatus, filterAuthor, setFilterAuthor,
    categories, authorList, hasFilters, clearFilters,
    page, setPage, pageSize, setPageSize, totalPages, totalItems, pageNumbers,
    openCreate, openEdit, handleDelete, batchDelete, batchToggleStatus, copyAnswer, onExportCSV, onImport } = props;

  const allChecked = pagedQas.length > 0 && selectedIds.size === pagedQas.length;

  return (
    <div>
      {/* Filter Bar */}
      <div style={{ background: 'var(--white)', borderRadius: 8, padding: '12px 16px', marginBottom: 16, border: '1px solid var(--content-bg)', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="搜索问题或标签..." style={{ flex: '1 1 200px', padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, color: 'var(--text-primary)', minWidth: 160 }} />
        <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} style={{ padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, color: 'var(--text-primary)', background: 'var(--white)' }}>
          <option value="">全部分类</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={{ padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, color: 'var(--text-primary)', background: 'var(--white)' }}>
          <option value="">全部状态</option>
          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={filterAuthor} onChange={e => setFilterAuthor(e.target.value)} style={{ padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, color: 'var(--text-primary)', background: 'var(--white)' }}>
          <option value="">全部作者</option>
          {authorList.map(a => <option key={a} value={a}>{a}</option>)}
        </select>
        {hasFilters && (
          <button onClick={clearFilters} style={{ padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
            清除筛选
          </button>
        )}
      </div>

      {/* Toolbar */}
      <div style={{ background: 'var(--white)', borderRadius: 8, padding: '14px 20px', border: '1px solid var(--content-bg)', marginBottom: 0, borderBottomLeftRadius: 0, borderBottomRightRadius: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <h4 style={{ margin: 0, fontSize: 14, fontWeight: 500 }}>知识库问答</h4>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共 {totalItems} 条</span>
          {selectedIds.size > 0 && (
            <span style={{ fontSize: 12, color: 'var(--primary-color)' }}>已选 {selectedIds.size} 项</span>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={onImport} style={{ padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 12, color: 'var(--text-secondary)' }}>
            📥 批量导入
          </button>
          <button onClick={onExportCSV} style={{ padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 12, color: 'var(--text-secondary)' }}>
            📤 导出CSV
          </button>
          <button onClick={openCreate} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>
            + 新建问答
          </button>
        </div>
      </div>

      {/* Batch Actions */}
      {selectedIds.size > 0 && (
        <div style={{ background: '#e8f3ff', padding: '8px 20px', border: '1px solid var(--content-bg)', borderTop: 'none', display: 'flex', gap: 10, alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: 'var(--primary-color)' }}>已选择 {selectedIds.size} 项</span>
          <button onClick={() => batchToggleStatus('启用')} style={{ ...linkBtn }}>批量启用</button>
          <button onClick={() => batchToggleStatus('禁用')} style={{ ...linkBtn }}>批量禁用</button>
          <button onClick={batchDelete} style={{ ...linkBtn, color: 'var(--danger)' }}>批量删除</button>
        </div>
      )}

      {/* Table */}
      <div style={{ background: 'var(--white)', borderRadius: selectedIds.size > 0 ? 0 : 8, borderBottomLeftRadius: 8, borderBottomRightRadius: 8, border: '1px solid var(--content-bg)', borderTop: 'none', overflow: 'hidden' }}>
        {pagedQas.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)', fontSize: 13 }}>暂无匹配的问答数据</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr style={{ background: 'var(--bg-subtle)' }}>
              <th style={{ ...th, width: 36 }}><input type="checkbox" checked={allChecked} onChange={toggleSelectAll} style={{ cursor: 'pointer' }} /></th>
              <th style={th}>问题</th><th style={th}>分类</th><th style={th}>标签</th><th style={th}>作者</th><th style={th}>浏览量</th><th style={th}>状态</th><th style={{ ...th, width: 130 }}>操作</th>
            </tr></thead>
            <tbody>
              {pagedQas.map(q => (
                <tr key={q.id} style={{ cursor: 'pointer' }} onClick={() => setExpandedId(expandedId === q.id ? null : q.id)}>
                  <td style={td} onClick={e => e.stopPropagation()}>
                    <input type="checkbox" checked={selectedIds.has(q.id)} onChange={() => toggleSelect(q.id)} style={{ cursor: 'pointer' }} />
                  </td>
                  <td style={{ ...td, fontWeight: 500 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: 10, color: 'var(--text-muted)', transition: 'transform 0.2s', transform: expandedId === q.id ? 'rotate(90deg)' : 'none' }}>▶</span>
                      {q.question}
                    </div>
                    {expandedId === q.id && (
                      <div style={{ marginTop: 8, padding: '8px 12px', background: '#f7f8fa', borderRadius: 4, fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6, position: 'relative' }}>
                        {q.answer}
                        <button onClick={e => { e.stopPropagation(); copyAnswer(q.answer); }} title="复制回答" style={{ position: 'absolute', top: 4, right: 4, background: 'var(--bg-subtle)', border: '1px solid var(--border-color)', borderRadius: 3, cursor: 'pointer', fontSize: 11, padding: '2px 6px', color: 'var(--text-muted)' }}>复制</button>
                      </div>
                    )}
                  </td>
                  <td style={td}><span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 11, background: '#e8f3ff', color: 'var(--primary-color)' }}>{q.category}</span></td>
                  <td style={td}>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {q.tags ? q.tags.split(',').filter(Boolean).map((t, i) => (
                        <span key={i} style={{ padding: '1px 6px', borderRadius: 4, fontSize: 10, background: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}>{t.trim()}</span>
                      )) : <span style={{ color: 'var(--text-muted)' }}>-</span>}
                    </div>
                  </td>
                  <td style={td}>{q.author || '-'}</td>
                  <td style={td}>{q.viewCount}</td>
                  <td style={td}>{statusBadge(q.status)}</td>
                  <td style={td} onClick={e => e.stopPropagation()}>
                    <button style={linkBtn} onClick={() => openEdit(q)}>编辑</button>
                    <button style={{ ...linkBtn, color: 'var(--danger)' }} onClick={() => handleDelete(q)}>删除</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalItems > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, padding: '8px 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>每页</span>
            <select value={String(pageSize)} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }} style={{ padding: '4px 8px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, color: 'var(--text-primary)', background: 'var(--white)' }}>
              {[10, 20, 50].map(n => <option key={n} value={n}>{n}</option>)}
            </select>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>条 · 共 {totalItems} 条</span>
          </div>
          <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
            <button style={pageBtn(page <= 1)} disabled={page <= 1} onClick={() => setPage(1)}>«</button>
            <button style={pageBtn(page <= 1)} disabled={page <= 1} onClick={() => setPage(page - 1)}>‹</button>
            {pageNumbers.map(n => (
              <button key={n} style={{ padding: '4px 10px', border: '1px solid var(--border-color)', borderRadius: 4, background: n === page ? 'var(--primary-color)' : '#fff', cursor: 'pointer', fontSize: 12, color: n === page ? '#fff' : 'var(--text-primary)' }} onClick={() => setPage(n)}>{n}</button>
            ))}
            <button style={pageBtn(page >= totalPages)} disabled={page >= totalPages} onClick={() => setPage(page + 1)}>›</button>
            <button style={pageBtn(page >= totalPages)} disabled={page >= totalPages} onClick={() => setPage(totalPages)}>»</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ========== Category Management Tab ==========
interface CategoryManagementTabProps {
  categoryTable: { name: string; count: number; color: string }[];
  showCategoryForm: boolean;
  categoryForm: ManagedCategory;
  setCategoryForm: (f: ManagedCategory) => void;
  editingCategoryIdx: number | null;
  openAddCategory: () => void;
  openEditCategory: (cat: ManagedCategory) => void;
  submitCategory: () => void;
  deleteCategory: (name: string) => void;
  onCloseCategoryForm: () => void;
}

function CategoryManagementTab(props: CategoryManagementTabProps) {
  const { categoryTable, showCategoryForm, categoryForm, setCategoryForm, editingCategoryIdx, openAddCategory, openEditCategory, submitCategory, deleteCategory, onCloseCategoryForm } = props;

  return (
    <div>
      <div style={{ background: 'var(--white)', borderRadius: 8, padding: '14px 20px', border: '1px solid var(--content-bg)', marginBottom: 0, borderBottomLeftRadius: 0, borderBottomRightRadius: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span style={{ fontSize: 14, fontWeight: 500 }}>分类列表</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>共 {categoryTable.length} 个分类</span>
        </div>
        <button onClick={openAddCategory} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>
          + 新增分类
        </button>
      </div>
      <div style={{ background: 'var(--white)', borderRadius: 8, borderTopLeftRadius: 0, borderTopRightRadius: 0, border: '1px solid var(--content-bg)', borderTop: 'none', overflow: 'hidden' }}>
        {categoryTable.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)', fontSize: 13 }}>暂无分类数据，请先在知识库中创建问答</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr style={{ background: 'var(--bg-subtle)' }}>
              <th style={{ ...th, width: 50 }}>颜色</th><th style={th}>分类名称</th><th style={th}>条目数</th><th style={{ ...th, width: 150 }}>操作</th>
            </tr></thead>
            <tbody>
              {categoryTable.map(cat => (
                <tr key={cat.name}>
                  <td style={td}><div style={{ width: 20, height: 20, borderRadius: 4, background: cat.color }} /></td>
                  <td style={{ ...td, fontWeight: 500 }}>{cat.name}</td>
                  <td style={td}><span style={{ padding: '2px 8px', borderRadius: 20, fontSize: 11, background: 'var(--bg-subtle)', color: 'var(--text-secondary)', fontWeight: 500 }}>{cat.count}</span></td>
                  <td style={td}>
                    <button style={linkBtn} onClick={() => openEditCategory(cat)}>编辑</button>
                    <button style={{ ...linkBtn, color: 'var(--danger)' }} onClick={() => deleteCategory(cat.name)}>删除</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Category Form Modal */}
      {showCategoryForm && (
        <div className="detail-modal-overlay" onClick={onCloseCategoryForm}>
          <div className="detail-modal-content" onClick={e => e.stopPropagation()} style={{ width: 420 }} role="dialog" aria-label={editingCategoryIdx !== null ? '编辑分类' : '新增分类'}>
            <div className="detail-modal-header"><h3>{editingCategoryIdx !== null ? '编辑分类' : '新增分类'}</h3><button className="detail-modal-close" onClick={onCloseCategoryForm}>&times;</button></div>
            <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ width: 60, fontSize: 13, color: 'var(--text-secondary)', textAlign: 'right', flexShrink: 0 }}>名称</span>
                <input type="text" value={categoryForm.name} onChange={e => setCategoryForm({ ...categoryForm, name: e.target.value })} placeholder="分类名称" style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, color: 'var(--text-primary)' }} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ width: 60, fontSize: 13, color: 'var(--text-secondary)', textAlign: 'right', flexShrink: 0 }}>颜色</span>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', flex: 1 }}>
                  {CATEGORY_COLORS.map(c => (
                    <div key={c} onClick={() => setCategoryForm({ ...categoryForm, color: c })} style={{ width: 28, height: 28, borderRadius: 4, background: c, cursor: 'pointer', border: categoryForm.color === c ? '2px solid var(--text-primary)' : '2px solid transparent', boxSizing: 'border-box' }} />
                  ))}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', padding: '12px 20px', borderTop: '1px solid var(--content-bg)' }}>
              <button onClick={onCloseCategoryForm} style={{ padding: '8px 20px', border: '1px solid var(--border-color)', borderRadius: 6, background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)' }}>取消</button>
              <button onClick={submitCategory} disabled={!categoryForm.name.trim()} style={{ padding: '8px 20px', background: categoryForm.name.trim() ? 'var(--primary-color)' : 'var(--content-bg)', color: categoryForm.name.trim() ? 'white' : 'var(--text-muted)', border: 'none', borderRadius: 6, fontSize: 13, cursor: categoryForm.name.trim() ? 'pointer' : 'not-allowed' }}>确认</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ========== Stats Tab ==========
interface StatsTabProps { qas: MrsenQA[]; categories: string[]; }

function StatsTab({ qas, categories }: StatsTabProps) {
  const maxCatCount = useMemo(() => Math.max(1, ...categories.map(c => qas.filter(q => q.category === c).length)), [qas, categories]);

  const monthlyData = useMemo(() => {
    const m: Record<string, number> = {};
    qas.forEach(q => {
      if (q.createdAt) { const key = q.createdAt.slice(0, 7); m[key] = (m[key] || 0) + 1; }
    });
    return Object.entries(m).sort((a, b) => a[0].localeCompare(b[0])).slice(-12);
  }, [qas]);

  const maxMonthly = useMemo(() => Math.max(1, ...monthlyData.map(([, c]) => c)), [monthlyData]);

  const topViewed = useMemo(() => [...qas].sort((a, b) => b.viewCount - a.viewCount).slice(0, 10), [qas]);

  if (qas.length === 0) {
    return <div style={{ background: 'var(--white)', borderRadius: 8, padding: 60, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, border: '1px solid var(--content-bg)' }}>暂无数据</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Category Distribution */}
      <div style={{ background: 'var(--white)', borderRadius: 8, padding: 20, border: '1px solid var(--content-bg)' }}>
        <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 16 }}>分类分布</div>
        {categories.map(c => {
          const cnt = qas.filter(q => q.category === c).length;
          const w = (cnt / maxCatCount) * 100;
          return (
            <div key={c} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <span style={{ width: 80, fontSize: 12, color: 'var(--text-primary)', textAlign: 'right', flexShrink: 0 }}>{c}</span>
              <div style={{ flex: 1, height: 22, background: 'var(--bg-subtle)', borderRadius: 4, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${w}%`, background: 'var(--primary-color)', borderRadius: 4, minWidth: 4, transition: 'width 0.3s', display: 'flex', alignItems: 'center', paddingLeft: 8, boxSizing: 'border-box' }}>
                  <span style={{ fontSize: 11, color: '#fff', fontWeight: 500 }}>{cnt}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Monthly Additions Trend */}
      <div style={{ background: 'var(--white)', borderRadius: 8, padding: 20, border: '1px solid var(--content-bg)' }}>
        <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 16 }}>月度新增趋势</div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 160, paddingTop: 8 }}>
          {monthlyData.map(([month, cnt]) => {
            const h = (cnt / maxMonthly) * 140;
            return (
              <div key={month} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, minWidth: 30 }}>
                <span style={{ fontSize: 10, color: 'var(--text-secondary)' }}>{cnt}</span>
                <div style={{ width: '100%', height: h, background: 'var(--primary-color)', borderRadius: '4px 4px 0 0', minHeight: 4, opacity: 0.8 }} />
                <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{month.slice(5)}月</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top Viewed Q&A */}
      <div style={{ background: 'var(--white)', borderRadius: 8, padding: 20, border: '1px solid var(--content-bg)' }}>
        <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 16 }}>浏览量排行 TOP 10</div>
        {topViewed.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 12 }}>暂无数据</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr style={{ background: 'var(--bg-subtle)' }}>
              <th style={{ ...th, width: 50 }}>排名</th><th style={th}>问题</th><th style={th}>分类</th><th style={{ ...th, width: 80 }}>浏览量</th>
            </tr></thead>
            <tbody>
              {topViewed.map((q, i) => (
                <tr key={q.id}>
                  <td style={{ ...td, fontWeight: 600, color: i < 3 ? 'var(--primary-color)' : 'var(--text-secondary)' }}>{i + 1}</td>
                  <td style={{ ...td, fontWeight: 500 }}>{q.question}</td>
                  <td style={td}><span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 11, background: '#e8f3ff', color: 'var(--primary-color)' }}>{q.category}</span></td>
                  <td style={{ ...td, fontWeight: 500, color: 'var(--text-primary)' }}>{q.viewCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
