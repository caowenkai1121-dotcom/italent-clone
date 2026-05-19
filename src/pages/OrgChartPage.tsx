import { useState, useEffect, useMemo } from 'react';
import { orgApi, employeeApi, type OrgUnit, type Employee } from '../api/client';
import PageToolbar from '../components/PageToolbar';

interface Props {
  onNavigate: (path: string) => void;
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
  const sortChildren = (nodes: OrgTreeNode[]) => {
    nodes.sort((a, b) => a.sortOrder - b.sortOrder);
    nodes.forEach(n => sortChildren(n.children));
  };
  sortChildren(roots);
  return roots;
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

function countAllNodes(nodes: OrgTreeNode[]): number {
  let count = 0;
  const walk = (list: OrgTreeNode[]) => {
    for (const n of list) {
      count++;
      walk(n.children);
    }
  };
  walk(nodes);
  return count;
}

function calculateMaxDepth(nodes: OrgTreeNode[], depth = 1): number {
  let max = depth;
  for (const n of nodes) {
    if (n.children.length > 0) {
      max = Math.max(max, calculateMaxDepth(n.children, depth + 1));
    }
  }
  return max;
}

function sumEmployeeCount(nodes: OrgTreeNode[]): number {
  let sum = 0;
  const walk = (list: OrgTreeNode[]) => {
    for (const n of list) {
      sum += n.employeeCount || 0;
      walk(n.children);
    }
  };
  walk(nodes);
  return sum;
}

function filterTreeBySearch(nodes: OrgTreeNode[], query: string): OrgTreeNode[] {
  const q = query.toLowerCase().trim();
  if (!q) return nodes;

  const nodeMatches = (node: OrgTreeNode): boolean =>
    node.name.toLowerCase().includes(q) ||
    (typeof node.code === 'string' && node.code.toLowerCase().includes(q));

  const anyDescendantMatches = (node: OrgTreeNode): boolean =>
    node.children.some(child => nodeMatches(child) || anyDescendantMatches(child));

  const filterNode = (node: OrgTreeNode): OrgTreeNode | null => {
    const filteredChildren = node.children
      .map(child => filterNode(child))
      .filter((c): c is OrgTreeNode => c !== null);

    if (nodeMatches(node) || filteredChildren.length > 0) {
      return { ...node, children: filteredChildren };
    }
    return null;
  };

  return nodes
    .map(node => filterNode(node))
    .filter((n): n is OrgTreeNode => n !== null);
}

const typeIcons: Record<string, string> = { '公司': '\u{1F3E2}', '部门': '\u{1F4C2}', '小组': '\u{1F4C1}', '中心': '\u{1F4C1}', '事业部': '\u{1F4C1}' };

function highlightText(text: string, query: string): React.ReactNode {
  if (!query.trim()) return text;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <span style={{ background: '#ffe58f', fontWeight: 700, borderRadius: 2, padding: '0 1px' }}>
        {text.slice(idx, idx + query.length)}
      </span>
      {text.slice(idx + query.length)}
    </>
  );
}

