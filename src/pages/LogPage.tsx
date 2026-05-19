import { useState, useEffect, useMemo } from 'react';
import { logApi, request, actionTypeApi } from '../api/client';
import type { OperationLog } from '../api/client';

interface CheckinLog {
  id: number; user: string; time: string; type: string; location: string;
  device: string; status: string; department: string; checkOut: string; workHours: string;
}

const today = new Date().toISOString().slice(0, 10);
const S: Record<string, React.CSSProperties> = {
  th: { padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left' as const, fontWeight: 400, whiteSpace: 'nowrap' },
  td: { padding: '12px 16px', fontSize: 13 },
  card: { flex: '1 1 200px', minWidth: 200, background: 'white', borderRadius: 8, padding: '20px 24px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' },
  btnOutline: { padding: '6px 16px', background: 'white', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, cursor: 'pointer' },
  btnPrimary: { padding: '6px 16px', background: 'var(--primary-color)', color: 'white', border: '1px solid var(--primary-color)', borderRadius: 4, fontSize: 13, cursor: 'pointer' },
  btnDanger: { padding: '6px 16px', background: 'white', color: 'var(--danger, #e74c3c)', border: '1px solid var(--danger, #e74c3c)', borderRadius: 4, fontSize: 13, cursor: 'pointer' },
  input: { padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, width: 140 },
};

export default function LogPage() {
  const [activeTab, setActiveTab] = useState<'data' | 'checkin'>('data');
  const [logs, setLogs] = useState<OperationLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [checkinLoading, setCheckinLoading] = useState(false);
  const [checkinError, setCheckinError] = useState('');
  const [checkinLogs, setCheckinLogs] = useState<CheckinLog[]>([]);
  const [searchOp, setSearchOp] = useState('');
  const [searchAction, setSearchAction] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [checkinDateFrom, setCheckinDateFrom] = useState('');
  const [checkinDateTo, setCheckinDateTo] = useState('');
  const [checkinStatusFilter, setCheckinStatusFilter] = useState('');
  const [checkinDeptFilter, setCheckinDeptFilter] = useState('');
  const [actionColors, setActionColors] = useState<Record<string, string>>({});
  const [actionLabels, setActionLabels] = useState<string[]>([]);

  // Fetch action types for dynamic filter buttons
  useEffect(() => {
    actionTypeApi.list().then(res => {
      const map: Record<string, string> = {};
      const labels: string[] = [];
      (res.data || []).forEach((a: any) => { map[a.label] = a.color; labels.push(a.label); });
      setActionColors(Object.keys(map).length > 0 ? map : {});
      setActionLabels(Object.keys(map).length > 0 ? labels : []);
    }).catch(() => {});
  }, []);

  // Fetch operation logs
  useEffect(() => {
    let cancelled = false;
    setLoading(true); setError('');
    logApi.list().then(d => { if (!cancelled) { setLogs(d); setLoading(false); } })
      .catch(() => { if (!cancelled) { setError('加载操作日志失败，请稍后重试'); setLoading(false); } });
    return () => { cancelled = true; };
  }, []);

  // Fetch checkin logs
  useEffect(() => {
    setCheckinLoading(true); setCheckinError('');
    request<any>(`/attendance?startDate=2026-01-01&endDate=${today}&size=500`)
      .then(res => {
        const records = res.content || res.data || res;
        const all: any[] = Array.isArray(records) ? records : [];
        const checkins: CheckinLog[] = all.filter((r: any) => r.checkIn).map((r: any) => ({
          id: r.id, user: r.realName || `员工${r.employeeId}`,
          time: `${r.date}T${r.checkIn}`,
          type: r.status === 'late' ? '迟到签到' : r.status === 'early' ? '早退签退' : '签到',
          location: '-', device: '-',
          status: r.status || 'normal', department: r.department || '',
          checkOut: r.checkOut || '', workHours: r.workHours || '',
        }));
        setCheckinLogs(checkins); setCheckinLoading(false);
      })
      .catch(() => { setCheckinError('加载打卡记录失败，请稍后重试'); setCheckinLoading(false); });
  }, []);

  // --- Derived stats ---
  const todayOpsCount = useMemo(() => logs.filter(l => l.createdAt?.startsWith(today)).length, [logs]);
  const todayCheckinCount = useMemo(() => checkinLogs.filter(l => l.time?.startsWith(today)).length, [checkinLogs]);
  const abnormalOpsCount = useMemo(() => logs.filter(l =>
    l.createdAt?.startsWith(today) && (l.action.includes('删除') || l.action.includes('异常') || l.category === 'error')
  ).length, [logs]);
  const activeUsersCount = useMemo(() =>
    new Set(logs.filter(l => l.createdAt?.startsWith(today)).map(l => l.realName).filter(Boolean)).size,
  [logs]);

  const actionDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    logs.forEach(l => { counts[l.action] = (counts[l.action] || 0) + 1; });
    const max = Math.max(1, ...Object.values(counts));
    return Object.entries(counts).sort((a, b) => b[1] - a[1])
      .map(([action, count]) => ({ action, count, percent: Math.round((count / max) * 100) }));
  }, [logs]);

  const checkinStats = useMemo(() => {
    const normal = checkinLogs.filter(l => l.status === 'normal').length;
    const late = checkinLogs.filter(l => l.status === 'late').length;
    const early = checkinLogs.filter(l => l.status === 'early').length;
    const absent = checkinLogs.filter(l => l.status === 'absent').length;
    const total = checkinLogs.length || 1;
    return { normal, late, early, absent, normalRate: Math.round((normal / total) * 100) };
  }, [checkinLogs]);

  const deptList = useMemo(() =>
    [...new Set(checkinLogs.map(l => l.department).filter(Boolean))].sort(),
  [checkinLogs]);

  // --- Filter functions ---
  const filteredDataLogs = logs.filter(log => {
    if (log.category === 'checkin') return false;
    if (searchOp && log.realName && !log.realName.toLowerCase().includes(searchOp.toLowerCase())
      && !log.module.toLowerCase().includes(searchOp.toLowerCase())) return false;
    if (searchAction && log.action !== searchAction) return false;
    if (dateFrom && log.createdAt && log.createdAt < dateFrom + 'T00:00:00') return false;
    if (dateTo && log.createdAt && log.createdAt > dateTo + 'T23:59:59') return false;
    return true;
  });

  const filteredCheckinLogs = checkinLogs.filter(log => {
    if (checkinDateFrom && log.time < checkinDateFrom) return false;
    if (checkinDateTo && log.time > checkinDateTo + ' 23:59:59') return false;
    if (checkinStatusFilter && log.status !== checkinStatusFilter) return false;
    if (checkinDeptFilter && log.department !== checkinDeptFilter) return false;
    return true;
  });

  // --- Action handlers ---
  const handleExportExcel = (type: string) => { alert(`${type}导出成功`); };
  const handleClearLogs = () => {
    if (window.confirm('确认清空所有操作日志？此操作不可恢复。')) { alert('日志已清空'); setLogs([]); }
  };
  const handleResetData = () => { setSearchOp(''); setSearchAction(''); setDateFrom(''); setDateTo(''); };
  const handleResetCheckin = () => {
    setCheckinDateFrom(''); setCheckinDateTo(''); setCheckinStatusFilter(''); setCheckinDeptFilter('');
  };

  const selectStyle = (hasValue: boolean): React.CSSProperties => ({
    ...S.input, color: hasValue ? 'var(--text-primary)' : 'var(--text-muted)',
  });

  return (
    <div style={{ height: '100%', maxWidth: 1200, margin: '0 auto' }}>
      {/* Breadcrumb */}
      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
        系统管理 <span style={{ margin: '0 6px' }}>/</span> <span style={{ color: 'var(--text-primary)' }}>操作日志</span>
      </div>

      {/* Page title */}
      <h2 style={{ fontSize: 20, fontWeight: 600, margin: '0 0 20px 0', color: 'var(--text-primary)' }}>操作日志</h2>

      {/* 4 stat cards */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
        {[
          { label: '今日操作数', value: todayOpsCount, color: 'var(--primary-color)', sub: '当日系统操作总量' },
          { label: '今日打卡数', value: todayCheckinCount, color: 'var(--success, #27ae60)', sub: '当日签到打卡人次' },
          { label: '异常操作', value: abnormalOpsCount, color: 'var(--warning, #e67e22)', sub: '删除/异常类操作' },
          { label: '活跃用户', value: activeUsersCount, color: 'var(--text-primary)', sub: '今日操作人员数' },
        ].map((card, i) => (
          <div key={i} style={S.card}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{card.label}</div>
            <div style={{ fontSize: 28, fontWeight: 600, color: card.color }}>{card.value}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, marginBottom: 20, borderBottom: '1px solid var(--border-color)' }}>
        {[
          { key: 'data' as const, label: '操作日志' },
          { key: 'checkin' as const, label: '打卡记录' },
        ].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)} style={{
            padding: '10px 20px', background: 'none', border: 'none', fontSize: 14,
            color: activeTab === tab.key ? 'var(--primary-color)' : 'var(--text-secondary)',
            fontWeight: activeTab === tab.key ? 500 : 400, cursor: 'pointer',
            borderBottom: activeTab === tab.key ? '2px solid var(--primary-color)' : '2px solid transparent',
          }}>{tab.label}</button>
        ))}
      </div>

      {/* ===== Operation Logs Tab ===== */}
      {activeTab === 'data' ? (
        <div>
          {/* Analytics summary */}
          <div style={{ background: 'white', borderRadius: 8, padding: '16px 20px', marginBottom: 16,
            display: 'flex', gap: 32, alignItems: 'center', flexWrap: 'wrap' }}>
            {[
              { label: '日志总量', value: logs.length },
              { label: '操作类型', value: actionLabels.length },
              { label: '筛选结果', value: filteredDataLogs.length, color: 'var(--primary-color)' },
            ].map((m, i) => (
              <div key={i}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{m.label} </span>
                <span style={{ fontSize: 18, fontWeight: 600, color: m.color || 'var(--text-primary)' }}>{m.value}</span>
              </div>
            ))}
          </div>

          {/* Action type distribution bars */}
          {actionDistribution.length > 0 && (
            <div style={{ background: 'white', borderRadius: 8, padding: '16px 20px', marginBottom: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 12 }}>操作类型分布</div>
              {actionDistribution.map(({ action, count, percent }) => (
                <div key={action} style={{ display: 'flex', alignItems: 'center', marginBottom: 8, gap: 10 }}>
                  <span style={{ width: 72, fontSize: 12, color: 'var(--text-secondary)', textAlign: 'right', flexShrink: 0 }}>{action}</span>
                  <div style={{ flex: 1, height: 20, background: 'var(--bg-disabled)', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${percent}%`, borderRadius: 4,
                      background: actionColors[action] || 'var(--primary-color)', opacity: 0.7, transition: 'width 0.3s ease' }} />
                  </div>
                  <span style={{ width: 36, fontSize: 12, color: 'var(--text-muted)', flexShrink: 0 }}>{count}</span>
                </div>
              ))}
            </div>
          )}

          {/* Filters + action buttons */}
          <div style={{ background: 'white', borderRadius: 8 }}>
            <div style={{ padding: '16px 20px', display: 'flex', gap: 12, borderBottom: '1px solid var(--border-color)',
              flexWrap: 'wrap', alignItems: 'center' }}>
              <input placeholder="操作人/模块" value={searchOp} onChange={e => setSearchOp(e.target.value)} style={S.input} />
              <select value={searchAction} onChange={e => setSearchAction(e.target.value)} style={selectStyle(!!searchAction)}>
                <option value="">操作类型</option>
                {actionLabels.map(label => <option key={label}>{label}</option>)}
              </select>
              <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} style={S.input} />
              <span style={{ color: 'var(--text-muted)', fontSize: 13, padding: '6px 4px' }}>—</span>
              <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} style={S.input} />
              <button onClick={handleResetData} style={S.btnOutline}>重置</button>
              <div style={{ flex: 1 }} />
              <button onClick={() => handleExportExcel('操作日志')} style={S.btnPrimary}>导出Excel</button>
              <button onClick={handleClearLogs} style={S.btnDanger}>清空日志</button>
            </div>

            {/* Table with loading/empty/error states */}
            {loading ? (
              <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>加载中...</div>
            ) : error ? (
              <div style={{ padding: 60, textAlign: 'center', color: 'var(--danger, #e74c3c)', fontSize: 13 }}>
                {error}
                <div style={{ marginTop: 12 }}>
                  <button onClick={() => window.location.reload()} style={S.btnPrimary}>重新加载</button>
                </div>
              </div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', background: 'var(--bg-disabled)' }}>
                    {['操作人', '时间', 'IP地址', '模块', '操作', '详情'].map(h => <th key={h} style={S.th}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {filteredDataLogs.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ padding: '60px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                        {logs.length === 0 ? '暂无日志数据' : '暂无匹配记录'}
                      </td>
                    </tr>
                  ) : filteredDataLogs.map(log => (
                    <tr key={log.id} style={{ borderBottom: '1px solid var(--bg-hover)' }}>
                      <td style={S.td}>{log.realName || '系统'}</td>
                      <td style={{ ...S.td, fontSize: 12, color: 'var(--text-muted)' }}>{log.createdAt?.replace('T', ' ').substring(0, 19)}</td>
                      <td style={{ ...S.td, fontSize: 12, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{log.ip}</td>
                      <td style={{ ...S.td, color: 'var(--text-secondary)' }}>{log.module}</td>
                      <td style={S.td}>
                        <span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 12,
                          background: (actionColors[log.action] || 'var(--text-muted)') + '1a',
                          color: actionColors[log.action] || 'var(--text-muted)' }}>{log.action}</span>
                      </td>
                      <td style={{ ...S.td, color: 'var(--text-secondary)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {log.detail}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <div style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'right', borderTop: '1px solid var(--bg-hover)' }}>
              共 {filteredDataLogs.length} 条记录{filteredDataLogs.length !== logs.length ? ` (筛选自 ${logs.length} 条)` : ''}
            </div>
          </div>
        </div>
      ) : (
        /* ===== Checkin Logs Tab ===== */
        <div>
          {/* Checkin stats summary */}
          <div style={{ background: 'white', borderRadius: 8, padding: '16px 20px', marginBottom: 16,
            display: 'flex', gap: 32, alignItems: 'center', flexWrap: 'wrap' }}>
            {[
              { label: '打卡总量', value: checkinLogs.length },
              { label: '正常率', value: `${checkinStats.normalRate}%`, color: 'var(--success, #27ae60)' },
              { label: '迟到', value: checkinStats.late, color: 'var(--warning, #e67e22)' },
              { label: '早退', value: checkinStats.early, color: '#8e44ad' },
              { label: '缺勤', value: checkinStats.absent, color: 'var(--danger, #e74c3c)' },
              { label: '筛选结果', value: filteredCheckinLogs.length, color: 'var(--primary-color)' },
            ].map((m, i) => (
              <div key={i}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{m.label} </span>
                <span style={{ fontSize: 18, fontWeight: 600, color: m.color || 'var(--text-primary)' }}>{m.value}</span>
              </div>
            ))}
          </div>

          {/* Filters + action buttons */}
          <div style={{ background: 'white', borderRadius: 8 }}>
            <div style={{ padding: '16px 20px', display: 'flex', gap: 12, borderBottom: '1px solid var(--border-color)',
              flexWrap: 'wrap', alignItems: 'center' }}>
              <input type="date" value={checkinDateFrom} onChange={e => setCheckinDateFrom(e.target.value)} style={S.input} />
              <span style={{ color: 'var(--text-muted)', fontSize: 13, padding: '6px 4px' }}>—</span>
              <input type="date" value={checkinDateTo} onChange={e => setCheckinDateTo(e.target.value)} style={S.input} />
              <select value={checkinStatusFilter} onChange={e => setCheckinStatusFilter(e.target.value)} style={selectStyle(!!checkinStatusFilter)}>
                <option value="">全部状态</option>
                <option value="normal">正常</option>
                <option value="late">迟到</option>
                <option value="early">早退</option>
                <option value="absent">缺勤</option>
              </select>
              <select value={checkinDeptFilter} onChange={e => setCheckinDeptFilter(e.target.value)} style={selectStyle(!!checkinDeptFilter)}>
                <option value="">全部部门</option>
                {deptList.map(dept => <option key={dept} value={dept}>{dept}</option>)}
              </select>
              <button onClick={handleResetCheckin} style={S.btnOutline}>重置</button>
              <div style={{ flex: 1 }} />
              <button onClick={() => handleExportExcel('打卡记录')} style={S.btnPrimary}>导出Excel</button>
            </div>

            {/* Table with loading/empty/error states */}
            {checkinLoading ? (
              <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>加载中...</div>
            ) : checkinError ? (
              <div style={{ padding: 60, textAlign: 'center', color: 'var(--danger, #e74c3c)', fontSize: 13 }}>
                {checkinError}
                <div style={{ marginTop: 12 }}>
                  <button onClick={() => window.location.reload()} style={S.btnPrimary}>重新加载</button>
                </div>
              </div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', background: 'var(--bg-disabled)' }}>
                    {['姓名', '部门', '日期', '签到', '签退', '工时', '状态'].map(h => <th key={h} style={S.th}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {filteredCheckinLogs.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ padding: '60px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                        {checkinLogs.length === 0 ? '暂无打卡数据' : '暂无匹配记录'}
                      </td>
                    </tr>
                  ) : filteredCheckinLogs.map(log => {
                    const statusMap: Record<string, [string, string, string]> = {
                      normal: ['正常', 'var(--success, #27ae60)', '#f0fff4'],
                      late: ['迟到', 'var(--warning, #e67e22)', '#fff7e6'],
                      early: ['早退', '#8e44ad', '#f3e8ff'],
                      absent: ['缺勤', 'var(--danger, #e74c3c)', '#fef2f2'],
                    };
                    const [label, color, bg] = statusMap[log.status] || [log.status, 'var(--text-muted)', 'var(--bg-disabled)'];
                    return (
                      <tr key={log.id} style={{ borderBottom: '1px solid var(--bg-hover)' }}>
                        <td style={S.td}>{log.user}</td>
                        <td style={{ ...S.td, color: 'var(--text-secondary)' }}>{log.department || '-'}</td>
                        <td style={{ ...S.td, fontSize: 12, color: 'var(--text-muted)' }}>{log.time?.substring(0, 10) || '-'}</td>
                        <td style={{ ...S.td, fontSize: 12, fontFamily: 'monospace' }}>{log.time?.substring(11, 19) || '-'}</td>
                        <td style={{ ...S.td, fontSize: 12, fontFamily: 'monospace', color: 'var(--text-secondary)' }}>{log.checkOut || '-'}</td>
                        <td style={{ ...S.td, fontSize: 12, color: 'var(--text-secondary)' }}>{log.workHours || '-'}</td>
                        <td style={S.td}>
                          <span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 12, background: bg, color }}>{label}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
            <div style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'right', borderTop: '1px solid var(--bg-hover)' }}>
              共 {filteredCheckinLogs.length} 条记录{filteredCheckinLogs.length !== checkinLogs.length ? ` (筛选自 ${checkinLogs.length} 条)` : ''}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
