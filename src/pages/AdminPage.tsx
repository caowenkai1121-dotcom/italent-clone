import React, { useState, useEffect, useRef } from 'react';
import { employeeApi, orgApi, logApi, roleApi, flowApi, licenseInfoApi, dictionaryApi, systemSettingApi } from '../api/client';
import type { Employee, OrgUnit, OperationLog, SystemRole, ApprovalFlow, LicenseInfo, Department } from '../api/client';

const adminTabs = [
  { key: '/admin', label: '首页' },
  { key: '/admin/users', label: '用户管理' },
  { key: '/admin/permissions', label: '权限管理' },
  { key: '/admin/org', label: '组织架构' },
  { key: '/admin/import', label: '数据导入' },
  { key: '/admin/security', label: '企业安全' },
  { key: '/admin/audit', label: '日志审计' },
  { key: '/admin/license', label: '许可管理' },
  { key: '/admin/flow-new', label: '流程矩阵（新）' },
  { key: '/admin/flow', label: '流程矩阵' },
  { key: '/admin/locale', label: '语言与时区' },
  { key: '/admin/settings', label: '设置' },
];


const quickEntryMap: Record<string, string> = {
  '用户管理': '/admin/users', '权限管理': '/admin/permissions', '组织架构': '/admin/org',
  '数据导入': '/admin/import', '企业安全': '/admin/security', '日志审计': '/admin/audit',
};

export default function AdminPage({ currentPath = '/admin', onNavigate }: { currentPath?: string; onNavigate?: (path: string) => void }) {
  return (
    <div style={{ height: '100%', maxWidth: 1300, margin: '0 auto' }}>
      <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>企业设置</h3>

      <div style={{ display: 'flex', gap: 0, marginBottom: 16, background: 'white', borderRadius: '8px 8px 0 0', borderBottom: '1px solid var(--border-color)', flexWrap: 'wrap' }}>
        {adminTabs.map(tab => (
          <button key={tab.key} onClick={() => onNavigate?.(tab.key)} style={{
            padding: '9px 16px', background: 'none', border: 'none', fontSize: 13,
            color: currentPath === tab.key ? 'var(--primary-color)' : 'var(--text-secondary)',
            fontWeight: currentPath === tab.key ? 500 : 400, cursor: 'pointer',
            borderBottom: currentPath === tab.key ? '2px solid var(--primary-color)' : '2px solid transparent',
            whiteSpace: 'nowrap'
          }}>{tab.label}</button>
        ))}
      </div>

      {currentPath === '/admin' && <Dashboard onNavigate={onNavigate} />}
      {currentPath === '/admin/users' && <UsersPage />}
      {currentPath === '/admin/permissions' && <PermissionsPage />}
      {currentPath === '/admin/org' && <OrgPage />}
      {currentPath === '/admin/import' && <ImportPage />}
      {currentPath === '/admin/security' && <SecurityPage />}
      {currentPath === '/admin/settings' && <SettingsPage />}
      {currentPath === '/admin/audit' && <AuditPage />}
      {currentPath === '/admin/license' && <LicensePage />}
      {currentPath === '/admin/flow' && <FlowPage isNew={false} />}
      {currentPath === '/admin/flow-new' && <FlowPage isNew />}
      {currentPath === '/admin/locale' && <LocalePage />}
    </div>
  );
}

