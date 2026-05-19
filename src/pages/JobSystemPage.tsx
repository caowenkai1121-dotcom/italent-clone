import { useState, useEffect, useCallback, useMemo } from 'react';
import { orgApi, employeeApi, rankApi, positionApi, type Employee } from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';
import PageToolbar from '../components/PageToolbar';

interface Props { onNavigate: (path: string) => void; }

interface JobLevel {
  id: number; name: string; level: number; category: string; employeeCount: number;
}

type SkillLevel = '初级' | '中级' | '高级' | '专家';
interface CompetencyItem { skill: string; level: SkillLevel; }
type ActiveTab = 'positions' | 'competency';

const SKILL_LEVELS: SkillLevel[] = ['初级', '中级', '高级', '专家'];
const SKILL_COLOR: Record<SkillLevel, string> = {
  '初级': '#86909c', '中级': '#3370ff', '高级': '#00b42a', '专家': '#f53f3f',
};

/** Seeded competency model per category. Unlisted categories fall back to DEFAULT_COMPETENCIES. */
const COMPETENCY_SEED: Record<string, CompetencyItem[]> = {
  '管理序列': [{ skill: '领导力', level: '专家' },{ skill: '沟通能力', level: '高级' },{ skill: '项目管理', level: '高级' },{ skill: '问题解决', level: '高级' },{ skill: '数据分析', level: '中级' },{ skill: '技术能力', level: '中级' }],
  '技术序列': [{ skill: '技术能力', level: '专家' },{ skill: '问题解决', level: '高级' },{ skill: '数据分析', level: '高级' },{ skill: '沟通能力', level: '中级' },{ skill: '项目管理', level: '中级' },{ skill: '领导力', level: '初级' }],
  '职能序列': [{ skill: '沟通能力', level: '高级' },{ skill: '项目管理', level: '高级' },{ skill: '问题解决', level: '高级' },{ skill: '数据分析', level: '中级' },{ skill: '领导力', level: '中级' },{ skill: '技术能力', level: '初级' }],
  '营销序列': [{ skill: '沟通能力', level: '专家' },{ skill: '数据分析', level: '高级' },{ skill: '项目管理', level: '中级' },{ skill: '问题解决', level: '中级' },{ skill: '领导力', level: '中级' },{ skill: '技术能力', level: '初级' }],
  '操作序列': [{ skill: '技术能力', level: '高级' },{ skill: '问题解决', level: '高级' },{ skill: '沟通能力', level: '中级' },{ skill: '项目管理', level: '初级' },{ skill: '数据分析', level: '初级' },{ skill: '领导力', level: '初级' }],
  '研发序列': [{ skill: '技术能力', level: '专家' },{ skill: '问题解决', level: '专家' },{ skill: '数据分析', level: '高级' },{ skill: '项目管理', level: '中级' },{ skill: '沟通能力', level: '中级' },{ skill: '领导力', level: '初级' }],
  '设计序列': [{ skill: '技术能力', level: '专家' },{ skill: '沟通能力', level: '高级' },{ skill: '项目管理', level: '高级' },{ skill: '问题解决', level: '中级' },{ skill: '数据分析', level: '中级' },{ skill: '领导力', level: '初级' }],
  '财务序列': [{ skill: '数据分析', level: '专家' },{ skill: '问题解决', level: '高级' },{ skill: '沟通能力', level: '高级' },{ skill: '项目管理', level: '中级' },{ skill: '技术能力', level: '初级' },{ skill: '领导力', level: '初级' }],
};
const DEFAULT_COMPETENCIES: CompetencyItem[] = [
  { skill: '沟通能力', level: '中级' },{ skill: '领导力', level: '中级' },{ skill: '技术能力', level: '中级' },
  { skill: '项目管理', level: '中级' },{ skill: '数据分析', level: '中级' },{ skill: '问题解决', level: '中级' },
];

function getRankLabel(rank: number, rankLabels: Record<number, string>): string {
  return rankLabels[rank] || String(rank);
}

const jobFields: FormField[] = [
  { key: 'name', label: '职务名称', required: true },
  { key: 'rank', label: '级别', placeholder: '输入级别数字' },
  { key: 'category', label: '序列', placeholder: '例如：职能序列' },
];

