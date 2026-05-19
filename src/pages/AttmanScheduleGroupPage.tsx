import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { scheduleGroupApi, orgApi, type ScheduleGroup } from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';

interface Props { onNavigate: (path: string) => void; }

const MOCK_NAMES = [
  '张伟', '李娜', '王芳', '陈静', '刘洋',
  '杨帆', '赵敏', '黄丽', '周杰', '吴鑫',
  '孙文', '马超', '朱红', '胡兵', '郭琴',
  '林峰', '何明', '罗琳', '梁宇', '宋雨',
];
function getMockMembers(groupId: number): string[] {
  const count = 3 + (groupId % 3);
  const start = (groupId * 7) % MOCK_NAMES.length;
  return Array.from({ length: count }, (_, i) => MOCK_NAMES[(start + i) % MOCK_NAMES.length]);
}

function formatDate(raw: string): string {
  if (!raw) return '-';
  const d = new Date(raw);
  if (isNaN(d.getTime())) return raw;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const PAGE_OPTIONS = [10, 20, 50];

const S = {
  page: { padding: 16, backgroundColor: 'var(--bg-hover)', minHeight: '100%', fontSize: 13 } as React.CSSProperties,
  breadcrumb: { fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 } as React.CSSProperties,
  bcLink: { color: 'var(--text-muted)', cursor: 'pointer', background: 'none', border: 'none', padding: 0, fontSize: 12 } as React.CSSProperties,
  title: { fontSize: 20, fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 16px 0' } as React.CSSProperties,
  cardGrid: { display: 'flex', gap: 12, marginBottom: 12 } as React.CSSProperties,
  cardBox: { flex: 1, background: 'var(--white)', borderRadius: 8, padding: '16px 20px' } as React.CSSProperties,
  cardLabel: { fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 } as React.CSSProperties,
  cardVal: (c: string): React.CSSProperties => ({ fontSize: 28, fontWeight: 700, color: c }),
  filterBar: { display: 'flex', gap: 10, marginBottom: 12, alignItems: 'center', flexWrap: 'wrap' as const } as React.CSSProperties,
  filterInput: { padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, outline: 'none' } as React.CSSProperties,
  clearBtn: { padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 12 } as React.CSSProperties,
  btnPrimary: { padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 } as React.CSSProperties,
  deptSection: { fontSize: 12, color: 'var(--text-muted)', marginBottom: 8, fontWeight: 500 } as React.CSSProperties,
  deptGrid: { display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' as const } as React.CSSProperties,
  deptBadge: { padding: '3px 10px', borderRadius: 12, fontSize: 11, fontWeight: 500, background: 'var(--bg-subtle)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)' } as React.CSSProperties,
  tableWrap: { background: 'var(--white)', borderRadius: 6, overflow: 'auto' } as React.CSSProperties,
  th: { padding: '10px 12px', textAlign: 'left' as const, fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap' as const, fontSize: 12 } as React.CSSProperties,
  td: { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' as const } as React.CSSProperties,
  badge: (n: number): React.CSSProperties => ({
    display: 'inline-block', padding: '2px 8px', borderRadius: 10, fontSize: 11, fontWeight: 500,
    background: n > 0 ? 'var(--primary-color)' : 'var(--border-color)',
    color: n > 0 ? 'var(--white)' : 'var(--text-muted)',
  }),
  linkBtn: (c: string): React.CSSProperties => ({
    background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, padding: 0, color: c,
  }),
  errorBanner: { padding: '8px 12px', background: '#fff0f0', border: '1px solid #f5c6cb', borderRadius: 4, color: '#a94442', fontSize: 12, marginBottom: 12 } as React.CSSProperties,
  pageBtn: (active?: boolean): React.CSSProperties => ({
    padding: '4px 10px', border: '1px solid var(--border-color)', borderRadius: 4,
    background: active ? 'var(--primary-color)' : 'var(--white)',
    color: active ? 'var(--white)' : 'var(--text-primary)',
    cursor: active ? 'default' : 'pointer', fontSize: 12,
  }),
  pageBtnDisabled: { padding: '4px 10px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-muted)', cursor: 'not-allowed', opacity: 0.5, fontSize: 12 } as React.CSSProperties,
  memberTag: { padding: '3px 10px', borderRadius: 4, fontSize: 11, background: 'var(--white)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' } as React.CSSProperties,
  psSelect: { padding: '4px 6px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12 } as React.CSSProperties,
};

export default function AttmanScheduleGroupPage({ onNavigate }: Props) {
  const [groups, setGroups] = useState<ScheduleGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [departments, setDepartments] = useState<string[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);

  useEffect(() => {
    orgApi.departments().then(r => { setDepartments([...new Set(r.map(d => d.name))] as string[]); }).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    scheduleGroupApi.list().then(r => { setGroups(r); setLoading(false); })
      .catch(() => { setError('排班组数据加载失败'); setLoading(false); });
  }, [refreshTick]);

  const totalMembers = useMemo(
    () => groups.reduce((s, g) => s + (g.scheduleCount || 0), 0),
    [groups],
  );
  const uniqueDepts = useMemo(
    () => [...new Set(groups.map(g => g.departmentName).filter(Boolean))],
    [groups],
  );
  const avgMembers = groups.length > 0
    ? Math.round((totalMembers / groups.length) * 10) / 10
    : 0;

  const filtered = useMemo(() => {
    let list = groups;
    if (search.trim()) {
      const kw = search.trim().toLowerCase();
      list = list.filter(g =>
        g.name.toLowerCase().includes(kw) || g.leader.toLowerCase().includes(kw));
    }
    if (deptFilter) list = list.filter(g => g.departmentName === deptFilter);
    return list;
  }, [groups, search, deptFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);
  const filtersActive = search.trim() !== '' || deptFilter !== '';

  const deptDistribution = useMemo(() => {
    const map = new Map<string, number>();
    for (const g of groups) {
      const d = g.departmentName || '未分配';
      map.set(d, (map.get(d) || 0) + 1);
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [groups]);

  const showErr = useCallback((msg: string) => setError(msg), []);

  const handleSave = async () => {
    if (!form.name) return;
    const payload = {
      name: form.name,
      departmentName: form.departmentName || '',
      leader: form.leader || '',
      description: form.description || '',
    };
    try {
      if (editingId) {
        await scheduleGroupApi.update(editingId, payload);
      } else {
        await scheduleGroupApi.create(payload);
      }
      setShowModal(false); setForm({}); setEditingId(null); setRefreshTick(t => t + 1);
    } catch {
      showErr(editingId ? '更新排班组失败' : '创建排班组失败');
    }
  };

  const handleEdit = (g: ScheduleGroup) => {
    setEditingId(g.id);
    setForm({
      name: g.name, departmentName: g.departmentName, leader: g.leader,
      description: (g as ScheduleGroup & { description?: string }).description || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确认删除该排班组？删除后数据不可恢复。')) return;
    try { await scheduleGroupApi.delete(id); setRefreshTick(t => t + 1); }
    catch { showErr('删除失败'); }
  };

  const toggleExpand = (id: number) => setExpandedId(p => (p === id ? null : id));
  const openCreate = () => { setEditingId(null); setForm({}); setShowModal(true); };
  const closeModal = () => { setShowModal(false); setEditingId(null); };
  const clearFilters = () => { setSearch(''); setDeptFilter(''); setPage(1); };

  const statCards = [
    { label: '排班组总数', value: groups.length, color: 'var(--primary-color)' },
    { label: '总成员数', value: totalMembers, color: 'var(--success)' },
    { label: '部门覆盖数', value: uniqueDepts.length, color: '#e6a23c' },
    { label: '平均每组人数', value: avgMembers, color: 'var(--text-primary)' },
  ];

  const formFields: FormField[] = [
    { key: 'name', label: '排班组名称', required: true, placeholder: '请输入排班组名称' },
    { key: 'departmentName', label: '所属部门', type: 'select', options: departments },
    { key: 'leader', label: '负责人', placeholder: '请输入负责人姓名' },
    { key: 'description', label: '描述', type: 'textarea', placeholder: '请输入排班组描述信息（选填）' },
  ];

  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1)
    .filter(n => n === 1 || n === totalPages || Math.abs(n - safePage) <= 1)
    .reduce<(number | 'gap')[]>((acc, n, idx, arr) => {
      if (idx > 0 && n - (arr[idx - 1] as number) > 1) acc.push('gap');
      acc.push(n); return acc;
    }, []);

  return (
    <div style={S.page}>
      {/* Error banner (auto-dismiss 5s) */}
      {error && <div style={S.errorBanner}>{error}</div>}

      {/* Breadcrumb */}
      <div style={S.breadcrumb}>
        <button style={S.bcLink} onClick={() => onNavigate('/attendance')}>考勤管理</button>
        <span style={{ margin: '0 6px', color: 'var(--text-muted)' }}>/</span>
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>排班组管理</span>
      </div>

      <h2 style={S.title}>排班组管理</h2>

      {/* 4 stat cards */}
      <div style={S.cardGrid}>
        {statCards.map((c, i) => (
          <div key={i} style={S.cardBox}>
            <div style={S.cardLabel}>{c.label}</div>
            <div style={S.cardVal(c.color)}>{c.value}</div>
          </div>
        ))}
      </div>

      {/* Department distribution badge list */}
      {deptDistribution.length > 0 && (
        <div style={{ marginBottom: 12 }}>
          <div style={S.deptSection}>部门分布</div>
          <div style={S.deptGrid}>
            {deptDistribution.map(([dept, cnt]) => (
              <span key={dept} style={S.deptBadge}>{dept} ({cnt})</span>
            ))}
          </div>
        </div>
      )}

      {/* Filter bar */}
      <div style={S.filterBar}>
        <input
          style={{ ...S.filterInput, width: 200 }} type="text"
          placeholder="搜索排班组名称或负责人" value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
        />
        <select
          style={{ ...S.filterInput, width: 140 }} value={deptFilter}
          onChange={e => { setDeptFilter(e.target.value); setPage(1); }}
        >
          <option value="">全部部门</option>
          {departments.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        {filtersActive && (
          <button style={S.clearBtn} onClick={clearFilters}>清除筛选</button>
        )}
        <div style={{ flex: 1 }} />
        <button style={S.btnPrimary} onClick={openCreate}>+ 新增排班组</button>
      </div>

      {/* Data table */}
      <div style={S.tableWrap}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
              <th style={S.th}>排班组名称</th>
              <th style={S.th}>部门</th>
              <th style={S.th}>负责人</th>
              <th style={S.th}>成员数</th>
              <th style={S.th}>创建时间</th>
              <th style={S.th}>操作</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} style={centerCellStyle}>加载中...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={6} style={centerCellStyle}>{filtersActive ? '没有匹配的排班组' : '暂无排班组'}</td></tr>
            ) : (
              paginated.map(g => (
                <React.Fragment key={g.id}>
                  {/* Main table row */}
                  <tr style={{
                    borderBottom: '1px solid var(--content-bg)',
                    backgroundColor: expandedId === g.id ? 'var(--bg-hover)' : 'transparent',
                  }}>
                    <td
                      style={{ ...S.td, fontWeight: 500, color: 'var(--primary-color)', cursor: 'pointer' }}
                      onClick={() => toggleExpand(g.id)}
                    >
                      {expandedId === g.id ? '▾ ' : '▸ '}{g.name}
                    </td>
                    <td style={S.td}>{g.departmentName || '-'}</td>
                    <td style={S.td}>{g.leader || '-'}</td>
                    <td style={S.td}>
                      <span style={S.badge(g.scheduleCount ?? 0)}>
                        {g.scheduleCount ?? 0}
                      </span>
                    </td>
                    <td style={S.td}>{formatDate(g.createdAt)}</td>
                    <td style={S.td}>
                      <button
                        style={S.linkBtn('var(--primary-color)')}
                        onClick={e => { e.stopPropagation(); handleEdit(g); }}
                      >
                        编辑
                      </button>
                      <span style={{ color: 'var(--border-color)', margin: '0 4px' }}>|</span>
                      <button
                        style={S.linkBtn('var(--danger)')}
                        onClick={e => { e.stopPropagation(); handleDelete(g.id); }}
                      >
                        删除
                      </button>
                    </td>
                  </tr>

                  {/* Expanded sub-row: member preview */}
                  {expandedId === g.id && (
                    <tr style={{ background: 'var(--bg-subtle)' }}>
                      <td colSpan={6} style={{ padding: '8px 12px 12px 32px' }}>
                        <div style={{
                          fontSize: 12, color: 'var(--text-muted)',
                          marginBottom: 6, fontWeight: 500,
                        }}>
                          排班组成员（{getMockMembers(g.id).length}人）
                        </div>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          {getMockMembers(g.id).map((name, idx) => (
                            <span key={idx} style={S.memberTag}>{name}</span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))
            )}
          </tbody>
        </table>

        {/* Pagination bar */}
        {!loading && filtered.length > 0 && (
          <div style={paginationBarStyle}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>共 {filtered.length} 条</span>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                第 {safePage}/{totalPages} 页
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button style={safePage <= 1 ? S.pageBtnDisabled : S.pageBtn()}
                disabled={safePage <= 1} onClick={() => setPage(1)}>首页</button>
              <button style={safePage <= 1 ? S.pageBtnDisabled : S.pageBtn()}
                disabled={safePage <= 1} onClick={() => setPage(safePage - 1)}>上一页</button>

              {pageNumbers.map((item, idx) =>
                item === 'gap' ? (
                  <span key={`gap-${idx}`}
                    style={{ fontSize: 12, color: 'var(--text-muted)', padding: '0 2px' }}>...</span>
                ) : (
                  <button key={item} style={S.pageBtn(item === safePage)}
                    onClick={() => setPage(item)}>{item}</button>
                ),
              )}

              <button style={safePage >= totalPages ? S.pageBtnDisabled : S.pageBtn()}
                disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)}>下一页</button>
              <button style={safePage >= totalPages ? S.pageBtnDisabled : S.pageBtn()}
                disabled={safePage >= totalPages} onClick={() => setPage(totalPages)}>末页</button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>每页</span>
              <select style={S.psSelect} value={pageSize}
                onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }}>
                {PAGE_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>条</span>
            </div>
          </div>
        )}
      </div>

      {/* Create/Edit FormModal */}
      <FormModal visible={showModal} title={editingId ? '编辑排班组' : '新增排班组'}
        fields={formFields} form={form} setForm={setForm}
        onClose={closeModal} onConfirm={handleSave}
        confirmText={editingId ? '保存' : '创建'} />
    </div>
  );
}

const centerCellStyle: React.CSSProperties = {
  textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 13,
};

const paginationBarStyle: React.CSSProperties = {
  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
  padding: '10px 16px', borderTop: '1px solid var(--content-bg)',
  flexWrap: 'wrap', gap: 8,
};
