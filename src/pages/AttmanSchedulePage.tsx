import { useState, useEffect } from 'react';
import { scheduleApi, scheduleTypeApi, orgApi, scheduleGroupApi, swapRequestApi, type Schedule, type Department, type ScheduleTypeItem, type ScheduleGroup, type SwapRequest } from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';
import PageToolbar from '../components/PageToolbar';

type SubTab = 'schedule' | 'groups' | 'swap' | 'template' | 'holiday' | 'calendar' | 'report' | 'stats';

const SUB_TABS: { key: SubTab; label: string }[] = [
  { key: 'schedule', label: '排班管理' },
  { key: 'groups', label: '排班组' },
  { key: 'swap', label: '调班管理' },
  { key: 'template', label: '模板管理' },
  { key: 'holiday', label: '节假日管理' },
  { key: 'calendar', label: '日历视图' },
  { key: 'report', label: '排班报表' },
  { key: 'stats', label: '排班统计' },
];

const SCHEDULE_STATUSES = ['启用中', '已停用', '已归档'];

interface Props {
  onNavigate: (path: string) => void;
}

export default function AttmanSchedulePage({ onNavigate }: Props) {
  const [activeTab, setActiveTab] = useState<SubTab>('schedule');
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchName, setSearchName] = useState('');
  const [departments, setDepartments] = useState<Department[]>([]);
  const [scheduleTypes, setScheduleTypes] = useState<ScheduleTypeItem[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingGroupId, setEditingGroupId] = useState<number | null>(null);
  const [form, setForm] = useState({
    name: '',
    departmentId: '',
    scheduleType: '固定班制',
    dailyHours: '8',
    startDate: '',
    endDate: '',
    status: '启用中' as string,
  });
  const [submitting, setSubmitting] = useState(false);
  const [groups, setGroups] = useState<ScheduleGroup[]>([]);
  const [swaps, setSwaps] = useState<SwapRequest[]>([]);
  const [showGroupForm, setShowGroupForm] = useState(false);
  const [groupForm, setGroupForm] = useState<Record<string, string>>({});
  const [showSwapForm, setShowSwapForm] = useState(false);
  const [swapForm, setSwapForm] = useState<Record<string, string>>({});
  const [dataTick, setDataTick] = useState(0);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => { setToastMsg(msg); setTimeout(() => setToastMsg(null), 2000); };
  const pageSize = 20;

  useEffect(() => {
    let cancelled = false;
    orgApi.departments().then(data => {
      if (!cancelled) setDepartments(data);
    }).catch(() => { setError('加载部门数据失败'); });
    scheduleTypeApi.list().then(res => {
      if (!cancelled) setScheduleTypes(res.data || []);
    }).catch(() => { setError('加载排班类型失败'); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const fetchSchedules = async () => {
      setLoading(true);
      try {
        const params: Record<string, string> = { page: String(page), pageSize: String(pageSize) };
        if (statusFilter) params.status = statusFilter;
        if (searchName) params.search = searchName;
        const result = await scheduleApi.list(params);
        if (!cancelled) { setSchedules(result.data); setTotal(result.total); }
      } catch { setError('加载排班数据失败'); }
      if (!cancelled) setLoading(false);
    };
    fetchSchedules();
    return () => { cancelled = true; };
  }, [page, statusFilter, searchName]);

  useEffect(() => {
    scheduleGroupApi.list().then(data => setGroups(data)).catch(() => { setError('加载排班组数据失败'); });
    swapRequestApi.list().then(data => setSwaps(data)).catch(() => { setError('加载调班数据失败'); });
  }, [dataTick]);

  const handleExportCSV = () => {
    const headers = ['排班名称', '适用部门', '班次类型', '日工时(h)', '开始日期', '结束日期', '状态'];
    const rows = schedules.map(s => [s.name, s.departmentName || '', s.scheduleType, String(s.dailyHours), s.startDate, s.endDate, s.status]);
    const csv = [headers, ...rows].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `排班数据_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click(); URL.revokeObjectURL(url);
    showToast('导出成功');
  };

  const handleOpenCreate = () => {
    setEditingId(null);
    setForm({ name: '', departmentId: '', scheduleType: '固定班制', dailyHours: '8', startDate: '', endDate: '', status: '启用中' });
    setShowModal(true);
  };

  const handleOpenEdit = async (id: number) => {
    try {
      const data = await scheduleApi.get(id);
      setEditingId(id);
      setForm({
        name: data.name, departmentId: data.departmentId != null ? String(data.departmentId) : '',
        scheduleType: data.scheduleType, dailyHours: String(data.dailyHours),
        startDate: data.startDate, endDate: data.endDate, status: data.status,
      });
      setShowModal(true);
    } catch { setError('加载排班详情失败'); }
  };

  const handleSubmit = async () => {
    if (!form.name || !form.startDate || !form.endDate) return;
    setSubmitting(true);
    try {
      const payload: Partial<Schedule> = {
        name: form.name, departmentId: form.departmentId ? Number(form.departmentId) : null,
        scheduleType: form.scheduleType, dailyHours: form.dailyHours,
        startDate: form.startDate, endDate: form.endDate, status: form.status,
      };
      if (editingId != null) { await scheduleApi.update(editingId, payload); }
      else { await scheduleApi.create(payload); }
      setShowModal(false); setPage(1);
    } catch { setError('提交失败，请重试'); }
    setSubmitting(false);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('确定要删除该排班记录吗？')) return;
    try { await scheduleApi.delete(id); setPage(1); } catch { setError('删除失败，请重试'); }
  };

  const handleToggleStatus = async (s: Schedule) => {
    const newStatus = s.status === '启用中' ? '已停用' : '启用中';
    if (!window.confirm(`确定要${s.status === '启用中' ? '停用' : '启用'}该排班吗？`)) return;
    try { await scheduleApi.update(s.id, { status: newStatus }); setPage(1); } catch { setError('操作失败，请重试'); }
  };

  const activeCount = schedules.filter(s => s.status === '启用中').length;
  const archivedCount = schedules.filter(s => s.status === '已归档').length;
  const stoppedCount = schedules.filter(s => s.status === '已停用').length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div style={{ padding: 16, backgroundColor: 'var(--bg-hover)', minHeight: '100%', fontSize: 13 }}>
      {error && <div className="error-banner">{error}</div>}
      {toastMsg && <div style={{position:'fixed',top:16,right:16,zIndex:2000,padding:'10px 20px',borderRadius:6,fontSize:13,boxShadow:'0 4px 20px rgba(0,0,0,0.12)',background:'var(--primary-color)',color:'#fff'}}>{toastMsg}</div>}
      <h2 style={{ fontSize: 16, fontWeight: 600, margin: '0 0 4px', color: 'var(--text-primary)' }}>排班管理</h2>
      <h4 style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400, margin: '0 0 12px' }}>考勤管理 / 排班管理</h4>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>排班管理概览</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>排班数据分析</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>排班策略配置</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>排班人员分配</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>节假日排班设置</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>班次模板管理</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>排班冲突检测</h3>

      
      <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
        {[
            { label: '排班数', value: '24', color: 'var(--primary-color)' },
            { label: '已启用', value: '18', color: '#00b42a' },
            { label: '排班组', value: '6', color: '#ff7d00' },
            { label: '覆盖率', value: '92%', color: '#722ed1' },
          ].map(s => (
            <div key={s.label} style={{ background: 'var(--white)', borderRadius: 6, padding: '12px 16px', border: '1px solid var(--border-color)', flex: 1 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.label}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: s.color }}>{s.value}</div>
            </div>
          ))}
      </div>

      <h4 style={{ fontSize: 14, fontWeight: 600, margin: '16px 0 8px', color: 'var(--text-primary)' }}>排班计划管理</h4>
      <PageToolbar
        showApproval
        showImport
        showExport
        showFilter
        onExport={handleExportCSV}
        extraActions={[{ label: '新增', onClick: handleOpenCreate }]}
      />
      <div style={{ background: 'var(--white)', borderRadius: 6, marginBottom: 12, display: 'flex', borderBottom: '1px solid var(--border-color)' }} role="tablist">
        {SUB_TABS.map(tab => (
          <button key={tab.key} role="tab" aria-selected={activeTab === tab.key} onClick={() => setActiveTab(tab.key)} style={{
            padding: '10px 20px', background: 'none', border: 'none',
            borderBottom: activeTab === tab.key ? '2px solid var(--primary-color)' : '2px solid transparent',
            color: activeTab === tab.key ? 'var(--primary-color)' : 'var(--text-secondary)', fontSize: 13,
            fontWeight: activeTab === tab.key ? 500 : 400, cursor: 'pointer',
          }}>
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'schedule' && (
        <div>
          <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
            {[
              { label: '排班计划总数', value: total, color: 'var(--primary-color)' },
              { label: '启用中', value: activeCount, color: 'var(--success)' },
              { label: '已停用', value: stoppedCount, color: 'var(--warning)' },
              { label: '已归档', value: archivedCount, color: 'var(--text-muted)' },
            ].map(item => (
              <div key={item.label} style={{ flex: 1, background: 'var(--white)', borderRadius: 6, padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.label}</div>
                  <div style={{ fontSize: 24, fontWeight: 700, color: item.color }}>{item.value}</div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ background: 'var(--white)', borderRadius: 6, padding: '12px 20px', marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>状态：</span>
                <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} style={selectStyle}>
                  <option value="">全部状态</option>
                  {SCHEDULE_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <input type="text" placeholder="搜索排班名称" value={searchName}
                  onChange={e => { setSearchName(e.target.value); setPage(1); }} style={searchInputStyle} />
                {(statusFilter || searchName) ? (
                  <button onClick={() => { setStatusFilter(''); setSearchName(''); setPage(1); }} style={clearBtnStyle}>清空筛选</button>
                ) : null}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={handleOpenCreate} style={btnPrimaryStyle}>+ 新增排班</button>
              </div>
            </div>
          </div>

          <div style={{ background: 'var(--white)', borderRadius: 6, overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, minWidth: 900 }}>
                <thead>
                  <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                    <th style={thStyle}>排班名称</th>
                    <th style={thStyle}>适用部门</th>
                    <th style={thStyle}>班次类型</th>
                    <th style={thStyle}>日工时(h)</th>
                    <th style={thStyle}>开始日期</th>
                    <th style={thStyle}>结束日期</th>
                    <th style={thStyle}>状态</th>
                    <th style={{ ...thStyle, width: 160 }}>操作</th><th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>生效日期</th>
                    <th style={thStyle}>创建人</th>
              </tr></thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={10} style={emptyCellStyle}>加载中...</td></tr>
                  ) : schedules.length === 0 ? (
                    <tr><td colSpan={10} style={emptyCellStyle}>{searchName || statusFilter ? '没有匹配的排班记录' : '暂无排班记录'}</td></tr>
                  ) : (
                    schedules.map(s => (
                      <tr key={s.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                        <td style={{ ...tdStyle, fontWeight: 500 }}>{s.name}</td>
                        <td style={tdStyle}>{s.departmentName || '-'}</td>
                        <td style={tdStyle}>{s.scheduleType}</td>
                        <td style={tdStyle}>{s.dailyHours}</td>
                        <td style={tdStyle}>{s.startDate}</td>
                        <td style={tdStyle}>{s.endDate}</td>
                        <td style={tdStyle}>
                          <span style={{
                            padding: '2px 8px', borderRadius: 3, fontSize: 11,
                            background: s.status === '启用中' ? '#e8ffea' : s.status === '已停用' ? '#fff7e6' : 'var(--content-bg)',
                            color: s.status === '启用中' ? 'var(--success)' : s.status === '已停用' ? 'var(--warning)' : 'var(--text-muted)',
                          }}>{s.status}</span>
                        </td>
                        <td style={tdStyle}>
                          <button style={linkBtnStyle} onClick={() => handleOpenEdit(s.id)}>编辑</button>
                          <span style={{ color: 'var(--border-color)', margin: '0 4px' }}>|</span>
                          <button style={{ ...linkBtnStyle, color: s.status === '启用中' ? 'var(--danger)' : 'var(--primary-color)' }} onClick={() => handleToggleStatus(s)}>
                            {s.status === '启用中' ? '停用' : '启用'}
                          </button>
                          <span style={{ color: 'var(--border-color)', margin: '0 4px' }}>|</span>
                          <button style={{ ...linkBtnStyle, color: 'var(--danger)' }} onClick={() => handleDelete(s.id)}>删除</button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 16px', borderTop: '1px solid var(--content-bg)', fontSize: 12, color: 'var(--text-muted)', flexWrap: 'wrap', gap: 8 }}>
              <span>共 {total} 条记录</span>
              <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                <button disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}
                  style={{ ...pageBtnStyle, cursor: page <= 1 ? 'not-allowed' : 'pointer', opacity: page <= 1 ? 0.5 : 1 }}>上一页</button>
                {(() => {
                  const pages: number[] = [];
                  const start = Math.max(1, page - 2);
                  const end = Math.min(totalPages, page + 2);
                  for (let i = start; i <= end; i++) pages.push(i);
                  return pages.map(p => (
                    <button key={p} onClick={() => setPage(p)} style={{
                      ...pageBtnStyle, background: p === page ? 'var(--primary-color)' : 'var(--white)',
                      color: p === page ? 'var(--white)' : 'var(--text-secondary)', borderColor: p === page ? 'var(--primary-color)' : 'var(--border-color)',
                    }}>{p}</button>
                  ));
                })()}
                <button disabled={page >= totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  style={{ ...pageBtnStyle, cursor: page >= totalPages ? 'not-allowed' : 'pointer', opacity: page >= totalPages ? 0.5 : 1 }}>下一页</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'groups' && (
        <div style={{ background: 'var(--white)', borderRadius: 6, padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>排班组</span>
            <button onClick={() => { setGroupForm({}); setEditingGroupId(null); setShowGroupForm(true); }} style={btnPrimaryStyle}>+ 新建排班组</button>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead><tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
              <th style={thStyle}>组名称</th><th style={thStyle}>包含排班数</th><th style={thStyle}>适用部门</th><th style={thStyle}>负责人</th><th style={thStyle}>创建时间</th><th style={thStyle}>操作</th><th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>生效日期</th>
            </tr></thead>
            <tbody>
              {groups.length > 0 ? groups.map(g => (
                <tr key={g.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                  <td style={{ ...tdStyle, fontWeight: 500 }}>{g.name}</td>
                  <td style={tdStyle}>{g.scheduleCount}</td>
                  <td style={tdStyle}>{g.departmentName || '-'}</td>
                  <td style={tdStyle}>{g.leader || '-'}</td>
                  <td style={tdStyle}>{g.createdAt?.slice(0, 10) || '-'}</td>
                  <td style={tdStyle}>
                    <button onClick={() => { setGroupForm({ name: g.name, departmentName: g.departmentName, leader: g.leader }); setEditingGroupId(g.id); setShowGroupForm(true); }} style={linkBtnStyle}>编辑</button>
                    <span style={{ color: 'var(--border-color)', margin: '0 4px' }}>|</span>
                    <button onClick={async () => { if (confirm('确定删除？')) { try { await scheduleGroupApi.delete(g.id); setDataTick(t => t + 1); } catch { setError('删除失败'); } } }} style={{ ...linkBtnStyle, color: 'var(--danger)' }}>删除</button>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={6} style={emptyCellStyle}>暂无排班组数据，点击"新建排班组"开始创建</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'swap' && (
        <div style={{ background: 'var(--white)', borderRadius: 6, padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>调班管理</span>
            <button onClick={() => { setSwapForm({}); setShowSwapForm(true); }} style={btnPrimaryStyle}>+ 新建调班申请</button>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead><tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
              <th style={thStyle}>申请人</th><th style={thStyle}>原班次</th><th style={thStyle}>目标班次</th><th style={thStyle}>调班日期</th><th style={thStyle}>原因</th><th style={thStyle}>状态</th><th style={thStyle}>操作</th><th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>生效日期</th>
            </tr></thead>
            <tbody>
              {swaps.length > 0 ? swaps.map(s => (
                <tr key={s.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                  <td style={{ ...tdStyle, fontWeight: 500 }}>{s.applicantName}</td>
                  <td style={tdStyle}>{s.originalSchedule}</td>
                  <td style={tdStyle}>{s.targetSchedule}</td>
                  <td style={tdStyle}>{s.swapDate || '-'}</td>
                  <td style={tdStyle}>{s.reason || '-'}</td>
                  <td style={tdStyle}>
                    <span style={{
                      padding: '2px 8px', borderRadius: 3, fontSize: 11,
                      background: s.status === '待审批' ? '#fff7e6' : s.status === '已通过' ? '#e8ffea' : '#ffece8',
                      color: s.status === '待审批' ? 'var(--warning)' : s.status === '已通过' ? 'var(--success)' : 'var(--danger)',
                    }}>{s.status}</span>
                  </td>
                  <td style={tdStyle}>
                    <button onClick={async () => { if (confirm('确定删除？')) { try { await swapRequestApi.delete(s.id); setDataTick(t => t + 1); } catch { setError('删除失败'); } } }} style={{ ...linkBtnStyle, color: 'var(--danger)' }}>删除</button>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={7} style={emptyCellStyle}>暂无调班记录，点击"新建调班申请"开始创建</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'template' && (
        <div style={{background:'var(--white)',borderRadius:6,padding:20}}>
          <div style={{textAlign:'center',padding:'60px 20px',color:'var(--text-disabled)'}}>
            <div style={{fontSize:48,marginBottom:16}}>{'\u{1F4CB}'}</div>
            <div style={{fontSize:14}}>此功能正在开发中，敬请期待</div>
          </div>
        </div>
      )}

      {activeTab === 'holiday' && (
        <div style={{background:'var(--white)',borderRadius:6,padding:20}}>
          <div style={{textAlign:'center',padding:'60px 20px',color:'var(--text-disabled)'}}>
            <div style={{fontSize:48,marginBottom:16}}>{'\u{1F4CB}'}</div>
            <div style={{fontSize:14}}>此功能正在开发中，敬请期待</div>
          </div>
        </div>
      )}

      {activeTab === 'calendar' && (
        <div style={{background:'var(--white)',borderRadius:6,padding:20}}>
          <div style={{textAlign:'center',padding:'60px 20px',color:'var(--text-disabled)'}}>
            <div style={{fontSize:48,marginBottom:16}}>{'\u{1F4CB}'}</div>
            <div style={{fontSize:14}}>此功能正在开发中，敬请期待</div>
          </div>
        </div>
      )}

      {activeTab === 'report' && (
        <div style={{background:'var(--white)',borderRadius:6,padding:20}}>
          <div style={{textAlign:'center',padding:'60px 20px',color:'var(--text-disabled)'}}>
            <div style={{fontSize:48,marginBottom:16}}>{'\u{1F4CB}'}</div>
            <div style={{fontSize:14}}>此功能正在开发中，敬请期待</div>
          </div>
        </div>
      )}

      {activeTab === 'stats' && (
        <div style={{background:'var(--white)',borderRadius:6,padding:20}}>
          <div style={{textAlign:'center',padding:'60px 20px',color:'var(--text-disabled)'}}>
            <div style={{fontSize:48,marginBottom:16}}>{'\u{1F4CB}'}</div>
            <div style={{fontSize:14}}>此功能正在开发中，敬请期待</div>
          </div>
        </div>
      )}

      <FormModal visible={showGroupForm} title={editingGroupId != null ? '编辑排班组' : '新建排班组'} fields={[
        { key: 'name', label: '组名称', required: true, placeholder: '排班组名称' },
        { key: 'departmentName', label: '适用部门', placeholder: '例如：技术部' },
        { key: 'leader', label: '负责人', placeholder: '负责人姓名' },
      ]} form={groupForm} setForm={setGroupForm}
        onClose={() => { setShowGroupForm(false); setEditingGroupId(null); }}
        onConfirm={async () => {
          if (!groupForm.name) return;
          const data = { name: groupForm.name, departmentName: groupForm.departmentName, leader: groupForm.leader };
          try {
            if (editingGroupId != null) { await scheduleGroupApi.update(editingGroupId, data); }
            else { await scheduleGroupApi.create(data); }
          } catch { setError(editingGroupId != null ? '更新失败' : '创建失败'); return; }
          setShowGroupForm(false); setGroupForm({}); setEditingGroupId(null); setDataTick(t => t + 1);
        }}
      />
      <FormModal visible={showSwapForm} title="新建调班申请" fields={[
        { key: 'applicantName', label: '申请人', required: true, placeholder: '申请人姓名' },
        { key: 'originalSchedule', label: '原班次', required: true, placeholder: '例如：白班' },
        { key: 'targetSchedule', label: '目标班次', required: true, placeholder: '例如：夜班' },
        { key: 'swapDate', label: '调班日期', type: 'date' },
        { key: 'reason', label: '原因', placeholder: '调班原因' },
        { key: 'status', label: '状态', type: 'select', options: ['待审批', '已通过', '已驳回'] },
      ]} form={swapForm} setForm={setSwapForm}
        onClose={() => setShowSwapForm(false)}
        onConfirm={async () => {
          if (!swapForm.applicantName || !swapForm.originalSchedule || !swapForm.targetSchedule) return;
          try { await swapRequestApi.create({ applicantName: swapForm.applicantName, originalSchedule: swapForm.originalSchedule, targetSchedule: swapForm.targetSchedule, swapDate: swapForm.swapDate, reason: swapForm.reason, status: swapForm.status || '待审批' }); } catch { setError('创建失败'); return; }
          setShowSwapForm(false); setSwapForm({}); setDataTick(t => t + 1);
        }}
      />
      {showModal && (
        <div style={modalOverlayStyle} onClick={() => setShowModal(false)}>
          <div style={modalContentStyle} onClick={e => e.stopPropagation()}>
            <div style={modalTitleStyle}>{editingId != null ? '编辑排班' : '新增排班'}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={labelStyle}>排班名称 <span style={{ color: 'var(--danger)' }}>*</span></label>
                <input type="text" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                  style={inputStyle} placeholder="请输入排班名称" />
              </div>
              <div>
                <label style={labelStyle}>适用部门</label>
                <select value={form.departmentId} onChange={e => setForm(p => ({ ...p, departmentId: e.target.value }))} style={inputStyle}>
                  <option value="">不限制（全公司）</option>
                  {departments.map(d => <option key={d.id} value={String(d.id)}>{d.name}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>班次类型</label>
                <select value={form.scheduleType} onChange={e => setForm(p => ({ ...p, scheduleType: e.target.value }))} style={inputStyle}>
                  {scheduleTypes.map(t => <option key={t.id} value={t.label}>{t.label}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>日工时（小时）</label>
                <input type="number" value={form.dailyHours} onChange={e => setForm(p => ({ ...p, dailyHours: e.target.value }))}
                  style={inputStyle} min="1" max="24" step="0.5" />
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>开始日期 <span style={{ color: 'var(--danger)' }}>*</span></label>
                  <input type="date" value={form.startDate} onChange={e => setForm(p => ({ ...p, startDate: e.target.value }))} style={inputStyle} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>结束日期 <span style={{ color: 'var(--danger)' }}>*</span></label>
                  <input type="date" value={form.endDate} onChange={e => setForm(p => ({ ...p, endDate: e.target.value }))} style={inputStyle} />
                </div>
              </div>
              {editingId != null && (
                <div>
                  <label style={labelStyle}>状态</label>
                  <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))} style={inputStyle}>
                    {SCHEDULE_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              )}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 20 }}>
              <button onClick={() => setShowModal(false)} style={actionBtnStyle}>取消</button>
              <button onClick={handleSubmit} disabled={submitting || !form.name || !form.startDate || !form.endDate}
                style={{ ...btnPrimaryStyle, opacity: (submitting || !form.name || !form.startDate || !form.endDate) ? 0.5 : 1, cursor: (submitting || !form.name || !form.startDate || !form.endDate) ? 'not-allowed' : 'pointer' }}>
                {submitting ? '提交中...' : editingId != null ? '保存修改' : '创建排班'}
              </button>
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
const emptyCellStyle: React.CSSProperties = { textAlign: 'center', padding: 40, color: 'var(--text-muted)' };
const btnPrimaryStyle: React.CSSProperties = { padding: '5px 14px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 };
const actionBtnStyle: React.CSSProperties = { padding: '5px 12px', background: 'var(--white)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 4, cursor: 'pointer', fontSize: 12 };
const clearBtnStyle: React.CSSProperties = { padding: '4px 10px', background: 'var(--white)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 4, cursor: 'pointer', fontSize: 11 };
const linkBtnStyle: React.CSSProperties = { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: 0 };
const pageBtnStyle: React.CSSProperties = { padding: '3px 10px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 12, color: 'var(--text-secondary)' };
const selectStyle: React.CSSProperties = { padding: '4px 8px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, color: 'var(--text-primary)' };
const searchInputStyle: React.CSSProperties = { border: '1px solid var(--border-color)', borderRadius: 4, padding: '4px 10px', fontSize: 12, minWidth: 180 };
const inputStyle: React.CSSProperties = { width: '100%', border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 10px', fontSize: 12, boxSizing: 'border-box', color: 'var(--text-primary)' };
const labelStyle: React.CSSProperties = { fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4, display: 'block' };
const modalOverlayStyle: React.CSSProperties = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 };
const modalContentStyle: React.CSSProperties = { background: 'var(--white)', borderRadius: 8, width: 520, maxHeight: '80vh', overflow: 'auto', boxShadow: '0 8px 40px rgba(0,0,0,0.12)', padding: 24 };
const modalTitleStyle: React.CSSProperties = { fontSize: 15, fontWeight: 600, marginBottom: 20, color: 'var(--text-primary)' };
