import { useState, useEffect, useCallback } from 'react';
import { positionHierarchyApi, employeeApi, type JobSequence, type RankCategory, type JobGrade, type JobRank, type PositionJob, type Employee } from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';
import PageToolbar from '../components/PageToolbar';

interface Props {
  onNavigate: (path: string) => void;
}

const TABS = [
  { key: 'sequences', label: '职务序列' },
  { key: 'categories', label: '职级类别' },
  { key: 'grades', label: '职等' },
  { key: 'ranks', label: '职级' },
  { key: 'jobs', label: '职务' },
  { key: 'positionMgmt', label: '职位管理' },
  { key: 'approval', label: '职位审批' },
  { key: 'hierarchyMap', label: '职务职级图谱' },
];

const pageSize = 15;

// -- shared style objects ----------------------------------------------------
const cardStyle: React.CSSProperties = { flex: '0 0 auto', minWidth: 120, padding: '10px 16px', borderRadius: 6, border: '1px solid var(--border-color)', textAlign: 'center', cursor: 'pointer', background: 'var(--white)' };
const tabInactive: React.CSSProperties = { padding: '10px 14px', cursor: 'pointer', borderBottom: '2px solid transparent', color: 'var(--text-secondary)', fontWeight: 400, fontSize: 13, whiteSpace: 'nowrap', transition: 'all .2s' };
const tabActiveStyle: React.CSSProperties = { ...tabInactive, borderBottom: '2px solid var(--primary-color)', color: 'var(--primary-color)', fontWeight: 600 };
const thStyle: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' };
const tdStyle: React.CSSProperties = { padding: '9px 12px', fontSize: 13, borderBottom: '1px solid var(--border-color)' };
const linkBtn: React.CSSProperties = { padding: '2px 8px', border: '1px solid var(--primary-color)', borderRadius: 3, background: 'var(--white)', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, marginRight: 4 };
const dangerBtn: React.CSSProperties = { padding: '2px 8px', border: '1px solid var(--danger)', borderRadius: 3, background: 'var(--white)', color: 'var(--danger)', cursor: 'pointer', fontSize: 12 };
const pageBtnStyle: React.CSSProperties = { padding: '4px 10px', border: '1px solid var(--border-color)', borderRadius: 3, background: 'var(--white)', cursor: 'pointer' };
const primaryBtn: React.CSSProperties = { padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 };
const inputStyle: React.CSSProperties = { border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 12px', fontSize: 13, width: 200 };
const toolbarStyle: React.CSSProperties = { display: 'flex', gap: 8, marginBottom: 12, alignItems: 'center', flexWrap: 'wrap' };

// ----------------------------------------------------------------------------

export default function PositionPage({ onNavigate }: Props) {
  const [activeTab, setActiveTab] = useState('sequences');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);

  // data
  const [sequences, setSequences] = useState<JobSequence[]>([]);
  const [categories, setCategories] = useState<RankCategory[]>([]);
  const [grades, setGrades] = useState<JobGrade[]>([]);
  const [ranks, setRanks] = useState<JobRank[]>([]);
  const [jobs, setJobs] = useState<PositionJob[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [approvalItems, setApprovalItems] = useState<any[]>([]);

  // form
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [form, setForm] = useState<Record<string, string>>({});

  // filters
  const [gradeFilter, setGradeFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [sequenceFilter, setSequenceFilter] = useState('');

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  // ---- data loaders ---------------------------------------------------------
  const loadSequences = useCallback(async () => {
    try { const r = await positionHierarchyApi.sequences.list(); setSequences(r.data || []); } catch { /* ignore */ }
  }, []);

  const loadCategories = useCallback(async () => {
    try { const r = await positionHierarchyApi.categories.list(); setCategories(r.data || []); } catch { /* ignore */ }
  }, []);

  const loadGrades = useCallback(async () => {
    try {
      const r = await positionHierarchyApi.grades.list(sequenceFilter ? Number(sequenceFilter) : undefined);
      setGrades(r.data || []);
    } catch { /* ignore */ }
  }, [sequenceFilter]);

  const loadRanks = useCallback(async () => {
    try {
      const params: Record<string, number> = {};
      if (gradeFilter) params.gradeId = Number(gradeFilter);
      if (categoryFilter) params.categoryId = Number(categoryFilter);
      const r = await positionHierarchyApi.ranks.list(Object.keys(params).length > 0 ? params : undefined);
      setRanks(r.data || []);
    } catch { /* ignore */ }
  }, [gradeFilter, categoryFilter]);

  const loadJobs = useCallback(async () => {
    try {
      const r = await positionHierarchyApi.jobs.list(sequenceFilter ? Number(sequenceFilter) : undefined);
      setJobs(r.data || []);
    } catch { /* ignore */ }
  }, [sequenceFilter]);

  const loadEmployees = useCallback(async () => {
    try { const r = await employeeApi.list(); setEmployees((r as any).data || []); } catch { /* ignore */ }
  }, []);

  const loadApprovalItems = useCallback(() => {
    setApprovalItems([
      { id: 1, employeeName: '张三', nickname: 'zhangsan', department: '技术部', currentPosition: '高级工程师', proposedPosition: '技术专家', status: '审批中', applyDate: '2026-05-10', approver: '李四' },
      { id: 2, employeeName: '王五', nickname: 'wangwu', department: '产品部', currentPosition: '产品经理', proposedPosition: '高级产品经理', status: '审批中', applyDate: '2026-05-12', approver: '赵六' },
      { id: 3, employeeName: '陈七', nickname: 'chenqi', department: '设计部', currentPosition: 'UI设计师', proposedPosition: '资深UI设计师', status: '已通过', applyDate: '2026-05-08', approver: '周八' },
      { id: 4, employeeName: '刘九', nickname: 'liujiu', department: '运营部', currentPosition: '运营专员', proposedPosition: '运营主管', status: '已拒绝', applyDate: '2026-05-09', approver: '吴十' },
    ]);
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await Promise.all([loadSequences(), loadCategories(), loadGrades(), loadRanks(), loadJobs(), loadEmployees()]);
    } catch { setError('加载数据失败'); }
    setLoading(false);
  }, [loadSequences, loadCategories, loadGrades, loadRanks, loadJobs, loadEmployees]);

  // seed on first load if empty
  useEffect(() => {
    (async () => {
      try {
        const r = await positionHierarchyApi.sequences.list();
        if ((r.data || []).length === 0) {
          await positionHierarchyApi.seed();
        }
      } catch { /* ignore */ }
      await loadAll();
    })();
  }, []);

  // reload filtered data when filters change
  useEffect(() => { loadGrades(); }, [sequenceFilter]);
  useEffect(() => { loadRanks(); }, [gradeFilter, categoryFilter]);
  useEffect(() => { loadJobs(); }, [sequenceFilter]);

  // reload tab-specific data
  useEffect(() => {
    if (activeTab === 'approval') loadApprovalItems();
    if (activeTab === 'positionMgmt') loadEmployees();
  }, [activeTab, loadApprovalItems, loadEmployees]);

  // auto-dismiss error
  useEffect(() => {
    if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); }
  }, [error]);

  // ---- form handlers --------------------------------------------------------
  const openCreate = () => { setEditMode(false); setSelectedItem(null); setForm({}); setShowForm(true); };

  const openEdit = (item: any) => {
    setEditMode(true);
    setSelectedItem(item);
    const f: Record<string, string> = {};
    Object.keys(item).forEach(k => { if (item[k] != null) f[k] = String(item[k]); });
    setForm(f);
    setShowForm(true);
  };

  const handleDelete = async (api: any, id: number, label: string) => {
    if (!window.confirm(`确定删除该${label}？`)) return;
    try { await api.delete(id); showToast('删除成功', 'success'); loadAll(); } catch { showToast('删除失败', 'error'); }
  };

  const handleFormSubmit = async () => {
    try {
      let api: any;
      let entityLabel = '';
      switch (activeTab) {
        case 'sequences': api = positionHierarchyApi.sequences; entityLabel = '序列'; break;
        case 'categories': api = positionHierarchyApi.categories; entityLabel = '类别'; break;
        case 'grades': api = positionHierarchyApi.grades; entityLabel = '职等'; break;
        case 'ranks': api = positionHierarchyApi.ranks; entityLabel = '职级'; break;
        case 'jobs': api = positionHierarchyApi.jobs; entityLabel = '职务'; break;
        default: return;
      }
      const data: Record<string, any> = { ...form };
      if (data.sequenceId) data.sequenceId = Number(data.sequenceId);
      if (data.gradeId) data.gradeId = Number(data.gradeId);
      if (data.categoryId) data.categoryId = Number(data.categoryId);
      if (data.level) data.level = Number(data.level);
      if (data.sortOrder) data.sortOrder = Number(data.sortOrder);
      if (editMode && selectedItem) {
        await api.update(selectedItem.id, data);
        showToast(`${entityLabel}已更新`, 'success');
      } else {
        await api.create(data);
        showToast(`${entityLabel}已创建`, 'success');
      }
      setShowForm(false);
      loadAll();
    } catch { showToast('操作失败', 'error'); }
  };

  // ---- form field definitions -----------------------------------------------
  const sequenceFields: FormField[] = [
    { key: 'name', label: '名称', required: true },
    { key: 'description', label: '描述', type: 'textarea' },
    { key: 'sortOrder', label: '排序', type: 'number' },
  ];

  const categoryFields: FormField[] = [
    { key: 'name', label: '名称', required: true },
    { key: 'description', label: '描述', type: 'textarea' },
    { key: 'sortOrder', label: '排序', type: 'number' },
  ];

  const gradeFields: FormField[] = [
    { key: 'name', label: '名称', required: true },
    { key: 'sequenceId', label: '所属序列', type: 'select', options: sequences.map(s => ({ label: s.name, value: String(s.id) })), required: true },
    { key: 'level', label: '级别', type: 'number' },
    { key: 'description', label: '描述', type: 'textarea' },
  ];

  const rankFields: FormField[] = [
    { key: 'name', label: '名称', required: true },
    { key: 'gradeId', label: '所属职等', type: 'select', options: grades.map(g => ({ label: g.name, value: String(g.id) })), required: true },
    { key: 'categoryId', label: '所属类别', type: 'select', options: categories.map(c => ({ label: c.name, value: String(c.id) })) },
    { key: 'description', label: '描述', type: 'textarea' },
  ];

  const jobFields: FormField[] = [
    { key: 'name', label: '名称', required: true },
    { key: 'sequenceId', label: '所属序列', type: 'select', options: sequences.map(s => ({ label: s.name, value: String(s.id) })), required: true },
    { key: 'description', label: '描述', type: 'textarea' },
  ];

  const getFormFields = () => {
    switch (activeTab) {
      case 'sequences': return sequenceFields;
      case 'categories': return categoryFields;
      case 'grades': return gradeFields;
      case 'ranks': return rankFields;
      case 'jobs': return jobFields;
      default: return [];
    }
  };

  const getEntityLabel = () => {
    switch (activeTab) {
      case 'sequences': return '序列';
      case 'categories': return '类别';
      case 'grades': return '职等';
      case 'ranks': return '职级';
      case 'jobs': return '职务';
      default: return '';
    }
  };

  // ---- summary cards --------------------------------------------------------
  const statCards = [
    { label: '职务序列', value: sequences.length, color: '#1890ff', tab: 'sequences' },
    { label: '职级类别', value: categories.length, color: '#722ed1', tab: 'categories' },
    { label: '职等', value: grades.length, color: '#13c2c2', tab: 'grades' },
    { label: '职级', value: ranks.length, color: '#fa8c16', tab: 'ranks' },
    { label: '职务', value: jobs.length, color: '#52c41a', tab: 'jobs' },
  ];

  // ---- table helpers --------------------------------------------------------
  const getSequenceName = (id?: number) => sequences.find(s => s.id === id)?.name || '-';
  const getGradeName = (id?: number) => grades.find(g => g.id === id)?.name || '-';
  const getCategoryName = (id?: number) => categories.find(c => c.id === id)?.name || '-';

  const dedupById = <T extends { id?: number }>(arr: T[]): T[] => [...new Map(arr.filter(x => x.id != null).map(x => [x.id!, x])).values()];
  const filteredSequences = dedupById(sequences).filter(s => !search || s.name.includes(search) || (s.description || '').includes(search));
  const filteredCategories = dedupById(categories).filter(c => !search || c.name.includes(search) || (c.description || '').includes(search));
  const filteredGrades = dedupById(grades).filter(g => !search || g.name.includes(search) || (g.description || '').includes(search));
  const filteredRanks = dedupById(ranks).filter(r => !search || r.name.includes(search) || (r.description || '').includes(search));
  const filteredJobs = dedupById(jobs).filter(j => !search || j.name.includes(search) || (j.description || '').includes(search));
  const filteredEmployees = dedupById(employees).filter(e => !search || e.realName?.includes(search) || e.nickname?.includes(search) || e.position?.includes(search) || e.department?.includes(search));
  const filteredApprovals = dedupById(approvalItems).filter(a => !search || a.employeeName.includes(search) || a.nickname.includes(search) || a.department.includes(search));

  const paginate = <T,>(arr: T[]): T[] => arr.slice(page * pageSize, (page + 1) * pageSize);

  const hasCRUDTab = ['sequences', 'categories', 'grades', 'ranks', 'jobs'].includes(activeTab);

  // ---- current page total for pagination ------------------------------------
  const currentTotal = (() => {
    switch (activeTab) { case 'sequences': return filteredSequences.length; case 'categories': return filteredCategories.length; case 'grades': return filteredGrades.length; case 'ranks': return filteredRanks.length; case 'jobs': return filteredJobs.length; case 'positionMgmt': return filteredEmployees.length; default: return 0; }
  })();

  // ---- hierarchy map data ---------------------------------------------------
  const hierarchySequences = sequences.map(seq => ({
    ...seq,
    seqGrades: grades.filter(g => g.sequenceId === seq.id).map(g => ({
      ...g,
      gradeRanks: ranks.filter(r => r.gradeId === g.id),
    })),
  }));

  // ---- render ---------------------------------------------------------------
  const handleExportCSV = () => {
    const headers = ['名称', '描述', '排序'];
    let csv = '\uFEFF' + headers.join(',') + '\n';
    let data: any[] = [];
    switch (activeTab) {
      case 'sequences': data = sequences; break;
      case 'categories': data = categories; break;
      case 'grades': data = grades; break;
      case 'ranks': data = ranks; break;
      case 'jobs': data = jobs; break;
    }
    for (const item of data) {
      const row = [item.name || '', item.description || '', String(item.sortOrder ?? '')];
      csv += row.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',') + '\n';
    }
    const b = new Blob([csv], {type:'text/csv'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = 'position-data.csv';
    a.click();
  };

  return (
    <div style={{ padding: 20, backgroundColor: 'var(--bg-hover)', minHeight: '100%' }}>
      {/* Toast */}
      {toast && (
        <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 9999, padding: '10px 20px', borderRadius: 4, color: '#fff', background: toast.type === 'success' ? '#52c41a' : '#ff4d4f', boxShadow: '0 2px 8px rgba(0,0,0,.15)' }}>
          {toast.message}
        </div>
      )}

      {/* Page title / breadcrumb */}
      <div style={{ marginBottom: 12 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: 'var(--text-primary)' }}>职务体系</h2>
        <h4 style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400, margin: '4px 0 0 0' }}>
          <span style={{ cursor: 'pointer', color: 'var(--primary-color)' }} onClick={() => onNavigate('/org/employee')}>组织员工</span>
          <span> / </span>
          <span>职务体系</span>
        </h4>
      </div>

      <h3 style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>职务体系概览</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>职级分布分析</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>岗位编制规划</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>职位序列管理</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>职位能力模型</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>职位评估体系</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>职位晋升路径</h3>


      {/* Summary cards */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
        {statCards.map((s, i) => (
          <div key={i} style={{ ...cardStyle, borderLeft: `3px solid ${s.color}` }}
               onClick={() => { setActiveTab(s.tab); setPage(0); setSearch(''); }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tab bar */}
      <PageToolbar
        showApproval showImport={false} showExport={false} showFilter={false}
        onSubmitApproval={() => showToast('请选择要提交审批的记录', 'error')}
        onWithdraw={() => showToast('请选择要撤回的申请', 'error')}
        onUrge={() => showToast('请选择要催办的审批', 'error')}
      />
      <h4 style={{ fontSize: 14, fontWeight: 600, margin: '16px 0 8px', color: 'var(--text-primary)' }}>职务职级体系</h4>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <button onClick={openCreate} style={{ padding: '6px 16px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--primary-color)', color: '#fff', fontSize: 12, cursor: 'pointer' }}>新增</button>
        <PageToolbar
          showApproval={false} showImport showExport showFilter
          onImport={(file: File) => showToast('已选择文件: ' + file.name, 'success')}
          onExport={handleExportCSV}
          onFilter={() => showToast('筛选功能', 'error')}
        />
      </div>
      <div role="tablist" style={{ display: 'flex', gap: 0, overflow: 'auto', background: 'var(--white)', borderRadius: '6px 6px 0 0', border: '1px solid var(--border-color)', borderBottom: 'none' }}>
        {TABS.map(tab => (
          <div key={tab.key} role="tab" aria-selected={activeTab === tab.key}
               onClick={() => { setActiveTab(tab.key); setPage(0); setSearch(''); setSequenceFilter(''); setGradeFilter(''); setCategoryFilter(''); }}
               style={activeTab === tab.key ? tabActiveStyle : tabInactive}>
            {tab.label}
          </div>
        ))}
      </div>

      {/* Tab content */}
      <div style={{ background: 'var(--white)', border: '1px solid var(--border-color)', borderTop: 'none', borderRadius: '0 0 6px 6px', minHeight: 400, padding: '12px 16px' }}>
        {/* Toolbars */}
        {hasCRUDTab && (
          <div style={toolbarStyle}>
            <input placeholder="搜索..." value={search} onChange={e => setSearch(e.target.value)} style={inputStyle} />
            {activeTab === 'grades' && (
              <select value={sequenceFilter} onChange={e => { setSequenceFilter(e.target.value); setPage(0); }} style={inputStyle}>
                <option value="">全部序列</option>
                {sequences.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            )}
            {activeTab === 'ranks' && (
              <>
                <select value={gradeFilter} onChange={e => { setGradeFilter(e.target.value); setPage(0); }} style={inputStyle}>
                  <option value="">全部职等</option>
                  {grades.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                </select>
                <select value={categoryFilter} onChange={e => { setCategoryFilter(e.target.value); setPage(0); }} style={inputStyle}>
                  <option value="">全部类别</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </>
            )}
            {activeTab === 'jobs' && (
              <select value={sequenceFilter} onChange={e => { setSequenceFilter(e.target.value); setPage(0); }} style={inputStyle}>
                <option value="">全部序列</option>
                {sequences.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            )}
            <button onClick={openCreate} style={{ marginLeft: 'auto', ...primaryBtn }}>+ 新增{getEntityLabel()}</button>
          </div>
        )}

        {(activeTab === 'positionMgmt' || activeTab === 'approval') && (
          <div style={toolbarStyle}>
            <input placeholder={activeTab === 'positionMgmt' ? '搜索姓名/花名/职位/部门...' : '搜索...'} value={search} onChange={e => setSearch(e.target.value)} style={inputStyle} />
          </div>
        )}

        {/* Error / Loading */}
        {error && <div style={{ padding: '8px 16px', marginBottom: 12, background: '#fff2f0', border: '1px solid #ffccc7', borderRadius: 4, color: 'var(--danger)' }}>{error}</div>}
        {loading && <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>加载中...</div>}

        {!loading && (
          <>
            {/* Sequences */}
            {activeTab === 'sequences' && (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr><th style={thStyle}>名称</th><th style={thStyle}>描述</th><th style={thStyle}>排序</th><th style={thStyle}>状态</th><th style={thStyle}>创建时间</th><th style={thStyle}>操作</th><th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>岗位编制</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>上级岗位</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>编制数</th></tr></thead>
                <tbody>
                  {paginate(filteredSequences).map(item => (
                    <tr key={item.id}><td style={tdStyle}>{item.name}</td><td style={tdStyle}>{item.description || '-'}</td><td style={tdStyle}>{item.sortOrder ?? '-'}</td><td style={tdStyle}>{(item as any).status || '-'}</td><td style={tdStyle}>{(item as any).createdAt || '-'}</td>
                      <td style={tdStyle}><button style={linkBtn} onClick={() => openEdit(item)}>编辑</button><button style={dangerBtn} onClick={() => handleDelete(positionHierarchyApi.sequences, item.id!, '序列')}>删除</button></td>
                    </tr>
                  ))}
                  {filteredSequences.length === 0 && <tr><td colSpan={6} style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>暂无数据</td></tr>}
                </tbody>
              </table>
            )}

            {/* Categories */}
            {activeTab === 'categories' && (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr><th style={thStyle}>名称</th><th style={thStyle}>描述</th><th style={thStyle}>排序</th><th style={thStyle}>操作</th><th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>岗位编制</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>上级岗位</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>编制数</th></tr></thead>
                <tbody>
                  {paginate(filteredCategories).map(item => (
                    <tr key={item.id}><td style={tdStyle}>{item.name}</td><td style={tdStyle}>{item.description || '-'}</td><td style={tdStyle}>{item.sortOrder ?? '-'}</td>
                      <td style={tdStyle}><button style={linkBtn} onClick={() => openEdit(item)}>编辑</button><button style={dangerBtn} onClick={() => handleDelete(positionHierarchyApi.categories, item.id!, '类别')}>删除</button></td>
                    </tr>
                  ))}
                  {filteredCategories.length === 0 && <tr><td colSpan={4} style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>暂无数据</td></tr>}
                </tbody>
              </table>
            )}

            {/* Grades */}
            {activeTab === 'grades' && (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr><th style={thStyle}>名称</th><th style={thStyle}>所属序列</th><th style={thStyle}>级别</th><th style={thStyle}>描述</th><th style={thStyle}>操作</th><th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>岗位编制</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>上级岗位</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>编制数</th></tr></thead>
                <tbody>
                  {paginate(filteredGrades).map(item => (
                    <tr key={item.id}><td style={tdStyle}>{item.name}</td><td style={tdStyle}>{getSequenceName(item.sequenceId)}</td><td style={tdStyle}>{item.level ?? '-'}</td><td style={tdStyle}>{item.description || '-'}</td>
                      <td style={tdStyle}><button style={linkBtn} onClick={() => openEdit(item)}>编辑</button><button style={dangerBtn} onClick={() => handleDelete(positionHierarchyApi.grades, item.id!, '职等')}>删除</button></td>
                    </tr>
                  ))}
                  {filteredGrades.length === 0 && <tr><td colSpan={5} style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>暂无数据</td></tr>}
                </tbody>
              </table>
            )}

            {/* Ranks */}
            {activeTab === 'ranks' && (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr><th style={thStyle}>名称</th><th style={thStyle}>所属职等</th><th style={thStyle}>所属类别</th><th style={thStyle}>描述</th><th style={thStyle}>操作</th><th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>岗位编制</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>上级岗位</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>编制数</th></tr></thead>
                <tbody>
                  {paginate(filteredRanks).map(item => (
                    <tr key={item.id}><td style={tdStyle}>{item.name}</td><td style={tdStyle}>{getGradeName(item.gradeId)}</td><td style={tdStyle}>{getCategoryName(item.categoryId)}</td><td style={tdStyle}>{item.description || '-'}</td>
                      <td style={tdStyle}><button style={linkBtn} onClick={() => openEdit(item)}>编辑</button><button style={dangerBtn} onClick={() => handleDelete(positionHierarchyApi.ranks, item.id!, '职级')}>删除</button></td>
                    </tr>
                  ))}
                  {filteredRanks.length === 0 && <tr><td colSpan={5} style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>暂无数据</td></tr>}
                </tbody>
              </table>
            )}

            {/* Jobs */}
            {activeTab === 'jobs' && (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr><th style={thStyle}>名称</th><th style={thStyle}>所属序列</th><th style={thStyle}>描述</th><th style={thStyle}>操作</th><th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>岗位编制</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>上级岗位</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>编制数</th></tr></thead>
                <tbody>
                  {paginate(filteredJobs).map(item => (
                    <tr key={item.id}><td style={tdStyle}>{item.name}</td><td style={tdStyle}>{getSequenceName(item.sequenceId)}</td><td style={tdStyle}>{item.description || '-'}</td>
                      <td style={tdStyle}><button style={linkBtn} onClick={() => openEdit(item)}>编辑</button><button style={dangerBtn} onClick={() => handleDelete(positionHierarchyApi.jobs, item.id!, '职务')}>删除</button></td>
                    </tr>
                  ))}
                  {filteredJobs.length === 0 && <tr><td colSpan={4} style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>暂无数据</td></tr>}
                </tbody>
              </table>
            )}

            {/* Position Management */}
            {activeTab === 'positionMgmt' && (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr><th style={thStyle}>员工姓名</th><th style={thStyle}>花名</th><th style={thStyle}>部门</th><th style={thStyle}>当前职位</th><th style={thStyle}>工号</th><th style={thStyle}>状态</th><th style={thStyle}>操作</th><th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>岗位编制</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>上级岗位</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>编制数</th></tr></thead>
                <tbody>
                  {paginate(filteredEmployees).map(emp => (
                    <tr key={emp.id}><td style={tdStyle}><span style={{ color: 'var(--primary-color)', cursor: 'pointer' }} onClick={() => onNavigate(`/org/employee/${emp.id}`)}>{emp.realName || '-'}</span></td>
                      <td style={tdStyle}>{emp.nickname || '-'}</td><td style={tdStyle}>{emp.department || '-'}</td><td style={tdStyle}>{emp.position || '-'}</td><td style={tdStyle}>{emp.employeeNumber || '-'}</td>
                      <td style={tdStyle}><span style={{ color: emp.employeeStatus === '在职' ? '#52c41a' : '#ff4d4f', fontWeight: 500 }}>{emp.employeeStatus || '-'}</span></td>
                      <td style={tdStyle}><button style={linkBtn} onClick={() => onNavigate(`/org/employee/${emp.id}`)}>查看</button></td>
                    </tr>
                  ))}
                  {filteredEmployees.length === 0 && <tr><td colSpan={7} style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>暂无数据</td></tr>}
                </tbody>
              </table>
            )}

            {/* Approval */}
            {activeTab === 'approval' && (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr><th style={thStyle}>员工姓名</th><th style={thStyle}>花名</th><th style={thStyle}>部门</th><th style={thStyle}>当前职位</th><th style={thStyle}>拟任职位</th><th style={thStyle}>申请日期</th><th style={thStyle}>审批人</th><th style={thStyle}>状态</th><th style={thStyle}>操作</th><th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>岗位编制</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>上级岗位</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>编制数</th></tr></thead>
                <tbody>
                  {paginate(filteredApprovals).map(item => (
                    <tr key={item.id}><td style={tdStyle}>{item.employeeName}</td><td style={tdStyle}>{item.nickname}</td><td style={tdStyle}>{item.department}</td><td style={tdStyle}>{item.currentPosition}</td><td style={tdStyle}>{item.proposedPosition}</td><td style={tdStyle}>{item.applyDate}</td><td style={tdStyle}>{item.approver}</td>
                      <td style={tdStyle}><span style={{ color: item.status === '已通过' ? '#52c41a' : item.status === '已拒绝' ? '#ff4d4f' : '#faad14', fontWeight: 500 }}>{item.status}</span></td>
                      <td style={tdStyle}>
                        {item.status === '审批中' && (
                          <>
                            <button style={{ ...linkBtn, borderColor: '#52c41a', color: '#52c41a' }}>通过</button>
                            <button style={dangerBtn}>拒绝</button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                  {filteredApprovals.length === 0 && <tr><td colSpan={9} style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>暂无审批数据</td></tr>}
                </tbody>
              </table>
            )}

            {/* Hierarchy Map */}
            {activeTab === 'hierarchyMap' && (
              <div style={{ padding: 8 }}>
                {hierarchySequences.length === 0 && (
                  <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>暂无数据，请先创建职务序列</div>
                )}
                {hierarchySequences.map(seq => (
                  <div key={seq.id} style={{ marginBottom: 20, border: '1px solid var(--border-color)', borderRadius: 6, overflow: 'hidden' }}>
                    <div style={{ padding: '10px 16px', background: 'var(--bg-subtle)', fontWeight: 600, fontSize: 14, color: 'var(--text-primary)', borderLeft: '4px solid #1890ff' }}>{seq.name}</div>
                    <div style={{ padding: '8px 16px' }}>
                      {seq.seqGrades.length === 0 && <div style={{ color: 'var(--text-muted)', fontSize: 13, padding: '8px 0' }}>暂无职等</div>}
                      {seq.seqGrades.map(grade => (
                        <div key={grade.id} style={{ marginLeft: 24, marginBottom: 8, border: '1px solid var(--border-color)', borderRadius: 4, overflow: 'hidden' }}>
                          <div style={{ padding: '6px 12px', background: '#e6f7ff', fontWeight: 500, fontSize: 13, borderLeft: '3px solid #13c2c2' }}>{grade.name}{grade.level != null ? ` (L${grade.level})` : ''}</div>
                          <div style={{ padding: '4px 12px' }}>
                            {grade.gradeRanks.length === 0 && <div style={{ color: 'var(--text-muted)', fontSize: 12, padding: '4px 0' }}>暂无职级</div>}
                            {grade.gradeRanks.map(rank => (
                              <div key={rank.id} style={{ marginLeft: 20, padding: '4px 8px', fontSize: 13, borderLeft: '2px solid #fa8c16', marginBottom: 2, color: 'var(--text-primary)' }}>
                                {rank.name} {getCategoryName(rank.categoryId) !== '-' ? `[${getCategoryName(rank.categoryId)}]` : ''}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Pagination */}
            {!['hierarchyMap', 'approval'].includes(activeTab) && (
              <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 8, padding: '12px 0', fontSize: 13, color: 'var(--text-secondary)' }}>
                <span>共 {currentTotal} 条</span>
                <button disabled={page === 0} onClick={() => setPage(p => p - 1)}
                        style={{ ...pageBtnStyle, cursor: page === 0 ? 'not-allowed' : 'pointer', opacity: page === 0 ? 0.5 : 1 }}>上一页</button>
                <span>第 {page + 1} 页</span>
                <button disabled={(page + 1) * pageSize >= currentTotal}
                        onClick={() => setPage(p => p + 1)}
                        style={{ ...pageBtnStyle, cursor: (page + 1) * pageSize >= currentTotal ? 'not-allowed' : 'pointer', opacity: (page + 1) * pageSize >= currentTotal ? 0.5 : 1 }}>下一页</button>
              </div>
            )}
          </>
        )}
      </div>

      {/* FormModal */}
      {showForm && hasCRUDTab && (
        <FormModal
          visible={showForm}
          title={`${editMode ? '编辑' : '新增'}${getEntityLabel()}`}
          onClose={() => setShowForm(false)}
          fields={getFormFields()}
          form={form}
          setForm={setForm}
          onConfirm={handleFormSubmit}
          confirmText={editMode ? '更新' : '创建'}
        />
      )}
    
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
