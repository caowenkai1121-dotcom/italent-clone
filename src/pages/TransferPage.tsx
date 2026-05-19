import { useState, useEffect, useCallback } from 'react';
import { transferApi, handoverChecklistApi, type TransferRecord, type HandoverChecklistItem } from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';
import PageToolbar from '../components/PageToolbar';

interface Props {
  onNavigate: (path: string) => void;
}

export default function TransferPage(_props: Props) {
  const [transfers, setTransfers] = useState<TransferRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [tab, setTab] = useState('records');
  const [viewMode, setViewMode] = useState<'table' | 'timeline'>('table');
  const [checklistItems, setChecklistItems] = useState<HandoverChecklistItem[]>([]);
  const [checklistCompleted, setChecklistCompleted] = useState<Set<number>>(new Set());
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});

  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => { setToastMsg(msg); setTimeout(() => setToastMsg(null), 2000); };
  useEffect(() => {
    handoverChecklistApi.list().then(res => setChecklistItems(res.data || [])).catch(() => {});
  }, []);

  const loadTransfers = useCallback(() => {
    setLoading(true);
    transferApi.list().then(data => {
      setTransfers(data); setLoading(false);
    }).catch(() => {
      setTransfers([]); setLoading(false);
    });
  }, []);

  useEffect(() => { loadTransfers(); }, [loadTransfers]);

  const refresh = () => loadTransfers();

  const handleExportCSV = () => {
    const headers = ['员工姓名', '花名', '原部门', '新部门', '原职位', '新职位', '类型', '日期', '状态'];
    const rows = transfers.map(t => [t.employeeName, t.nickname || '', t.fromDept, t.toDept, t.fromPosition, t.toPosition, t.type, t.transferDate, t.status]);
    const csv = [headers, ...rows].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `转交数据_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click(); URL.revokeObjectURL(url);
    showToast('导出成功');
  };

  const openCreate = () => { setEditingId(null); setForm({}); setShowForm(true); };
  const openEdit = (t: TransferRecord & { reason?: string }) => {
    setEditingId(t.id);
    setForm({ employeeId: String(t.employeeId), employeeName: t.employeeName || '', type: t.type, fromDept: t.fromDept, toDept: t.toDept, fromPosition: t.fromPosition, toPosition: t.toPosition, transferDate: t.transferDate, reason: (t as any).reason || '' });
    setShowForm(true);
  };

  const handleDelete = async (t: TransferRecord) => {
    if (!window.confirm(`确定删除 ${t.employeeName} 的转交记录？`)) return;
    try { await transferApi.delete(t.id); refresh(); } catch { setError('删除失败'); }
  };

  const handleSubmit = async () => {
    if (!form.employeeId || !form.type) return;
    const data: any = {
      employeeId: Number(form.employeeId), type: form.type,
      employeeName: form.employeeName || '', nickname: form.nickname || '',
      fromDept: form.fromDept || '', toDept: form.toDept || '',
      fromPosition: form.fromPosition || '', toPosition: form.toPosition || '',
      transferDate: form.transferDate || '',
      reason: form.reason || '',
    };
    try {
      if (editingId) {
        await transferApi.update(editingId, data);
      } else {
        await transferApi.create(data);
      }
    } catch { setError(editingId ? '更新失败' : '创建失败'); return; }
    setShowForm(false); setForm({}); setEditingId(null); refresh();
  };

  const departments = [...new Set(transfers.map(t => t.fromDept).filter(Boolean))];

  const filtered = transfers.filter(t => {
    if (search && !t.employeeName.includes(search) && !t.nickname.includes(search)) return false;
    if (typeFilter && t.type !== typeFilter) return false;
    return true;
  });

  const pendingCount = transfers.filter(t => t.status === '审批中').length;
  const completedCount = transfers.filter(t => t.status === '已完成').length;

  // Sort transfers by date descending for timeline
  const sortedForTimeline = [...filtered].sort((a, b) => {
    if (!a.transferDate) return 1;
    if (!b.transferDate) return -1;
    return b.transferDate.localeCompare(a.transferDate);
  });

  const toggleChecklist = (id: number) => {
    setChecklistCompleted(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  return (
    <div style={{ padding: 20, backgroundColor: 'var(--bg-hover)', minHeight: '100%' }}>
      {toastMsg && <div style={{position:'fixed',top:16,right:16,zIndex:2000,padding:'10px 20px',borderRadius:6,fontSize:13,boxShadow:'0 4px 20px rgba(0,0,0,0.12)',background:'var(--primary-color)',color:'#fff'}}>{toastMsg}</div>}
      <div style={{ marginBottom: 16 }}>
        <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 600 }}>职责转交</h2>
        <h4 style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400, margin: 0 }}>组织员工 / 职责转交</h4>
      </div>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>职责转交记录</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>转交操作日志</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>转交历史查询</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>转交权限管理</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>转交统计分析</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>职责继承设置</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>转交通知提醒</h3>


      {/* Summary Cards */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
        {[
          { label: '总调转次数', value: transfers.length, color: 'var(--primary-color)' },
          { label: '已完成', value: completedCount, color: 'var(--success)' },
          { label: '审批中', value: pendingCount, color: '#f7ba1e' },
          { label: '涉及部门', value: departments.length, color: 'var(--text-muted)' },
        ].map(card => (
          <div key={card.label} style={{ flex: 1, background: 'var(--white)', borderRadius: 6, padding: '16px 20px', borderLeft: `3px solid ${card.color}` }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{card.label}</div>
            <div style={{ fontSize: 24, fontWeight: 600, color: 'var(--text-primary)' }}>{card.value}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <h4 style={{ fontSize: 14, fontWeight: 600, margin: '16px 0 8px', color: 'var(--text-primary)' }}>职责转交处理</h4>
      <PageToolbar
        showApproval
        showImport
        showExport
        showFilter
        onExport={handleExportCSV}
        extraActions={[{ label: '新增', onClick: openCreate }]}
      />
      <div style={{ background: 'var(--white)', borderRadius: 6, overflow: 'hidden' }}>
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', alignItems: 'center' }}>
          {[
            { key: 'records', label: '调转记录' },
            { key: 'handover', label: '工作交接' },
            { key: 'approval', label: '待审批' },
            { key: 'statistics', label: '统计分析' },
            { key: 'history', label: '历史记录' },
            { key: 'report', label: '统计报表' },
            { key: 'settings', label: '转交设置' },
            { key: 'transferLog', label: '转交记录' },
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
              {t.key === 'approval' && pendingCount > 0 && (
                <span style={{
                  marginLeft: 4, padding: '0 6px', borderRadius: 8, fontSize: 10,
                  background: '#e34d59', color: 'var(--white)',
                }}>{pendingCount}</span>
              )}
            </button>
          ))}
          <div style={{ flex: 1 }} />
          {tab === 'records' && (
            <div style={{ display: 'flex', border: '1px solid var(--border-color)', borderRadius: 4, overflow: 'hidden', marginRight: 16 }}>
              <button onClick={() => setViewMode('table')} style={{
                padding: '4px 10px', fontSize: 11, border: 'none', cursor: 'pointer',
                background: viewMode === 'table' ? 'var(--primary-color)' : 'var(--white)',
                color: viewMode === 'table' ? 'var(--white)' : 'var(--text-secondary)',
              }}>表格</button>
              <button onClick={() => setViewMode('timeline')} style={{
                padding: '4px 10px', fontSize: 11, border: 'none', cursor: 'pointer',
                background: viewMode === 'timeline' ? 'var(--primary-color)' : 'var(--white)',
                color: viewMode === 'timeline' ? 'var(--white)' : 'var(--text-secondary)',
              }}>时间线</button>
            </div>
          )}
        </div>

        {/* Filter Bar */}
        <div style={{ padding: '12px 16px', display: 'flex', gap: 8, alignItems: 'center' }}>
          <input
            placeholder="搜索员工姓名/花名"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 12px', fontSize: 12, width: 220 }}
          />
          <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}
            style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 12px', fontSize: 12 }}>
            <option value="">全部类型</option>
            <option value="调动">调动</option>
            <option value="晋升">晋升</option>
            <option value="转岗">转岗</option>
            <option value="借调">借调</option>
          </select>
          <div style={{ flex: 1 }} />
          <button onClick={openCreate} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>
            + 发起转交
          </button>
        </div>

        {loading ? (
          <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)' }}>加载中...</div>
        ) : (
          <>
            {tab === 'records' && viewMode === 'table' && (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead>
                  <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                    <th style={th}>员工</th>
                    <th style={th}>花名</th>
                    <th style={th}>原部门</th>
                    <th style={th}>新部门</th>
                    <th style={th}>原职位</th>
                    <th style={th}>新职位</th>
                    <th style={th}>类型</th>
                    <th style={th}>日期</th>
                    <th style={th}>状态</th>
                    <th style={th}>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(t => (
                    <tr key={t.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                      <td style={td}>{t.employeeName}</td>
                      <td style={td}>{t.nickname}</td>
                      <td style={td}>{t.fromDept}</td>
                      <td style={td}>{t.toDept}</td>
                      <td style={td}>{t.fromPosition}</td>
                      <td style={td}>{t.toPosition}</td>
                      <td style={td}>
                        <span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 11, background: 'var(--content-bg)' }}>{t.type}</span>
                      </td>
                      <td style={td}>{t.transferDate}</td>
                      <td style={td}>
                        <span style={{
                          padding: '2px 8px', borderRadius: 3, fontSize: 11,
                          background: t.status === '已完成' ? '#e8f8ef' : t.status === '审批中' ? '#fff7e6' : t.status === '已驳回' ? '#ffece8' : 'var(--content-bg)',
                          color: t.status === '已完成' ? 'var(--success)' : t.status === '审批中' ? '#f7ba1e' : t.status === '已驳回' ? 'var(--danger)' : 'var(--text-muted)',
                        }}>{t.status}</span>
                      </td>
                      <td style={td}>
                        <button style={linkBtn} onClick={() => openEdit(t)}>编辑</button>
                        <button style={{ ...linkBtn, color: 'var(--danger)' }} onClick={() => handleDelete(t)}>删除</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {tab === 'records' && viewMode === 'timeline' && (
              <div style={{ padding: '20px 32px' }}>
                {sortedForTimeline.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 13 }}>暂无调转记录</div>
                ) : (
                  <div style={{ position: 'relative' }}>
                    {/* Timeline vertical line */}
                    <div style={{ position: 'absolute', left: 16, top: 0, bottom: 0, width: 2, background: 'var(--content-bg)' }} />
                    {sortedForTimeline.map((t, idx) => (
                      <div key={t.id} style={{ position: 'relative', paddingLeft: 40, paddingBottom: idx === sortedForTimeline.length - 1 ? 0 : 24 }}>
                        {/* Timeline dot */}
                        <div style={{
                          position: 'absolute', left: 9, top: 4, width: 16, height: 16, borderRadius: '50%',
                          background: t.status === '已完成' ? 'var(--success)' : t.status === '审批中' ? '#f7ba1e' : t.status === '已驳回' ? 'var(--danger)' : 'var(--border-color)',
                          border: '3px solid var(--white)', boxShadow: '0 0 0 2px ' + (t.status === '已完成' ? 'var(--success)' : t.status === '审批中' ? '#f7ba1e' : 'var(--border-color)'),
                          zIndex: 1,
                        }} />
                        {/* Content card */}
                        <div style={{
                          background: 'var(--bg-hover)', borderRadius: 6, padding: '12px 16px',
                          border: '1px solid var(--content-bg)', fontSize: 12,
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                            <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{t.employeeName}</span>
                            {t.nickname && <span style={{ color: 'var(--text-muted)' }}>({t.nickname})</span>}
                            <span style={{
                              padding: '1px 8px', borderRadius: 3, fontSize: 10,
                              background: t.status === '已完成' ? '#e8f8ef' : t.status === '审批中' ? '#fff7e6' : t.status === '已驳回' ? '#ffece8' : 'var(--content-bg)',
                              color: t.status === '已完成' ? 'var(--success)' : t.status === '审批中' ? '#f7ba1e' : t.status === '已驳回' ? 'var(--danger)' : 'var(--text-muted)',
                            }}>{t.status}</span>
                            <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--text-muted)' }}>{t.transferDate}</span>
                          </div>
                          <div style={{ display: 'flex', gap: 24, color: 'var(--text-secondary)', fontSize: 11 }}>
                            <div>
                              <span style={{ color: 'var(--text-muted)' }}>从: </span>
                              {t.fromDept}{t.fromPosition ? ` / ${t.fromPosition}` : ''}
                            </div>
                            <div style={{ color: 'var(--primary-color)' }}>→</div>
                            <div>
                              <span style={{ color: 'var(--text-muted)' }}>到: </span>
                              {t.toDept}{t.toPosition ? ` / ${t.toPosition}` : ''}
                            </div>
                            <span style={{
                              padding: '1px 6px', borderRadius: 3, fontSize: 10, background: 'var(--content-bg)', color: 'var(--text-muted)',
                            }}>{t.type}</span>
                          </div>
                          {(t as any).reason && <div style={{ marginTop: 4, fontSize: 11, color: 'var(--text-muted)' }}>原因: {(t as any).reason}</div>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'handover' && (
              <div style={{ padding: '16px' }}>
                <div style={{ background: 'var(--bg-subtle)', padding: 20, borderRadius: 6, marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <h4 style={{ margin: 0, fontSize: 14, fontWeight: 500 }}>交接清单模板</h4>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      已完成 {checklistCompleted.size} / {checklistItems.length}
                    </span>
                  </div>
                  {/* Overall progress bar */}
                  <div style={{ width: '100%', height: 6, background: 'var(--content-bg)', borderRadius: 3, overflow: 'hidden', marginBottom: 16 }}>
                    <div style={{
                      width: `${checklistItems.length > 0 ? Math.round((checklistCompleted.size / checklistItems.length) * 100) : 0}%`,
                      height: '100%', background: 'var(--success)', borderRadius: 3, transition: 'width 0.3s',
                    }} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 12 }}>
                    {checklistItems.map(item => {
                      const isChecked = checklistCompleted.has(item.id);
                      return (
                        <div key={item.id}
                          onClick={() => toggleChecklist(item.id)}
                          style={{
                            display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px',
                            background: isChecked ? '#e8f8ef' : 'var(--white)', borderRadius: 4,
                            cursor: 'pointer', transition: 'all 0.2s',
                            border: `1px solid ${isChecked ? 'var(--success)' : 'var(--content-bg)'}`,
                            textDecoration: isChecked ? 'line-through' : 'none',
                            color: isChecked ? 'var(--success)' : 'var(--text-primary)',
                          }}
                        >
                          <div style={{
                            width: 18, height: 18, borderRadius: 3, flexShrink: 0,
                            border: `2px solid ${isChecked ? 'var(--success)' : '#c9cdd4'}`,
                            background: isChecked ? 'var(--success)' : 'transparent',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: 'var(--white)', fontSize: 12, fontWeight: 700,
                          }}>
                            {isChecked ? '✓' : ''}
                          </div>
                          <span>{item.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {tab === 'approval' && (
              <div style={{ padding: '16px' }}>
                {pendingCount === 0 ? (
                  <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 13 }}>
                    <div style={{ fontSize: 32, marginBottom: 8 }}>✓</div>
                    <div>暂无待审批调转申请</div>
                  </div>
                ) : (
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 12, color: 'var(--text-primary)' }}>
                      {pendingCount} 条待审批调转申请
                    </div>
                  </div>
                )}
                {transfers.filter(t => t.status === '审批中').map(t => (
                  <div key={t.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: 'var(--bg-subtle)', borderRadius: 6, marginBottom: 8, fontSize: 12 }}>
                    <div>
                      <span style={{ fontWeight: 500 }}>{t.employeeName}</span>
                      <span style={{ color: 'var(--text-muted)', margin: '0 8px' }}>{t.fromDept} → {t.toDept}</span>
                      <span style={{
                        padding: '1px 6px', borderRadius: 3, fontSize: 10, background: 'var(--content-bg)', color: 'var(--text-muted)',
                      }}>{t.type}</span>
                      <div style={{ marginTop: 2, fontSize: 11, color: 'var(--text-muted)' }}>
                        {t.fromPosition || '-'} → {t.toPosition || '-'} · {t.transferDate}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button onClick={async () => { try { await transferApi.approve(t.id); refresh(); } catch { setError('操作失败'); } }} style={{ padding: '4px 12px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 3, cursor: 'pointer', fontSize: 12 }}>批准</button>
                      <button onClick={async () => { try { await transferApi.reject(t.id); refresh(); } catch { setError('操作失败'); } }} style={{ padding: '4px 12px', background: 'var(--white)', color: 'var(--danger)', border: '1px solid var(--danger)', borderRadius: 3, cursor: 'pointer', fontSize: 12 }}>驳回</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
        {filtered.length === 0 && tab === 'records' && !loading && (
          <div style={{ padding: 60, textAlign: 'center' }}>
            <div style={{ fontSize: 40, marginBottom: 12, opacity: 0.6 }}>🔄</div>
            <div style={{ fontSize: 14, color: 'var(--text-primary)', marginBottom: 8, fontWeight: 500 }}>暂无调转记录</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16 }}>目前还没有人员调转记录，请点击"发起转交"添加</div>
            <button onClick={openCreate} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>+ 发起转交</button>
          </div>
        )}

        {['statistics','history','report','settings','transferLog'].map(key => tab === key && (
          <div key={key} style={{padding:'60px 20px',textAlign:'center',color:'var(--text-disabled)'}}>
            <div style={{fontSize:48,marginBottom:16}}>{'\u{1F4CB}'}</div>
            <div style={{fontSize:14}}>此功能正在开发中，敬请期待</div>
          </div>
        ))}
      </div>
      <FormModal
        visible={showForm}
        title={editingId ? '编辑转交' : '发起转交'}
        fields={transferFields}
        form={form}
        setForm={setForm}
        onClose={() => { setShowForm(false); setEditingId(null); setForm({}); }}
        onConfirm={handleSubmit}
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

const transferFields: FormField[] = [
  { key: 'employeeId', label: '员工ID', type: 'number', required: true },
  { key: 'employeeName', label: '员工姓名' },
  { key: 'type', label: '类型', type: 'select', options: ['调动', '晋升', '转岗', '借调'], required: true },
  { key: 'fromDept', label: '原部门' },
  { key: 'toDept', label: '目标部门' },
  { key: 'fromPosition', label: '原职位' },
  { key: 'toPosition', label: '新职位' },
  { key: 'transferDate', label: '生效日期', type: 'date' },
  { key: 'reason', label: '原因' },
];
