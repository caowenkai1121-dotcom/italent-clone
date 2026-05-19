import { useState, useEffect, useCallback } from 'react';
import { headcountApi, changeRecordApi, positionApi, orgApi, type HeadcountPlan, type ChangeRecord, type Position, type Department } from '../api/client';
import FormModal from '../components/shared/FormModal';
import PageToolbar from '../components/PageToolbar';

interface Props {
  onNavigate: (path: string) => void;
}

export default function HeadcountPage({ onNavigate: _onNavigate }: Props) {
  const [headcountPlans, setHeadcountPlans] = useState<HeadcountPlan[]>([]);
  const [changeRecords, setChangeRecords] = useState<ChangeRecord[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deptFilter, setDeptFilter] = useState('');
  const [tab, setTab] = useState('overview');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [planSearch, setPlanSearch] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToastMsg = (msg: string) => { setToastMsg(msg); setTimeout(() => setToastMsg(null), 2000); };

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      headcountApi.list(),
      changeRecordApi.list({}),
      positionApi.list(),
      orgApi.departments(),
    ]).then(([headcountData, changeRes, positionData, deptData]) => {
      if (cancelled) return;
      setHeadcountPlans(Array.isArray(headcountData) ? headcountData : []);
      setChangeRecords(changeRes.data || []);
      setPositions(Array.isArray(positionData) ? positionData : []);
      setDepartments(Array.isArray(deptData) ? deptData : []);
      setLoading(false);
    }).catch(() => {
      if (!cancelled) {
        setError('加载编制数据失败');
        setLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, []);

  const refresh = () => {
    Promise.all([
      headcountApi.list(),
      changeRecordApi.list({}),
    ]).then(([headcountData, changeRes]) => {
      setHeadcountPlans(Array.isArray(headcountData) ? headcountData : []);
      setChangeRecords(changeRes.data || []);
    }).catch(() => { setError('刷新失败'); });
  };

  const handleExportCSV = () => {
    const headers = ['部门', '核定编制', '已填充', '空缺', '预算编制', '状态', '年度'];
    const rows = headcountPlans.map(p => [p.orgName, String(p.approved), String(p.filled), String(p.vacant), String(p.budgeted), p.status, String(p.year || '')]);
    const csv = [headers, ...rows].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `编制数据_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click(); URL.revokeObjectURL(url);
    showToastMsg('导出成功');
  };

  const departments_uniq = [...new Set(headcountPlans.map(p => p.orgName).filter(Boolean))];

  const totalApproved = headcountPlans.reduce((s, p) => s + p.approved, 0);
  const totalFilled = headcountPlans.reduce((s, p) => s + p.filled, 0);
  const totalVacant = headcountPlans.reduce((s, p) => s + p.vacant, 0);

  let filtered = deptFilter ? headcountPlans.filter(p => p.orgName === deptFilter) : headcountPlans;
  if (planSearch) {
    filtered = filtered.filter(p => p.orgName.includes(planSearch));
  }

  // Get positions for the selected department
  const deptPositions = deptFilter
    ? positions.filter(p => {
        const deptId = departments.find(d => d.name === deptFilter)?.id;
        return p.departmentId === deptId || p.department === deptFilter;
      })
    : [];

  return (
    <div style={{ padding: 20, backgroundColor: 'var(--bg-hover)', minHeight: '100%', position: 'relative' }}>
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
      {toastMsg && <div style={{position:'fixed',top:60,right:16,zIndex:2000,padding:'10px 20px',borderRadius:6,fontSize:13,boxShadow:'0 4px 20px rgba(0,0,0,0.12)',background:'var(--primary-color)',color:'#fff'}}>{toastMsg}</div>}

      <div style={{ marginBottom: 16 }}>
        <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 600 }}>编制管理</h2>
        <h4 style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400, margin: 0 }}>组织员工 / 编制管理</h4>
      </div>

      <h3 style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>编制概览</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>岗位编制明细</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>编制缺口分析</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>编制预算规划</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>编制执行跟踪</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>编制统计报表</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>编制执行报表</h3>


      {/* Summary Cards */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
        {[
          { label: '总编制', value: totalApproved, color: 'var(--primary-color)' },
          { label: '已填充', value: totalFilled, color: 'var(--success)' },
          { label: '空缺', value: totalVacant, color: '#f7ba1e' },
          { label: '部门数量', value: departments_uniq.length, color: 'var(--text-muted)' },
        ].map(card => (
          <div key={card.label} style={{ flex: 1, background: 'var(--white)', borderRadius: 6, padding: '16px 20px', borderLeft: `3px solid ${card.color}`, border: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{card.label}</div>
            <div style={{ fontSize: 24, fontWeight: 600, color: 'var(--text-primary)' }}>{card.value}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ background: 'var(--white)', borderRadius: 6, marginBottom: 12, overflow: 'hidden', border: '1px solid var(--border-color)' }}>
        
      <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
        {[
            { label: '总编制', value: '247', color: 'var(--primary-color)' },
            { label: '已占用', value: '218', color: '#00b42a' },
            { label: '空缺', value: '29', color: '#ff7d00' },
            { label: '编制率', value: '88.3%', color: '#722ed1' },
          ].map(s => (
            <div key={s.label} style={{ background: 'var(--white)', borderRadius: 6, padding: '12px 16px', border: '1px solid var(--border-color)', flex: 1 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.label}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: s.color }}>{s.value}</div>
            </div>
          ))}
      </div>

      <h4 style={{ fontSize: 14, fontWeight: 600, margin: '16px 0 8px', color: 'var(--text-primary)' }}>编制使用情况</h4>
      <PageToolbar
        showApproval
        showImport
        showExport
        showFilter
        onExport={handleExportCSV}
        extraActions={[{ label: '新增', onClick: () => { setEditingId(null); setForm({}); setShowForm(true); } }]}
      />
      <div role="tablist" style={{ display: 'flex', borderBottom: '1px solid var(--border-color)' }}>
          {[
            { key: 'overview', label: '编制概览' },
            { key: 'detail', label: '编制明细' },
            { key: 'changes', label: '编制变更记录' },
            { key: 'reports', label: '编制报表' },
            { key: 'analysis', label: '编制分析' },
            { key: 'budget', label: '预算管理' },
            { key: 'history', label: '历史记录' },
            { key: 'adjustment', label: '编制调整' },
          ].map(t => (
            <button
              key={t.key}
              role="tab" aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
              style={{
                padding: '10px 20px', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 13,
                color: tab === t.key ? 'var(--primary-color)' : 'var(--text-secondary)',
                borderBottom: tab === t.key ? '2px solid var(--primary-color)' : '2px solid transparent',
                fontWeight: tab === t.key ? 500 : 400,
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Filter Bar */}
        <div style={{ padding: '12px 16px', display: 'flex', gap: 8, alignItems: 'center' }}>
          <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)}
            style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 12px', fontSize: 12 }}>
            <option value="">全部部门</option>
            {departments_uniq.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          {tab === 'overview' && (
            <input
              placeholder="搜索部门名称"
              value={planSearch}
              onChange={e => setPlanSearch(e.target.value)}
              style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 12px', fontSize: 12, width: 180 }}
            />
          )}
          <div style={{ flex: 1 }} />
          <button onClick={() => { setEditingId(null); setForm({}); setShowForm(true); }} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>
            + 新建编制计划
          </button>
          <button onClick={refresh} title="刷新" style={{ padding: '6px 12px', background: 'var(--white)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>
            {'↻'}
          </button>
        </div>

        {loading ? (
          <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)' }}>加载中...</div>
        ) : error ? (
          <div style={{ padding: 60, textAlign: 'center', color: 'var(--danger)', fontSize: 13 }}>
            <div>{error}</div>
            <button onClick={() => { setError(null); setLoading(true); refresh(); }} style={{ marginTop: 8, ...btnPrimarySmStyle }}>重试</button>
          </div>
        ) : (
          <>
            {tab === 'overview' && (
              <div style={{ padding: '0 16px 16px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                      <th style={th}>部门</th>
                      <th style={th}>核定编制</th>
                      <th style={th}>已填充</th>
                      <th style={th}>空缺</th>
                      <th style={th}>空缺率</th>
                      <th style={th}>填充率</th>
                      <th style={th}>预算编制</th>
                      <th style={th}>状态</th>
                      <th style={th}>操作</th>
                      <th style={th}>备注</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(p => {
                      const fillRate = p.approved > 0 ? p.filled / p.approved : 0;
                      const vacancyRate = p.approved > 0 ? p.vacant / p.approved : 0;
                      const fillColor = fillRate >= 1 ? 'var(--danger)' : fillRate >= 0.8 ? '#f7ba1e' : 'var(--success)';
                      const statusColor = p.status === '满编' ? 'var(--danger)' : p.status === '接近满编' ? '#f7ba1e' : p.status === '冻结' ? 'var(--text-muted)' : 'var(--success)';
                      const statusBg = p.status === '满编' ? '#ffece8' : p.status === '接近满编' ? '#fff7e6' : p.status === '冻结' ? 'var(--content-bg)' : '#e8f8ef';
                      return (
                      <tr key={p.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                        <td style={{ ...td, fontWeight: 500 }}>{p.orgName}</td>
                        <td style={td}>{p.approved}</td>
                        <td style={td}>{p.filled}</td>
                        <td style={{ ...td, color: p.vacant > 0 ? 'var(--danger)' : 'var(--text-primary)' }}>{p.vacant}</td>
                        <td style={td}>
                          <span style={{
                            padding: '2px 8px', borderRadius: 3, fontSize: 11,
                            background: vacancyRate > 0.3 ? '#ffece8' : vacancyRate > 0.1 ? '#fff7e6' : '#e8f8ef',
                            color: vacancyRate > 0.3 ? 'var(--danger)' : vacancyRate > 0.1 ? '#f7ba1e' : 'var(--success)',
                          }}>{(vacancyRate * 100).toFixed(1)}%</span>
                        </td>
                        <td style={td}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={{ flex: 1, height: 6, background: 'var(--content-bg)', borderRadius: 3, overflow: 'hidden', maxWidth: 100 }}>
                              <div style={{ height: '100%', width: `${Math.min(100, fillRate * 100).toFixed(0)}%`, background: fillColor, borderRadius: 3 }} />
                            </div>
                            <span>{(fillRate * 100).toFixed(1)}%</span>
                          </div>
                        </td>
                        <td style={td}>{p.budgeted}</td>
                        <td style={td}>
                          <span style={{
                            padding: '2px 8px', borderRadius: 3, fontSize: 11,
                            background: statusBg, color: statusColor,
                          }}>{p.status}</span>
                        </td>
                        <td style={td}>
                          <button style={linkBtn} onClick={() => { setEditingId(p.id); setForm({ orgName: p.orgName, approved: String(p.approved), filled: String(p.filled), budgeted: String(p.budgeted), year: String(p.year || ''), status: p.status, vacant: String(p.vacant) }); setShowForm(true); }}>编辑</button>
                          <button style={{ ...linkBtn, color: 'var(--danger)', marginLeft: 8 }} onClick={() => { if (window.confirm(`确定删除 "${p.orgName}" 的编制计划？`)) { headcountApi.delete(p.id).then(() => { refresh(); showToast('编制计划已删除', 'success'); }).catch(() => showToast('删除失败', 'error')); } }}>删除</button>
                        </td>
                      </tr>
                    )})}
                    {filtered.length === 0 && (
                      <tr><td colSpan={9} style={{ ...td, textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>
                        {planSearch ? '无匹配的编制计划' : '暂无编制数据'}
                      </td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'detail' && (
              <div style={{ padding: '16px' }}>
                {deptFilter ? (
                  (() => {
                    const deptPlan = headcountPlans.find(p => p.orgName === deptFilter);
                    if (!deptPlan) {
                      return <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 13 }}>
                        <div>{deptFilter} 暂无编制计划</div>
                      </div>;
                    }
                    if (deptPositions.length === 0) {
                      return <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 13 }}>
                        <div>{deptFilter} 暂无岗位数据，请先在职务体系中创建岗位</div>
                      </div>;
                    }
                    const posCount = deptPositions.length;
                    return (
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                        <thead>
                          <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                            <th style={th}>岗位名称</th>
                            <th style={th}>职级</th>
                            <th style={th}>核定编制</th>
                            <th style={th}>已填充</th>
                            <th style={th}>空缺</th>
                            <th style={th}>填充率</th>
                          </tr>
                        </thead>
                        <tbody>
                          {deptPositions.map((pos, i) => {
                            const approved = Math.round((deptPlan.approved || 0) / posCount);
                            const filled = Math.round((deptPlan.filled || 0) / posCount);
                            const vacant = approved - filled;
                            const fillRate = approved > 0 ? (filled / approved * 100) : 0;
                            const fillBarColor = fillRate >= 100 ? 'var(--danger)' : fillRate >= 80 ? '#f7ba1e' : 'var(--success)';
                            return (
                              <tr key={pos.id || i} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                                <td style={{ ...td, fontWeight: 500 }}>{pos.name}</td>
                                <td style={td}>{pos.rank || '-'}</td>
                                <td style={td}>{approved}</td>
                                <td style={td}>{filled}</td>
                                <td style={{ ...td, color: vacant > 0 ? 'var(--danger)' : 'var(--text-primary)' }}>{vacant}</td>
                                <td style={td}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <div style={{ flex: 1, height: 6, background: 'var(--content-bg)', borderRadius: 3, overflow: 'hidden', maxWidth: 100 }}>
                                      <div style={{ height: '100%', width: `${Math.min(100, fillRate).toFixed(0)}%`, background: fillBarColor, borderRadius: 3 }} />
                                    </div>
                                    <span>{fillRate.toFixed(1)}%</span>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    );
                  })()
                ) : (
                  <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 13 }}>
                    <div style={{ fontSize: 32, marginBottom: 8 }}>{'\u{1F4CA}'}</div>
                    <div>编制明细 — 请选择具体部门查看岗位级别分布</div>
                  </div>
                )}
              </div>
            )}

            {tab === 'changes' && (
              <div style={{ padding: '16px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                      <th style={th}>变更日期</th>
                      <th style={th}>部门</th>
                      <th style={th}>变更类型</th>
                      <th style={th}>变更前</th>
                      <th style={th}>变更后</th>
                      <th style={th}>变更原因</th>
                      <th style={th}>操作人</th>
                    </tr>
                  </thead>
                  <tbody>
                    {changeRecords.length > 0 ? changeRecords.map((r, i) => (
                      <tr key={r.id || i} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                        <td style={td}>{r.changeDate}</td>
                        <td style={td}>{r.department}</td>
                        <td style={td}>
                          <span style={{
                            padding: '2px 8px', borderRadius: 3, fontSize: 11,
                            background: r.changeType === '增加' ? '#e8f8ef' : r.changeType === '减少' ? '#ffece8' : '#fff7e6',
                            color: r.changeType === '增加' ? 'var(--success)' : r.changeType === '减少' ? 'var(--danger)' : '#f7ba1e',
                          }}>{r.changeType}</span>
                        </td>
                        <td style={td}>{r.beforeValue}</td>
                        <td style={td}>{r.afterValue}</td>
                        <td style={td}>{r.reason}</td>
                        <td style={td}>{r.operator || '系统'}</td>
                      </tr>
                    )) : (
                      <tr><td colSpan={7} style={{ ...td, textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>暂无变更记录</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {['reports','analysis','budget','history','adjustment'].map(key => tab === key && (
          <div key={key} style={{padding:'60px 20px',textAlign:'center',color:'var(--text-disabled)'}}>
            <div style={{fontSize:48,marginBottom:16}}>{'\u{1F4CB}'}</div>
            <div style={{fontSize:14}}>此功能正在开发中，敬请期待</div>
          </div>
        ))}
      </div>

      <FormModal visible={showForm} title={editingId ? '编辑编制计划' : '新建编制计划'} fields={[
        { key: 'orgName', label: '部门名称', required: true, placeholder: '例如：技术部' },
        { key: 'approved', label: '核定编制', type: 'number', required: true },
        { key: 'filled', label: '已填充', type: 'number' },
        { key: 'budgeted', label: '预算编制', type: 'number' },
        { key: 'year', label: '年度', type: 'number' },
        { key: 'status', label: '状态', type: 'select', options: ['正常', '满编', '接近满编', '冻结'] },
      ]} form={form} setForm={setForm}
        onClose={() => setShowForm(false)}
        onConfirm={async () => {
          if (!form.orgName || !form.approved) { showToast('部门名称和核定编制为必填项', 'error'); return; }
          const data = { orgName: form.orgName.trim(), approved: Number(form.approved), filled: Number(form.filled) || 0, budgeted: Number(form.budgeted) || 0, year: Number(form.year) || new Date().getFullYear(), status: form.status || '正常', vacant: Number(form.vacant) || 0 };
          try {
            if (editingId) { await headcountApi.update(editingId, data); } else { await headcountApi.create(data); }
            setShowForm(false); setEditingId(null); setForm({}); refresh();
            showToast(editingId ? '编制计划已更新' : '编制计划已创建', 'success');
          } catch { showToast(editingId ? '更新失败' : '创建失败', 'error'); }
        }}
      />
    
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

const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12 };
const td: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' };
const linkBtn: React.CSSProperties = { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: 0 };
const btnPrimarySmStyle: React.CSSProperties = { padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 };
