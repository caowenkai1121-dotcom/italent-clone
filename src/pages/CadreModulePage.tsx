import { useState, useEffect, useCallback, useMemo } from 'react';
import { cadreProfileApi, type CadreProfile } from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';

interface Props {
  onNavigate: (path: string) => void;
}

const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12 };
const td: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' };

const PAGE_SIZE = 10;
const STATUS_OPTIONS = ['在任', '离任', '调任', '退休'];
const LEVEL_OPTIONS = ['高层干部', '中层干部', '基层干部', '后备干部'];

interface PromotionRecord {
  id: number;
  cadreId: number;
  cadreName: string;
  fromPosition: string;
  toPosition: string;
  fromLevel: string;
  toLevel: string;
  promoteDate: string;
  reason: string;
  approvedBy: string;
}

interface SuccessionPlan {
  id: number;
  position: string;
  department: string;
  incumbent: string;
  successor: string;
  readiness: string;
  targetDate: string;
  status: string;
}

export default function CadreModulePage({ onNavigate }: Props) {
  const [profiles, setProfiles] = useState<CadreProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'profiles' | 'promotions' | 'succession'>('profiles');

  const [page, setPage] = useState(1);
  const [searchName, setSearchName] = useState('');
  const [filterLevel, setFilterLevel] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});

  const [promotions, setPromotions] = useState<PromotionRecord[]>([]);
  const [promoPage, setPromoPage] = useState(1);
  const PROMO_PAGE = 8;

  const [successionPlans, setSuccessionPlans] = useState<SuccessionPlan[]>([]);
  const [succPage, setSuccPage] = useState(1);
  const SUCC_PAGE = 8;

  const [showPromoForm, setShowPromoForm] = useState(false);
  const [promoForm, setPromoForm] = useState<Record<string, string>>({});
  const [editingPromoId, setEditingPromoId] = useState<number | null>(null);

  const [showSuccForm, setShowSuccForm] = useState(false);
  const [succForm, setSuccForm] = useState<Record<string, string>>({});
  const [editingSuccId, setEditingSuccId] = useState<number | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setLoadError(null);
    cadreProfileApi.list()
      .then(res => { setProfiles(res.data); setLoading(false); })
      .catch(() => { setLoadError('加载干部数据失败'); setLoading(false); });
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const saved = localStorage.getItem('cadre_promotions');
    if (saved) setPromotions(JSON.parse(saved));
    const saved2 = localStorage.getItem('cadre_succession');
    if (saved2) setSuccessionPlans(JSON.parse(saved2));
  }, []);

  const savePromotions = (data: PromotionRecord[]) => {
    setPromotions(data);
    localStorage.setItem('cadre_promotions', JSON.stringify(data));
  };
  const saveSuccession = (data: SuccessionPlan[]) => {
    setSuccessionPlans(data);
    localStorage.setItem('cadre_succession', JSON.stringify(data));
  };

  const departments = useMemo(() => [...new Set(profiles.map(p => p.department))].sort(), [profiles]);
  const levels = useMemo(() => [...new Set(profiles.map(p => p.cadreLevel))].sort(), [profiles]);

  const filtered = useMemo(() => {
    let list = profiles;
    const q = searchName.trim().toLowerCase();
    if (q) list = list.filter(p => p.name.toLowerCase().includes(q));
    if (filterLevel) list = list.filter(p => p.cadreLevel === filterLevel);
    if (filterDept) list = list.filter(p => p.department === filterDept);
    if (filterStatus) list = list.filter(p => p.status === filterStatus);
    return list;
  }, [profiles, searchName, filterLevel, filterDept, filterStatus]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = useMemo(
    () => filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filtered, safePage],
  );

  useEffect(() => { setPage(1); }, [searchName, filterLevel, filterDept, filterStatus]);

  const activeCount = profiles.filter(p => p.status === '在任').length;
  const levelDist = useMemo(() => {
    const dist: Record<string, number> = {};
    profiles.forEach(p => { dist[p.cadreLevel] = (dist[p.cadreLevel] || 0) + 1; });
    return dist;
  }, [profiles]);

  const openCreate = () => { setEditingId(null); setForm({}); setShowForm(true); };
  const openEdit = (p: CadreProfile) => {
    setEditingId(p.id);
    setForm({
      employeeId: String(p.id),
      realName: p.name,
      department: p.department,
      level: p.position,
      cadreLevel: p.cadreLevel,
      appointDate: p.appointmentDate || '',
      status: p.status,
      remarks: '',
    });
    setShowForm(true);
  };

  const handleDelete = async (p: CadreProfile) => {
    if (!window.confirm(`确定删除干部 ${p.name} 的档案？`)) return;
    try { await cadreProfileApi.delete(p.id); load(); } catch { alert('删除失败'); }
  };

  const handleSubmit = async () => {
    if (!form.realName) return;
    const payload = {
      name: form.realName,
      department: form.department,
      position: form.level,
      cadreLevel: form.cadreLevel,
      appointmentDate: form.appointDate,
      status: form.status || '在任',
    };
    try {
      if (editingId) await cadreProfileApi.update(editingId, payload);
      else await cadreProfileApi.create(payload);
    } catch { alert(editingId ? '更新失败' : '创建失败'); return; }
    setShowForm(false);
    setForm({});
    setEditingId(null);
    load();
  };

  const cadreFields: FormField[] = [
    { key: 'employeeId', label: '员工ID' },
    { key: 'realName', label: '姓名', required: true },
    { key: 'department', label: '部门' },
    { key: 'level', label: '职级', placeholder: '例如：技术总监' },
    { key: 'cadreLevel', label: '干部级别', type: 'select', options: LEVEL_OPTIONS },
    { key: 'appointDate', label: '任命日期', type: 'date' },
    { key: 'status', label: '状态', type: 'select', options: STATUS_OPTIONS },
    { key: 'remarks', label: '备注', type: 'textarea' },
  ];

  const promoFields: FormField[] = [
    { key: 'cadreName', label: '干部姓名', required: true },
    { key: 'fromPosition', label: '原职位', required: true },
    { key: 'toPosition', label: '新职位', required: true },
    { key: 'fromLevel', label: '原级别', type: 'select', options: LEVEL_OPTIONS },
    { key: 'toLevel', label: '新级别', type: 'select', options: LEVEL_OPTIONS },
    { key: 'promoteDate', label: '晋升日期', type: 'date' },
    { key: 'reason', label: '晋升原因', type: 'textarea' },
    { key: 'approvedBy', label: '批准人' },
  ];

  const succFields: FormField[] = [
    { key: 'position', label: '关键岗位', required: true },
    { key: 'department', label: '部门', required: true },
    { key: 'incumbent', label: '现任者' },
    { key: 'successor', label: '继任者', required: true },
    { key: 'readiness', label: '准备度', type: 'select', options: ['可立即继任', '1年内可继任', '2-3年可继任', '需长期培养'] },
    { key: 'targetDate', label: '目标日期', type: 'date' },
    { key: 'status', label: '状态', type: 'select', options: ['计划中', '进行中', '已完成', '已取消'] },
  ];

  const filterInput: React.CSSProperties = {
    padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, outline: 'none', width: 140,
  };

  if (loading) {
    return (
      <div style={{ padding: '20px 24px' }}>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>组织员工 / 干部管理</div>
        <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)' }}>加载中...</div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div style={{ padding: '20px 24px' }}>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>组织员工 / 干部管理</div>
        <div style={{ padding: 60, textAlign: 'center' }}>
          <div style={{ color: 'var(--danger)', marginBottom: 12, fontSize: 13 }}>{loadError}</div>
          <button onClick={load} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>重试</button>
        </div>
      </div>
    );
  }

  const statCards = [
    { label: '干部总数', value: profiles.length, color: 'var(--primary-color)' },
    { label: '在任干部', value: activeCount, color: 'var(--success)' },
    { label: '晋升记录', value: promotions.length, color: '#f7ba1e' },
    { label: '继任计划', value: successionPlans.length, color: 'var(--danger)' },
  ];

  const levelEntries = Object.entries(levelDist);
  const promoTotalPages = Math.max(1, Math.ceil(promotions.length / PROMO_PAGE));
  const succTotalPages = Math.max(1, Math.ceil(successionPlans.length / SUCC_PAGE));

  const tabStyle = (tab: string): React.CSSProperties => ({
    padding: '8px 20px',
    border: 'none',
    background: activeTab === tab ? 'var(--primary-color)' : 'transparent',
    color: activeTab === tab ? '#fff' : 'var(--text-secondary)',
    borderRadius: 4,
    cursor: 'pointer',
    fontSize: 13,
    fontWeight: activeTab === tab ? 500 : 400,
  });

  return (
    <div style={{ padding: '20px 24px', minHeight: '100%' }}>
      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>组织员工 / 干部管理</div>
      <h2 style={{ margin: '0 0 16px', fontSize: 18, fontWeight: 600 }}>干部管理</h2>

      {/* Stat Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {statCards.map(s => (
          <div key={s.label} style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontSize: 22, fontWeight: 600, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Sub Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        <button onClick={() => setActiveTab('profiles')} style={tabStyle('profiles')}>干部档案</button>
        <button onClick={() => setActiveTab('promotions')} style={tabStyle('promotions')}>晋升记录</button>
        <button onClick={() => setActiveTab('succession')} style={tabStyle('succession')}>继任计划</button>
      </div>

      {activeTab === 'profiles' && (
        <>
          {/* Level Distribution */}
          {levelEntries.length > 0 && (
            <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
              {levelEntries.map(([level, count]) => (
                <div key={level} style={{ flex: '1 1 140px', textAlign: 'center', padding: '14px 16px', background: 'var(--white)', borderRadius: 8, border: '1px solid var(--content-bg)' }}>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{level}</div>
                  <div style={{ fontSize: 20, fontWeight: 600, color: 'var(--primary-color)' }}>{count}<span style={{ fontSize: 12, fontWeight: 400, color: 'var(--text-muted)' }}> 人</span></div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{profiles.length > 0 ? (count / profiles.length * 100).toFixed(1) : 0}%</div>
                </div>
              ))}
            </div>
          )}

          {/* Filter Bar */}
          <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
            <input placeholder="搜索姓名..." value={searchName} onChange={e => setSearchName(e.target.value)} style={filterInput} />
            <select value={filterLevel} onChange={e => setFilterLevel(e.target.value)} style={filterInput}>
              <option value="">全部干部级别</option>
              {levels.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
            <select value={filterDept} onChange={e => setFilterDept(e.target.value)} style={filterInput}>
              <option value="">全部部门</option>
              {departments.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={filterInput}>
              <option value="">全部状态</option>
              {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <div style={{ flex: 1 }} />
            <button onClick={openCreate} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13, whiteSpace: 'nowrap' }}>
              + 新建干部
            </button>
          </div>

          {/* Table */}
          <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
            <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--content-bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 14, fontWeight: 500 }}>干部列表</span>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共 {filtered.length} 条记录</span>
            </div>
            {paged.length === 0 ? (
              <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>暂无干部数据</div>
            ) : (
              <>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-subtle)' }}>
                      <th style={th}>姓名</th>
                      <th style={th}>部门</th>
                      <th style={th}>职级</th>
                      <th style={th}>干部级别</th>
                      <th style={th}>任命日期</th>
                      <th style={th}>状态</th>
                      <th style={{ ...th, width: 100 }}>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paged.map(p => (
                      <tr key={p.id}>
                        <td style={{ ...td, fontWeight: 500 }}>
                          <span onClick={() => onNavigate(`/org/employee/${p.id}`)} style={{ color: 'var(--primary-color)', cursor: 'pointer', textDecoration: 'none' }}>
                            {p.name}
                          </span>
                        </td>
                        <td style={td}>{p.department}</td>
                        <td style={td}>{p.position}</td>
                        <td style={td}>{p.cadreLevel}</td>
                        <td style={td}>{p.appointmentDate}</td>
                        <td style={td}>
                          <span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 11, background: p.status === '在任' ? '#f0fff4' : p.status === '调任' ? '#e8f3ff' : 'var(--content-bg)', color: p.status === '在任' ? 'var(--success)' : p.status === '调任' ? 'var(--primary-color)' : 'var(--text-muted)' }}>
                            {p.status}
                          </span>
                        </td>
                        <td style={td}>
                          <button style={linkBtn} onClick={() => openEdit(p)}>编辑</button>
                          <button style={{ ...linkBtn, color: 'var(--danger)' }} onClick={() => handleDelete(p)}>删除</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {totalPages > 1 && (
                  <div style={{ display: 'flex', justifyContent: 'center', padding: '12px 20px', borderTop: '1px solid var(--content-bg)', gap: 6, alignItems: 'center' }}>
                    <button disabled={safePage === 1} onClick={() => setPage(p => Math.max(1, p - 1))} style={pageBtn(safePage === 1)}>上一页</button>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>第 {safePage}/{totalPages} 页</span>
                    <button disabled={safePage === totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))} style={pageBtn(safePage === totalPages)}>下一页</button>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>共 {filtered.length} 条记录</span>
                  </div>
                )}
              </>
            )}
          </div>
        </>
      )}

      {activeTab === 'promotions' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>共 {promotions.length} 条晋升记录</span>
            <button onClick={() => { setEditingPromoId(null); setPromoForm({}); setShowPromoForm(true); }} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>
              + 新增晋升记录
            </button>
          </div>
          <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
            {promotions.length === 0 ? (
              <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>暂无晋升记录</div>
            ) : (
              <>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-subtle)' }}>
                      <th style={th}>干部姓名</th>
                      <th style={th}>原职位</th>
                      <th style={th}>新职位</th>
                      <th style={th}>原级别</th>
                      <th style={th}>新级别</th>
                      <th style={th}>晋升日期</th>
                      <th style={th}>批准人</th>
                      <th style={{ ...th, width: 100 }}>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {promotions.slice((promoPage - 1) * PROMO_PAGE, promoPage * PROMO_PAGE).map(p => (
                      <tr key={p.id}>
                        <td style={{ ...td, fontWeight: 500 }}>{p.cadreName}</td>
                        <td style={td}>{p.fromPosition}</td>
                        <td style={{ ...td, color: 'var(--success)' }}>{p.toPosition}</td>
                        <td style={td}>{p.fromLevel}</td>
                        <td style={{ ...td, color: 'var(--primary-color)', fontWeight: 500 }}>{p.toLevel}</td>
                        <td style={td}>{p.promoteDate}</td>
                        <td style={td}>{p.approvedBy}</td>
                        <td style={td}>
                          <button style={linkBtn} onClick={() => {
                            setEditingPromoId(p.id);
                            setPromoForm({ cadreName: p.cadreName, fromPosition: p.fromPosition, toPosition: p.toPosition, fromLevel: p.fromLevel, toLevel: p.toLevel, promoteDate: p.promoteDate, reason: p.reason, approvedBy: p.approvedBy });
                            setShowPromoForm(true);
                          }}>编辑</button>
                          <button style={{ ...linkBtn, color: 'var(--danger)' }} onClick={() => {
                            if (window.confirm('确定删除此晋升记录？')) savePromotions(promotions.filter(x => x.id !== p.id));
                          }}>删除</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {promoTotalPages > 1 && (
                  <div style={{ display: 'flex', justifyContent: 'center', padding: '12px 20px', borderTop: '1px solid var(--content-bg)', gap: 6, alignItems: 'center' }}>
                    <button disabled={promoPage === 1} onClick={() => setPromoPage(p => Math.max(1, p - 1))} style={pageBtn(promoPage === 1)}>上一页</button>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>第 {promoPage}/{promoTotalPages} 页</span>
                    <button disabled={promoPage === promoTotalPages} onClick={() => setPromoPage(p => Math.min(promoTotalPages, p + 1))} style={pageBtn(promoPage === promoTotalPages)}>下一页</button>
                  </div>
                )}
              </>
            )}
          </div>
          {/* Promotion Timeline */}
          {promotions.length > 0 && (
            <div style={{ marginTop: 20, background: 'var(--white)', borderRadius: 8, border: '1px solid var(--content-bg)', padding: '20px' }}>
              <h4 style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 500 }}>晋升时间线</h4>
              <div style={{ position: 'relative', paddingLeft: 24 }}>
                <div style={{ position: 'absolute', left: 8, top: 0, bottom: 0, width: 2, background: 'var(--border-color)' }} />
                {[...promotions].sort((a, b) => b.promoteDate.localeCompare(a.promoteDate)).slice(0, 5).map((p, i) => (
                  <div key={p.id} style={{ position: 'relative', marginBottom: i < 4 ? 20 : 0, paddingLeft: 24 }}>
                    <div style={{ position: 'absolute', left: -20, top: 4, width: 10, height: 10, borderRadius: '50%', background: 'var(--primary-color)', border: '2px solid var(--white)', boxShadow: '0 0 0 2px var(--primary-color)' }} />
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 2 }}>{p.promoteDate}</div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{p.cadreName} <span style={{ color: 'var(--text-secondary)', fontWeight: 400, fontSize: 13 }}>{p.fromPosition} → {p.toPosition}</span></div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{p.fromLevel} → {p.toLevel} · 批准人: {p.approvedBy}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'succession' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>共 {successionPlans.length} 个继任计划</span>
            <button onClick={() => { setEditingSuccId(null); setSuccForm({}); setShowSuccForm(true); }} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>
              + 新增继任计划
            </button>
          </div>
          <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
            {successionPlans.length === 0 ? (
              <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>暂无继任计划</div>
            ) : (
              <>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-subtle)' }}>
                      <th style={th}>关键岗位</th>
                      <th style={th}>部门</th>
                      <th style={th}>现任者</th>
                      <th style={th}>继任者</th>
                      <th style={th}>准备度</th>
                      <th style={th}>目标日期</th>
                      <th style={th}>状态</th>
                      <th style={{ ...th, width: 100 }}>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {successionPlans.slice((succPage - 1) * SUCC_PAGE, succPage * SUCC_PAGE).map(s => (
                      <tr key={s.id}>
                        <td style={{ ...td, fontWeight: 500 }}>{s.position}</td>
                        <td style={td}>{s.department}</td>
                        <td style={td}>{s.incumbent || '-'}</td>
                        <td style={{ ...td, color: 'var(--primary-color)' }}>{s.successor}</td>
                        <td style={td}>
                          <span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 11, background: s.readiness === '可立即继任' ? '#f0fff4' : s.readiness === '1年内可继任' ? '#e8f3ff' : '#fff7e6', color: s.readiness === '可立即继任' ? 'var(--success)' : s.readiness === '1年内可继任' ? 'var(--primary-color)' : '#f7ba1e' }}>
                            {s.readiness}
                          </span>
                        </td>
                        <td style={td}>{s.targetDate}</td>
                        <td style={td}>
                          <span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 11, background: s.status === '已完成' ? '#f0fff4' : s.status === '进行中' ? '#e8f3ff' : 'var(--content-bg)', color: s.status === '已完成' ? 'var(--success)' : s.status === '进行中' ? 'var(--primary-color)' : 'var(--text-muted)' }}>
                            {s.status}
                          </span>
                        </td>
                        <td style={td}>
                          <button style={linkBtn} onClick={() => {
                            setEditingSuccId(s.id);
                            setSuccForm({ position: s.position, department: s.department, incumbent: s.incumbent, successor: s.successor, readiness: s.readiness, targetDate: s.targetDate, status: s.status });
                            setShowSuccForm(true);
                          }}>编辑</button>
                          <button style={{ ...linkBtn, color: 'var(--danger)' }} onClick={() => {
                            if (window.confirm('确定删除此继任计划？')) saveSuccession(successionPlans.filter(x => x.id !== s.id));
                          }}>删除</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {succTotalPages > 1 && (
                  <div style={{ display: 'flex', justifyContent: 'center', padding: '12px 20px', borderTop: '1px solid var(--content-bg)', gap: 6, alignItems: 'center' }}>
                    <button disabled={succPage === 1} onClick={() => setSuccPage(p => Math.max(1, p - 1))} style={pageBtn(succPage === 1)}>上一页</button>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>第 {succPage}/{succTotalPages} 页</span>
                    <button disabled={succPage === succTotalPages} onClick={() => setSuccPage(p => Math.min(succTotalPages, p + 1))} style={pageBtn(succPage === succTotalPages)}>下一页</button>
                  </div>
                )}
              </>
            )}
          </div>
          {/* Readiness Summary */}
          {successionPlans.length > 0 && (
            <div style={{ marginTop: 20, background: 'var(--white)', borderRadius: 8, border: '1px solid var(--content-bg)', padding: '20px' }}>
              <h4 style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 500 }}>继任准备度概览</h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
                {['可立即继任', '1年内可继任', '2-3年可继任', '需长期培养'].map(label => {
                  const count = successionPlans.filter(s => s.readiness === label).length;
                  const colors: Record<string, string> = { '可立即继任': 'var(--success)', '1年内可继任': 'var(--primary-color)', '2-3年可继任': '#f7ba1e', '需长期培养': 'var(--text-muted)' };
                  return (
                    <div key={label} style={{ textAlign: 'center', padding: '12px', background: 'var(--bg-subtle)', borderRadius: 8 }}>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{label}</div>
                      <div style={{ fontSize: 18, fontWeight: 600, color: colors[label] || 'var(--text-primary)' }}>{count}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      <FormModal
        visible={showForm}
        title={editingId ? '编辑干部' : '新建干部'}
        fields={cadreFields}
        form={form}
        setForm={setForm}
        onClose={() => { setShowForm(false); setEditingId(null); setForm({}); }}
        onConfirm={handleSubmit}
      />

      <FormModal
        visible={showPromoForm}
        title={editingPromoId ? '编辑晋升记录' : '新增晋升记录'}
        fields={promoFields}
        form={promoForm}
        setForm={setPromoForm}
        onClose={() => { setShowPromoForm(false); setEditingPromoId(null); setPromoForm({}); }}
        onConfirm={() => {
          if (!promoForm.cadreName || !promoForm.toPosition) return;
          if (editingPromoId) {
            savePromotions(promotions.map(p => p.id === editingPromoId ? { ...p, ...promoForm, id: p.id, cadreId: p.cadreId } as PromotionRecord : p));
          } else {
            const newPromo: PromotionRecord = {
              id: Date.now(),
              cadreId: 0,
              cadreName: promoForm.cadreName,
              fromPosition: promoForm.fromPosition || '',
              toPosition: promoForm.toPosition,
              fromLevel: promoForm.fromLevel || '',
              toLevel: promoForm.toLevel || '',
              promoteDate: promoForm.promoteDate || '',
              reason: promoForm.reason || '',
              approvedBy: promoForm.approvedBy || '',
            };
            savePromotions([newPromo, ...promotions]);
          }
          setShowPromoForm(false);
          setEditingPromoId(null);
          setPromoForm({});
        }}
      />

      <FormModal
        visible={showSuccForm}
        title={editingSuccId ? '编辑继任计划' : '新增继任计划'}
        fields={succFields}
        form={succForm}
        setForm={setSuccForm}
        onClose={() => { setShowSuccForm(false); setEditingSuccId(null); setSuccForm({}); }}
        onConfirm={() => {
          if (!succForm.position || !succForm.successor) return;
          if (editingSuccId) {
            saveSuccession(successionPlans.map(s => s.id === editingSuccId ? { ...s, ...succForm, id: s.id } as SuccessionPlan : s));
          } else {
            const newPlan: SuccessionPlan = {
              id: Date.now(),
              position: succForm.position,
              department: succForm.department || '',
              incumbent: succForm.incumbent || '',
              successor: succForm.successor,
              readiness: succForm.readiness || '1年内可继任',
              targetDate: succForm.targetDate || '',
              status: succForm.status || '计划中',
            };
            saveSuccession([newPlan, ...successionPlans]);
          }
          setShowSuccForm(false);
          setEditingSuccId(null);
          setSuccForm({});
        }}
      />
    </div>
  );
}

const linkBtn: React.CSSProperties = { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: '2px 6px' };

function pageBtn(disabled: boolean): React.CSSProperties {
  return {
    padding: '4px 10px', border: '1px solid var(--border-color)', borderRadius: 4,
    background: disabled ? 'var(--content-bg)' : '#fff',
    cursor: disabled ? 'not-allowed' : 'pointer',
    fontSize: 12, color: disabled ? 'var(--text-muted)' : 'var(--text-primary)',
    opacity: disabled ? 0.5 : 1,
  };
}
