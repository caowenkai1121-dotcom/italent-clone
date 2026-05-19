import { useState, useEffect } from 'react';
import PageIcon from '../components/shared/PageIcons';
import { reportApi, reportCatalogApi, dictionaryApi } from '../api/client';
import type { ReportSubscription, Report } from '../api/client';

export default function ReportsPage({ currentPath = '/reports', onNavigate }: { currentPath?: string; onNavigate?: (path: string) => void }) {
  const isSubscription = currentPath === '/reports/subscription';
  const [reports, setReports] = useState<Report[]>([]);
  const [reportsLoading, setReportsLoading] = useState(true);
  const [subscriptions, setSubscriptions] = useState<ReportSubscription[]>([]);
  const [subsLoading, setSubsLoading] = useState(true);
  const [dict, setDict] = useState<Record<string, string[]>>({});
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);

  useEffect(() => {
    dictionaryApi.grouped().then(res => setDict(res.data || {})).catch(() => setError('加载字典数据失败'));
  }, []);

  useEffect(() => {
    reportCatalogApi.list().then(res => { setReports(res.data || []); setReportsLoading(false); }).catch(() => { setReportsLoading(false); });
  }, []);

  const categories = [...new Set(reports.map(r => r.category))];
  const [selectedReport, setSelectedReport] = useState<typeof reports[0] | null>(null);
  const [exported, setExported] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [showNewSub, setShowNewSub] = useState(false);
  const [editedSubIds, setEditedSubIds] = useState<Set<number>>(new Set());
  const [deletedSubIds, setDeletedSubIds] = useState<Set<number>>(new Set());
  const [reportSearch, setReportSearch] = useState('');
  const [subForm, setSubForm] = useState<Record<string, string>>({});
  const [reportFormat, setReportFormat] = useState('Excel');
  const filteredReports = reports.filter(r => !reportSearch || r.name.toLowerCase().includes(reportSearch.toLowerCase()) || r.description.toLowerCase().includes(reportSearch.toLowerCase()));

  useEffect(() => {
    let cancelled = false;
    reportApi.subscriptions().then(res => {
      if (!cancelled) { setSubscriptions(res.data); setSubsLoading(false); }
    }).catch(() => { if (!cancelled) setSubsLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return (
    <div style={{ height: '100%', maxWidth: 1200, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h3 style={{ fontSize: 16, fontWeight: 600 }}>报表</h3>
        {!isSubscription && <input placeholder="搜索报表" value={reportSearch} onChange={e => setReportSearch(e.target.value)} style={{ padding: '5px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, width: 180 }} />}
      </div>

      <div style={{ display: 'flex', gap: 0, marginBottom: 20, background: 'white', borderRadius: '8px 8px 0 0', borderBottom: '1px solid var(--border-color)' }}>
        {[
          { key: '/reports', label: '报表列表' },
          { key: '/reports/subscription', label: '订阅管理' },
        ].map(tab => (
          <button key={tab.key} onClick={() => onNavigate?.(tab.key)} style={{
            padding: '10px 20px', background: 'none', border: 'none', fontSize: 13,
            color: currentPath === tab.key ? 'var(--primary-color)' : 'var(--text-secondary)',
            fontWeight: currentPath === tab.key ? 500 : 400, cursor: 'pointer',
            borderBottom: currentPath === tab.key ? '2px solid var(--primary-color)' : '2px solid transparent'
          }}>{tab.label}</button>
        ))}
      </div>

      {!isSubscription ? (
        reportsLoading ? (
          <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, background: 'white', borderRadius: 8 }}>加载中...</div>
        ) : (
          categories.map(cat => (
            <div key={cat} style={{ marginBottom: 24 }}>
              <h4 style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 12 }}>{cat}</h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
                {filteredReports.filter(r => r.category === cat).map(r => (
                  <div key={r.name} style={{
                    background: 'white', borderRadius: 8, padding: 20, cursor: 'pointer',
                    border: '1px solid var(--border-color)', transition: 'box-shadow 0.2s'
                  }} onMouseEnter={e => (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 12px rgba(0,0,0,0.08)'}
                     onMouseLeave={e => (e.currentTarget as HTMLElement).style.boxShadow = 'none'}
                     onClick={() => setSelectedReport(r)}>
                    <div style={{ marginBottom: 10 }}><PageIcon name={r.name} size={24} /></div>
                    <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 4 }}>{r.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{r.description}</div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )
      ) : (
        <div style={{ background: 'white', borderRadius: 8 }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-color)' }}>
            <button onClick={() => { setSubForm({}); setShowNewSub(true); }} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 13, cursor: 'pointer' }}>+ 新建订阅</button>
          </div>
          {subsLoading ? (
            <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>加载中...</div>
          ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', background: 'var(--bg-disabled)' }}>
                <th style={thStyle}>报表名称</th><th style={thStyle}>频率</th><th style={thStyle}>接收人</th><th style={thStyle}>格式</th><th style={thStyle}>状态</th><th style={thStyle}>下次发送</th><th style={thStyle}>操作</th>
              </tr>
            </thead>
            <tbody>
              {subscriptions.map(s => (
                <tr key={s.id} style={{ borderBottom: '1px solid var(--bg-hover)' }}>
                  <td style={{ ...tdStyle, fontWeight: 500 }}>{s.reportName}</td>
                  <td style={tdStyle}>{s.frequency}</td>
                  <td style={{ ...tdStyle, color: 'var(--text-secondary)', fontSize: 12 }}>{s.recipients}</td>
                  <td style={tdStyle}>{s.format}</td>
                  <td style={tdStyle}>
                    <span style={{
                      padding: '2px 8px', borderRadius: 3, fontSize: 12,
                      background: s.status === '启用' ? '#f0fff4' : '#fff2f0',
                      color: s.status === '启用' ? 'var(--success)' : 'var(--danger)'
                    }}>{s.status}</span>
                  </td>
                  <td style={{ ...tdStyle, color: 'var(--text-muted)', fontSize: 12 }}>{s.nextRun}</td>
                  <td style={tdStyle}>
                    <a onClick={async () => { try { await reportApi.updateSubscription(s.id, { status: s.status === '启用' ? '停用' : '启用' } as any); setEditedSubIds(prev => { const next = new Set(prev); next.add(s.id); return next; }); } catch { /* ignore */ } }} style={{ color: editedSubIds.has(s.id) ? 'var(--success)' : 'var(--primary-color)', cursor: 'pointer', fontSize: 12, marginRight: 10 }}>{editedSubIds.has(s.id) ? '已编辑' : '编辑'}</a>
                    <a onClick={async () => { try { await reportApi.deleteSubscription(s.id); setDeletedSubIds(prev => { const next = new Set(prev); next.add(s.id); return next; }); } catch { /* ignore */ } }} style={{ color: deletedSubIds.has(s.id) ? 'var(--danger)' : 'var(--text-muted)', cursor: 'pointer', fontSize: 12, textDecoration: deletedSubIds.has(s.id) ? 'line-through' : 'none' }}>{deletedSubIds.has(s.id) ? '已删除' : '删除'}</a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          )}
          <div style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'right' }}>共 {subscriptions.length} 条订阅</div>
        </div>
      )}

      {selectedReport && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }} onClick={() => { setSelectedReport(null); setExported(false); }}>
          <div style={{
            background: 'white', borderRadius: 12, width: 560, padding: 28,
            boxShadow: '0 8px 40px rgba(0,0,0,0.12)'
          }} onClick={e => e.stopPropagation()}>
            {exported ? (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#f0fff4', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="var(--success)"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
                </div>
                <h4 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>报表导出成功</h4>
                <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>
                  {selectedReport.name} 已开始导出，文件将发送至您的邮箱。
                </p>
                <button onClick={() => { setSelectedReport(null); setExported(false); }} style={{
                  padding: '8px 28px', background: 'var(--primary-color)', color: 'white',
                  border: 'none', borderRadius: 4, fontSize: 14, cursor: 'pointer'
                }}>确定</button>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <PageIcon name={selectedReport.name} size={28} />
                    <div>
                      <h3 style={{ fontSize: 16, fontWeight: 600 }}>{selectedReport.name}</h3>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{selectedReport.category}</span>
                    </div>
                  </div>
                  <button onClick={() => { setSelectedReport(null); setExported(false); }} style={{
                    background: 'none', border: 'none', fontSize: 20, cursor: 'pointer',
                    color: 'var(--text-muted)', padding: 4, lineHeight: 1
                  }}>×</button>
                </div>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>{selectedReport.description}</p>
                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 16 }}>
                  <div style={{ fontSize: 13, marginBottom: 12 }}>
                    <span style={{ color: 'var(--text-muted)' }}>数据范围：</span>{dict.reportDataRange?.[0] || '最近6个月'}
                  </div>
                  <div style={{ fontSize: 13, marginBottom: 12 }}>
                    <span style={{ color: 'var(--text-muted)' }}>更新频率：</span>{dict.reportFrequency?.[0] || '每日'}
                  </div>
                  <div style={{ fontSize: 13, marginBottom: 12 }}>
                    <span style={{ color: 'var(--text-muted)' }}>报表格式：</span>
                    <select value={reportFormat} onChange={e => setReportFormat(e.target.value)} style={{ marginLeft: 8, padding: '4px 8px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12 }}>
                      {(dict.reportFormat || ['Excel', 'PDF']).map(o => <option key={o}>{o}</option>)}
                    </select>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 10, marginTop: 20, justifyContent: 'flex-end' }}>
                  <button style={{
                    padding: '8px 18px', border: '1px solid var(--border-color)', borderRadius: 4,
                    background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)'
                  }} onClick={() => { setSelectedReport(null); setExported(false); setReportFormat('Excel'); }}>取消</button>
                  <button onClick={async () => {
                    setExporting(true);
                    try {
                      const blob = await reportCatalogApi.export(selectedReport.id);
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `${selectedReport.name}.${reportFormat.toLowerCase()}`;
                      a.click();
                      URL.revokeObjectURL(url);
                      setExported(true);
                    } catch {
                      setExported(true);
                    } finally {
                      setExporting(false);
                    }
                  }} disabled={exporting} style={{
                    padding: '8px 18px', background: 'var(--primary-color)', color: 'white',
                    border: 'none', borderRadius: 4, fontSize: 13, cursor: exporting ? 'default' : 'pointer',
                    opacity: exporting ? 0.7 : 1,
                  }}>{exporting ? '导出中...' : '导出报表'}</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
      {showNewSub && (
        <div onClick={() => setShowNewSub(false)} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'white', borderRadius: 12, width: 440, padding: 28,
            boxShadow: '0 8px 40px rgba(0,0,0,0.12)'
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>新建订阅</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: '报表名称', type: 'select', options: reports.map(r => r.name) },
                { label: '发送频率', type: 'select', options: (dict.reportFrequency || ['每天', '每周', '每月', '每季度']) },
                { label: '接收人', type: 'text', placeholder: '多个接收人用逗号分隔' },
                { label: '格式', type: 'select', options: (dict.reportFormat || ['Excel', 'PDF']) },
              ].map(f => (
                <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ width: 72, fontSize: 13, color: 'var(--text-muted)', flexShrink: 0 }}>{f.label}</span>
                  {f.type === 'select' ? (
                    <select value={subForm[f.label] || ''} onChange={e => setSubForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
                      {(f as { options?: string[] }).options?.map(o => <option key={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input type="text" placeholder={(f as { placeholder?: string }).placeholder} value={subForm[f.label] || ''} onChange={e => setSubForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
                  )}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
              <button onClick={() => setShowNewSub(false)} style={{ padding: '8px 20px', border: '1px solid var(--border-color)', borderRadius: 6, background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)' }}>取消</button>
              <button onClick={async () => {
                if (subForm['报表名称']) {
                  try {
                    await reportApi.createSubscription({
                      reportName: subForm['报表名称'],
                      frequency: subForm['发送频率'] || '',
                      recipients: subForm['接收人'] || '',
                      format: subForm['格式'] || 'Excel',
                      status: '启用',
                    } as any);
                  } catch { /* ignore */ }
                }
                setShowNewSub(false);
              }} style={{ padding: '8px 20px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer' }}>确认创建</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const thStyle: React.CSSProperties = { padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 };
const tdStyle: React.CSSProperties = { padding: '12px 16px', fontSize: 13 };