export default function JobSystemPage({ onNavigate }: Props) {
  const [jobLevels, setJobLevels] = useState<JobLevel[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [rankLabels, setRankLabels] = useState<Record<number, string>>({});
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<ActiveTab>('positions');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => { setToastMsg(msg); setTimeout(() => setToastMsg(null), 2000); };

  useEffect(() => {
    rankApi.list().then(res => {
      const map: Record<number, string> = {};
      (res.data || []).forEach((r: any) => { map[r.rankLevel] = r.label; });
      setRankLabels(map);
    }).catch(() => {});
  }, []);

  const loadJobLevels = useCallback(() => {
    setLoading(true);
    Promise.all([orgApi.positions(), employeeApi.list({ page: '0', size: '200' })]).then(([positions, empResult]) => {
      const employees: Employee[] = empResult.data || [];
      const posCountMap = new Map<string, number>();
      employees.forEach(e => { posCountMap.set(e.position || '', (posCountMap.get(e.position || '') || 0) + 1); });
      const levels: JobLevel[] = positions.map(p => {
        const raw = typeof p.rank === 'string' ? parseInt(p.rank, 10) : Number(p.rank);
        return {
          id: p.id, name: p.name, level: Number.isFinite(raw) && raw > 0 ? raw : 5,
          category: p.category || '职能序列', employeeCount: posCountMap.get(p.name) || 0,
        };
      });
      setJobLevels(levels); setLoading(false);
    }).catch(() => { setLoading(false); });
  }, []);

  useEffect(() => { loadJobLevels(); }, [loadJobLevels]);
  const refresh = () => loadJobLevels();
  const openCreate = () => { setEditingId(null); setForm({}); setShowForm(true); };
  const openEdit = (l: JobLevel) => {
    setEditingId(l.id); setForm({ name: l.name, rank: String(l.level), category: l.category }); setShowForm(true);
  };
  const handleDelete = async (l: JobLevel) => {
    if (!window.confirm(`确定删除职务「${l.name}」？`)) return;
    try { await positionApi.delete(l.id); refresh(); } catch { alert('删除失败'); }
  };
  const handleSubmit = async () => {
    if (!form.name) return;
    const data = { name: form.name, rank: form.rank || '5', category: form.category || '职能序列' };
    try {
      editingId ? await positionApi.update(editingId, data) : await positionApi.create(data);
    } catch { alert(editingId ? '更新失败' : '创建失败'); return; }
    setShowForm(false); setForm({}); setEditingId(null); refresh();
  };

  // --- Derived data ---
  const categories = useMemo(() => [...new Set(jobLevels.map(l => l.category))].sort(), [jobLevels]);
  const filtered = selectedCategory ? jobLevels.filter(l => l.category === selectedCategory) : jobLevels;
  const totalEmployees = useMemo(() => jobLevels.reduce((s, l) => s + l.employeeCount, 0), [jobLevels]);
  const filteredTotal = filtered.reduce((s, l) => s + l.employeeCount, 0);
  const maxLevel = useMemo(() => {
    if (jobLevels.length === 0) return '--';
    return getRankLabel(jobLevels.reduce((a, b) => (a.level > b.level ? a : b)).level, rankLabels);
  }, [jobLevels, rankLabels]);

  const levelDistribution = useMemo(() => {
    const map = new Map<number, number>();
    jobLevels.forEach(l => { map.set(l.level, (map.get(l.level) || 0) + 1); });
    return [...map.entries()].sort((a, b) => a[0] - b[0]);
  }, [jobLevels]);
  const distMax = useMemo(() => Math.max(1, ...levelDistribution.map(([, c]) => c)), [levelDistribution]);

  const getCompetencies = useCallback((cat: string) => COMPETENCY_SEED[cat] || DEFAULT_COMPETENCIES, []);
  const competencyCategories = useMemo(() => {
    const set = new Set(Object.keys(COMPETENCY_SEED));
    categories.forEach(c => set.add(c));
    return [...set].sort();
  }, [categories]);

  const handleExportCSV = useCallback(() => {
    const dataToExport = filtered.length > 0 ? filtered : jobLevels;
    const header = ['职务名称', '级别', '序列', '员工人数'];
    const csvContent = header.join(',') + '\n' + dataToExport.map(l =>
      [l.name, getRankLabel(l.level, rankLabels), l.category, l.employeeCount].join(',')
    ).join('\n');
    const blob = new Blob(['﻿' + csvContent], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `职务体系_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [filtered, jobLevels, rankLabels]);

  const statCards = [
    { label: '职位总数', value: jobLevels.length, unit: '个', color: '#3370ff' },
    { label: '序列数', value: categories.length, unit: '类', color: '#00b42a' },
    { label: '覆盖员工', value: totalEmployees, unit: '人', color: '#ff7d00' },
    { label: '最高级别', value: maxLevel, unit: '', color: '#f53f3f' },
  ];

  const isLoading = loading;
  const isFilteredEmpty = !loading && filtered.length === 0;

  // --- Sx helpers ---
  const catItem = (active: boolean): React.CSSProperties => ({
    padding: '8px 12px', cursor: 'pointer', borderRadius: 4, marginBottom: 4, fontSize: 13,
    background: active ? '#e8f3ff' : 'transparent',
    color: active ? 'var(--primary-color)' : 'var(--text-secondary)',
    fontWeight: active ? 500 : 400, transition: 'background 0.15s',
  });
  const tabBtn = (key: ActiveTab): React.CSSProperties => ({
    padding: '10px 20px', border: 'none', background: 'none', fontSize: 14,
    fontWeight: activeTab === key ? 600 : 400,
    color: activeTab === key ? 'var(--primary-color)' : 'var(--text-secondary)',
    cursor: 'pointer', marginBottom: -2,
    borderBottom: activeTab === key ? '2px solid var(--primary-color)' : '2px solid transparent',
    transition: 'color 0.2s, border-color 0.2s',
  });

  return (
    <div style={{ display: 'flex', minHeight: '100%', backgroundColor: 'var(--bg-hover)' }}>
      {toastMsg && (
        <div style={{
          position: 'fixed', top: 20, left: '50%', transform: 'translateX(-50%)',
          background: 'var(--primary-color)', color: '#fff', padding: '8px 20px',
          borderRadius: 4, fontSize: 13, zIndex: 9999, boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        }}>
          {toastMsg}
        </div>
      )}
      {/* Left sidebar – category filter */}
      <div style={{ width: 260, background: 'var(--white)', borderRight: '1px solid var(--border-color)', padding: 20, overflow: 'auto', flexShrink: 0 }}>
        <h3 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' }}>职务体系</h3>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16 }}>共 {jobLevels.length} 个职位 &middot; {totalEmployees} 人</div>
        <div onClick={() => setSelectedCategory('')} style={catItem(!selectedCategory)}>
          全部序列 <span style={{ float: 'right', color: 'var(--text-muted)', fontSize: 11 }}>{jobLevels.length}</span>
        </div>
        {categories.map(cat => (
          <div key={cat} onClick={() => setSelectedCategory(selectedCategory === cat ? '' : cat)} style={catItem(selectedCategory === cat)}>
            {cat} <span style={{ float: 'right', color: 'var(--text-muted)', fontSize: 11 }}>{jobLevels.filter(l => l.category === cat).length}</span>
          </div>
        ))}
      </div>

      {/* Main content */}
      <div style={{ flex: 1, padding: 20, overflow: 'auto' }}>
        {/* Breadcrumb */}
        <nav style={{ marginBottom: 8, fontSize: 12 }}>
          <span
            onClick={() => onNavigate('/organization')}
            style={{ color: 'var(--text-muted)', cursor: 'pointer', transition: 'color 0.15s' }}
            onMouseEnter={e => { (e.target as HTMLElement).style.color = 'var(--primary-color)'; }}
            onMouseLeave={e => { (e.target as HTMLElement).style.color = 'var(--text-muted)'; }}
          >
            组织员工
          </span>
          <span style={{ color: 'var(--text-muted)', margin: '0 6px' }}>/</span>
          <span style={{ color: 'var(--text-secondary)' }}>职务体系</span>
        </nav>
        <h2 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 600, color: 'var(--text-primary)' }}>职务体系</h2>
        <p style={{ margin: '0 0 20px', fontSize: 13, color: 'var(--text-muted)' }}>管理系统内所有职位定义、级别划分与胜任力模型，支撑组织架构与人才发展。</p>

        {/* Stat cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 16 }}>
          {statCards.map(sc => (
            <div key={sc.label} style={{ background: 'var(--white)', borderRadius: 'var(--phoenix-radius)', padding: '16px 20px', boxShadow: 'var(--phoenix-shadow)', borderLeft: `3px solid ${sc.color}` }}>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>{sc.label}</div>
              <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--text-primary)' }}>
                {sc.value}{sc.unit && <span style={{ fontSize: 14, fontWeight: 400, color: 'var(--text-muted)', marginLeft: 4 }}>{sc.unit}</span>}
              </div>
            </div>
          ))}
        </div>

        {/* PageToolbar */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 12, alignItems: 'center' }}>
          <PageToolbar showApproval={false} showImport={false} showExport showFilter
            onExport={handleExportCSV}
            onFilter={() => showToast('筛选功能')}
          />
        </div>

        {/* Tab bar */}
        <div style={{ display: 'flex', borderBottom: '2px solid var(--border-color)', marginBottom: 16 }}>
          {(['positions', 'competency'] as ActiveTab[]).map(key => (
            <button key={key} onClick={() => setActiveTab(key)} style={tabBtn(key)}>
              {{ positions: '职位列表', competency: '胜任力模型' }[key]}
            </button>
          ))}
        </div>

        {/* Positions tab */}
        {activeTab === 'positions' && (<>
          <div style={{ background: 'var(--white)', borderRadius: 'var(--phoenix-radius)', boxShadow: 'var(--phoenix-shadow)', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                  <th style={th}>职务名称</th><th style={th}>级别</th><th style={th}>序列</th>
                  <th style={th}>员工人数</th><th style={th}>占比</th>
                  <th style={th}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span>操作</span>
                      <button onClick={openCreate} style={{ ...linkBtn, fontWeight: 600, fontSize: 16, lineHeight: 1 }}>+</button>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr><td colSpan={6} style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>加载中...</td></tr>
                ) : isFilteredEmpty ? (
                  <tr><td colSpan={6} style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                    {selectedCategory ? `「${selectedCategory}」暂无职位数据` : '暂无职位数据，点击右上角 + 新建'}
                  </td></tr>
                ) : (<>
                  {filtered.map(l => {
                    const pct = totalEmployees > 0 ? (l.employeeCount / totalEmployees * 100).toFixed(1) : '0.0';
                    const w = totalEmployees > 0 ? Math.min(100, l.employeeCount / Math.max(1, totalEmployees) * 100) : 0;
                    return (
                      <tr key={l.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                        <td style={td}>{l.name}</td>
                        <td style={td}>{getRankLabel(l.level, rankLabels)}</td>
                        <td style={td}><span style={tagBadge}>{l.category}</span></td>
                        <td style={td}>{l.employeeCount}</td>
                        <td style={td}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={barTrack}><div style={{ ...barFill, width: `${w}%` }} /></div>
                            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{pct}%</span>
                          </div>
                        </td>
                        <td style={td}>
                          <button style={linkBtn} onClick={() => openEdit(l)}>编辑</button>
                          <button style={{ ...linkBtn, color: 'var(--danger)' }} onClick={() => handleDelete(l)}>删除</button>
                        </td>
                      </tr>
                    );
                  })}
                  <tr style={{ background: 'var(--bg-subtle)', borderTop: '2px solid var(--border-color)' }}>
                    <td style={{ ...td, fontWeight: 600 }}>合计</td>
                    <td style={td}>{filtered.length} 个</td>
                    <td style={td}>--</td>
                    <td style={{ ...td, fontWeight: 600 }}>{filteredTotal} 人</td>
                    <td style={{ ...td, fontWeight: 600 }}>{totalEmployees > 0 ? (filteredTotal / totalEmployees * 100).toFixed(1) : '0.0'}%</td>
                    <td style={td} />
                  </tr>
                </>)}
              </tbody>
            </table>
          </div>

          {/* Level distribution bar chart */}
          {levelDistribution.length > 0 && (
            <div style={{ background: 'var(--white)', borderRadius: 'var(--phoenix-radius)', padding: 20, marginTop: 16, boxShadow: 'var(--phoenix-shadow)' }}>
              <h3 style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>级别分布</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {levelDistribution.map(([level, count]) => {
                  const pct = jobLevels.length > 0 ? (count / jobLevels.length * 100).toFixed(0) : '0';
                  return (
                    <div key={level} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span style={{ width: 80, fontSize: 12, color: 'var(--text-secondary)', flexShrink: 0 }}>{getRankLabel(level, rankLabels)}</span>
                      <div style={{ flex: 1, height: 26, background: 'var(--content-bg)', borderRadius: 4, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${(count / distMax) * 100}%`, background: 'var(--primary-color)', borderRadius: 4, minWidth: count > 0 ? 60 : 0, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 10, transition: 'width 0.3s ease' }}>
                          <span style={{ fontSize: 11, color: '#fff', fontWeight: 500 }}>{count} 个 ({pct}%)</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {/* Distribution total */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingTop: 8, borderTop: '1px dashed var(--border-color)' }}>
                  <span style={{ width: 80, fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', flexShrink: 0 }}>合计</span>
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{jobLevels.length} 个职位，{levelDistribution.length} 个级别</span>
                </div>
              </div>
            </div>
          )}
        </>)}

        {/* Competency tab */}
        {activeTab === 'competency' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Skill level legend */}
            <div style={{ background: 'var(--white)', borderRadius: 'var(--phoenix-radius)', padding: '12px 20px', boxShadow: 'var(--phoenix-shadow)', display: 'flex', alignItems: 'center', gap: 16, fontSize: 12, color: 'var(--text-secondary)' }}>
              <span style={{ fontWeight: 600 }}>等级说明：</span>
              {SKILL_LEVELS.map(lv => (
                <span key={lv} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: '50%', background: SKILL_COLOR[lv] }} />{lv}
                </span>
              ))}
            </div>
            {competencyCategories.length === 0 ? (
              <div style={{ background: 'var(--white)', borderRadius: 'var(--phoenix-radius)', padding: 60, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, boxShadow: 'var(--phoenix-shadow)' }}>
                暂无胜任力模型数据，请先创建职位序列。
              </div>
            ) : (
              competencyCategories.map(cat => {
                const competencies = getCompetencies(cat);
                const seeded = cat in COMPETENCY_SEED;
                return (
                  <div key={cat} style={{ background: 'var(--white)', borderRadius: 'var(--phoenix-radius)', padding: 20, boxShadow: 'var(--phoenix-shadow)', opacity: seeded ? 1 : 0.7 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                      <h4 style={{ margin: 0, fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{cat}</h4>
                      {!seeded && <span style={{ fontSize: 11, color: 'var(--text-muted)', fontStyle: 'italic' }}>(默认模型)</span>}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 10 }}>
                      {competencies.map((c, idx) => (
                        <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-subtle)', borderRadius: 4, border: '1px solid var(--border-color)' }}>
                          <span style={{ fontSize: 13, color: 'var(--text-primary)' }}>{c.skill}</span>
                          <span style={{ display: 'inline-block', padding: '1px 8px', borderRadius: 3, fontSize: 11, fontWeight: 500, color: '#fff', background: SKILL_COLOR[c.level] }}>{c.level}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      <FormModal
        visible={showForm}
        title={editingId ? '编辑职位' : '新建职位'}
        fields={jobFields}
        form={form}
        setForm={setForm}
        onClose={() => { setShowForm(false); setEditingId(null); setForm({}); }}
        onConfirm={handleSubmit}
        confirmText="保存"
      />
    </div>
  );
}

const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12 };
const td: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' };
const linkBtn: React.CSSProperties = { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: 0 };
const tagBadge: React.CSSProperties = { display: 'inline-block', padding: '2px 8px', borderRadius: 3, fontSize: 11, background: 'var(--content-bg)', color: 'var(--text-secondary)' };
const barTrack: React.CSSProperties = { flex: 1, height: 6, background: 'var(--content-bg)', borderRadius: 3, overflow: 'hidden', maxWidth: 120 };
const barFill: React.CSSProperties = { height: '100%', background: 'var(--primary-color)', borderRadius: 3, transition: 'width 0.3s ease' };