function OrgChartNode({ node, collapsedIds, onToggle, onSelect, selectedId, searchQuery, layout }: {
  node: OrgTreeNode;
  collapsedIds: Set<number>;
  onToggle: (id: number) => void;
  onSelect: (node: OrgTreeNode) => void;
  selectedId: number | null;
  searchQuery: string;
  layout: 'vertical' | 'horizontal';
}) {
  const hasChildren = node.children.length > 0;
  const isCollapsed = collapsedIds.has(node.id);
  const showChildren = hasChildren && !isCollapsed;
  const isSelected = selectedId === node.id;

  const handleCardClick = () => {
    onSelect(node);
  };

  const handleToggleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (hasChildren) onToggle(node.id);
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: layout === 'vertical' ? 'column' : 'row',
      alignItems: layout === 'vertical' ? 'center' : 'flex-start',
      gap: 0,
    }}>
      {/* Node Card */}
      <div
        onClick={handleCardClick}
        style={{
          background: 'var(--white)',
          borderRadius: 8,
          border: isSelected ? '2px solid var(--primary-color, #3370ff)' : '1px solid var(--border-color)',
          boxShadow: isSelected ? '0 2px 12px rgba(51,112,255,0.2)' : '0 1px 4px rgba(0,0,0,0.06)',
          padding: '12px 16px',
          minWidth: 180,
          maxWidth: 240,
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
          transition: 'box-shadow 0.15s, border-color 0.15s',
          margin: layout === 'vertical' ? '8px 0' : '0 8px',
          flexShrink: 0,
        }}
        onMouseEnter={e => {
          if (!isSelected) {
            e.currentTarget.style.boxShadow = '0 2px 12px rgba(51,112,255,0.12)';
            e.currentTarget.style.borderColor = 'var(--primary-color, #3370ff)';
          }
        }}
        onMouseLeave={e => {
          if (!isSelected) {
            e.currentTarget.style.boxShadow = '0 1px 4px rgba(0,0,0,0.06)';
            e.currentTarget.style.borderColor = 'var(--border-color)';
          }
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {/* Expand/collapse toggle button */}
          <span
            onClick={handleToggleClick}
            style={{
              fontSize: 10,
              color: 'var(--text-muted)',
              cursor: hasChildren ? 'pointer' : 'default',
              flexShrink: 0,
              width: 14,
              textAlign: 'center',
              visibility: hasChildren ? 'visible' : 'hidden',
              userSelect: 'none',
            }}
          >
            {isCollapsed ? '▶' : '▼'}
          </span>
          <span style={{ fontSize: 18, flexShrink: 0 }}>
            {typeIcons[node.type] || '\u{1F4C1}'}
          </span>
          <span style={{
            fontWeight: 600, fontSize: 13, color: 'var(--text-primary)',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1,
          }}>
            {highlightText(node.name, searchQuery)}
          </span>
        </div>
        {node.code && (
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', paddingLeft: 40 }}>
            编码: {highlightText(node.code, searchQuery)}
          </div>
        )}
        {node.managerName && (
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', paddingLeft: 40 }}>
            负责人: {node.managerName}
          </div>
        )}
        <div style={{
          display: 'flex', gap: 12, fontSize: 11, color: 'var(--text-muted)',
          marginTop: 2, paddingLeft: 40,
        }}>
          <span>{'\u{1F465}'} {node.employeeCount || 0} 人</span>
          {hasChildren && <span>{'\u{1F4C1}'} {node.children.length} 个子部门</span>}
        </div>
      </div>

      {/* Children / Connector lines */}
      {showChildren && (
        <div style={{
          display: 'flex',
          flexDirection: layout === 'vertical' ? 'column' : 'row',
          alignItems: layout === 'vertical' ? 'center' : 'flex-start',
        }}>
          {/* Stem connector */}
          {layout === 'vertical' ? (
            <div style={{ width: 2, height: 24, background: 'var(--border-color)' }} />
          ) : (
            <div style={{ width: 24, height: 2, background: 'var(--border-color)' }} />
          )}

          {/* Children container */}
          <div style={{
            display: 'flex',
            flexDirection: layout === 'vertical' ? 'row' : 'column',
            gap: layout === 'vertical' ? 32 : 20,
            flexWrap: 'wrap',
            justifyContent: 'center',
            alignItems: layout === 'vertical' ? 'flex-start' : 'center',
            paddingTop: layout === 'vertical' ? 8 : 0,
            paddingLeft: layout === 'horizontal' ? 20 : 0,
            borderTop: layout === 'vertical' ? '2px solid var(--border-color)' : 'none',
            borderLeft: layout === 'horizontal' ? '2px solid var(--border-color)' : 'none',
          }}>
            {node.children.map(child => (
              <OrgChartNode
                key={child.id}
                node={child}
                collapsedIds={collapsedIds}
                onToggle={onToggle}
                onSelect={onSelect}
                selectedId={selectedId}
                searchQuery={searchQuery}
                layout={layout}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function EmployeeSidePanel({ node, employees, loading, onClose }: {
  node: OrgTreeNode;
  employees: Employee[];
  loading: boolean;
  onClose: () => void;
}) {
  return (
    <div style={{
      width: 360,
      flexShrink: 0,
      background: 'var(--white)',
      borderRadius: 8,
      border: '1px solid var(--border-color)',
      boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
      display: 'flex',
      flexDirection: 'column',
      maxHeight: 'calc(100vh - 120px)',
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        padding: '16px 20px',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' }}>
            {typeIcons[node.type] || '\u{1F4C1}'} {node.name}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
            共 <b style={{ color: 'var(--text-primary)' }}>{node.employeeCount || 0}</b> 名员工
            {node.code && <span style={{ marginLeft: 12 }}>编码: {node.code}</span>}
          </div>
        </div>
        <button
          onClick={onClose}
          style={{
            background: 'none', border: '1px solid var(--border-color)', borderRadius: 4,
            cursor: 'pointer', fontSize: 16, color: 'var(--text-muted)',
            width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
          title="关闭"
        >
          {'✕'}
        </button>
      </div>

      {/* Employee list */}
      <div style={{ flex: 1, overflow: 'auto', padding: '8px 0' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 13 }}>
            {'⏳'} 加载员工数据...
          </div>
        ) : employees.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 13 }}>
            该部门暂无员工
          </div>
        ) : (
          employees.map(emp => (
            <div key={emp.id} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '10px 20px',
              borderBottom: '1px solid var(--bg-hover, #f5f7fa)',
              cursor: 'default',
              transition: 'background 0.1s',
            }}
              onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-hover, #f5f7fa)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
            >
              {/* Avatar placeholder */}
              <div style={{
                width: 36, height: 36, borderRadius: '50%',
                background: 'var(--primary-color, #3370ff)',
                color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 13, fontWeight: 600, flexShrink: 0,
              }}>
                {emp.realName ? emp.realName.charAt(0) : '?'}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>
                  {emp.realName || emp.nickname}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>
                  {emp.position || '-'}
                </div>
              </div>
              <span style={{
                fontSize: 11, padding: '2px 8px', borderRadius: 10,
                background: emp.employeeStatus === 'active' || emp.employeeStatus === '在职'
                  ? 'var(--success-light, #e8f5e9)'
                  : 'var(--bg-hover, #f5f5f5)',
                color: emp.employeeStatus === 'active' || emp.employeeStatus === '在职'
                  ? 'var(--success, #2e7d32)'
                  : 'var(--text-muted)',
                flexShrink: 0,
              }}>
                {emp.employeeStatus || '未知'}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function OrgChartPage({ onNavigate: _onNavigate }: Props) {
  const [orgUnits, setOrgUnits] = useState<OrgUnit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [layout, setLayout] = useState<'vertical' | 'horizontal'>('vertical');
  const [collapsedIds, setCollapsedIds] = useState<Set<number>>(new Set());
  const [zoom, setZoom] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => { setToastMsg(msg); setTimeout(() => setToastMsg(null), 2000); };
  const [activeTab, setActiveTab] = useState(0);

  // Selected department state
  const [selectedNode, setSelectedNode] = useState<OrgTreeNode | null>(null);
  const [departmentEmployees, setDepartmentEmployees] = useState<Employee[]>([]);
  const [employeesLoading, setEmployeesLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    orgApi.tree().then(data => {
      if (!cancelled) {
        const flat = flattenOrgTree(data);
        setOrgUnits(flat);
        // Initially collapse all nodes except roots for large trees
        const collapsibleIds = new Set<number>();
        const walk = (nodes: any[]) => {
          for (const n of nodes) {
            if (n.children && n.children.length > 0 && flat.length > 10) {
              collapsibleIds.add(n.id);
            }
            if (n.children) walk(n.children);
          }
        };
        if (flat.length > 10) {
          walk(data);
          setCollapsedIds(collapsibleIds);
        }
        setLoading(false);
      }
    }).catch(() => {
      if (!cancelled) {
        setError('加载组织架构数据失败');
        setLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, []);

  const tree = buildOrgTree(orgUnits);
  const filteredTree = useMemo(() => filterTreeBySearch(tree, searchQuery), [tree, searchQuery]);
  const totalNodes = countAllNodes(tree);
  const filteredNodeCount = countAllNodes(filteredTree);
  const maxDepth = calculateMaxDepth(tree);
  const totalEmployees = sumEmployeeCount(tree);

  const toggleCollapse = (id: number) => {
    setCollapsedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const selectNode = (node: OrgTreeNode) => {
    setSelectedNode(prev => prev?.id === node.id ? null : node);
  };

  // Fetch employees when selectedNode changes
  useEffect(() => {
    if (!selectedNode) {
      setDepartmentEmployees([]);
      return;
    }
    let cancelled = false;
    setEmployeesLoading(true);
    employeeApi.list({ departmentId: String(selectedNode.id), size: '200' })
      .then(res => {
        if (!cancelled) {
          setDepartmentEmployees(res.data || []);
          setEmployeesLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setDepartmentEmployees([]);
          setEmployeesLoading(false);
        }
      });
    return () => { cancelled = true; };
  }, [selectedNode]);

  const expandAll = () => {
    if (searchQuery.trim()) {
      // In search mode, expand all filtered nodes
      const ids = new Set<number>();
      const walk = (nodes: OrgTreeNode[]) => {
        for (const n of nodes) {
          if (n.children.length > 0) ids.add(n.id);
          walk(n.children);
        }
      };
      walk(filteredTree);
      setCollapsedIds(new Set()); // Expand all when searching
    } else {
      setCollapsedIds(new Set());
    }
  };

  const collapseAll = () => {
    const ids = new Set<number>();
    const targetTree = searchQuery.trim() ? filteredTree : tree;
    const walk = (nodes: OrgTreeNode[]) => {
      for (const n of nodes) {
        if (n.children.length > 0) ids.add(n.id);
        walk(n.children);
      }
    };
    walk(targetTree);
    setCollapsedIds(ids);
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSelectedNode(null);
  };

  // Auto-expand all when searching
  useEffect(() => {
    if (searchQuery.trim()) {
      setCollapsedIds(new Set());
    }
  }, [searchQuery]);

  const totalCollapsed = collapsedIds.size;
  const hasSearch = searchQuery.trim().length > 0;

  const handleExportCSV = () => {
    const headers = ['名称', '编码', '类型', '负责人', '人数', '上级组织'];
    let csv = '\uFEFF' + headers.join(',') + '\n';
    for (const u of orgUnits) {
      const row = [u.name, u.code || '', u.type || '', u.managerName || '', String(u.employeeCount || 0), u.parentName || ''];
      csv += row.map(v => '"' + v.replace(/"/g, '""') + '"').join(',') + '\n';
    }
    const b = new Blob([csv], {type:'text/csv'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = 'organizations.csv';
    a.click();
  };

  return (
    <div style={{ padding: 20, backgroundColor: 'var(--bg-hover)', minHeight: '100%' }}>
      {toastMsg && <div style={{position:'fixed', top:20, left:'50%', transform:'translateX(-50%)', background:'var(--primary-color)', color:'white', padding:'8px 20px', borderRadius:4, fontSize:13, zIndex:9999, boxShadow:'0 4px 12px rgba(0,0,0,0.15)'}}>{toastMsg}</div>}
      <div style={{ marginBottom: 16 }}>
        <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 600 }}>组织架构图</h2>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>组织员工 / 组织架构图</span>
      </div>

      <PageToolbar
        showApproval showImport={false} showExport={false} showFilter={false}
        onSubmitApproval={() => showToast('请选择要提交审批的记录')}
        onWithdraw={() => showToast('请选择要撤回的申请')}
        onUrge={() => showToast('请选择要催办的审批')}
      />
      <h4 style={{ fontSize: 14, fontWeight: 600, margin: '16px 0 8px', color: 'var(--text-primary)' }}>组织架构浏览</h4>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <button onClick={() => showToast('新增组织')} style={{ padding: '6px 16px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--primary-color)', color: '#fff', fontSize: 12, cursor: 'pointer' }}>新增</button>
        <PageToolbar
          showApproval={false} showImport showExport showFilter
          onImport={(file: File) => showToast('已选择文件: ' + file.name)}
          onExport={handleExportCSV}
          onFilter={() => showToast('筛选功能')}
        />
      </div>
      <div role="tablist" style={{ display: 'flex', gap: 0, marginBottom: 16, background: 'var(--white)', borderRadius: 6, border: '1px solid var(--border-color)' }}>
        {['组织架构图', '组织单元', '人员编制', '岗位图谱', '汇报关系', '兼岗信息', '数据导出', '组织搜索'].map((t, i) => (
          <button key={t} role="tab" aria-selected={activeTab === i} onClick={() => setActiveTab(i)} style={{
            padding: '8px 18px', border: 'none', background: activeTab === i ? 'var(--primary-color)' : 'transparent',
            color: activeTab === i ? 'var(--white)' : 'var(--text-secondary)', fontSize: 12,
            fontWeight: activeTab === i ? 600 : 400, cursor: 'pointer', borderRadius: activeTab === i ? '4px' : '0',
          }}>{t}</button>
        ))}
      </div>

      {/* Toolbar */}
      <div style={{
        background: 'var(--white)', borderRadius: 6, padding: '12px 16px',
        marginBottom: 12, display: 'flex', gap: 8, alignItems: 'center',
        flexWrap: 'wrap', border: '1px solid var(--border-color)',
      }}>
        <button onClick={() => setLayout(l => l === 'vertical' ? 'horizontal' : 'vertical')}
          style={toolbarBtnStyle}>
          {layout === 'vertical' ? '\u{2194} 横向布局' : '\u{2195} 纵向布局'}
        </button>
        <button onClick={expandAll} style={toolbarBtnStyle} title="展开全部节点">
          {'\u{25B6}'} 展开全部
        </button>
        <button onClick={collapseAll} style={toolbarBtnStyle} title="收起全部节点">
          {'\u{25BC}'} 收起全部
        </button>
        <span style={{ margin: '0 4px', width: 1, height: 20, background: 'var(--border-color)' }} />
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <input
            placeholder="搜索部门名称或编码"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{
              border: '1px solid var(--border-color)', borderRadius: 4,
              padding: '5px 28px 5px 10px', fontSize: 12, width: 200,
              outline: 'none',
            }}
          />
          {hasSearch && (
            <button
              onClick={clearSearch}
              style={{
                position: 'absolute', right: 4, background: 'none', border: 'none',
                cursor: 'pointer', fontSize: 14, color: 'var(--text-muted)',
                padding: 0, width: 20, height: 20, display: 'flex',
                alignItems: 'center', justifyContent: 'center',
              }}
              title="清除搜索"
            >
              {'✕'}
            </button>
          )}
        </div>
        <div style={{ flex: 1 }} />
        <button onClick={() => setZoom(z => Math.max(0.3, z - 0.1))} style={toolbarBtnStyle}>-</button>
        <span style={{ fontSize: 12, color: 'var(--text-secondary)', minWidth: 40, textAlign: 'center' }}>
          {Math.round(zoom * 100)}%
        </span>
        <button onClick={() => setZoom(z => Math.min(2, z + 0.1))} style={toolbarBtnStyle}>+</button>
        <button onClick={() => setZoom(1)} style={toolbarBtnStyle} title="重置缩放">重置</button>
      </div>

      {/* Summary */}
      <h3 style={{ fontSize: 14, fontWeight: 600, margin: '0 0 8px', color: 'var(--text-primary)' }}>组织结构概览</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 8px', color: 'var(--text-primary)' }}>架构统计概览</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 8px', color: 'var(--text-primary)' }}>组织关系图谱</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 8px', color: 'var(--text-primary)' }}>部门层级分析</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 8px', color: 'var(--text-primary)' }}>关键岗位标识</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 8px', color: 'var(--text-primary)' }}>组织架构导出</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 8px', color: 'var(--text-primary)' }}>组织架构搜索</h3>

      <div style={{
        background: 'var(--white)', borderRadius: 6, padding: '10px 16px',
        marginBottom: 12, display: 'flex', gap: 24, fontSize: 12,
        color: 'var(--text-secondary)', border: '1px solid var(--border-color)',
        flexWrap: 'wrap',
      }}>
        <span>组织数: <b style={{ color: 'var(--text-primary)' }}>{totalNodes}</b></span>
        <span>最大层级: <b style={{ color: 'var(--text-primary)' }}>{maxDepth}</b></span>
        <span>总人数: <b style={{ color: 'var(--text-primary)' }}>{totalEmployees}</b></span>
        <span>布局: <b style={{ color: 'var(--text-primary)' }}>{layout === 'vertical' ? '纵向' : '横向'}</b></span>
        {hasSearch && (
          <span>搜索结果: <b style={{ color: 'var(--primary-color, #3370ff)' }}>{filteredNodeCount} 个部门</b></span>
        )}
        {totalCollapsed > 0 && (
          <span>已收起: <b style={{ color: '#f7ba1e' }}>{totalCollapsed} 个节点</b></span>
        )}
      </div>

      {/* Org Unit Summary Table */}
      <h4 style={{ fontSize: 13, fontWeight: 500, margin: '0 0 8px', color: 'var(--text-primary)' }}>组织单元明细</h4>
      <div style={{ background: 'var(--white)', borderRadius: 6, border: '1px solid var(--border-color)', marginBottom: 12, overflow: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
              <th style={thChartStyle}>名称</th>
              <th style={thChartStyle}>编码</th>
              <th style={thChartStyle}>类型</th>
              <th style={thChartStyle}>负责人</th>
              <th style={thChartStyle}>人数</th>
              <th style={thChartStyle}>上级组织</th><th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>层级</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>下属人数</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>在岗状态</th>
            </tr></thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)' }}>加载中...</td></tr>
            ) : orgUnits.length === 0 ? (
              <tr><td colSpan={6} style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)' }}>暂无组织数据</td></tr>
            ) : (
              orgUnits.slice(0, 8).map(u => (
                <tr key={u.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                  <td style={tdChartStyle}>{u.name}</td>
                  <td style={tdChartStyle}>{u.code || '-'}</td>
                  <td style={tdChartStyle}>{u.type || '部门'}</td>
                  <td style={tdChartStyle}>{u.managerName || '-'}</td>
                  <td style={tdChartStyle}>{u.employeeCount ?? 0}</td>
                  <td style={tdChartStyle}>{u.parentName || '--'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Chart Area with optional Employee Panel */}
      <div style={{
        display: 'flex', gap: selectedNode ? 16 : 0,
        alignItems: 'flex-start',
      }}>
        {/* Tree Chart */}
        <div style={{
          flex: 1,
          background: 'var(--white)', borderRadius: 6, padding: 24,
          border: '1px solid var(--border-color)',
          overflow: 'auto', minHeight: 400,
          display: 'flex',
          justifyContent: hasSearch && filteredTree.length <= 3 ? 'flex-start' : 'center',
        }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 80, color: 'var(--text-muted)', fontSize: 13, width: '100%' }}>
              <div style={{ fontSize: 32, marginBottom: 12 }}>{'⏳'}</div>
              <div>加载组织架构数据...</div>
            </div>
          ) : error ? (
            <div style={{ textAlign: 'center', padding: 80, color: 'var(--danger)', fontSize: 13, width: '100%' }}>
              <div style={{ fontSize: 32, marginBottom: 12 }}>{'⚠'}</div>
              <div>{error}</div>
            </div>
          ) : tree.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 80, color: 'var(--text-muted)', fontSize: 13, width: '100%' }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>{'\u{1F3E2}'}</div>
              <div>暂无组织架构数据</div>
            </div>
          ) : filteredTree.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 80, color: 'var(--text-muted)', fontSize: 13, width: '100%' }}>
              <div style={{ fontSize: 32, marginBottom: 12 }}>{'\u{1F50D}'}</div>
              <div>未找到匹配 "{searchQuery}" 的组织</div>
            </div>
          ) : (
            <div style={{
              transform: `scale(${zoom})`,
              transformOrigin: 'top center',
              transition: 'transform 0.15s',
              display: 'flex',
              flexDirection: layout === 'vertical' ? 'column' : 'row',
              alignItems: layout === 'vertical' ? 'center' : 'flex-start',
              justifyContent: 'center',
              gap: 0,
              minWidth: 'max-content',
            }}>
              {filteredTree.map(node => (
                <OrgChartNode
                  key={node.id}
                  node={node}
                  collapsedIds={collapsedIds}
                  onToggle={toggleCollapse}
                  onSelect={selectNode}
                  selectedId={selectedNode?.id ?? null}
                  searchQuery={searchQuery}
                  layout={layout}
                />
              ))}
            </div>
          )}
        </div>

        {/* Employee Side Panel */}
        {selectedNode && (
          <EmployeeSidePanel
            node={selectedNode}
            employees={departmentEmployees}
            loading={employeesLoading}
            onClose={() => setSelectedNode(null)}
          />
        )}
      </div>
    
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border-color)' }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>刷新</button>
          <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>打印</button>
        </div>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共 {orgUnits.length} 条记录</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button style={{ padding: '6px 16px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--primary-color)', color: '#fff', fontSize: 12, cursor: 'pointer' }}>确认</button>
          <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>取消</button>
        </div>
      </div>
    </div>
  );
}

const toolbarBtnStyle: React.CSSProperties = {
  padding: '5px 12px', border: '1px solid var(--border-color)', borderRadius: 4,
  background: 'var(--white)', color: 'var(--text-secondary)', cursor: 'pointer',
  fontSize: 12,
};
const thChartStyle: React.CSSProperties = { padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12 };
const tdChartStyle: React.CSSProperties = { padding: '8px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' };
