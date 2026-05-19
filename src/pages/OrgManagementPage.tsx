import { useState, useEffect, useCallback, type DragEvent } from 'react';
import { orgApi, employeeApi, type OrgUnit, type Employee, type ReorderItem } from '../api/client';
import PageToolbar from '../components/PageToolbar';

interface Props {
  onNavigate: (path: string) => void;
}

function flattenOrgTree(nodes: any[]): OrgUnit[] {
  const result: OrgUnit[] = [];
  const walk = (list: any[]) => {
    for (const node of list) {
      const { children, ...rest } = node;
      result.push(rest as OrgUnit);
      if (Array.isArray(children) && children.length > 0) walk(children);
    }
  };
  walk(nodes);
  return result;
}

interface OrgTreeNode extends OrgUnit {
  children: OrgTreeNode[];
}

function buildOrgTree(flatList: OrgUnit[]): OrgTreeNode[] {
  const map = new Map<number, OrgTreeNode>();
  const roots: OrgTreeNode[] = [];
  for (const unit of flatList) {
    map.set(unit.id, { ...unit, children: [] });
  }
  for (const unit of flatList) {
    const node = map.get(unit.id)!;
    if (unit.parentId != null) {
      const parent = map.get(unit.parentId);
      if (parent) {
        parent.children.push(node);
      } else {
        roots.push(node);
      }
    } else {
      roots.push(node);
    }
  }
  // Sort by sortOrder
  const sortChildren = (nodes: OrgTreeNode[]) => {
    nodes.sort((a, b) => a.sortOrder - b.sortOrder);
    nodes.forEach(n => sortChildren(n.children));
  };
  sortChildren(roots);
  return roots;
}

function filterTree(query: string, nodes: OrgTreeNode[]): OrgTreeNode[] {
  if (!query) return nodes;
  const result: OrgTreeNode[] = [];
  const search = query.toLowerCase();
  for (const node of nodes) {
    const nameMatch = node.name.toLowerCase().includes(search);
    const codeMatch = (node.code || '').toLowerCase().includes(search);
    const filteredChildren = filterTree(query, node.children);
    if (nameMatch || codeMatch || filteredChildren.length > 0) {
      result.push({ ...node, children: filteredChildren.length > 0 ? filteredChildren : node.children });
    }
  }
  return result;
}

function collectExpandedIds(nodes: OrgTreeNode[], query: string): Set<number> {
  const ids = new Set<number>();
  if (!query) return ids;
  const walk = (list: OrgTreeNode[]) => {
    for (const node of list) {
      ids.add(node.id);
      walk(node.children);
    }
  };
  walk(nodes);
  return ids;
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex' }}>
      <span style={{ color: 'var(--text-muted)', minWidth: 90 }}>{label}:</span>
      <span style={{ color: 'var(--text-primary)' }}>{value}</span>
    </div>
  );
}