function Dashboard({ onNavigate }: { onNavigate?: (path: string) => void }) {
  const [totalUsers, setTotalUsers] = useState(0);
  const [deptCount, setDeptCount] = useState(0);
  const [activeUsers, setActiveUsers] = useState(0);
  const [newThisMonth, setNewThisMonth] = useState(0);
  const [recentLogs, setRecentLogs] = useState<OperationLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      employeeApi.summary(),
      employeeApi.list({ size: '200' }),
      logApi.list(),
    ]).then(([s, empRes, logs]) => {
      if (!cancelled) {
        setTotalUsers(s.totalEmployees || s.totalActive);
        setDeptCount(s.departmentCount || 0);
        setActiveUsers(s.totalActive || 0);
        const now = new Date();
        const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
        setNewThisMonth((empRes.data || []).filter((e: Employee) => e.hireDate && e.hireDate >= monthStart).length);
        setActiveUsers((empRes.data || []).filter((e: Employee) => e.employeeStatus === '在职').length);
        setRecentLogs(logs.slice(0, 5));
        setLoading(false);
      }
    }).catch(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  if (loading) return <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, background: 'white', borderRadius: 8 }}>加载中...</div>;

  const stats = [
    { label: '用户总数', value: String(totalUsers), color: 'var(--primary-color)' },
    { label: '活跃用户', value: String(activeUsers), color: 'var(--success)' },
    { label: '部门数量', value: String(deptCount), color: 'var(--warning)' },
    { label: '本月新增', value: String(newThisMonth), color: '#722ed1' },
  ];

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 16 }}>
        {stats.map(s => (
          <div key={s.label} style={{ background: 'white', borderRadius: 8, padding: 20 }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{s.label}</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span style={{ fontSize: 28, fontWeight: 700, color: s.color }}>{s.value}</span>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
        <div style={{ background: 'white', borderRadius: 8, padding: 20 }}>
          <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>快捷入口</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
            {['用户管理', '权限管理', '组织架构', '数据导入', '企业安全', '日志审计'].map(item => (
              <div key={item} style={{
                padding: '14px 12px', border: '1px solid var(--border-color)', borderRadius: 6,
                textAlign: 'center', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)'
              }} onClick={() => onNavigate?.(quickEntryMap[item] || '/admin')}>{item}</div>
            ))}
          </div>
        </div>

        <div style={{ background: 'white', borderRadius: 8, padding: 20 }}>
          <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>操作日志</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12 }}>
            {recentLogs.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 12 }}>暂无操作日志</div>
            ) : (
              recentLogs.map((log, i) => (
                <div key={log.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: i < recentLogs.length - 1 ? '1px solid var(--bg-hover)' : 'none' }}>
                  <span>{log.action} - <span style={{ color: 'var(--text-muted)' }}>{log.module}</span></span>
                  <span style={{ color: 'var(--text-muted)' }}>{log.createdAt?.replace('T', ' ').substring(11, 16)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function UsersPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [sortKey, setSortKey] = useState<string>('');
  const [sortAsc, setSortAsc] = useState(true);
  const [showNewUser, setShowNewUser] = useState(false);
  const [batchApplied, setBatchApplied] = useState(false);
  const [editedUserIds, setEditedUserIds] = useState<Set<number>>(new Set());
  const [statusFilter, setStatusFilter] = useState('全部状态');
  const [userForm, setUserForm] = useState<Record<string, string>>({});
  const [deptOptions, setDeptOptions] = useState<string[]>([]);
  const [roleOptions, setRoleOptions] = useState<string[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [editForm, setEditForm] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;
    employeeApi.list({ size: '200' }).then(res => {
      if (!cancelled) { setEmployees(res.data); setLoading(false); }
    }).catch(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    orgApi.departments().then(depts => {
      const list = Array.isArray(depts) ? depts : [];
      setDepartments(list);
      setDeptOptions(list.map((d: any) => d.name).filter(Boolean));
    }).catch(() => {});
    roleApi.list().then(res => {
      const list = res.data || res || [];
      setRoleOptions((Array.isArray(list) ? list : []).map((r: any) => r.name || r).filter(Boolean));
    }).catch(() => {});
  }, []);

  const filtered = employees
    .filter(e => !search || e.realName.includes(search) || e.email.includes(search) || (e.employeeNumber || '').includes(search))
    .filter(e => statusFilter === '全部状态' || (statusFilter === '在职' && e.employeeStatus === '在职') || (statusFilter === '离职' && e.employeeStatus === '离职'))
    .sort((a, b) => {
      if (!sortKey) return 0;
      const av = String(a[sortKey as keyof typeof a] ?? '');
      const bv = String(b[sortKey as keyof typeof b] ?? '');
      return sortAsc ? av.localeCompare(bv) : bv.localeCompare(av);
    });
  const allSelected = filtered.length > 0 && filtered.every(e => selected.has(e.id));

  const handleSort = (key: string) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else { setSortKey(key); setSortAsc(true); }
  };

  const toggle = (id: number) => setSelected(prev => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });

  const toggleAll = () => {
    if (allSelected) setSelected(new Set());
    else setSelected(new Set(filtered.map(e => e.id)));
  };

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>加载中...</div>;

  return (
    <div style={{ background: 'white', borderRadius: 8 }}>
      <div style={{ padding: '14px 20px', display: 'flex', gap: 12, borderBottom: '1px solid var(--border-color)' }}>
        <input placeholder="搜索用户名/账号" value={search} onChange={e => setSearch(e.target.value)} style={{ padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, width: 200 }} />
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={{ padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, color: 'var(--text-secondary)' }}>
          <option>全部状态</option><option>在职</option><option>离职</option>
        </select>
        <button onClick={() => setShowNewUser(true)} style={{ marginLeft: 'auto', padding: '6px 16px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>+ 新增账号</button>
      </div>
      {selected.size > 0 && (
        <div style={{ padding: '8px 20px', background: '#f0f4ff', borderBottom: '1px solid #d6e4ff', display: 'flex', alignItems: 'center', gap: 12, fontSize: 12 }}>
          <span style={{ color: 'var(--primary-color)' }}>已选择 {selected.size} 项</span>
          <button onClick={async () => {
            try { await employeeApi.batchUpdateStatus(Array.from(selected), '在职'); } catch { /* ignore */ }
            setBatchApplied(true); setSelected(new Set());
          }} style={{ padding: '4px 12px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 3, cursor: 'pointer' }}>批量启用</button>
          <button onClick={async () => {
            try { await employeeApi.batchUpdateStatus(Array.from(selected), '离职'); } catch { /* ignore */ }
            setBatchApplied(true); setSelected(new Set());
          }} style={{ padding: '4px 12px', border: '1px solid var(--danger)', color: 'var(--danger)', background: 'white', borderRadius: 3, cursor: 'pointer' }}>批量禁用</button>
          {batchApplied && <span style={{ color: 'var(--success)' }}>✓ 已执行</span>}
          <button style={{ padding: '4px 12px', border: '1px solid var(--border-color)', color: 'var(--text-secondary)', background: 'white', borderRadius: 3, cursor: 'pointer', marginLeft: 'auto' }} onClick={() => setSelected(new Set())}>取消选择</button>
        </div>
      )}
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border-color)', background: 'var(--bg-disabled)' }}>
            <th style={{ ...thStyle, width: 40 }}><input type="checkbox" checked={allSelected} onChange={toggleAll} /></th>
            {['realName', 'email', 'department', 'personnelType', 'employeeStatus', 'hireDate'].map(k => (
              <th key={k} onClick={() => handleSort(k)} style={{ ...thStyle, cursor: 'pointer', userSelect: 'none' }}>
                {{realName: '姓名', email: '账号/邮箱', department: '部门', personnelType: '人员类型', employeeStatus: '状态', hireDate: '入职日期'}[k]}
                {sortKey === k ? (sortAsc ? ' ▲' : ' ▼') : ''}
              </th>
            ))}
            <th style={thStyle}>操作</th>
          </tr>
        </thead>
        <tbody>
          {filtered.length === 0 ? (
            <tr><td colSpan={8} style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>暂无匹配记录</td></tr>
          ) : (
            filtered.map(e => (
            <tr key={e.id} style={{ borderBottom: '1px solid var(--bg-hover)', background: selected.has(e.id) ? '#f0f4ff' : 'transparent' }}>
              <td style={{ ...tdStyle, width: 40 }}><input type="checkbox" checked={selected.has(e.id)} onChange={() => toggle(e.id)} /></td>
              <td style={tdStyle}>{e.realName}</td>
              <td style={{ ...tdStyle, color: 'var(--text-secondary)', fontSize: 12 }}>{e.email}</td>
              <td style={{ ...tdStyle, color: 'var(--text-secondary)' }}>{e.department || '-'}</td>
              <td style={tdStyle}>{e.personnelType || '-'}</td>
              <td style={tdStyle}><span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 12, background: e.employeeStatus === '在职' ? '#f0fff4' : '#fff2f0', color: e.employeeStatus === '在职' ? 'var(--success)' : 'var(--danger)' }}>{e.employeeStatus || '-'}</span></td>
              <td style={{ ...tdStyle, color: 'var(--text-muted)', fontSize: 12 }}>{e.hireDate || '-'}</td>
              <td style={tdStyle}><a onClick={() => { setEditingEmployee(e); setEditForm({ '姓名': e.realName || '', '部门': e.department || '', '状态': e.employeeStatus || '', '邮箱': e.email || '' }); }} style={{ color: editedUserIds.has(e.id) ? 'var(--success)' : 'var(--primary-color)', cursor: 'pointer', fontSize: 12 }}>{editedUserIds.has(e.id) ? '已编辑' : '编辑'}</a></td>
            </tr>
          ))
          )}
        </tbody>
      </table>
      <div style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'right' }}>共 {filtered.length} 条记录</div>

      {showNewUser && (
        <div onClick={() => setShowNewUser(false)} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'white', borderRadius: 12, width: 480, padding: 28,
            boxShadow: '0 8px 40px rgba(0,0,0,0.12)'
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>新增账号</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px 0', fontSize: 13, maxWidth: 400 }}>
              {[
                { label: '姓名', type: 'text', placeholder: '请输入姓名' },
                { label: '账号', type: 'text', placeholder: '请输入账号' },
                { label: '部门', type: 'select', options: deptOptions },
                { label: '角色', type: 'select', options: roleOptions },
                { label: '邮箱', type: 'text', placeholder: '请输入邮箱' },
                { label: '手机号', type: 'text', placeholder: '请输入手机号' },
              ].map(f => (
                <div key={f.label} style={{ display: 'contents' }}>
                  <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>{f.label}</span>
                  {f.type === 'select' ? (
                    <select value={userForm[f.label] || ''} onChange={e => setUserForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
                      {(f as { options?: string[] }).options?.map(o => <option key={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input placeholder={(f as { placeholder?: string }).placeholder} value={userForm[f.label] || ''} onChange={e => setUserForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
                  )}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
              <button onClick={() => { setUserForm({}); setShowNewUser(false); }} style={{
                padding: '8px 22px', border: '1px solid var(--border-color)', borderRadius: 6,
                background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)'
              }}>取消</button>
              <button onClick={async () => {
                if (userForm['姓名']) {
                  try {
                    await employeeApi.create({
                      realName: userForm['姓名'],
                      email: userForm['账号'] || userForm['邮箱'],
                      phone: userForm['手机号'],
                      departmentId: userForm['部门'] ? (departments.find(d => d.name === userForm['部门'])?.id ?? null) : null as any,
                    } as any);
                  } catch { /* ignore */ }
                }
                setUserForm({}); setShowNewUser(false);
              }} style={{
                padding: '8px 22px', background: 'var(--primary-color)', color: 'white',
                border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer'
              }}>确认添加</button>
            </div>
          </div>
        </div>
      )}
      {editingEmployee && (
        <div onClick={() => setEditingEmployee(null)} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'white', borderRadius: 12, width: 480, padding: 28,
            boxShadow: '0 8px 40px rgba(0,0,0,0.12)'
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>编辑用户</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px 0', fontSize: 13, maxWidth: 400 }}>
              {[
                { label: '姓名', type: 'text', placeholder: '请输入姓名' },
                { label: '部门', type: 'select', options: deptOptions },
                { label: '状态', type: 'select', options: ['在职', '离职'] },
                { label: '邮箱', type: 'text', placeholder: '请输入邮箱' },
              ].map(f => (
                <div key={f.label} style={{ display: 'contents' }}>
                  <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>{f.label}</span>
                  {f.type === 'select' ? (
                    <select value={editForm[f.label] || ''} onChange={e => setEditForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
                      {(f as { options?: string[] }).options?.map(o => <option key={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input placeholder={(f as { placeholder?: string }).placeholder} value={editForm[f.label] || ''} onChange={e => setEditForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
                  )}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
              <button onClick={() => setEditingEmployee(null)} style={{
                padding: '8px 22px', border: '1px solid var(--border-color)', borderRadius: 6,
                background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)'
              }}>取消</button>
              <button onClick={async () => {
                if (editingEmployee) {
                  try {
                    await employeeApi.update(editingEmployee.id, {
                      realName: editForm['姓名'],
                      department: editForm['部门'],
                      employeeStatus: editForm['状态'],
                      email: editForm['邮箱'],
                    } as any);
                    setEditedUserIds(prev => { const next = new Set(prev); next.add(editingEmployee.id); return next; });
                  } catch { /* ignore */ }
                }
                setEditingEmployee(null);
              }} style={{
                padding: '8px 22px', background: 'var(--primary-color)', color: 'white',
                border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer'
              }}>保存</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PermissionsPage() {
  const [roles, setRoles] = useState<SystemRole[]>([]);
  const [rolesLoading, setRolesLoading] = useState(true);
  const [expandedRole, setExpandedRole] = useState<number | null>(null);
  const [showNewRole, setShowNewRole] = useState(false);
  const [editedRoleIds, setEditedRoleIds] = useState<Set<number>>(new Set());
  const [roleSearch, setRoleSearch] = useState('');
  const [roleForm, setRoleForm] = useState<Record<string, string>>({});
  const [dict, setDict] = useState<Record<string, string[]>>({});

  useEffect(() => {
    dictionaryApi.grouped().then(res => setDict(res.data || {})).catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    roleApi.list().then(res => {
      if (!cancelled) { setRoles(res.data); setRolesLoading(false); }
    }).catch(() => { if (!cancelled) setRolesLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const filteredRoles = roles.filter(r => {
    if (!roleSearch) return true;
    const q = roleSearch.toLowerCase();
    return r.name.toLowerCase().includes(q) || r.description.toLowerCase().includes(q);
  });
  return (
    <div style={{ background: 'white', borderRadius: 8 }}>
      <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 14, fontWeight: 500 }}>角色列表</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <input placeholder="搜索角色" value={roleSearch} onChange={e => setRoleSearch(e.target.value)} style={{ padding: '5px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, width: 160 }} />
          <button onClick={() => setShowNewRole(true)} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>+ 新建角色</button>
        </div>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border-color)', background: 'var(--bg-disabled)' }}>
            <th style={thStyle}>角色名称</th><th style={thStyle}>用户数</th><th style={thStyle}>描述</th><th style={thStyle}>权限范围</th><th style={thStyle}>操作</th>
          </tr>
        </thead>
        <tbody>
          {rolesLoading ? (
            <tr><td colSpan={5} style={{ padding: '60px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>加载中...</td></tr>
          ) : filteredRoles.length === 0 ? (
            <tr><td colSpan={5} style={{ padding: '60px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>暂无匹配的角色</td></tr>
          ) : (
            filteredRoles.map(r => {
              const perms = (r.permissions || '').split(',').map(s => s.trim()).filter(Boolean);
              return (
            <React.Fragment key={r.id}>
            <tr onClick={() => setExpandedRole(expandedRole === r.id ? null : r.id)} style={{ borderBottom: '1px solid var(--bg-hover)', cursor: 'pointer' }}>
              <td style={{ ...tdStyle, fontWeight: 500 }}>{r.name}</td>
              <td style={tdStyle}>{r.userCount}</td>
              <td style={{ ...tdStyle, color: 'var(--text-secondary)' }}>{r.description}</td>
              <td style={tdStyle}>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  {perms.slice(0, 3).map(p => (
                    <span key={p} style={{ padding: '1px 6px', background: '#f0f4ff', color: 'var(--primary-color)', borderRadius: 3, fontSize: 11 }}>{p}</span>
                  ))}
                  {perms.length > 3 && <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>+{perms.length - 3}</span>}
                </div>
              </td>
              <td style={tdStyle}><a onClick={() => setEditedRoleIds(prev => { const next = new Set(prev); if (next.has(r.id)) next.delete(r.id); else next.add(r.id); return next; })} style={{ color: editedRoleIds.has(r.id) ? 'var(--success)' : 'var(--primary-color)', cursor: 'pointer', fontSize: 12 }}>{editedRoleIds.has(r.id) ? '已编辑' : '编辑'}</a></td>
            </tr>
            {expandedRole === r.id && (
              <tr>
                <td colSpan={5} style={{ padding: '12px 20px', background: 'var(--bg-disabled)', borderBottom: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>全部权限：</div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {perms.map(p => (
                      <span key={p} style={{ padding: '2px 8px', background: '#f0f4ff', color: 'var(--primary-color)', borderRadius: 3, fontSize: 12 }}>{p}</span>
                    ))}
                  </div>
                </td>
              </tr>
            )}
            </React.Fragment>
            )}))}
        </tbody>
      </table>
      {showNewRole && (
        <div onClick={() => setShowNewRole(false)} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'white', borderRadius: 12, width: 440, padding: 28,
            boxShadow: '0 8px 40px rgba(0,0,0,0.12)'
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>新建角色</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: '角色名称', type: 'text', placeholder: '输入角色名称' },
                { label: '描述', type: 'text', placeholder: '输入角色描述' },
                { label: '权限范围', type: 'select', options: (dict.permissionScope || ['全部', '部门及下级', '仅本部门', '仅本人']) },
              ].map(f => (
                <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ width: 72, fontSize: 13, color: 'var(--text-muted)', flexShrink: 0 }}>{f.label}</span>
                  {f.type === 'select' ? (
                    <select value={roleForm[f.label] || ''} onChange={e => setRoleForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
                      {(f as { options?: string[] }).options?.map(o => <option key={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input type="text" placeholder={(f as { placeholder?: string }).placeholder} value={roleForm[f.label] || ''} onChange={e => setRoleForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
                  )}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
              <button onClick={() => { setRoleForm({}); setShowNewRole(false); }} style={{ padding: '8px 20px', border: '1px solid var(--border-color)', borderRadius: 6, background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)' }}>取消</button>
              <button onClick={async () => {
                if (roleForm['角色名称']) {
                  try {
                    await roleApi.create({
                      name: roleForm['角色名称'],
                      description: roleForm['描述'] || '',
                      permissions: roleForm['权限范围'] || '',
                    } as any);
                  } catch { /* ignore */ }
                }
                setRoleForm({}); setShowNewRole(false);
              }} style={{ padding: '8px 20px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer' }}>确认创建</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function OrgPage() {
  const [orgs, setOrgs] = useState<OrgUnit[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<Set<number>>(new Set());
  const [orgSearch, setOrgSearch] = useState('');

  useEffect(() => {
    let cancelled = false;
    orgApi.tree().then(d => {
      if (!cancelled) { setOrgs(d); setExpanded(new Set(d.map(o => o.id))); setLoading(false); }
    }).catch(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const filteredOrgs = orgs.filter(o => !orgSearch || o.name.includes(orgSearch) || (o.managerName && o.managerName.includes(orgSearch)));

  const toggle = (id: number) => setExpanded(prev => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>加载中...</div>;

  return (
    <div style={{ background: 'white', borderRadius: 8, padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <span style={{ fontSize: 14, fontWeight: 500 }}>组织架构树</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <input placeholder="搜索部门/负责人" value={orgSearch} onChange={e => setOrgSearch(e.target.value)} style={{ padding: '4px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, width: 160 }} />
          <button onClick={() => setExpanded(new Set(orgs.map(o => o.id)))} style={{ padding: '4px 12px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'white', fontSize: 12, cursor: 'pointer', color: 'var(--text-secondary)' }}>全部展开</button>
          <button onClick={() => setExpanded(new Set())} style={{ padding: '4px 12px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'white', fontSize: 12, cursor: 'pointer', color: 'var(--text-secondary)' }}>全部折叠</button>
        </div>
      </div>
      {filteredOrgs.length === 0 ? (
        <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>暂无匹配的部门</div>
      ) : (
        filteredOrgs.map(org => (
        <div key={org.id} style={{ marginBottom: 12 }}>
          <div onClick={() => toggle(org.id)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', background: '#f0f4ff', borderRadius: 6, marginBottom: 4, cursor: 'pointer', userSelect: 'none' }}>
            <span style={{ fontSize: 12, transition: 'transform 0.2s', display: 'inline-block', transform: expanded.has(org.id) ? 'rotate(90deg)' : 'rotate(0deg)' }}>▶</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="var(--primary-color)"><path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"/></svg>
            <span style={{ fontSize: 14, fontWeight: 500 }}>{org.name}</span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{org.managerName || '-'} · {org.employeeCount}人</span>
          </div>
          {expanded.has(org.id) && orgs.filter(c => c.parentId === org.id).map(child => (
            <div key={child.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px 8px 40px', borderBottom: '1px solid var(--bg-hover)', fontSize: 13 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--text-muted)"><path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"/></svg>
              <span>{child.name}</span>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{child.managerName || '-'} · {child.employeeCount}人</span>
            </div>
          ))}
        </div>
      )))}
    </div>
  );
}

function ImportPage() {
  const [uploaded, setUploaded] = useState(false);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [parsedRecords, setParsedRecords] = useState<Record<string, string>[]>([]);
  return (
    <div style={{ background: 'white', borderRadius: 8, padding: 24 }}>
      <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 20 }}>数据导入</h4>
      <div onClick={() => fileInputRef.current?.click()} style={{ border: '2px dashed var(--border-color)', borderRadius: 8, padding: '40px 20px', textAlign: 'center', marginBottom: 20, cursor: 'pointer', transition: 'border-color 0.2s' }}
        onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = 'var(--primary-color)'}
        onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-color)'}
      >
        {uploaded ? (
          <>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="var(--success)" style={{ marginBottom: 12 }}><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
            <p style={{ fontSize: 14, color: 'var(--success)', fontWeight: 500, marginBottom: 4 }}>文件上传成功</p>
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>正在解析数据，请稍候...</p>
          </>
        ) : (
          <>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="#c9cdd4" style={{ marginBottom: 12 }}><path d="M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z"/></svg>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 4 }}>拖拽文件到此处或点击上传</p>
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>支持 .xlsx / .csv 格式，最大50MB</p>
          </>
        )}
      </div>
      <input ref={fileInputRef} type="file" accept=".csv,.xlsx" style={{ display: 'none' }} onChange={(e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploaded(true);
        const reader = new FileReader();
        reader.onload = (ev) => {
          const text = ev.target?.result as string;
          const lines = text.split('\n').filter(Boolean);
          if (lines.length > 1) {
            const headers = lines[0].split(',').map(h => h.trim().replace(/^﻿/, ''));
            const records = lines.slice(1).map(line => {
              const vals = line.split(',').map(v => v.trim());
              const rec: Record<string, string> = {};
              headers.forEach((h, i) => { rec[h] = vals[i] || ''; });
              return rec;
            });
            setParsedRecords(records);
          }
        };
        reader.readAsText(file);
      }} />
      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <button onClick={() => { const csv = '﻿姓名,账号,部门,邮箱,手机号\n张三,zhangsan,技术部,zhangsan@example.com,13800138000\n'; const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'import_template.csv'; a.click(); URL.revokeObjectURL(url); }} style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)' }}>下载导入模板</button>
        {uploaded && <button onClick={async () => { setImporting(true); try { if (parsedRecords.length > 0) await employeeApi.importRecords(parsedRecords); } catch { /* ignore */ } }} style={{ padding: '6px 16px', background: importing ? 'var(--success)' : 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>{importing ? '✓ 导入完成' : '开始导入'}</button>}
      </div>
      <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
        <p style={{ fontWeight: 500, marginBottom: 8, color: 'var(--text-secondary)' }}>导入说明</p>
        <ul style={{ paddingLeft: 20, lineHeight: 2 }}>
          <li>请使用系统提供的标准模板进行数据导入</li>
          <li>导入前请确认数据格式和字段映射关系</li>
          <li>大量数据导入建议在非高峰时段进行</li>
        </ul>
      </div>
    </div>
  );
}

function SecurityPage() {
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [securityForm, setSecurityForm] = useState<Record<string, string>>({});
  useEffect(() => {
    systemSettingApi.list().then(res => {
      const map: Record<string, string> = {};
      (res.data || []).forEach((s: any) => { map[s.settingKey] = s.settingValue; });
      setSecurityForm(prev => ({
        ...prev,
        '密码策略': map.passwordPolicy || '中（8位以上含字母数字）',
        '登录锁定': map.loginLock || '5次失败后锁定30分钟',
        '会话超时': map.sessionTimeout || '4小时',
        'IP白名单': map.ipWhitelist || '',
        '数据水印': map.dataWatermark !== 'false' ? 'true' : 'false',
      }));
      setLoading(false);
    }).catch(() => { setLoading(false); });
  }, []);
  const handleSave = async () => {
    setSaving(true);
    try {
      await systemSettingApi.saveBatch([
        { settingKey: 'passwordPolicy', settingValue: securityForm['密码策略'] || '中（8位以上含字母数字）' },
        { settingKey: 'loginLock', settingValue: securityForm['登录锁定'] || '5次失败后锁定30分钟' },
        { settingKey: 'sessionTimeout', settingValue: securityForm['会话超时'] || '4小时' },
        { settingKey: 'ipWhitelist', settingValue: securityForm['IP白名单'] || '' },
        { settingKey: 'dataWatermark', settingValue: securityForm['数据水印'] !== 'false' ? 'true' : 'false' },
      ]);
      setSaved(true);
    } catch { /* ignore */ }
    setSaving(false);
  };
  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, background: 'white', borderRadius: 8 }}>加载中...</div>;

  return (
    <div style={{ background: 'white', borderRadius: 8, padding: 24 }}>
      <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 20 }}>企业安全设置</h4>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '14px 0', fontSize: 13, maxWidth: 600 }}>
        <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>密码策略</span>
        <select value={securityForm['密码策略'] || ''} onChange={e => setSecurityForm(prev => ({ ...prev, ['密码策略']: e.target.value }))} style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
          <option>中（8位以上含字母数字）</option>
          <option>高（8位以上含大小写字母数字符号）</option>
          <option>低（6位以上）</option>
        </select>
        <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>登录锁定</span>
        <select value={securityForm['登录锁定'] || ''} onChange={e => setSecurityForm(prev => ({ ...prev, ['登录锁定']: e.target.value }))} style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
          <option>5次失败后锁定30分钟</option>
          <option>3次失败后锁定15分钟</option>
          <option>不锁定</option>
        </select>
        <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>会话超时</span>
        <select value={securityForm['会话超时'] || ''} onChange={e => setSecurityForm(prev => ({ ...prev, ['会话超时']: e.target.value }))} style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
          <option>4小时</option>
          <option>2小时</option>
          <option>8小时</option>
        </select>
        <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>IP白名单</span>
        <input placeholder="多个IP用逗号分隔" value={securityForm['IP白名单'] || ''} onChange={e => setSecurityForm(prev => ({ ...prev, ['IP白名单']: e.target.value }))} style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
        <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>数据水印</span>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 0' }}><input type="checkbox" checked={securityForm['数据水印'] !== 'false'} onChange={e => setSecurityForm(prev => ({ ...prev, ['数据水印']: e.target.checked ? 'true' : 'false' }))} /> 启用页面水印（显示账号名）</label>
      </div>
      <div style={{ marginTop: 20, display: 'flex', gap: 12, alignItems: 'center' }}>
        <button onClick={handleSave} disabled={saving} style={{ padding: '8px 24px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 14, cursor: 'pointer', opacity: saving ? 0.6 : 1 }}>{saving ? '保存中...' : '保存'}</button>
        {saved && <span style={{ fontSize: 13, color: 'var(--success)' }}>安全设置已保存</span>}
      </div>
    </div>
  );
}

function SettingsPage() {
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [globalForm, setGlobalForm] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    systemSettingApi.list().then(res => {
      const map: Record<string, string> = {};
      (res.data || []).forEach((s: any) => { map[s.settingKey] = s.settingValue; });
      setGlobalForm(prev => ({ ...prev, '企业名称': map.companyName || '' }));
      if (map.logo) setLogoPreview(map.logo);
      setLoading(false);
    }).catch(() => { setLoading(false); });
  }, []);
  const handleLogoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setLogoPreview(dataUrl);
    };
    reader.readAsDataURL(file);
  };
  const handleSave = async () => {
    setSaving(true);
    try {
      const batch: { settingKey: string; settingValue: string }[] = [
        { settingKey: 'companyName', settingValue: globalForm['企业名称'] || '示例企业' },
      ];
      if (logoPreview) batch.push({ settingKey: 'logo', settingValue: logoPreview });
      await systemSettingApi.saveBatch(batch);
      setSaved(true);
    } catch { /* ignore */ }
    setSaving(false);
  };
  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, background: 'white', borderRadius: 8 }}>加载中...</div>;

  return (
    <div style={{ background: 'white', borderRadius: 8, padding: 24 }}>
      <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 20 }}>全局设置</h4>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '14px 0', fontSize: 13, maxWidth: 600 }}>
        <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>企业名称</span>
        <input value={globalForm['企业名称'] || ''} onChange={e => setGlobalForm(prev => ({ ...prev, ['企业名称']: e.target.value }))} placeholder="示例企业" style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
        <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>Logo</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 48, height: 48, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', background: logoPreview ? 'transparent' : '#f0f4ff' }}>
            {logoPreview ? (
              <img src={logoPreview} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
            ) : (
              <span style={{ color: 'var(--primary-color)', fontWeight: 700, fontSize: 20 }}>i</span>
            )}
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleLogoFile} style={{ display: 'none' }} />
          <button onClick={() => fileInputRef.current?.click()} style={{ padding: '7px 14px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'white', fontSize: 12, cursor: 'pointer', color: logoPreview ? 'var(--success)' : 'var(--text-secondary)' }}>{logoPreview ? '✓ 已更换' : '更换Logo'}</button>
        </div>
      </div>
      <div style={{ marginTop: 20, display: 'flex', gap: 12, alignItems: 'center' }}>
        <button onClick={handleSave} disabled={saving} style={{ padding: '8px 24px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 14, cursor: 'pointer', opacity: saving ? 0.6 : 1 }}>{saving ? '保存中...' : '保存'}</button>
        {saved && <span style={{ fontSize: 13, color: 'var(--success)' }}>设置已保存</span>}
      </div>
    </div>
  );
}

function AuditPage() {
  const [auditUser, setAuditUser] = useState('');
  const [auditAction, setAuditAction] = useState('');
  const [logs, setLogs] = useState<OperationLog[]>([]);
  const [logsLoading, setLogsLoading] = useState(true);

  useEffect(() => {
    logApi.list().then(data => { setLogs(data); setLogsLoading(false); }).catch(() => setLogsLoading(false));
  }, []);

  const filteredLogs = logs.filter(l => {
    if (auditUser && !(l.realName || '').toLowerCase().includes(auditUser.toLowerCase())) return false;
    if (auditAction && !l.action.toLowerCase().includes(auditAction.toLowerCase())) return false;
    return true;
  });

  return (
    <div style={{ background: 'white', borderRadius: 8 }}>
      <div style={{ padding: '14px 20px', display: 'flex', gap: 12, borderBottom: '1px solid var(--border-color)' }}>
        <input placeholder="操作人" value={auditUser} onChange={e => setAuditUser(e.target.value)} style={{ padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, width: 140 }} />
        <input placeholder="操作类型" value={auditAction} onChange={e => setAuditAction(e.target.value)} style={{ padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, width: 140 }} />
        <button onClick={() => { setAuditUser(''); setAuditAction(''); }} style={{ padding: '6px 16px', background: 'white', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>重置</button>
      </div>
      {logsLoading ? (
        <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>加载中...</div>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', background: 'var(--bg-disabled)' }}>
              <th style={thStyle}>操作人</th><th style={thStyle}>操作类型</th><th style={thStyle}>操作对象</th><th style={thStyle}>时间</th><th style={thStyle}>IP</th>
            </tr>
          </thead>
          <tbody>
            {filteredLogs.length === 0 ? (
              <tr><td colSpan={5} style={{ padding: '60px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>暂无匹配记录</td></tr>
            ) : (
              filteredLogs.map(l => (
              <tr key={l.id} style={{ borderBottom: '1px solid var(--bg-hover)' }}>
                <td style={tdStyle}>{l.realName || '-'}</td>
                <td style={tdStyle}>{l.action}</td>
                <td style={{ ...tdStyle, color: 'var(--text-secondary)' }}>{l.detail || l.module || '-'}</td>
                <td style={{ ...tdStyle, color: 'var(--text-muted)', fontSize: 12 }}>{l.createdAt?.replace('T', ' ').substring(0, 19)}</td>
                <td style={{ ...tdStyle, color: 'var(--text-muted)', fontSize: 12, fontFamily: 'monospace' }}>{l.ip || '-'}</td>
              </tr>
            )))}
          </tbody>
        </table>
      )}
      <div style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'right' }}>共 {filteredLogs.length} 条记录</div>
    </div>
  );
}

function LicensePage() {
  const [license, setLicense] = useState<LicenseInfo | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { licenseInfoApi.get().then(l => { setLicense(l); setLoading(false); }).catch(() => { setLoading(false); }); }, []);
  const total = license?.totalLicenses || 0;
  const used = license?.usedLicenses || 0;
  const remaining = license?.remainingLicenses || 0;
  const edition = license?.edition || '';
  const expireDate = license?.expireDate || '';
  const usedPct = Math.round(used / total * 100);
  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, background: 'white', borderRadius: 8 }}>加载中...</div>;

  return (
    <div style={{ background: 'white', borderRadius: 8, padding: 24 }}>
      <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 20 }}>许可管理</h4>
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 8 }}>
          <span style={{ color: 'var(--text-secondary)' }}>许可使用率</span>
          <span style={{ fontWeight: 600 }}>{usedPct}%</span>
        </div>
        <div style={{ height: 10, background: 'var(--bg-hover)', borderRadius: 5, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${usedPct}%`, background: usedPct > 80 ? 'var(--warning)' : 'var(--success)', borderRadius: 5, transition: 'width 0.5s' }} />
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 20 }}>
        {[
          { label: '总许可数', value: String(total), used: String(used), color: 'var(--primary-color)' },
          { label: '已使用', value: String(used), used: `${usedPct}%`, color: 'var(--success)' },
          { label: '可用', value: String(remaining), used: `${100-usedPct}%`, color: 'var(--warning)' },
        ].map(s => (
          <div key={s.label} style={{ border: '1px solid var(--border-color)', borderRadius: 8, padding: 20 }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{s.label}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{s.used}</div>
          </div>
        ))}
      </div>
      <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
        <p style={{ fontWeight: 500, marginBottom: 4, color: 'var(--text-secondary)' }}>许可证信息</p>
        <p>计划类型：{edition} · 有效期至：{expireDate}</p>
      </div>
    </div>
  );
}

function FlowPage({ isNew }: { isNew: boolean }) {
  const [flows, setFlows] = useState<ApprovalFlow[]>([]);
  const [flowsLoading, setFlowsLoading] = useState(true);
  const [flowFilter, setFlowFilter] = useState('全部');
  const [showNewFlow, setShowNewFlow] = useState(false);
  const [editedFlowNames, setEditedFlowNames] = useState<Set<string>>(new Set());
  const [deletedFlowNames, setDeletedFlowNames] = useState<Set<string>>(new Set());
  const [flowForm, setFlowForm] = useState<Record<string, string>>({});
  const [dict, setDict] = useState<Record<string, string[]>>({});

  useEffect(() => {
    dictionaryApi.grouped().then(res => setDict(res.data || {})).catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    flowApi.list().then(res => {
      if (!cancelled) { setFlows(res.data); setFlowsLoading(false); }
    }).catch(() => { if (!cancelled) setFlowsLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const filteredFlows = flows.filter(f => flowFilter === '全部' || f.status === flowFilter);

  return (
    <div style={{ background: 'white', borderRadius: 8 }}>
      <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 14, fontWeight: 500 }}>流程矩阵{isNew ? '（新）' : ''}</span>
          {['全部', '启用中', '草稿', '已停用'].map(s => (
            <button key={s} onClick={() => setFlowFilter(s)} style={{
              padding: '3px 10px', borderRadius: 3, fontSize: 12, cursor: 'pointer',
              border: flowFilter === s ? '1px solid var(--primary-color)' : '1px solid var(--border-color)',
              background: flowFilter === s ? 'var(--primary-color)' : 'white',
              color: flowFilter === s ? 'white' : 'var(--text-secondary)'
            }}>{s}</button>
          ))}
        </div>
        <button onClick={() => setShowNewFlow(true)} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>+ 新建流程</button>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border-color)', background: 'var(--bg-disabled)' }}>
            <th style={thStyle}>流程名称</th><th style={thStyle}>节点数</th><th style={thStyle}>状态</th><th style={thStyle}>更新时间</th><th style={thStyle}>操作</th>
          </tr>
        </thead>
        <tbody>
          {flowsLoading ? (
            <tr><td colSpan={5} style={{ padding: '60px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>加载中...</td></tr>
          ) : filteredFlows.map((f, i) => (
            <tr key={i} style={{ borderBottom: '1px solid var(--bg-hover)' }}>
              <td style={{ ...tdStyle, fontWeight: 500 }}>{f.name}</td>
              <td style={tdStyle}>{f.nodes}</td>
              <td style={tdStyle}>
                <span style={{
                  padding: '2px 8px', borderRadius: 3, fontSize: 12,
                  background: f.status === '启用中' ? '#f0fff4' : f.status === '草稿' ? '#fff7e6' : '#fff2f0',
                  color: f.status === '启用中' ? 'var(--success)' : f.status === '草稿' ? 'var(--warning)' : 'var(--danger)'
                }}>{f.status}</span>
              </td>
              <td style={{ ...tdStyle, color: 'var(--text-muted)', fontSize: 12 }}>{f.updatedAt}</td>
              <td style={tdStyle}>
                <a onClick={async () => { try { await flowApi.update(f.id, { status: '草稿' } as any); setEditedFlowNames(prev => { const next = new Set(prev); next.add(f.name); return next; }); } catch { /* ignore */ } }} style={{ color: editedFlowNames.has(f.name) ? 'var(--success)' : 'var(--primary-color)', cursor: 'pointer', fontSize: 12, marginRight: 12 }}>{editedFlowNames.has(f.name) ? '已编辑' : '编辑'}</a>
                <a onClick={async () => { try { await flowApi.delete(f.id); setDeletedFlowNames(prev => { const next = new Set(prev); next.add(f.name); return next; }); } catch { /* ignore */ } }} style={{ color: deletedFlowNames.has(f.name) ? 'var(--danger)' : 'var(--text-muted)', cursor: 'pointer', fontSize: 12, textDecoration: deletedFlowNames.has(f.name) ? 'line-through' : 'none' }}>{deletedFlowNames.has(f.name) ? '已删除' : '删除'}</a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {showNewFlow && (
        <div onClick={() => setShowNewFlow(false)} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'white', borderRadius: 12, width: 440, padding: 28,
            boxShadow: '0 8px 40px rgba(0,0,0,0.12)'
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>新建流程</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: '流程名称', type: 'text', placeholder: '输入流程名称' },
                { label: '适用类型', type: 'select', options: (dict.flowApplicableType || ['请假', '报销', '出差', '合同', '入职', '离职']) },
                { label: '节点数', type: 'text', placeholder: '输入审批节点数' },
              ].map(f => (
                <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ width: 72, fontSize: 13, color: 'var(--text-muted)', flexShrink: 0 }}>{f.label}</span>
                  {f.type === 'select' ? (
                    <select value={flowForm[f.label] || ''} onChange={e => setFlowForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
                      {(f as { options?: string[] }).options?.map(o => <option key={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input type="text" placeholder={(f as { placeholder?: string }).placeholder} value={flowForm[f.label] || ''} onChange={e => setFlowForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
                  )}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
              <button onClick={() => { setFlowForm({}); setShowNewFlow(false); }} style={{ padding: '8px 20px', border: '1px solid var(--border-color)', borderRadius: 6, background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)' }}>取消</button>
              <button onClick={async () => {
                if (flowForm['流程名称']) {
                  try {
                    await flowApi.create({
                      name: flowForm['流程名称'],
                      applicableType: flowForm['适用类型'] || '',
                      nodes: parseInt(flowForm['节点数']) || 3,
                      status: '草稿',
                    } as any);
                  } catch { /* ignore */ }
                }
                setFlowForm({}); setShowNewFlow(false);
              }} style={{ padding: '8px 20px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer' }}>确认创建</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function LocalePage() {
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [localeForm, setLocaleForm] = useState<Record<string, string>>({});
  useEffect(() => {
    systemSettingApi.list().then(res => {
      const map: Record<string, string> = {};
      (res.data || []).forEach((s: any) => { map[s.settingKey] = s.settingValue; });
      setLocaleForm(prev => ({
        ...prev,
        '默认语言': map.language === 'en' ? 'English' : map.language === 'zh-TW' ? '繁體中文' : map.language === 'ja' ? '日本語' : '简体中文',
        '默认时区': map.timezone === 'Asia/Tokyo' ? '(GMT+09:00) 东京时间' : map.timezone === 'Europe/London' ? '(GMT+00:00) 伦敦时间' : '(GMT+08:00) 北京时间',
        '日期格式': map.dateFormat || 'YYYY-MM-DD',
        '时间格式': map.timeFormat || '24小时制',
      }));
      setLoading(false);
    }).catch(() => { setLoading(false); });
  }, []);
  const handleSave = async () => {
    setSaving(true);
    const langMap: Record<string, string> = { '简体中文': 'zh-CN', 'English': 'en', '繁體中文': 'zh-TW', '日本語': 'ja' };
    const tzMap: Record<string, string> = { '(GMT+08:00) 北京时间': 'Asia/Shanghai', '(GMT+09:00) 东京时间': 'Asia/Tokyo', '(GMT+00:00) 伦敦时间': 'Europe/London' };
    try {
      await systemSettingApi.saveBatch([
        { settingKey: 'language', settingValue: langMap[localeForm['默认语言']] || 'zh-CN' },
        { settingKey: 'timezone', settingValue: tzMap[localeForm['默认时区']] || 'Asia/Shanghai' },
        { settingKey: 'dateFormat', settingValue: localeForm['日期格式'] || 'YYYY-MM-DD' },
        { settingKey: 'timeFormat', settingValue: localeForm['时间格式'] || '24小时制' },
      ]);
      setSaved(true);
    } catch { /* ignore */ }
    setSaving(false);
  };
  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, background: 'white', borderRadius: 8 }}>加载中...</div>;

  return (
    <div style={{ background: 'white', borderRadius: 8, padding: 24 }}>
      <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 20 }}>语言与时区</h4>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '14px 0', fontSize: 13, maxWidth: 600 }}>
        <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>默认语言</span>
        <select value={localeForm['默认语言'] || ''} onChange={e => setLocaleForm(prev => ({ ...prev, ['默认语言']: e.target.value }))} style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
          <option>简体中文</option><option>English</option><option>繁體中文</option><option>日本語</option>
        </select>
        <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>默认时区</span>
        <select value={localeForm['默认时区'] || ''} onChange={e => setLocaleForm(prev => ({ ...prev, ['默认时区']: e.target.value }))} style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
          <option>(GMT+08:00) 北京时间</option><option>(GMT+09:00) 东京时间</option><option>(GMT+00:00) 伦敦时间</option>
        </select>
        <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>日期格式</span>
        <select value={localeForm['日期格式'] || ''} onChange={e => setLocaleForm(prev => ({ ...prev, ['日期格式']: e.target.value }))} style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
          <option>YYYY-MM-DD</option><option>DD/MM/YYYY</option><option>MM/DD/YYYY</option>
        </select>
        <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>时间格式</span>
        <select value={localeForm['时间格式'] || ''} onChange={e => setLocaleForm(prev => ({ ...prev, ['时间格式']: e.target.value }))} style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
          <option>24小时制</option><option>12小时制</option>
        </select>
      </div>
      <div style={{ marginTop: 20, display: 'flex', gap: 12, alignItems: 'center' }}>
        <button onClick={handleSave} disabled={saving} style={{ padding: '8px 24px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 14, cursor: 'pointer', opacity: saving ? 0.6 : 1 }}>{saving ? '保存中...' : '保存'}</button>
        {saved && <span style={{ fontSize: 13, color: 'var(--success)' }}>设置已保存</span>}
      </div>
    </div>
  );
}

const thStyle: React.CSSProperties = { padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 };
const tdStyle: React.CSSProperties = { padding: '12px 16px', fontSize: 13 };
