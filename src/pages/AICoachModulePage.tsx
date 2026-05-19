import { useState, useEffect, useCallback, useMemo } from 'react';
import { aiCoachSessionApi, type AICoachSession } from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';

interface Props { currentPath: string; onNavigate: (path: string) => void; }

interface TrainingRecord {
  id: number; sessionDate: string; scenario: string; difficulty: string;
  score: number; duration: number; feedback: string;
}

// ── Shared styles ──────────────────────────────────────────────────────────
const th: React.CSSProperties = {
  padding: '10px 12px', textAlign: 'left', fontWeight: 500,
  color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12,
};

const td: React.CSSProperties = {
  padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap',
};

function pageBtn(disabled: boolean): React.CSSProperties {
  return {
    padding: '4px 10px', border: '1px solid var(--border-color)', borderRadius: 4,
    background: disabled ? 'var(--content-bg)' : '#fff',
    cursor: disabled ? 'not-allowed' : 'pointer', fontSize: 12,
    color: disabled ? 'var(--text-muted)' : 'var(--text-primary)',
    opacity: disabled ? 0.5 : 1,
  };
}

// ── Constants ──────────────────────────────────────────────────────────────
const sidebarTabs = [
  { key: 'scenario' as const, label: '训练场景' },
  { key: 'records' as const, label: '训练记录' },
  { key: 'stats' as const, label: '数据统计' },
];
type TabKey = typeof sidebarTabs[number]['key'];

const sessionFields: FormField[] = [
  { key: 'title', label: '场景名称', required: true },
  { key: 'scenario', label: '场景类型', placeholder: '例如：销售谈判' },
  { key: 'description', label: '场景描述', type: 'textarea', placeholder: '描述训练场景...' },
  { key: 'difficulty', label: '难度', type: 'select', options: ['初级', '中级', '高级'] },
  { key: 'duration', label: '时长(分钟)', type: 'number' },
  { key: 'tags', label: '标签', placeholder: '用逗号分隔' },
  { key: 'status', label: '状态', type: 'select', options: ['启用', '禁用'] },
];

const difficultyOptions = ['全部', '初级', '中级', '高级'];
const statusOptions = ['全部', '启用', '禁用'];
const scenarioTypeOptions = ['全部', '销售谈判', '客户服务', '团队管理', '演讲沟通', '面试模拟', '绩效面谈'];
const statCardColors = ['var(--primary-color)', '#14c9c9', '#ff7d00', '#722ed1', '#00b42a'];

const scenarioColors: Record<string, string> = {
  '销售谈判': '#1677ff', '客户服务': '#14c9c9', '团队管理': '#ff7d00',
  '演讲沟通': '#722ed1', '面试模拟': '#eb2f96', '绩效面谈': '#00b42a',
};

const diffColor: Record<string, string> = {
  '初级': 'var(--success)', '中级': 'var(--primary-color)', '高级': 'var(--danger)',
};

// ── Mock training records generator ────────────────────────────────────────
function mkRecords(sessions: AICoachSession[]): TrainingRecord[] {
  if (sessions.length === 0) return [];
  const fb = [
    '表现良好，建议加强倾听技巧。', '沟通流畅，逻辑清晰。',
    '需要在情绪管理方面多加练习。', '表现优秀，继续保持！',
    '回答略显生硬，建议增加实战练习。',
  ];
  return Array.from({ length: 18 }, (_, i) => {
    const s = sessions[i % sessions.length];
    return {
      id: 1000 + i,
      sessionDate: `2026-0${(i % 5) + 1}-${String((i % 28) + 1).padStart(2, '0')}`,
      scenario: s.scenario || s.title,
      difficulty: s.difficulty,
      score: Math.round((60 + Math.random() * 40) * 10) / 10,
      duration: Math.round(10 + Math.random() * 30),
      feedback: fb[i % fb.length],
    };
  }).sort((a, b) => b.sessionDate.localeCompare(a.sessionDate));
}