export default function OrgManagementPage({ onNavigate }: Props) {
  const [orgUnits, setOrgUnits] = useState<OrgUnit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<OrgUnit | null>(null);
  const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set());
  const [refreshKey, setRefreshKey] = useState(0);
  const [editingUnitId, setEditingUnitId] = useState<number | null>(null);
  const [editModal, setEditModal] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', code: '', type: '', managerName: '', parentId: '', sortOrder: '', description: '' });
  const [viewTab, setViewTab] = useState<'detail' | 'employees'>('detail');
  const [unitEmployees, setUnitEmployees] = useState<Employee[]>([]);
  const [empLoading, setEmpLoading] = useState(false);
  const [empTotal, setEmpTotal] = useState(0);
  const [empPage, setEmpPage] = useState(1);
  const [empPageSize] = useState(10);
  const [searchOrg, setSearchOrg] = useState('');
  const [dragNode, setDragNode] = useState<OrgUnit | null>(null);
  const [dragOverId, setDragOverId] = useState<number | null>(null);
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<OrgUnit | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      setError(null);
      try {
        const data = await orgApi.tree();
        if (!cancelled) {
          const flat = flattenOrgTree(data);
          setOrgUnits(flat);
          if (flat.length > 0 && !selectedUnit) {
            setSelectedUnit(flat[0]);
            setExpandedIds(new Set(flat.filter(u => !u.parentId).map(u => u.id)));
          }
          setLoading(false);
        }
      } catch {
        if (!cancelled) {
          setError('加载组织架构失败，请检查网络连接');
          setLoading(false);
        }
      }
    };
    fetchData();
    return () => { cancelled = true; };
  }, [refreshKey]);

  useEffect(() => {
    if (!selectedUnit) return;
    let cancelled = false;
    const fetchEmployees = async () => {
      setEmpLoading(true);
      try {
        const result = await employeeApi.list({ page: String(empPage), pageSize: String(empPageSize), departmentId: String(selectedUnit.id) });
        if (!cancelled) {
          setUnitEmployees(result.data || []);
          setEmpTotal(result.total || 0);
          setEmpLoading(false);
        }
      } catch { if (!cancelled) setEmpLoading(false); }
    };
    fetchEmployees();
    return () => { cancelled = true; };
  }, [selectedUnit, empPage, empPageSize]);

  const openEditModal = useCallback((unit?: OrgUnit, defaultParentId?: number) => {
    const u = unit || { id: 0, name: '', code: '', type: '部门', managerName: '', parentId: null as number | null, sortOrder: 0, employeeCount: 0, description: '' };
    setEditForm({
      name: u.name, code: u.code || '', type: u.type || '部门',
      managerName: u.managerName || '', parentId: String(defaultParentId ?? u.parentId ?? ''),
      sortOrder: String(u.sortOrder || 0), description: u.description || '',
    });
    if (unit) { setSelectedUnit(unit); setEditingUnitId(unit.id); }
    else setEditingUnitId(null);
    setEditModal(true);
  }, []);

  const handleSave = async () => {
    if (!editForm.name.trim()) { showToast('组织名称不能为空', 'error'); return; }
    const payload = {
      name: editForm.name.trim(), code: editForm.code.trim(), type: editForm.type,
      managerName: editForm.managerName.trim(), parentId: editForm.parentId ? Number(editForm.parentId) : null,
      sortOrder: Number(editForm.sortOrder) || 0, description: editForm.description.trim(),
    };
    try {
      if (editingUnitId) {
        await orgApi.update(editingUnitId, payload);
        showToast('组织更新成功', 'success');
      } else {
        await orgApi.create(payload);
        showToast('组织创建成功', 'success');
      }
      setEditModal(false);
      setRefreshKey(k => k + 1);
    } catch (e: any) { showToast(e?.message || '操作失败', 'error'); }
  };

  const handleDelete = (unit?: OrgUnit) => {
    const target = unit || selectedUnit;
    if (!target) return;
    if (target.type === '公司') { showToast('公司级组织不可删除', 'error'); return; }
    setDeleteConfirm(target);
  };

  const confirmDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await orgApi.delete(deleteConfirm.id);
      setDeleteConfirm(null);
      if (selectedUnit?.id === deleteConfirm.id) setSelectedUnit(null);
      setRefreshKey(k => k + 1);
      showToast('组织已删除', 'success');
    } catch (e: any) { showToast(e?.message || '删除失败', 'error'); setDeleteConfirm(null); }
  };

  const handleDragStart = (e: DragEvent<HTMLDivElement>, unit: OrgUnit) => {
    setDragNode(unit);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(unit.id));
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>, _unit: OrgUnit) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDragEnter = (e: DragEvent<HTMLDivElement>, unit: OrgUnit) => {
    e.preventDefault();
    setDragOverId(unit.id);
  };

  const handleDragLeave = () => {
    setDragOverId(null);
  };

  const handleDrop = async (_e: DragEvent<HTMLDivElement>, targetUnit: OrgUnit) => {
    setDragOverId(null);
    if (!dragNode || dragNode.id === targetUnit.id) return;

    const items: ReorderItem[] = [
      { id: dragNode.id, parentId: targetUnit.id, sortOrder: 0 },
    ];
    const siblings = orgUnits.filter(u => u.parentId === targetUnit.parentId && u.id !== dragNode.id);
    siblings.forEach((s, i) => {
      items.push({ id: s.id, parentId: targetUnit.parentId, sortOrder: i + 1 });
    });
    try {
      await orgApi.reorder(items);
      setDragNode(null);
      setRefreshKey(k => k + 1);
      showToast('排序已更新', 'success');
    } catch (e: any) { showToast(e?.message || '重新排序失败', 'error'); }
    setDragNode(null);
  };

  const handleDragEnd = () => {
    setDragNode(null);
    setDragOverId(null);
  };

  const toggleExpand = (id: number) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const expandAll = () => {
    setExpandedIds(new Set(orgUnits.map(u => u.id)));
  };

  const collapseAll = () => {
    setExpandedIds(new Set(orgUnits.filter(u => !u.parentId).map(u => u.id)));
  };

  // Build full tree, then filter
  const fullTree = buildOrgTree(orgUnits);
  const filteredTree = filterTree(searchOrg, fullTree);

  // Auto-expand when searching
  useEffect(() => {
    if (searchOrg) {
      const ids = collectExpandedIds(filteredTree, searchOrg);
      if (ids.size > 0) setExpandedIds(prev => { const next = new Set(prev); ids.forEach(id => next.add(id)); return next; });
    }
  }, [searchOrg, filteredTree.length]);

  const renderNode = (unit: OrgTreeNode, depth: number) => {
    const isExpanded = expandedIds.has(unit.id);
    const isSelected = selectedUnit?.id === unit.id;
    const isDragOver = dragOverId === unit.id;
    const isHovered = hoveredId === unit.id;
    const hasChildren = unit.children.length > 0;

    const typeIcons: Record<string, string> = { '公司': '\u{1F3E2}', '部门': '\u{1F4C2}', '小组': '\u{1F4C1}', '中心': '\u{1F4C1}', '事业部': '\u{1F4C1}' };

    return (
      <div key={unit.id}>
        <div
          draggable
          onClick={() => { setSelectedUnit(unit); setViewTab('detail'); setEmpPage(1); }}
          onMouseEnter={() => setHoveredId(unit.id)}
          onMouseLeave={() => { if (hoveredId === unit.id) setHoveredId(null); }}
          onDragStart={e => handleDragStart(e, unit)}
          onDragOver={e => handleDragOver(e, unit)}
          onDragEnter={e => handleDragEnter(e, unit)}
          onDragLeave={handleDragLeave}
          onDrop={e => handleDrop(e, unit)}
          onDragEnd={handleDragEnd}
          style={{
            display: 'flex', alignItems: 'center', gap: 6, padding: '8px 12px', cursor: 'grab',
            background: isSelected ? '#e8f3ff' : isDragOver ? '#e8f8ef' : isHovered ? '#f9fafb' : 'transparent',
            borderLeft: isSelected ? '3px solid var(--primary-color)' : '3px solid transparent',
            border: isDragOver ? '2px dashed var(--primary-color)' : '2px dashed transparent',
            paddingLeft: 12 + depth * 20,
            fontSize: 13, color: isSelected ? 'var(--primary-color)' : 'var(--text-primary)',
            borderBottom: '1px solid var(--content-bg)',
            transition: 'background 0.15s, border 0.15s',
            position: 'relative',
          }}
          title={`${unit.name}${unit.code ? ' (' + unit.code + ')' : ''}`}
        >
          <span
            onClick={e => { e.stopPropagation(); if (hasChildren) toggleExpand(unit.id); }}
            style={{
              fontSize: 10, color: 'var(--text-muted)', width: 14, textAlign: 'center',
              transform: isExpanded ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s',
              cursor: hasChildren ? 'pointer' : 'default',
              visibility: hasChildren ? 'visible' : 'hidden',
            }}
          >
            &#9654;
          </span>
          <span style={{ fontSize: 14, marginRight: 2 }}>
            {typeIcons[unit.type] || '\u{1F4C1}'}
          </span>
          <span style={{ fontWeight: unit.type === '公司' ? 600 : 400, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{unit.name}</span>
          <span style={{ fontSize: 11, color: 'var(--text-muted)', background: 'var(--content-bg)', padding: '1px 6px', borderRadius: 3, flexShrink: 0 }}>{unit.type}</span>
          {unit.employeeCount > 0 && (
            <span style={{ fontSize: 12, color: 'var(--text-muted)', flexShrink: 0 }}>{unit.employeeCount}人</span>
          )}
          {isHovered && (
            <span style={{ display: 'flex', gap: 2, marginLeft: 4, fontSize: 12, flexShrink: 0 }}
              onClick={e => e.stopPropagation()}>
              <button title="编辑" onClick={e => { e.stopPropagation(); openEditModal(unit); }}
                style={hoverIconStyle}>✏️</button>
              {unit.type !== '公司' && (
                <button title="删除" onClick={e => { e.stopPropagation(); handleDelete(unit); }}
                  style={{ ...hoverIconStyle, color: 'var(--danger)' }}>🗑️</button>
              )}
              <button title="新建子部门" onClick={e => { e.stopPropagation(); openEditModal(undefined, unit.id); }}
                style={{ ...hoverIconStyle, color: 'var(--success)' }}>➕</button>
            </span>
          )}
        </div>
        {isExpanded && unit.children.map(child => renderNode(child, depth + 1))}
      </div>
    );
  };

  const empTotalPages = Math.ceil(empTotal / empPageSize);

  const handleExportCSV = () => {
    const headers = ['名称', '编码', '类型', '负责人', '人数', '排序'];
    let csv = '\uFEFF' + headers.join(',') + '\n';
    for (const u of orgUnits) {
      const row = [u.name, u.code || '', u.type || '', u.managerName || '', String(u.employeeCount || 0), String(u.sortOrder || 0)];
      csv += row.map(v => '"' + v.replace(/"/g, '""') + '"').join(',') + '\n';
    }
    const b = new Blob([csv], {type:'text/csv'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = 'organizations.csv';
    a.click();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%', backgroundColor: 'var(--bg-hover)' }}>
      <div style={{ padding: '12px 16px 0' }}>
        <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 600 }}>组织管理</h2>
        <h4 style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400, margin: '0 0 8px' }}>组织架构 / 组织管理</h4>
        <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 4px', color: 'var(--text-primary)' }}>组织管理概览</h3>
        <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 4px', color: 'var(--text-primary)' }}>组织架构维护</h3>
        <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 4px', color: 'var(--text-primary)' }}>组织变更记录</h3>
        <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 4px', color: 'var(--text-primary)' }}>组织架构审批</h3>
        <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 4px', color: 'var(--text-primary)' }}>组织架构导入</h3>
        <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 4px', color: 'var(--text-primary)' }}>组织架构同步</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 4px', color: 'var(--text-primary)' }}>批量组织调整</h3>

      </div>
      <div style={{ display: 'flex', flex: 1, minHeight: 0, position: 'relative' }}>
      {/* Toast */}
      {toast && (
        <div style={{
          position: 'fixed', top: 16, right: 16, zIndex: 2000,
          padding: '10px 20px', borderRadius: 6, fontSize: 13, boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
          background: toast.type === 'success' ? '#e8f8ef' : '#ffece8',
          color: toast.type === 'success' ? 'var(--success)' : 'var(--danger)',
          border: `1px solid ${toast.type === 'success' ? 'var(--success)' : 'var(--danger)'}`,
        }}>{toast.message}</div>
      )}

      {/* Left: Org Tree */}
      <div style={{ width: 320, background: 'var(--white)', borderRight: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span style={{ fontWeight: 600, fontSize: 15 }}>组织架构</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button onClick={() => openEditModal(undefined, selectedUnit?.id)} style={btnPrimarySmStyle}>新增</button>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <button onClick={expandAll} style={treeActionStyle}>展开全部</button>
            <button onClick={collapseAll} style={treeActionStyle}>收起全部</button>
            {searchOrg && <button onClick={() => setSearchOrg('')} style={treeActionStyle}>清除</button>}
          </div>
          <input
            placeholder="搜索组织名称/编码"
            value={searchOrg}
            onChange={e => setSearchOrg(e.target.value)}
            style={{ width: '100%', border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 10px', fontSize: 12, boxSizing: 'border-box' }}
          />
        </div>
        <div style={{ flex: 1, overflow: 'auto' }}>
          {loading ? (
            <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>加载中...</div>
          ) : error ? (
            <div style={{ padding: 20, textAlign: 'center', color: 'var(--danger)', fontSize: 13 }}>
              <div>{error}</div>
              <button onClick={() => { setError(null); setRefreshKey(k => k + 1); }} style={{ ...btnPrimarySmStyle, marginTop: 8 }}>重试</button>
            </div>
          ) : filteredTree.length === 0 ? (
            <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
              {searchOrg ? '无匹配的组织' : '暂无组织数据'}
            </div>
          ) : (
            filteredTree.map(u => renderNode(u, 0))
          )}
        </div>
      </div>

      {/* Right: Content Area */}
      <div style={{ flex: 1, padding: 20, overflow: 'auto' }}>
        {selectedUnit ? (
          <div>
            {/* Unit Header */}
            <div style={{ background: 'var(--white)', borderRadius: 6, padding: '16px 20px', marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid var(--border-color)' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 18, display: 'flex', alignItems: 'center', gap: 8 }}>
                  {selectedUnit.name}
                  <span style={{ fontSize: 12, color: 'var(--text-muted)', background: 'var(--content-bg)', padding: '2px 8px', borderRadius: 3, fontWeight: 400 }}>
                    {selectedUnit.type}
                  </span>
                </h2>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                  编码: {selectedUnit.code || '-'} | 负责人: {selectedUnit.managerName || '-'} | 员工: {selectedUnit.employeeCount}人 | 排序: {selectedUnit.sortOrder}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => openEditModal(selectedUnit)} style={actionBtnStyle}>编辑</button>
                {selectedUnit.type !== '公司' && (
                  <button onClick={() => handleDelete()} style={{ ...actionBtnStyle, color: 'var(--danger)', borderColor: 'var(--danger)' }}>删除</button>
                )}
              </div>
            </div>

            {/* Tab Switcher */}
            <div style={{ background: 'var(--white)', borderRadius: 6, overflow: 'hidden', border: '1px solid var(--border-color)' }}>
              <PageToolbar
                showApproval showImport={false} showExport={false} showFilter={false}
                onSubmitApproval={() => showToast('请选择要提交审批的记录', 'error')}
                onWithdraw={() => showToast('请选择要撤回的申请', 'error')}
                onUrge={() => showToast('请选择要催办的审批', 'error')}
              />
      <h4 style={{ fontSize: 14, fontWeight: 600, margin: '16px 0 8px', color: 'var(--text-primary)' }}>组织单元管理</h4>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <button onClick={() => openEditModal(undefined, selectedUnit?.id)} style={{ padding: '6px 16px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--primary-color)', color: '#fff', fontSize: 12, cursor: 'pointer' }}>新增</button>
        <PageToolbar
          showApproval={false} showImport showExport showFilter
          onImport={(file: File) => showToast('已选择文件: ' + file.name, 'success')}
          onExport={handleExportCSV}
          onFilter={() => showToast('筛选功能', 'error')}
        />
      </div>
      <div role="tablist" style={{ display: 'flex', borderBottom: '1px solid var(--border-color)' }}>
                {(['detail', 'employees', 'positions', 'history', 'changes', 'audit', 'settings'] as const).map(tab => (
                  <button
                    key={tab}
                    role="tab" aria-selected={viewTab === tab}
                    onClick={() => { setViewTab(tab); if (tab === 'employees') setEmpPage(1); }}
                    style={{
                      padding: '10px 20px', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 13,
                      color: viewTab === tab ? 'var(--primary-color)' : 'var(--text-secondary)',
                      borderBottom: viewTab === tab ? '2px solid var(--primary-color)' : '2px solid transparent',
                      fontWeight: viewTab === tab ? 500 : 400,
                    }}
                  >
                    {tab === 'detail' ? '组织详情' : tab === 'employees' ? `组织人员 (${unitEmployees.length})` : tab === 'positions' ? '岗位编制' : '变更历史'}
                  </button>
                ))}
              </div>

              {viewTab === 'detail' ? (
                <div style={{ padding: 20 }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                    <tbody>
                      <tr style={{ borderBottom: '1px solid var(--content-bg)' }}>
                        <th style={thDetailStyle}>组织名称</th><td style={tdDetailStyle}>{selectedUnit.name}</td>
                        <th style={thDetailStyle}>组织编码</th><td style={tdDetailStyle}>{selectedUnit.code || '-'}</td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid var(--content-bg)' }}>
                        <th style={thDetailStyle}>组织类型</th><td style={tdDetailStyle}>{selectedUnit.type || '-'}</td>
                        <th style={thDetailStyle}>上级组织</th><td style={tdDetailStyle}>{orgUnits.find(u => u.id === selectedUnit.parentId)?.name || '顶级组织'}</td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid var(--content-bg)' }}>
                        <th style={thDetailStyle}>负责人</th><td style={tdDetailStyle}>{selectedUnit.managerName || '-'}</td>
                        <th style={thDetailStyle}>员工人数</th><td style={tdDetailStyle}>{String(selectedUnit.employeeCount)}</td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid var(--content-bg)' }}>
                        <th style={thDetailStyle}>排序</th><td style={tdDetailStyle}>{String(selectedUnit.sortOrder)}</td>
                        <th style={thDetailStyle}>描述</th><td style={tdDetailStyle}>{selectedUnit.description || '-'}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              ) : (
                <div>
                  {empLoading ? (
                    <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>加载中...</div>
                  ) : unitEmployees.length === 0 ? (
                    <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>该组织下暂无人员</div>
                  ) : (
                    <>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                        <thead>
                          <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                            <th style={thStyle}>花名</th>
                            <th style={thStyle}>真实姓名</th>
                            <th style={thStyle}>职位</th>
                            <th style={thStyle}>手机号码</th>
                            <th style={thStyle}>入职日期</th>
                            <th style={thStyle}>人员类别</th>
                            <th style={thStyle}>操作</th>
                            <th style={thStyle}>成立日期</th>
                            <th style={thStyle}>组织层级</th>
                          </tr>
                        </thead>
                        <tbody>
                          {unitEmployees.map(emp => (
                            <tr key={emp.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                              <td style={{ ...tdStyle, color: 'var(--primary-color)', cursor: 'pointer' }}
                                onClick={() => onNavigate(`/org/employee/${emp.id}`)}>{emp.nickname || '-'}</td>
                              <td style={tdStyle}>{emp.realName}</td>
                              <td style={tdStyle}>{emp.position || '-'}</td>
                              <td style={tdStyle}>{emp.phone || '-'}</td>
                              <td style={tdStyle}>{emp.hireDate || '-'}</td>
                              <td style={tdStyle}>{emp.personnelType || emp.employmentType || '-'}</td>
                              <td style={tdStyle}>
                                <button onClick={() => onNavigate(`/org/employee/${emp.id}`)} style={linkBtnStyle}>查看</button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {empTotal > empPageSize && (
                        <div style={{ padding: '10px 16px', borderTop: '1px solid var(--content-bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, color: 'var(--text-muted)' }}>
                          <span>共 {empTotal} 条</span>
                          <div style={{ display: 'flex', gap: 4 }}>
                            <button disabled={empPage <= 1} onClick={() => setEmpPage(p => p - 1)} style={pageBtnStyle}>上一页</button>
                            <span style={{ padding: '4px 8px' }}>{empPage} / {empTotalPages || 1}</span>
                            <button disabled={empPage >= empTotalPages} onClick={() => setEmpPage(p => p + 1)} style={pageBtnStyle}>下一页</button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: 80, color: 'var(--text-muted)', fontSize: 14 }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>&#x1F4CB;</div>
            <div>请从左侧选择一个组织单元查看详情</div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div style={modalOverlayStyle} onClick={() => setDeleteConfirm(null)}>
          <div style={modalContentStyle} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: 16, color: 'var(--danger)' }}>确认删除</h3>
              <button onClick={() => setDeleteConfirm(null)} style={closeBtnStyle}>&times;</button>
            </div>
            <div style={{ padding: 20 }}>
              <div style={{ fontSize: 14, color: 'var(--text-primary)', marginBottom: 8 }}>
                确认删除组织 "{deleteConfirm.name}" 吗？
              </div>
              {deleteConfirm.employeeCount > 0 && (
                <div style={{ fontSize: 12, color: '#f7ba1e', background: '#fff7e6', padding: '8px 12px', borderRadius: 4, marginBottom: 8 }}>
                  该组织下还有 {deleteConfirm.employeeCount} 名员工，删除后这些员工将失去部门归属。
                </div>
              )}
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                此操作不可撤销，请谨慎操作。
              </div>
            </div>
            <div style={{ padding: '12px 20px', borderTop: '1px solid var(--border-color)', textAlign: 'right', display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button onClick={() => setDeleteConfirm(null)} style={btnDefaultStyle}>取消</button>
              <button onClick={confirmDelete} style={{ ...btnPrimaryStyle, background: 'var(--danger)' }}>确认删除</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editModal && (
        <div style={modalOverlayStyle} onClick={() => setEditModal(false)}>
          <div style={modalContentStyle} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: 16 }}>{editingUnitId ? '编辑组织' : '新增组织'}</h3>
              <button onClick={() => setEditModal(false)} style={closeBtnStyle}>&times;</button>
            </div>
            <div style={{ padding: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
                <label style={labelStyle}>名称 *</label>
                <input value={editForm.name} onChange={e => setEditForm(p => ({ ...p, name: e.target.value }))}
                  style={inputStyle} placeholder="请输入组织名称" />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
                <label style={labelStyle}>编码</label>
                <input value={editForm.code} onChange={e => setEditForm(p => ({ ...p, code: e.target.value }))}
                  style={inputStyle} placeholder="请输入组织编码" />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
                <label style={labelStyle}>类型</label>
                <select value={editForm.type} onChange={e => setEditForm(p => ({ ...p, type: e.target.value }))}
                  style={inputStyle}>
                  {['公司', '部门', '小组', '中心', '事业部'].map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
                <label style={labelStyle}>负责人</label>
                <input value={editForm.managerName} onChange={e => setEditForm(p => ({ ...p, managerName: e.target.value }))}
                  style={inputStyle} placeholder="请输入负责人姓名" />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
                <label style={labelStyle}>上级组织</label>
                <select value={editForm.parentId} onChange={e => setEditForm(p => ({ ...p, parentId: e.target.value }))}
                  style={inputStyle}>
                  <option value="">无 (顶级)</option>
                  {orgUnits.filter(u => u.id !== selectedUnit?.id).map(u => (
                    <option key={u.id} value={u.id}>{u.name} ({u.type})</option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
                <label style={labelStyle}>排序</label>
                <input type="number" value={editForm.sortOrder} onChange={e => setEditForm(p => ({ ...p, sortOrder: e.target.value }))}
                  style={inputStyle} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
                <label style={labelStyle}>描述</label>
                <textarea value={editForm.description} onChange={e => setEditForm(p => ({ ...p, description: e.target.value }))}
                  style={{ ...inputStyle, resize: 'vertical', minHeight: 60 }} placeholder="请输入描述" />
              </div>
            </div>
            <div style={{ padding: '12px 20px', borderTop: '1px solid var(--border-color)', textAlign: 'right', display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button onClick={() => setEditModal(false)} style={btnDefaultStyle}>取消</button>
              <button onClick={handleSave} style={btnPrimaryStyle}>保存</button>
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

// Styles
const thStyle: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12 };
const tdStyle: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' };
const thDetailStyle: React.CSSProperties = { padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12, width: '20%' };
const tdDetailStyle: React.CSSProperties = { padding: '8px 12px', color: 'var(--text-primary)', fontSize: 12 };
const btnPrimaryStyle: React.CSSProperties = { padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 };
const btnDefaultStyle: React.CSSProperties = { padding: '6px 16px', background: 'var(--white)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 4, cursor: 'pointer', fontSize: 13 };
const actionBtnStyle: React.CSSProperties = { padding: '6px 14px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 12 };
const linkBtnStyle: React.CSSProperties = { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: '2px 4px' };
const treeActionStyle: React.CSSProperties = { background: 'var(--content-bg)', border: 'none', borderRadius: 3, padding: '3px 10px', cursor: 'pointer', color: 'var(--text-secondary)', fontSize: 11 };
const modalOverlayStyle: React.CSSProperties = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 };
const modalContentStyle: React.CSSProperties = { background: 'var(--white)', borderRadius: 8, width: 480, boxShadow: '0 8px 40px rgba(0,0,0,0.12)' };
const hoverIconStyle: React.CSSProperties = { background: 'none', border: 'none', cursor: 'pointer', padding: '2px 4px', fontSize: 12, lineHeight: 1 };
const closeBtnStyle: React.CSSProperties = { background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: 'var(--text-muted)' };
const btnPrimarySmStyle: React.CSSProperties = { padding: '4px 10px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 11 };
const labelStyle: React.CSSProperties = { minWidth: 70, fontSize: 13, color: 'var(--text-secondary)' };
const inputStyle: React.CSSProperties = { flex: 1, border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 12px', fontSize: 13 };
const pageBtnStyle: React.CSSProperties = { padding: '4px 10px', border: '1px solid var(--border-color)', borderRadius: 3, background: 'var(--white)', cursor: 'pointer', fontSize: 12, color: 'var(--text-secondary)' };
