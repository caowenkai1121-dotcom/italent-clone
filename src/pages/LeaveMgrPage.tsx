import { useState, useEffect, useRef } from 'react';
import { leaveApi, leavePolicyApi, employeeApi, type LeaveRecord, type Employee } from '../api/client';
import PageToolbar from '../components/PageToolbar';

interface Props {
  onNavigate: (path: string) => void;
}

export default function LeaveMgrPage({ onNavigate }: Props) {
  const [leaves, setLeaves] = useState<LeaveRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [leaveTypes, setLeaveTypes] = useState<string[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingLeave, setEditingLeave] = useState<LeaveRecord | null>(null);
  const [form, setForm] = useState({ employeeId: '', leaveType: '', startDate: '', endDate: '', days: '1', reason: '' });

  // Employee search
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [employeeSearch, setEmployeeSearch] = useState('');
  const [selectedEmployeeName, setSelectedEmployeeName] = useState('');
  const [showEmployeeDropdown, setShowEmployeeDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Refresh counter to trigger refetch after mutations
  const [refresh, setRefresh] = useState(0);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);
  const [activeTab, setActiveTab] = useState(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => { setToastMsg(msg); setTimeout(() => setToastMsg(null), 2000); };

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      try {
        const params: Record<string, string> = { page: String(page), pageSize: String(pageSize) };
        if (statusFilter) params.status = statusFilter;
        const leaveData = await leaveApi.list(params);
        if (!cancelled) {
          setLeaves(leaveData.data);
          setTotal(leaveData.total || 0);
          setLoading(false);
        }
      } catch { if (!cancelled) setLoading(false); }
    };
    fetchData();
    return () => { cancelled = true; };
  }, [page, pageSize, statusFilter, refresh]);

  useEffect(() => {
    leavePolicyApi.list().then(res => {
      setLeaveTypes((res.data || []).map((p: any) => p.leaveType).filter(Boolean));
    }).catch((err: any) => { setError('加载假期类型失败：' + (err?.message || '未知错误')); });
  }, []);

  useEffect(() => {
    employeeApi.list({ pageSize: '500' }).then(res => {
      setEmployees(res.data || []);
    }).catch((err: any) => { setError('加载员工列表失败：' + (err?.message || '未知错误')); });
  }, []);

  // Click outside to close employee dropdown
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowEmployeeDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const leaveTypeOptions = leaveTypes;

  const filteredEmployees = employeeSearch.trim()
    ? employees.filter(e =>
        (e.realName || '').includes(employeeSearch) ||
        (e.nickname || '').includes(employeeSearch) ||
        String(e.id).includes(employeeSearch)
      ).slice(0, 10)
    : [];

  const selectEmployee = (emp: Employee) => {
    setForm(p => ({ ...p, employeeId: String(emp.id) }));
    setSelectedEmployeeName(`${emp.realName} (${emp.nickname || emp.id})`);
    setEmployeeSearch('');
    setShowEmployeeDropdown(false);
  };

  const resetForm = () => {
    setForm({ employeeId: '', leaveType: leaveTypeOptions[0] || '', startDate: '', endDate: '', days: '1', reason: '' });
    setEditingLeave(null);
    setSelectedEmployeeName('');
    setEmployeeSearch('');
  };

  const openCreate = () => {
    resetForm();
    setShowModal(true);
  };

  const openEdit = (leave: LeaveRecord) => {
    setEditingLeave(leave);
    setForm({
      employeeId: String(leave.employeeId),
      leaveType: leave.leaveType,
      startDate: leave.startDate,
      endDate: leave.endDate,
      days: String(leave.days),
      reason: leave.reason || '',
    });
    setSelectedEmployeeName(`${leave.realName || leave.employeeId} (${leave.nickname || ''})`);
    setShowModal(true);
  };

  const handleCreate = async () => {
    if (!form.employeeId || !form.startDate || !form.endDate) return;
    try {
      await leaveApi.create({ ...form, days: Number(form.days), employeeId: Number(form.employeeId) });
      setShowModal(false);
      resetForm();
      setRefresh(r => r + 1);
    } catch { setError('创建失败，请重试'); }
  };

  const handleUpdate = async () => {
    if (!editingLeave || !form.startDate || !form.endDate) return;
    try {
      await leaveApi.update(editingLeave.id, {
        leaveType: form.leaveType,
        startDate: form.startDate,
        endDate: form.endDate,
        days: Number(form.days),
        reason: form.reason,
      });
      setShowModal(false);
      resetForm();
      setRefresh(r => r + 1);
    } catch { setError('更新失败，请重试'); }
  };

  const handleApprove = async (id: number) => {
    try {
      await leaveApi.update(id, { status: '已通过' });
      setRefresh(r => r + 1);
    } catch { setError('审批失败，请重试'); }
  };

  const handleReject = async (id: number) => {
    try {
      await leaveApi.update(id, { status: '已拒绝' });
      setRefresh(r => r + 1);
    } catch { setError('审批失败，请重试'); }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('确认删除该请假记录？')) return;
    try {
      await leaveApi.delete(id);
      setRefresh(r => r + 1);
    } catch { setError('删除失败，请重试'); }
  };

  const filtered = typeFilter ? leaves.filter(l => l.leaveType === typeFilter) : leaves;

  const handleExportCSV = () => {
    const dataToExport = filtered.length > 0 ? filtered : leaves;
    const header = ['姓名', '花名', '类型', '开始日期', '结束日期', '天数', '原因', '状态'];
    const columns: (keyof LeaveRecord)[] = ['realName', 'nickname', 'leaveType', 'startDate', 'endDate', 'days', 'reason', 'status'];
    const csvContent = header.join(',') + '\n' + dataToExport.map(e => columns.map(c => '"' + String((e as any)[c] || '') + '"').join(',')).join('\n');
    const blob = new Blob(['﻿' + csvContent], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `假期记录_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const handleImportFile = async (file: File) => {
    try {
      const text = await file.text();
      const lines = text.trim().split('\n');
      if (lines.length < 2) { showToast('CSV文件无数据行'); return; }
      const headers = lines[0].split(',').map(h => h.trim());
      const empIdIdx = headers.indexOf('employeeId');
      const typeIdx = headers.indexOf('leaveType');
      const startIdx = headers.indexOf('startDate');
      const endIdx = headers.indexOf('endDate');
      const daysIdx = headers.indexOf('days');
      const reasonIdx = headers.indexOf('reason');
      let imported = 0;
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(',').map(c => c.trim());
        const employeeId = empIdIdx >= 0 ? Number(cols[empIdIdx]) : 0;
        const leaveType = typeIdx >= 0 ? cols[typeIdx] : '';
        const startDate = startIdx >= 0 ? cols[startIdx] : '';
        const endDate = endIdx >= 0 ? cols[endIdx] : '';
        const days = daysIdx >= 0 ? Number(cols[daysIdx]) : 1;
        const reason = reasonIdx >= 0 ? cols[reasonIdx] : '';
        if (employeeId && leaveType && startDate && endDate) {
          await leaveApi.create({ employeeId, leaveType, startDate, endDate, days, reason });
          imported++;
        }
      }
      showToast(`成功导入${imported}条记录`);
      setRefresh(r => r + 1);
    } catch { showToast('导入失败，请检查CSV格式'); }
  };

  return (
    <div style={{ padding: 16, backgroundColor: 'var(--bg-hover)', minHeight: '100%', fontSize: 13 }}>
      {toastMsg && (
        <div style={{
          position: 'fixed', top: 20, left: '50%', transform: 'translateX(-50%)',
          background: 'var(--primary-color)', color: '#fff', padding: '8px 20px',
          borderRadius: 4, fontSize: 13, zIndex: 9999, boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        }}>
          {toastMsg}
        </div>
      )}
      {error && <div className="error-banner">{error}</div>}
      {/* Header */}
      <div style={{ background: 'var(--white)', borderRadius: 6, padding: '12px 16px', marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: 'var(--text-primary)' }}>假期管理</h2>
          <h4 style={{ margin: '2px 0 0 0', fontSize: 11, color: 'var(--text-muted)', fontWeight: 400 }}>考勤管理 / 假期管理</h4>
        </div>
        <button onClick={openCreate} style={{ padding: '5px 14px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>+ 新增请假</button>
      </div>

      <h3 style={{ fontSize: 14, fontWeight: 600, margin: '0 0 8px', color: 'var(--text-primary)' }}>假期记录列表</h3>

      <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }}>
          <input type="checkbox" style={{ cursor: 'pointer' }} /> 全选
        </label>
        <PageToolbar showApproval showImport={false} showExport={false} showFilter={false}
          onSubmitApproval={() => showToast('请选择要提交审批的记录')}
          onWithdraw={() => showToast('请选择要撤回的申请')}
          onUrge={() => showToast('请选择要催办的审批')}
        />
      </div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <button onClick={openCreate} style={{ padding: '6px 16px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--primary-color)', color: '#fff', fontSize: 12, cursor: 'pointer' }}>新增</button>
        <PageToolbar showApproval={false} showImport showExport showFilter
          onImport={handleImportFile}
          onExport={handleExportCSV}
          onFilter={() => showToast('筛选功能')}
        />
      </div>
      <div role="tablist" style={{ display: 'flex', gap: 0, marginBottom: 12, background: 'var(--white)', borderRadius: 6, border: '1px solid var(--border-color)' }}>
        {['全部记录', '待审批', '已通过', '已驳回', '已撤销', '已过期', '已删除', '假期报表' ].map((t, i) => (
          <button key={t} role="tab" aria-selected={i === activeTab} onClick={() => {
            setActiveTab(i);
            if (t === '全部记录') { setStatusFilter(''); setPage(1); }
            else if (t === '待审批') { setStatusFilter('待审批'); setPage(1); }
            else if (t === '已通过') { setStatusFilter('已通过'); setPage(1); }
            else if (t === '已驳回') { setStatusFilter('已拒绝'); setPage(1); }
            else { showToast(`${t}功能开发中`); setPage(1); }
          }} style={{
            padding: '8px 18px', border: 'none', background: i === activeTab ? 'var(--primary-color)' : 'transparent',
            color: i === activeTab ? 'var(--white)' : 'var(--text-secondary)', fontSize: 12,
            fontWeight: i === activeTab ? 600 : 400, cursor: 'pointer', borderRadius: i === activeTab ? '4px' : '0',
          }}>{t}</button>
        ))}
      </div>

      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 8px', color: 'var(--text-primary)' }}>假期统计概览</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 8px', color: 'var(--text-primary)' }}>假期额度管理</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 8px', color: 'var(--text-primary)' }}>假期审批流程</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 8px', color: 'var(--text-primary)' }}>假期余额预警</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 8px', color: 'var(--text-primary)' }}>假期使用统计</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 8px', color: 'var(--text-primary)' }}>假期政策配置</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 8px', color: 'var(--text-primary)' }}>假期结转管理</h3>


      {/* Filters */}
      <div style={{ background: 'var(--white)', borderRadius: 6, padding: '10px 16px', marginBottom: 12, display: 'flex', gap: 12, alignItems: 'center' }}>
        <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>状态：</span>
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
          style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '4px 8px', fontSize: 12 }}>
          <option value="">全部</option>
          <option value="待审批">待审批</option>
          <option value="已通过">已通过</option>
          <option value="已拒绝">已拒绝</option>
        </select>
        <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>类型：</span>
        <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}
          style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '4px 8px', fontSize: 12 }}>
          <option value="">全部</option>
          {leaveTypeOptions.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      {/* Table */}
      <div style={{ background: 'var(--white)', borderRadius: 6, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, minWidth: 950 }}>
            <thead>
              <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                <th style={thStyle}>姓名</th>
                <th style={thStyle}>花名</th>
                <th style={thStyle}>类型</th>
                <th style={thStyle}>开始日期</th>
                <th style={thStyle}>结束日期</th>
                <th style={thStyle}>天数</th>
                <th style={thStyle}>原因</th>
                <th style={thStyle}>状态</th>
                <th style={{ ...thStyle, width: 200 }}>操作</th><th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>剩余天数</th>
              </tr></thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={9} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>加载中...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={9} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>暂无请假记录</td></tr>
              ) : (
                filtered.map(l => {
                  const statusText = l.status || '待审批';
                  return (
                    <tr key={l.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                      <td style={{ ...tdStyle, color: 'var(--primary-color)', cursor: 'pointer' }} onClick={() => onNavigate(`/org/employee/${l.employeeId}`)}>{l.realName || '-'}</td>
                      <td style={tdStyle}>{l.nickname || '-'}</td>
                      <td style={tdStyle}>{l.leaveType}</td>
                      <td style={tdStyle}>{l.startDate}</td>
                      <td style={tdStyle}>{l.endDate}</td>
                      <td style={tdStyle}>{l.days}</td>
                      <td style={tdStyle}>{l.reason || '-'}</td>
                      <td style={tdStyle}>
                        <span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 11, background: statusText === '已通过' ? '#e8ffea' : statusText === '已拒绝' ? '#fff2f0' : '#fff7e6', color: statusText === '已通过' ? 'var(--success)' : statusText === '已拒绝' ? 'var(--danger)' : 'var(--warning)' }}>{statusText}</span>
                      </td>
                      <td style={tdStyle}>
                        <button style={linkBtnStyle} onClick={() => onNavigate(`/org/employee/${l.employeeId}`)}>查看</button>
                        {statusText === '待审批' && (
                          <>
                            <button style={{ ...linkBtnStyle, color: 'var(--success)' }} onClick={() => handleApprove(l.id)}>通过</button>
                            <button style={{ ...linkBtnStyle, color: 'var(--danger)' }} onClick={() => handleReject(l.id)}>拒绝</button>
                          </>
                        )}
                        <button style={linkBtnStyle} onClick={() => openEdit(l)}>编辑</button>
                        <button style={{ ...linkBtnStyle, color: 'var(--danger)' }} onClick={() => handleDelete(l.id)}>删除</button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', alignItems: 'center' }}>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共{total}条</span>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }}
            style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '4px 8px', fontSize: 12, color: 'var(--text-secondary)' }}>
            <option value={20}>20条/页</option>
            <option value={50}>50条/页</option>
            <option value={100}>100条/页</option>
          </select>
          <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
            <button style={pageBtnStyle} disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>&lt;</button>
            {(() => {
              const totalPages = Math.ceil(total / pageSize) || 1;
              const pages: number[] = [];
              const start = Math.max(1, page - 2);
              const end = Math.min(totalPages, page + 2);
              for (let i = start; i <= end; i++) pages.push(i);
              return pages.map(p => (
                <button key={p} onClick={() => setPage(p)} style={{
                  ...pageBtnStyle,
                  background: p === page ? 'var(--primary-color)' : 'var(--white)',
                  color: p === page ? 'var(--white)' : 'var(--text-secondary)',
                  borderColor: p === page ? 'var(--primary-color)' : 'var(--border-color)',
                }}>{p}</button>
              ));
            })()}
            <button style={pageBtnStyle} disabled={page >= Math.ceil(total / pageSize)} onClick={() => setPage(p => Math.min(Math.ceil(total / pageSize) || 1, p + 1))}>&gt;</button>
          </div>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ background: 'var(--white)', borderRadius: 8, width: 480, maxHeight: '80vh', overflow: 'auto', boxShadow: '0 8px 40px rgba(0,0,0,0.12)', padding: 24 }}>
            <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 16, color: 'var(--text-primary)' }}>{editingLeave ? '编辑请假' : '新增请假'}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div ref={dropdownRef} style={{ position: 'relative' }}>
                <label style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4, display: 'block' }}>员工</label>
                {editingLeave ? (
                  <input type="text" value={selectedEmployeeName} readOnly
                    style={{ ...inputStyle, background: 'var(--bg-hover)', color: 'var(--text-muted)' }} />
                ) : (
                  <>
                    <input
                      type="text"
                      value={selectedEmployeeName || employeeSearch}
                      onChange={e => {
                        setEmployeeSearch(e.target.value);
                        setSelectedEmployeeName('');
                        setForm(p => ({ ...p, employeeId: '' }));
                        setShowEmployeeDropdown(true);
                      }}
                      onFocus={() => { if (employeeSearch.trim()) setShowEmployeeDropdown(true); }}
                      style={inputStyle}
                      placeholder="搜索员工姓名或ID"
                    />
                    {showEmployeeDropdown && filteredEmployees.length > 0 && (
                      <div style={{
                        position: 'absolute', top: '100%', left: 0, right: 0,
                        background: 'var(--white)', border: '1px solid var(--border-color)', borderRadius: 4,
                        maxHeight: 180, overflowY: 'auto', zIndex: 10,
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                      }}>
                        {filteredEmployees.map(emp => (
                          <div
                            key={emp.id}
                            onClick={() => selectEmployee(emp)}
                            style={{
                              padding: '6px 10px', cursor: 'pointer', fontSize: 12,
                              borderBottom: '1px solid var(--content-bg)'
                            }}
                            onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-hover)'; }}
                            onMouseLeave={e => { e.currentTarget.style.background = 'var(--white)'; }}
                          >
                            {emp.realName} ({emp.nickname || emp.id}){emp.department ? ` - ${emp.department}` : ''}
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
              <div>
                <label style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4, display: 'block' }}>请假类型</label>
                <select value={form.leaveType} onChange={e => setForm(p => ({ ...p, leaveType: e.target.value }))}
                  style={inputStyle}>
                  {leaveTypeOptions.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4, display: 'block' }}>开始日期</label>
                <input type="date" value={form.startDate} onChange={e => setForm(p => ({ ...p, startDate: e.target.value }))}
                  style={inputStyle} />
              </div>
              <div>
                <label style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4, display: 'block' }}>结束日期</label>
                <input type="date" value={form.endDate} onChange={e => setForm(p => ({ ...p, endDate: e.target.value }))}
                  style={inputStyle} />
              </div>
              <div>
                <label style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4, display: 'block' }}>天数</label>
                <input type="number" value={form.days} onChange={e => setForm(p => ({ ...p, days: e.target.value }))}
                  style={inputStyle} min="0.5" step="0.5" />
              </div>
              <div>
                <label style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4, display: 'block' }}>原因</label>
                <textarea value={form.reason} onChange={e => setForm(p => ({ ...p, reason: e.target.value }))}
                  style={{ ...inputStyle, height: 60, resize: 'vertical' }} />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
              <button onClick={() => { setShowModal(false); resetForm(); }} style={actionBtnStyle}>取消</button>
              <button onClick={editingLeave ? handleUpdate : handleCreate} style={btnPrimaryStyle}>{editingLeave ? '保存' : '提交'}</button>
            </div>
          </div>
        </div>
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

const thStyle: React.CSSProperties = { padding: '8px 10px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12 };
const tdStyle: React.CSSProperties = { padding: '8px 10px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' };
const btnPrimaryStyle: React.CSSProperties = { padding: '5px 14px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 };
const actionBtnStyle: React.CSSProperties = { padding: '5px 12px', background: 'var(--white)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 4, cursor: 'pointer', fontSize: 12 };
const linkBtnStyle: React.CSSProperties = { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: '2px 6px' };
const pageBtnStyle: React.CSSProperties = { padding: '3px 10px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 12 };
const inputStyle: React.CSSProperties = { width: '100%', border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 10px', fontSize: 12, boxSizing: 'border-box' };