// ── Component ──────────────────────────────────────────────────────────────
export default function AICoachModulePage({ currentPath, onNavigate }: Props) {
  // State
  const [sessions, setSessions] = useState<AICoachSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [activeTab, setActiveTab] = useState<TabKey>('scenario');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [searchName, setSearchName] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState('全部');
  const [filterStatus, setFilterStatus] = useState('全部');
  const [filterScenario, setFilterScenario] = useState('全部');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [showSim, setShowSim] = useState(false);
  const [simScenario, setSimScenario] = useState('');
  const [simMsgs, setSimMsgs] = useState<{ role: 'user' | 'coach'; text: string }[]>([]);
  const [simInput, setSimInput] = useState('');

  // Banner auto-dismiss
  const bannerError = useCallback((msg: string) => { setError(msg); setTimeout(() => setError(''), 5000); }, []);
  const bannerSuccess = useCallback((msg: string) => { setSuccessMsg(msg); setTimeout(() => setSuccessMsg(''), 3000); }, []);

  // Load
  const load = useCallback(() => {
    setLoading(true); setError('');
    aiCoachSessionApi.list()
      .then(res => { setSessions(Array.isArray(res) ? res : (res.data || [])); setLoading(false); })
      .catch((e: unknown) => { setSessions([]); setLoading(false); bannerError(e instanceof Error ? e.message : '加载失败'); });
  }, [bannerError]);

  useEffect(() => { load(); }, [load]);

  // Derived data
  const records = useMemo(() => mkRecords(sessions), [sessions]);
  const avgDuration = useMemo(() =>
    sessions.length ? Math.round(sessions.reduce((s, x) => s + x.duration, 0) / sessions.length) : 0,
  [sessions]);

  const scenarioTypes = useMemo(() => {
    const map = new Map<string, number>();
    sessions.forEach(s => { const t = s.scenario || '其他'; map.set(t, (map.get(t) || 0) + 1); });
    return Array.from(map.entries()).map(([label, count]) => ({
      label, count, color: scenarioColors[label] || '#999',
    }));
  }, [sessions]);

  const mostPopular = useMemo(() =>
    scenarioTypes.length ? scenarioTypes.reduce((a, b) => b.count > a.count ? b : a).label : '无',
  [scenarioTypes]);

  const totalScenarios = scenarioTypes.reduce((s, x) => s + x.count, 0) || 1;

  const diffDist = useMemo(() => [
    { label: '初级', count: sessions.filter(s => s.difficulty === '初级').length, color: diffColor['初级'] },
    { label: '中级', count: sessions.filter(s => s.difficulty === '中级').length, color: diffColor['中级'] },
    { label: '高级', count: sessions.filter(s => s.difficulty === '高级').length, color: diffColor['高级'] },
  ], [sessions]);

  const monthly = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      return { month: key, count: records.filter(r => r.sessionDate.startsWith(key)).length };
    });
  }, [records]);

  // Filtering + pagination
  const filtered = useMemo(() => sessions.filter(s => {
    if (searchName && !s.title.toLowerCase().includes(searchName.toLowerCase())) return false;
    if (filterDifficulty !== '全部' && s.difficulty !== filterDifficulty) return false;
    if (filterStatus !== '全部' && s.status !== filterStatus) return false;
    if (filterScenario !== '全部' && s.scenario !== filterScenario) return false;
    return true;
  }), [sessions, searchName, filterDifficulty, filterStatus, filterScenario]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = useMemo(() =>
    filtered.slice((safePage - 1) * pageSize, (safePage - 1) * pageSize + pageSize),
  [filtered, safePage, pageSize]);

  const hasFilters = searchName !== '' || filterDifficulty !== '全部' || filterStatus !== '全部' || filterScenario !== '全部';

  const setFilter = useCallback((fn: (v: string) => void, val: string) => { fn(val); setPage(1); setSelectedIds(new Set()); }, []);
  const clearFilters = useCallback(() => {
    setSearchName(''); setFilterDifficulty('全部'); setFilterStatus('全部'); setFilterScenario('全部');
    setPage(1); setSelectedIds(new Set());
  }, []);

  // Batch
  const toggleAll = useCallback(() =>
    setSelectedIds(prev => prev.size === paged.length ? new Set() : new Set(paged.map(s => s.id))),
  [paged]);

  const toggleOne = useCallback((id: number) => setSelectedIds(prev => {
    const next = new Set(prev); next.has(id) ? next.delete(id) : next.add(id); return next;
  }), []);

  const batchDelete = useCallback(async () => {
    if (selectedIds.size === 0) return;
    if (!window.confirm(`确定删除选中的 ${selectedIds.size} 条记录？`)) return;
    try {
      await Promise.all(Array.from(selectedIds).map(id => aiCoachSessionApi.delete(id)));
      bannerSuccess(`成功删除 ${selectedIds.size} 条记录`);
      setSelectedIds(new Set()); load();
    } catch { bannerError('批量删除失败'); }
  }, [selectedIds, load, bannerSuccess, bannerError]);

  const batchToggle = useCallback(async () => {
    if (selectedIds.size === 0) return;
    const targets = sessions.filter(s => selectedIds.has(s.id));
    const newStatus = targets.every(s => s.status === '启用') ? '禁用' : '启用';
    try {
      await Promise.all(targets.map(s => aiCoachSessionApi.update(s.id, { ...s, status: newStatus })));
      bannerSuccess(`已将 ${selectedIds.size} 条记录切换为${newStatus}`);
      setSelectedIds(new Set()); load();
    } catch { bannerError('批量操作失败'); }
  }, [selectedIds, sessions, load, bannerSuccess, bannerError]);

  // CRUD
  const openCreate = () => { setEditingId(null); setForm({}); setShowForm(true); };
  const openEdit = (s: AICoachSession) => {
    setEditingId(s.id);
    setForm({
      title: s.title, scenario: s.scenario || '', description: s.description || '',
      difficulty: s.difficulty, duration: String(s.duration),
      tags: s.tags || '', status: s.status,
    });
    setShowForm(true);
  };

  const handleDelete = async (s: AICoachSession) => {
    if (!window.confirm(`确定删除场景「${s.title}」？`)) return;
    try { await aiCoachSessionApi.delete(s.id); bannerSuccess('删除成功'); load(); }
    catch { bannerError('删除失败'); }
  };

  const handleSubmit = async () => {
    if (!form.title) return;
    const data: Partial<AICoachSession> = {
      title: form.title, scenario: form.scenario, description: form.description,
      difficulty: form.difficulty || '初级', duration: Number(form.duration) || 0,
      tags: form.tags, status: form.status || '启用',
    };
    try {
      if (editingId) { await aiCoachSessionApi.update(editingId, data); bannerSuccess('更新成功'); }
      else { await aiCoachSessionApi.create(data); bannerSuccess('创建成功'); }
    } catch { bannerError(editingId ? '更新失败' : '创建失败'); return; }
    setShowForm(false); setForm({}); setEditingId(null); load();
  };

  // CSV export
  const exportCSV = useCallback(() => {
    const headers = ['场景名称', '场景类型', '描述', '难度', '时长(分钟)', '标签', '状态', '创建时间'];
    const rows = filtered.map(s =>
      [s.title, s.scenario, s.description, s.difficulty, String(s.duration), s.tags, s.status, s.createdAt]
        .map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')
    );
    const csv = '﻿' + [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `AI陪练场景_${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    URL.revokeObjectURL(url);
  }, [filtered]);

  // Simulation
  const openSim = () => { setShowSim(true); setSimScenario(''); setSimMsgs([]); };
  const startSim = () => {
    if (!simScenario) return;
    setSimMsgs([{ role: 'coach', text: `欢迎开始「${simScenario}」训练！我是你的AI陪练。请先简单介绍一下你自己和你今天想要练习的重点。` }]);
  };
  const sendMsg = () => {
    if (!simInput.trim()) return;
    const userMsg = simInput.trim();
    const replies = [
      '很好，你的表达很清晰。接下来我们来模拟一个更复杂的情况...',
      '不错的表现！你有没有考虑过对方可能会有不同的反应？',
      '你的回答很有条理，继续保持。让我们换个角度再来一次。',
      '这个处理方式很好。在实际场景中，你还需要注意非语言沟通。',
      '非常棒！你的进步很明显。我们来总结一下刚才的要点。',
    ];
    setSimMsgs(prev => [
      ...prev,
      { role: 'user', text: userMsg },
      { role: 'coach', text: replies[prev.length % replies.length] },
    ]);
    setSimInput('');
  };

  // Stat cards
  const statCards = [
    { label: '训练场景', value: sessions.length },
    { label: '平均时长(分钟)', value: avgDuration },
    { label: '初级场景', value: sessions.filter(s => s.difficulty === '初级').length },
    { label: '中级/高级', value: `${sessions.filter(s => s.difficulty === '中级').length}/${sessions.filter(s => s.difficulty === '高级').length}` },
    { label: '热门场景', value: mostPopular },
  ];

  const titles: Record<TabKey, string> = { scenario: '训练场景', records: '训练记录', stats: '数据统计' };

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <div style={{ display: 'flex', minHeight: '100%', backgroundColor: 'var(--bg-hover)' }}>
      {/* Sidebar */}
      <div style={{
        width: 220, background: 'var(--white)', borderRight: '1px solid var(--border-color)',
        padding: '12px 0', flexShrink: 0, overflow: 'auto',
      }}>
        <div style={{ padding: '0 16px 12px', fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
          AI陪练
        </div>
        {sidebarTabs.map(t => (
          <div key={t.key} onClick={() => setActiveTab(t.key)} style={{
            padding: '9px 16px', cursor: 'pointer', fontSize: 13,
            background: activeTab === t.key ? '#e8f3ff' : 'transparent',
            color: activeTab === t.key ? 'var(--primary-color)' : 'var(--text-secondary)',
            borderRight: activeTab === t.key ? '3px solid var(--primary-color)' : '3px solid transparent',
            fontWeight: activeTab === t.key ? 500 : 400,
            display: 'flex', alignItems: 'center', gap: 8,
          }}>
            {t.label}
          </div>
        ))}
      </div>

      {/* Main */}
      <div style={{ flex: 1, padding: 20, overflow: 'auto' }}>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
          AI陪练 / {titles[activeTab]}
        </div>
        <h2 style={{ margin: '0 0 16px', fontSize: 18, fontWeight: 600, color: 'var(--text-primary)' }}>
          {titles[activeTab]}
        </h2>

        {error && (
          <div style={{ marginBottom: 12, padding: '8px 14px', background: '#fff2f0', border: '1px solid #ffccc7', borderRadius: 6, color: '#f53f3f', fontSize: 12 }}>
            {error}
          </div>
        )}
        {successMsg && (
          <div style={{ marginBottom: 12, padding: '8px 14px', background: '#f0fff4', border: '1px solid #b7eb8f', borderRadius: 6, color: '#00b42a', fontSize: 12 }}>
            {successMsg}
          </div>
        )}

        {/* ═══════ Scenario Tab ═══════ */}
        {activeTab === 'scenario' && <>
          {/* Stat cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 16, marginBottom: 20 }}>
            {statCards.map((c, i) => (
              <div key={i} style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)', textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{c.label}</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: statCardColors[i] }}>{c.value}</div>
              </div>
            ))}
          </div>

          {/* Filter bar */}
          <div style={{ background: 'var(--white)', borderRadius: 8, padding: '12px 16px', border: '1px solid var(--content-bg)', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <input placeholder="搜索场景名称..." value={searchName} onChange={e => setFilter(setSearchName, e.target.value)}
              style={{ padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, width: 180, outline: 'none' }} />
            <select value={filterDifficulty} onChange={e => setFilter(setFilterDifficulty, e.target.value)}
              style={{ padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12 }}>
              {difficultyOptions.map(o => <option key={o} value={o}>{o === '全部' ? '难度：全部' : o}</option>)}
            </select>
            <select value={filterStatus} onChange={e => setFilter(setFilterStatus, e.target.value)}
              style={{ padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12 }}>
              {statusOptions.map(o => <option key={o} value={o}>{o === '全部' ? '状态：全部' : o}</option>)}
            </select>
            <select value={filterScenario} onChange={e => setFilter(setFilterScenario, e.target.value)}
              style={{ padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12 }}>
              {scenarioTypeOptions.map(o => <option key={o} value={o}>{o === '全部' ? '类型：全部' : o}</option>)}
            </select>
            {hasFilters && (
              <button onClick={clearFilters} style={{ padding: '4px 12px', border: '1px solid var(--border-color)', borderRadius: 4, background: '#fff', cursor: 'pointer', fontSize: 12, color: 'var(--text-secondary)' }}>
                清除筛选
              </button>
            )}
          </div>

          {/* Table panel */}
          <div style={{ background: 'var(--white)', borderRadius: 8, padding: 20, border: '1px solid var(--content-bg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <h4 style={{ margin: 0, fontSize: 14, fontWeight: 500 }}>训练场景列表</h4>
                {selectedIds.size > 0 && <>
                  <button onClick={batchDelete} style={{ padding: '4px 12px', border: '1px solid var(--danger)', borderRadius: 4, background: '#fff', cursor: 'pointer', fontSize: 12, color: 'var(--danger)' }}>
                    批量删除({selectedIds.size})
                  </button>
                  <button onClick={batchToggle} style={{ padding: '4px 12px', border: '1px solid var(--primary-color)', borderRadius: 4, background: '#fff', cursor: 'pointer', fontSize: 12, color: 'var(--primary-color)' }}>
                    批量切换状态
                  </button>
                </>}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={exportCSV} style={{ padding: '6px 14px', border: '1px solid var(--border-color)', borderRadius: 4, background: '#fff', cursor: 'pointer', fontSize: 12, color: 'var(--text-secondary)' }}>
                  导出CSV
                </button>
                <button onClick={openSim} style={{ padding: '6px 14px', border: '1px solid var(--primary-color)', borderRadius: 4, background: '#fff', cursor: 'pointer', fontSize: 12, color: 'var(--primary-color)' }}>
                  模拟训练
                </button>
                <button onClick={openCreate} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>
                  + 新建场景
                </button>
              </div>
            </div>

            {loading ? (
              <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>加载中...</div>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>暂无数据</div>
            ) : <>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr>
                  <th style={{ ...th, width: 40 }}>
                    <input type="checkbox" checked={selectedIds.size === paged.length && paged.length > 0} onChange={toggleAll} />
                  </th>
                  <th style={th}>场景名称</th><th style={th}>场景类型</th><th style={th}>难度</th>
                  <th style={th}>时长(分钟)</th><th style={th}>标签</th><th style={th}>状态</th>
                  <th style={{ ...th, width: 120 }}>操作</th>
                </tr></thead>
                <tbody>
                  {paged.map(s => (
                    <tr key={s.id}>
                      <td style={td}><input type="checkbox" checked={selectedIds.has(s.id)} onChange={() => toggleOne(s.id)} /></td>
                      <td style={{ ...td, fontWeight: 500 }}>{s.title}</td>
                      <td style={{ ...td, color: 'var(--text-secondary)' }}>{s.scenario || '-'}</td>
                      <td style={td}>
                        <span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 12, background: (diffColor[s.difficulty] || '#f2f3f5') + '18', color: diffColor[s.difficulty] || 'var(--text-secondary)' }}>
                          {s.difficulty}
                        </span>
                      </td>
                      <td style={td}>{s.duration}</td>
                      <td style={td}><span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.tags || '-'}</span></td>
                      <td style={td}>
                        <span style={{ color: s.status === '启用' ? 'var(--success)' : 'var(--text-muted)', fontSize: 12 }}>{s.status}</span>
                      </td>
                      <td style={td}>
                        <button style={{ background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: '2px 6px' }} onClick={() => openEdit(s)}>编辑</button>
                        <button style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontSize: 12, padding: '2px 6px' }} onClick={() => handleDelete(s)}>删除</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Pagination */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共{filtered.length}条</span>
                  <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }}
                    style={{ padding: '4px 8px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12 }}>
                    {[10, 20, 50].map(n => <option key={n} value={n}>{n}条/页</option>)}
                  </select>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button disabled={safePage <= 1} onClick={() => setPage(p => Math.max(1, p - 1))} style={pageBtn(safePage <= 1)}>上一页</button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                    <button key={p} onClick={() => setPage(p)} style={{
                      ...pageBtn(false),
                      background: p === safePage ? 'var(--primary-color)' : '#fff',
                      color: p === safePage ? '#fff' : 'var(--text-primary)',
                      borderColor: p === safePage ? 'var(--primary-color)' : 'var(--border-color)',
                      fontWeight: p === safePage ? 600 : 400,
                    }}>{p}</button>
                  ))}
                  <button disabled={safePage >= totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))} style={pageBtn(safePage >= totalPages)}>下一页</button>
                </div>
              </div>
            </>}
          </div>
        </>}

        {/* ═══════ Records Tab ═══════ */}
        {activeTab === 'records' && (
          <div style={{ background: 'var(--white)', borderRadius: 8, padding: 20, border: '1px solid var(--content-bg)' }}>
            <h4 style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 500 }}>训练记录</h4>
            {records.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>暂无训练记录</div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr>
                  <th style={th}>训练日期</th><th style={th}>场景</th><th style={th}>难度</th>
                  <th style={th}>得分</th><th style={th}>时长(分钟)</th><th style={th}>反馈</th>
                </tr></thead>
                <tbody>
                  {records.slice(0, 20).map(r => (
                    <tr key={r.id}>
                      <td style={td}>{r.sessionDate}</td>
                      <td style={{ ...td, fontWeight: 500 }}>{r.scenario}</td>
                      <td style={td}>
                        <span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 12, background: (diffColor[r.difficulty] || '#f2f3f5') + '18', color: diffColor[r.difficulty] || 'var(--text-secondary)' }}>
                          {r.difficulty}
                        </span>
                      </td>
                      <td style={td}>
                        <span style={{ color: r.score >= 80 ? 'var(--success)' : r.score >= 60 ? 'var(--warning)' : 'var(--danger)', fontWeight: 500 }}>
                          {r.score}
                        </span>
                      </td>
                      <td style={td}>{r.duration}</td>
                      <td style={{ ...td, maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.feedback}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* ═══════ Stats Tab ═══════ */}
        {activeTab === 'stats' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Difficulty bars */}
            <div style={{ background: 'var(--white)', borderRadius: 8, padding: 20, border: '1px solid var(--content-bg)' }}>
              <h4 style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 500 }}>难度分布</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {diffDist.map(d => (
                  <div key={d.label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ width: 50, fontSize: 12, color: 'var(--text-secondary)' }}>{d.label}</span>
                    <div style={{ flex: 1, background: 'var(--content-bg)', borderRadius: 4, height: 22, overflow: 'hidden' }}>
                      <div style={{
                        width: `${sessions.length ? (d.count / sessions.length * 100) : 0}%`,
                        height: '100%', background: d.color, borderRadius: 4,
                        minWidth: d.count > 0 ? 20 : 0, transition: 'width 0.4s ease',
                        display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
                        paddingRight: d.count > 0 ? 8 : 0,
                      }}>
                        {d.count > 0 && <span style={{ fontSize: 11, color: '#fff', fontWeight: 500 }}>{d.count}</span>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Monthly trend */}
            <div style={{ background: 'var(--white)', borderRadius: 8, padding: 20, border: '1px solid var(--content-bg)' }}>
              <h4 style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 500 }}>月度训练趋势(近6个月)</h4>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 20, height: 160, paddingTop: 8 }}>
                {monthly.map(m => {
                  const maxCount = Math.max(...monthly.map(x => x.count), 1);
                  const h = (m.count / maxCount) * 100;
                  return (
                    <div key={m.month} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, height: '100%', justifyContent: 'flex-end' }}>
                      <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 500 }}>{m.count}</span>
                      <div style={{ width: '100%', maxWidth: 48, height: `${Math.max(h, m.count > 0 ? 4 : 0)}%`, background: 'var(--primary-color)', borderRadius: '4px 4px 0 0', minHeight: m.count > 0 ? 8 : 0, transition: 'height 0.4s ease' }} />
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{m.month}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Scenario type stacked bar */}
            <div style={{ background: 'var(--white)', borderRadius: 8, padding: 20, border: '1px solid var(--content-bg)' }}>
              <h4 style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 500 }}>场景类型分布</h4>
              <div style={{ display: 'flex', borderRadius: 6, overflow: 'hidden', height: 32, marginBottom: 14 }}>
                {scenarioTypes.map(it => {
                  const pct = (it.count / totalScenarios) * 100;
                  if (pct <= 0) return null;
                  return (
                    <div key={it.label} style={{ width: `${pct}%`, height: '100%', background: it.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {pct >= 12 && <span style={{ fontSize: 11, color: '#fff', fontWeight: 500, whiteSpace: 'nowrap' }}>{it.label} {it.count}</span>}
                    </div>
                  );
                })}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 18px' }}>
                {scenarioTypes.map(it => (
                  <div key={it.label} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-secondary)' }}>
                    <span style={{ width: 10, height: 10, borderRadius: 2, background: it.color, flexShrink: 0 }} />
                    {it.label} ({it.count})
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Simulation Modal */}
        {showSim && (
          <div className="detail-modal-overlay" onClick={() => setShowSim(false)}
            style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <div onClick={e => e.stopPropagation()} style={{ background: 'var(--white)', borderRadius: 8, width: 560, maxHeight: '80vh', display: 'flex', flexDirection: 'column', boxShadow: '0 6px 30px rgba(0,0,0,0.15)' }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--content-bg)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>模拟训练</h3>
                <button onClick={() => setShowSim(false)} style={{ background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', color: 'var(--text-muted)' }}>&times;</button>
              </div>
              <div style={{ padding: 20, overflow: 'auto', flex: 1 }}>
                {simMsgs.length === 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>选择训练场景：</span>
                    <select value={simScenario} onChange={e => setSimScenario(e.target.value)}
                      style={{ padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 6, fontSize: 13, width: '100%' }}>
                      <option value="">请选择场景</option>
                      {sessions.filter(s => s.status === '启用').map(s => <option key={s.id} value={s.title}>{s.title} ({s.difficulty})</option>)}
                    </select>
                    <button onClick={startSim} disabled={!simScenario}
                      style={{ padding: '10px 24px', background: simScenario ? 'var(--primary-color)' : 'var(--content-bg)', color: simScenario ? '#fff' : 'var(--text-muted)', border: 'none', borderRadius: 6, cursor: simScenario ? 'pointer' : 'not-allowed', fontSize: 14, fontWeight: 500, alignSelf: 'center' }}>
                      开始训练
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {simMsgs.map((m, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
                        <div style={{ maxWidth: '75%', padding: '10px 14px', borderRadius: 8, background: m.role === 'coach' ? 'var(--content-bg)' : 'var(--primary-color)', color: m.role === 'coach' ? 'var(--text-primary)' : '#fff', fontSize: 13, lineHeight: 1.5 }}>
                          {m.role === 'coach' && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>AI教练</div>}
                          {m.text}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {simMsgs.length > 0 && (
                <div style={{ padding: '12px 20px', borderTop: '1px solid var(--content-bg)', display: 'flex', gap: 8 }}>
                  <input value={simInput} onChange={e => setSimInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') sendMsg(); }}
                    placeholder="输入你的回答..." style={{ flex: 1, padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 6, fontSize: 13, outline: 'none' }} />
                  <button onClick={sendMsg} style={{ padding: '8px 20px', background: 'var(--primary-color)', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 13 }}>发送</button>
                </div>
              )}
            </div>
          </div>
        )}

        <FormModal
          visible={showForm}
          title={editingId ? '编辑场景' : '新建场景'}
          fields={sessionFields}
          form={form}
          setForm={setForm}
          onClose={() => { setShowForm(false); setEditingId(null); setForm({}); }}
          onConfirm={handleSubmit}
        />
      </div>
    </div>
  );
}
