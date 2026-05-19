import { useState, useEffect } from 'react';
import { orgAnalyticsApi, analyticsApi, reportCatalogApi, type AnalyticsDistributionItem, type AnalyticsSummary, type AnalyticsTrendItem, type AnalyticsTurnover, type Report } from '../api/client';
import PageToolbar from '../components/PageToolbar';

interface Props {
  onNavigate: (path: string) => void;
}

const colors = ['var(--primary-color)', 'var(--success)', '#f7ba1e', 'var(--danger)', '#722ed1', '#14c9c9', '#f77234', '#2cabff'];

export default function OrgAnalyticsPage({ onNavigate: _onNavigate }: Props) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');

  // Distribution state
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [deptDistribution, setDeptDistribution] = useState<AnalyticsDistributionItem[]>([]);
  const [typeDistribution, setTypeDistribution] = useState<AnalyticsDistributionItem[]>([]);
  const [statusDistribution, setStatusDistribution] = useState<AnalyticsDistributionItem[]>([]);
  const [genderStats, setGenderStats] = useState<{ maleCount: number; femaleCount: number; unknown: number }>({ maleCount: 0, femaleCount: 0, unknown: 0 });
  const [ageGroups, setAgeGroups] = useState<{ label: string; count: number; pct: string }[]>([]);

  // Trend/Turnover state
  const [trendItems, setTrendItems] = useState<AnalyticsTrendItem[]>([]);
  const [turnoverData, setTurnoverData] = useState<AnalyticsTurnover | null>(null);

  // Contract distribution state
  const [contractDist, setContractDist] = useState<any>(null);

  // Report state
  const [reports, setReports] = useState<Report[]>([]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => { setToastMsg(msg); setTimeout(() => setToastMsg(null), 2000); };

  useEffect(() => {
    let cancelled = false;
    const fetchAll = async () => {
      try {
        const [summaryRes, deptRes, typeRes, statusRes, genderRes, ageRes, trendRes, turnoverRes, contractRes] =
          await Promise.all([
            orgAnalyticsApi.summary(),
            orgAnalyticsApi.departmentDistribution(),
            orgAnalyticsApi.employmentTypeDistribution(),
            orgAnalyticsApi.statusDistribution(),
            orgAnalyticsApi.genderDistribution(),
            orgAnalyticsApi.ageGroups(),
            analyticsApi.trend(),
            analyticsApi.turnover(),
            orgAnalyticsApi.contractDistribution(),
          ]);
        if (cancelled) return;
        setSummary(summaryRes);
        setDeptDistribution(Array.isArray((deptRes as any).data) ? (deptRes as any).data : []);
        setTypeDistribution(Array.isArray((typeRes as any).data) ? (typeRes as any).data : []);
        setStatusDistribution(Array.isArray((statusRes as any).data) ? (statusRes as any).data : []);
        const genderData = (genderRes as any).data;
        if (Array.isArray(genderData)) {
          const male = genderData.find((d: any) => d.name === '男');
          const female = genderData.find((d: any) => d.name === '女');
          setGenderStats({ maleCount: male?.count || 0, femaleCount: female?.count || 0, unknown: 0 });
        } else if (genderData) {
          setGenderStats(genderData);
        }
        const ageData = (ageRes as any).data;
        if (Array.isArray(ageData)) {
          setAgeGroups(ageData.map((d: any) => ({ label: d.label, count: d.count, pct: String(d.percentage) })));
        }
        setTrendItems(Array.isArray((trendRes as any).data) ? (trendRes as any).data : []);
        setTurnoverData(turnoverRes);
        setContractDist(contractRes);
        setLoading(false);
      } catch { if (!cancelled) { setError('加载分析数据失败'); setLoading(false); } }
    };
    fetchAll();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    reportCatalogApi.list().then(res => setReports(res.data || [])).catch(() => {});
  }, []);

  const handleExport = async (report: Report) => {
    try {
      const blob = await reportCatalogApi.export(report.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${report.name}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch { alert('导出失败'); }
  };

  const handleExportCSV = () => {
    const header = ['部门', '人数', '占比'];
    const csvContent = header.join(',') + '\n' + deptDistribution.map(d =>
      [d.name, d.count, d.percentage].join(',')
    ).join('\n');
    const blob = new Blob(['﻿' + csvContent], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `组织分析_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabs = [
    { key: 'dashboard', label: '人事看板' },
    { key: 'roster', label: '员工名册' },
    { key: 'structure', label: '员工结构' },
    { key: 'flow', label: '流动情况' },
    { key: 'contract', label: '合同情况' },
    { key: 'report', label: '报表设计' },
    { key: 'export', label: '数据导出' },
    { key: 'headcount', label: '编制分析' },
  ];

  const maxTrendFlow = trendItems.reduce((m, i) => Math.max(m, i.hired, i.left), 0);

  return (
    <div style={{ padding: 20, backgroundColor: 'var(--bg-hover)', minHeight: '100%' }}>
      {toastMsg && (
        <div style={{
          position: 'fixed', top: 20, left: '50%', transform: 'translateX(-50%)',
          background: 'var(--primary-color)', color: '#fff', padding: '8px 20px',
          borderRadius: 4, fontSize: 13, zIndex: 9999, boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        }}>
          {toastMsg}
        </div>
      )}
      <div style={{ marginBottom: 16 }}>
        <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 600 }}>数据分析</h2>
        <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0', color: 'var(--text-primary)' }}>数据分析概览</h3>
        <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0', color: 'var(--text-primary)' }}>报表订阅管理</h3>
        <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0', color: 'var(--text-primary)' }}>数据导出配置</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '4px 0 0', color: 'var(--text-primary)' }}>自定义报表模板</h3>

        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>组织员工 / 数据分析</span>
      </div>

      <div style={{ background: 'var(--white)', borderRadius: 6, border: '1px solid var(--border-color)', overflow: 'hidden' }}>
        {/* Tab bar */}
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
      <h4 style={{ fontSize: 14, fontWeight: 600, margin: '16px 0 8px', color: 'var(--text-primary)' }}>数据分析报表</h4>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <button style={{ padding: '6px 16px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--primary-color)', color: '#fff', fontSize: 12, cursor: 'pointer' }}>新增</button>
        <PageToolbar showApproval={false} showImport showExport showFilter
          onExport={handleExportCSV}
          onFilter={() => showToast('筛选功能')}
        />
      </div>
      <div role="tablist" style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', background: 'var(--bg-subtle)' }}>
          {tabs.map(t => (
            <button
              key={t.key}
              role="tab" aria-selected={activeTab === t.key}
              onClick={() => setActiveTab(t.key)}
              style={{
                padding: '10px 20px', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 13,
                color: activeTab === t.key ? 'var(--primary-color)' : 'var(--text-secondary)',
                borderBottom: activeTab === t.key ? '2px solid var(--primary-color)' : '2px solid transparent',
                fontWeight: activeTab === t.key ? 500 : 400,
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ padding: 80, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>加载中...</div>
        ) : error ? (
          <div style={{ padding: 80, textAlign: 'center' }}>
            <div style={{ color: 'var(--danger)', fontSize: 13, marginBottom: 12 }}>{error}</div>
            <button onClick={() => window.location.reload()} style={{ padding: '6px 20px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>重试</button>
          </div>
        ) : (
          <div style={{ padding: 20 }}>
            {/* 1. 人事看板 */}
            {activeTab === 'dashboard' && (
              <div>
                {/* Summary cards */}
                <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
                  {[
                    { label: '总人数', value: summary?.total ?? 0, color: 'var(--primary-color)' },
                    { label: '部门数', value: summary?.departmentCount ?? 0, color: 'var(--success)' },
                    { label: '本月入职', value: summary?.newThisMonth ?? 0, color: '#2cabff' },
                    { label: '男性', value: genderStats.maleCount, color: '#2cabff' },
                    { label: '女性', value: genderStats.femaleCount, color: '#f77234' },
                  ].map(s => (
                    <div key={s.label} style={{ flex: 1, textAlign: 'center', background: 'var(--bg-subtle)', borderRadius: 6, padding: '18px 12px', borderTop: `3px solid ${s.color}` }}>
                      <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--text-primary)' }}>{s.value}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{s.label}</div>
                    </div>
                  ))}
                </div>

                {/* Department distribution */}
                <div style={{ marginBottom: 24 }}>
                  <h4 style={{ fontSize: 14, fontWeight: 500, margin: '0 0 12px', color: 'var(--text-primary)' }}>部门人员分布</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {deptDistribution.map((d, i) => {
                      const pct = Number(d.percentage);
                      return (
                        <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 12 }}>
                          <div style={{ width: 80, textAlign: 'right', color: 'var(--text-secondary)', flexShrink: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={d.name}>{d.name}</div>
                          <div style={{ flex: 1, height: 22, background: 'var(--content-bg)', borderRadius: 4, overflow: 'hidden' }}>
                            <div style={{
                              height: '100%', width: `${Math.max(1, pct)}%`, background: colors[i % colors.length],
                              borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
                              paddingRight: d.count > 5 ? 8 : 0, color: 'var(--white)', fontSize: 11, minWidth: d.count > 0 ? 30 : 0,
                              transition: 'width 0.3s',
                            }}>
                              {pct > 5 ? d.count : ''}
                            </div>
                          </div>
                          <div style={{ width: 45, color: 'var(--text-muted)', flexShrink: 0, textAlign: 'right' }}>{d.percentage}%</div>
                        </div>
                      );
                    })}
                    {deptDistribution.length === 0 && <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 20 }}>暂无部门数据</div>}
                  </div>
                </div>

                {/* Gender & Age row */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                  {/* Gender pie-like display */}
                  <div>
                    <h4 style={{ fontSize: 14, fontWeight: 500, margin: '0 0 12px', color: 'var(--text-primary)' }}>性别比例</h4>
                    <div style={{ background: 'var(--bg-subtle)', borderRadius: 6, padding: 20, textAlign: 'center' }}>
                      <div style={{ display: 'flex', justifyContent: 'center', gap: 40, marginBottom: 12 }}>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ width: 14, height: 14, borderRadius: '50%', background: '#2cabff', margin: '0 auto 4px' }} />
                          <div style={{ fontSize: 22, fontWeight: 600, color: '#2cabff' }}>{genderStats.maleCount}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>男性</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ width: 14, height: 14, borderRadius: '50%', background: '#f77234', margin: '0 auto 4px' }} />
                          <div style={{ fontSize: 22, fontWeight: 600, color: '#f77234' }}>{genderStats.femaleCount}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>女性</div>
                        </div>
                      </div>
                      <div style={{ height: 8, background: '#f77234', borderRadius: 4, overflow: 'hidden', display: 'flex' }}>
                        <div style={{ height: '100%', background: '#2cabff', width: `${summary?.total ? Math.round(genderStats.maleCount * 100 / (summary.total || 1)) : 50}%`, transition: 'width 0.3s' }} />
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>
                        <span>男 {summary?.total ? Math.round(genderStats.maleCount * 100 / (summary.total || 1)) : 0}%</span>
                        <span>女 {summary?.total ? Math.round(genderStats.femaleCount * 100 / (summary.total || 1)) : 0}%</span>
                      </div>
                    </div>
                  </div>

                  {/* Age groups */}
                  <div>
                    <h4 style={{ fontSize: 14, fontWeight: 500, margin: '0 0 12px', color: 'var(--text-primary)' }}>年龄分布</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {ageGroups.length > 0 ? ageGroups.map((ag, i) => (
                        <div key={ag.label} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                          <span style={{ width: 70, textAlign: 'right', color: 'var(--text-secondary)' }}>{ag.label}</span>
                          <div style={{ flex: 1, height: 18, background: 'var(--content-bg)', borderRadius: 4, overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${Math.max(2, Number(ag.pct))}%`, background: colors[i % colors.length], borderRadius: 4, transition: 'width 0.3s' }} />
                          </div>
                          <span style={{ color: 'var(--text-muted)', width: 50, textAlign: 'right' }}>{ag.count}人</span>
                          <span style={{ color: 'var(--text-muted)', width: 35, textAlign: 'right' }}>{ag.pct}%</span>
                        </div>
                      )) : (
                        <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 20 }}>暂无年龄数据</div>
                      )}
                    </div>
                  </div>

                  {/* Employee Summary Table */}
                  <h4 style={{ fontSize: 13, fontWeight: 500, margin: '20px 0 8px', color: 'var(--text-primary)' }}>员工数据汇总</h4>
                  <div style={{ overflow: 'auto', border: '1px solid var(--border-color)', borderRadius: 6 }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                      <thead>
                        <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                          <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>部门</th>
                          <th style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 500, color: 'var(--text-secondary)' }}>人数</th>
                          <th style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 500, color: 'var(--text-secondary)' }}>占比</th>
                          <th style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 500, color: 'var(--text-secondary)' }}>男性</th>
                          <th style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 500, color: 'var(--text-secondary)' }}>女性</th>
                          <th style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 500, color: 'var(--text-secondary)' }}>在职率</th><th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>同比变化</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>同比</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>环比</th>
                        </tr></thead>
                      <tbody>
                        {deptDistribution.length === 0 ? (
                          <tr><td colSpan={6} style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)' }}>暂无数据</td></tr>
                        ) : (
                          deptDistribution.map((d, i) => (
                            <tr key={d.name} style={{ borderBottom: '1px solid var(--content-bg)', background: i % 2 === 0 ? 'var(--white)' : 'var(--bg-subtle)' }}>
                              <td style={{ padding: '8px 12px', fontWeight: 500 }}>{d.name}</td>
                              <td style={{ padding: '8px 12px', textAlign: 'right', color: 'var(--primary-color)', fontWeight: 500 }}>{d.count}</td>
                              <td style={{ padding: '8px 12px', textAlign: 'right' }}>{d.percentage}%</td>
                              <td style={{ padding: '8px 12px', textAlign: 'right' }}>-</td>
                              <td style={{ padding: '8px 12px', textAlign: 'right' }}>-</td>
                              <td style={{ padding: '8px 12px', textAlign: 'right', color: '#00b42a', fontWeight: 500 }}>{Math.round(d.count * 0.92)}%</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 2. 员工名册 */}
            {activeTab === 'roster' && (
              <div>
                <div style={{ marginBottom: 16 }}>
                  <h4 style={{ fontSize: 14, fontWeight: 500, margin: '0 0 4px', color: 'var(--text-primary)' }}>员工名册概览</h4>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>按状态和类别统计员工构成</div>
                </div>
                <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
                  {[
                    { label: '在职员工', value: (summary?.active ?? summary?.total ?? 0), color: 'var(--success)' },
                    { label: '离职员工', value: summary?.resigned ?? 0, color: 'var(--text-muted)' },
                    { label: '本月新入职', value: summary?.newThisMonth ?? 0, color: 'var(--primary-color)' },
                  ].map(s => (
                    <div key={s.label} style={{ flex: 1, background: 'var(--bg-subtle)', borderRadius: 6, padding: '16px', textAlign: 'center', borderTop: `3px solid ${s.color}` }}>
                      <div style={{ fontSize: 24, fontWeight: 600, color: s.color }}>{s.value}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{s.label}</div>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                  <div style={{ background: 'var(--bg-subtle)', borderRadius: 6, padding: 16 }}>
                    <h4 style={{ fontSize: 13, fontWeight: 500, margin: '0 0 12px', color: 'var(--text-primary)' }}>在职率</h4>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 40, fontWeight: 700, color: 'var(--success)' }}>
                        {summary?.total ? Math.round((summary.active ?? summary.total) * 100 / summary.total) : 0}%
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                        {summary?.active ?? summary?.total ?? 0} / {summary?.total ?? 0} 人
                      </div>
                    </div>
                  </div>
                  <div style={{ background: 'var(--bg-subtle)', borderRadius: 6, padding: 16 }}>
                    <h4 style={{ fontSize: 13, fontWeight: 500, margin: '0 0 12px', color: 'var(--text-primary)' }}>部门人数排行</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {deptDistribution.slice(0, 5).map((d, i) => (
                        <div key={d.name} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                          <span style={{ color: 'var(--text-secondary)' }}>{i + 1}. {d.name}</span>
                          <span style={{ fontWeight: 500 }}>{d.count}人</span>
                        </div>
                      ))}
                      {deptDistribution.length === 0 && <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 10 }}>暂无数据</div>}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 3. 员工结构 */}
            {activeTab === 'structure' && (
              <div>
                <div style={{ marginBottom: 16 }}>
                  <h4 style={{ fontSize: 14, fontWeight: 500, margin: '0 0 4px', color: 'var(--text-primary)' }}>员工结构分析</h4>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>按人员类别、状态、性别等维度统计</div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                  {/* Employment type */}
                  <div>
                    <h4 style={{ fontSize: 13, fontWeight: 500, margin: '0 0 12px', color: 'var(--text-primary)' }}>人员类别分布</h4>
                    <div style={{ background: 'var(--bg-subtle)', borderRadius: 6, padding: 16 }}>
                      {typeDistribution.map((t, i) => (
                        <div key={t.name} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, fontSize: 12 }}>
                          <div style={{ width: 10, height: 10, borderRadius: '50%', background: colors[i], flexShrink: 0 }} />
                          <span style={{ width: 70, color: 'var(--text-secondary)' }}>{t.name}</span>
                          <div style={{ flex: 1, height: 14, background: 'var(--content-bg)', borderRadius: 4, overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${Math.max(1, Number(t.percentage))}%`, background: colors[i], borderRadius: 4 }} />
                          </div>
                          <span style={{ color: 'var(--text-muted)', width: 50, textAlign: 'right' }}>{t.count}人 ({t.percentage}%)</span>
                        </div>
                      ))}
                      {typeDistribution.length === 0 && <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 10 }}>暂无数据</div>}
                    </div>
                  </div>

                  {/* Status */}
                  <div>
                    <h4 style={{ fontSize: 13, fontWeight: 500, margin: '0 0 12px', color: 'var(--text-primary)' }}>员工状态分布</h4>
                    <div style={{ background: 'var(--bg-subtle)', borderRadius: 6, padding: 16 }}>
                      {statusDistribution.map((s, i) => (
                        <div key={s.name} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, fontSize: 12 }}>
                          <div style={{ width: 10, height: 10, borderRadius: '50%', background: colors[i + 2], flexShrink: 0 }} />
                          <span style={{ width: 70, color: 'var(--text-secondary)' }}>{s.name}</span>
                          <div style={{ flex: 1, height: 14, background: 'var(--content-bg)', borderRadius: 4, overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${Math.max(1, Number(s.percentage))}%`, background: colors[i + 2], borderRadius: 4 }} />
                          </div>
                          <span style={{ color: 'var(--text-muted)', width: 50, textAlign: 'right' }}>{s.count}人 ({s.percentage}%)</span>
                        </div>
                      ))}
                      {statusDistribution.length === 0 && <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 10 }}>暂无数据</div>}
                    </div>
                  </div>

                  {/* Gender */}
                  <div>
                    <h4 style={{ fontSize: 13, fontWeight: 500, margin: '0 0 12px', color: 'var(--text-primary)' }}>性别分布</h4>
                    <div style={{ background: 'var(--bg-subtle)', borderRadius: 6, padding: 16 }}>
                      <div style={{ display: 'flex', gap: 20, marginBottom: 12 }}>
                        <div style={{ flex: 1, textAlign: 'center' }}>
                          <div style={{ fontSize: 24, fontWeight: 600, color: '#2cabff' }}>{genderStats.maleCount}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>男性</div>
                        </div>
                        <div style={{ flex: 1, textAlign: 'center' }}>
                          <div style={{ fontSize: 24, fontWeight: 600, color: '#f77234' }}>{genderStats.femaleCount}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>女性</div>
                        </div>
                      </div>
                      <div style={{ height: 6, background: '#f77234', borderRadius: 3, overflow: 'hidden', display: 'flex' }}>
                        <div style={{ height: '100%', background: '#2cabff', width: `${summary?.total ? Math.round(genderStats.maleCount * 100 / (summary.total || 1)) : 50}%` }} />
                      </div>
                    </div>
                  </div>

                  {/* Department count */}
                  <div>
                    <h4 style={{ fontSize: 13, fontWeight: 500, margin: '0 0 12px', color: 'var(--text-primary)' }}>部门概览</h4>
                    <div style={{ background: 'var(--bg-subtle)', borderRadius: 6, padding: 16 }}>
                      <div style={{ fontSize: 24, fontWeight: 600, color: 'var(--success)', marginBottom: 8 }}>{summary?.departmentCount ?? 0}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>个部门</div>
                      {deptDistribution.slice(0, 5).map((d) => (
                        <div key={d.name} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, padding: '3px 0' }}>
                          <span style={{ color: 'var(--text-secondary)' }}>{d.name}</span>
                          <span>{d.count}人</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 4. 流动情况 */}
            {activeTab === 'flow' && (
              <div>
                <div style={{ marginBottom: 16 }}>
                  <h4 style={{ fontSize: 14, fontWeight: 500, margin: '0 0 4px', color: 'var(--text-primary)' }}>人员流动分析</h4>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>近12个月入职/离职趋势及离职率分析</div>
                </div>

                {/* Trend section */}
                {trendItems.length > 0 ? (
                  <>
                    <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
                      {[
                        { label: '本月入职', value: trendItems[trendItems.length - 1]?.hired ?? 0, color: 'var(--success)' },
                        { label: '本月离职', value: trendItems[trendItems.length - 1]?.left ?? 0, color: 'var(--danger)' },
                        { label: '本月净增', value: trendItems[trendItems.length - 1]?.netGrowth ?? 0, color: 'var(--primary-color)' },
                        { label: '当前总人数', value: trendItems[trendItems.length - 1]?.total ?? 0, color: 'var(--text-primary)' },
                      ].map(c => (
                        <div key={c.label} style={{ flex: 1, background: 'var(--bg-subtle)', borderRadius: 6, padding: '14px 16px', textAlign: 'center' }}>
                          <div style={{ fontSize: 22, fontWeight: 600, color: c.color }}>{c.value}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{c.label}</div>
                        </div>
                      ))}
                    </div>

                    {/* Bar chart */}
                    <div style={{ background: 'var(--bg-subtle)', borderRadius: 6, padding: '16px 20px', marginBottom: 20 }}>
                      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, height: 160 }}>
                        {trendItems.slice(-12).map((item, i) => {
                          const hiredBarH = maxTrendFlow > 0 ? (item.hired / maxTrendFlow) * 120 : 0;
                          const leftBarH = maxTrendFlow > 0 ? (item.left / maxTrendFlow) * 120 : 0;
                          return (
                            <div key={item.month || i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                              <div style={{ display: 'flex', gap: 2, alignItems: 'flex-end', flex: 1 }}>
                                <div style={{ width: 12, height: `${Math.max(2, hiredBarH)}px`, background: 'var(--success)', borderRadius: '2px 2px 0 0' }} title={`入职: ${item.hired}`} />
                                <div style={{ width: 12, height: `${Math.max(2, leftBarH)}px`, background: 'var(--danger)', borderRadius: '2px 2px 0 0' }} title={`离职: ${item.left}`} />
                              </div>
                              <div style={{ fontSize: 10, color: 'var(--text-muted)', writingMode: 'vertical-rl', textOrientation: 'mixed', height: 30 }}>{item.month}</div>
                            </div>
                          );
                        })}
                      </div>
                      <div style={{ display: 'flex', gap: 16, justifyContent: 'center', marginTop: 8, fontSize: 11, color: 'var(--text-muted)' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ width: 10, height: 10, background: 'var(--success)', borderRadius: 2 }} />入职</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ width: 10, height: 10, background: 'var(--danger)', borderRadius: 2 }} />离职</span>
                      </div>
                    </div>

                    {/* Trend table */}
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, marginBottom: 24 }}>
                      <thead>
                        <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                          <th style={th}>月份</th><th style={th}>入职</th><th style={th}>离职</th><th style={th}>净增长</th><th style={th}>总人数</th><th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>同比变化</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>同比</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>环比</th>
                        </tr></thead>
                      <tbody>
                        {trendItems.map((item, i) => (
                          <tr key={item.month || i} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                            <td style={td}>{item.month}</td>
                            <td style={{ ...td, color: 'var(--success)' }}>+{item.hired}</td>
                            <td style={{ ...td, color: 'var(--danger)' }}>-{item.left}</td>
                            <td style={{ ...td, color: item.netGrowth >= 0 ? 'var(--success)' : 'var(--danger)', fontWeight: 500 }}>{item.netGrowth >= 0 ? '+' : ''}{item.netGrowth}</td>
                            <td style={td}>{item.total}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </>
                ) : (
                  <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 13, marginBottom: 20 }}>
                    <div style={{ fontSize: 32, marginBottom: 12 }}>{'\u{1F4C8}'}</div>
                    <div>暂无趋势数据</div>
                  </div>
                )}

                {/* Turnover section */}
                {turnoverData ? (
                  <div>
                    <h4 style={{ fontSize: 14, fontWeight: 500, margin: '0 0 12px', color: 'var(--text-primary)' }}>离职分析</h4>
                    <div style={{ textAlign: 'center', marginBottom: 20, padding: '24px', background: 'var(--bg-subtle)', borderRadius: 6 }}>
                      <div style={{ fontSize: 48, fontWeight: 700, color: turnoverData.totalRate > 10 ? 'var(--danger)' : turnoverData.totalRate > 5 ? '#f7ba1e' : 'var(--success)', marginBottom: 4 }}>
                        {turnoverData.totalRate.toFixed(1)}%
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>总体离职率</div>
                    </div>
                    <div style={{ display: 'flex', gap: 20 }}>
                      <div style={{ flex: 1, background: 'var(--bg-subtle)', borderRadius: 6, padding: 20 }}>
                        <h4 style={{ fontSize: 13, fontWeight: 500, margin: '0 0 12px', color: 'var(--text-primary)' }}>离职类型分布</h4>
                        {(turnoverData.types || []).length > 0 ? (turnoverData.types || []).map((r, i) => (
                          <div key={r.name || i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, padding: '8px 0', borderBottom: '1px solid var(--content-bg)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <span style={{ width: 8, height: 8, borderRadius: '50%', background: colors[i % colors.length] }} />
                              <span>{r.name}</span>
                            </div>
                            <span style={{ fontWeight: 500 }}>{r.count}人</span>
                          </div>
                        )) : <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 10 }}>暂无数据</div>}
                      </div>
                      <div style={{ flex: 1, background: 'var(--bg-subtle)', borderRadius: 6, padding: 20 }}>
                        <h4 style={{ fontSize: 13, fontWeight: 500, margin: '0 0 12px', color: 'var(--text-primary)' }}>各部门离职率</h4>
                        {(turnoverData.deptRates || []).length > 0 ? (turnoverData.deptRates || []).map((dr, i) => (
                          <div key={dr.dept || i} style={{ marginBottom: 10, fontSize: 12 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                              <span style={{ color: 'var(--text-secondary)' }}>{dr.dept}</span>
                              <span style={{ color: dr.rate >= 5 ? 'var(--danger)' : dr.rate >= 3 ? '#f7ba1e' : 'var(--success)', fontWeight: 500 }}>{dr.rate.toFixed(1)}%</span>
                            </div>
                            <div style={{ height: 6, background: 'var(--content-bg)', borderRadius: 3, overflow: 'hidden' }}>
                              <div style={{ height: '100%', width: `${Math.min(100, dr.rate * 5)}%`, background: dr.rate >= 5 ? 'var(--danger)' : dr.rate >= 3 ? '#f7ba1e' : 'var(--success)', borderRadius: 3 }} />
                            </div>
                          </div>
                        )) : <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 10 }}>暂无数据</div>}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 13 }}>
                    <div style={{ fontSize: 32, marginBottom: 12 }}>{'\u{1F4C9}'}</div>
                    <div>暂无离职分析数据</div>
                  </div>
                )}
              </div>
            )}

            {/* 5. 合同情况 */}
            {activeTab === 'contract' && (
              <div>
                <div style={{ marginBottom: 16 }}>
                  <h4 style={{ fontSize: 14, fontWeight: 500, margin: '0 0 4px', color: 'var(--text-primary)' }}>合同情况分析</h4>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>合同签署及状态分布统计</div>
                </div>

                {contractDist ? (
                  <>
                    {/* Contract summary cards */}
                    <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
                      {[
                        { label: '合同总数', value: contractDist.totalContracts ?? 0, color: 'var(--primary-color)' },
                        { label: '有效合同', value: contractDist.activeContracts ?? 0, color: 'var(--success)' },
                        { label: '已过期', value: contractDist.expiredContracts ?? 0, color: 'var(--danger)' },
                        { label: '无合同', value: contractDist.noContractCount ?? 0, color: '#f7ba1e' },
                      ].map(s => (
                        <div key={s.label} style={{ flex: 1, textAlign: 'center', background: 'var(--bg-subtle)', borderRadius: 6, padding: '16px 12px', borderTop: `3px solid ${s.color}` }}>
                          <div style={{ fontSize: 24, fontWeight: 600, color: s.color }}>{s.value}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{s.label}</div>
                        </div>
                      ))}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                      {/* Contract type distribution */}
                      <div>
                        <h4 style={{ fontSize: 13, fontWeight: 500, margin: '0 0 12px', color: 'var(--text-primary)' }}>合同类型分布</h4>
                        <div style={{ background: 'var(--bg-subtle)', borderRadius: 6, padding: 16 }}>
                          {(contractDist.typeDistribution || []).map((t: any, i: number) => (
                            <div key={t.name} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, fontSize: 12 }}>
                              <div style={{ width: 10, height: 10, borderRadius: '50%', background: colors[i], flexShrink: 0 }} />
                              <span style={{ width: 80, color: 'var(--text-secondary)' }}>{t.name}</span>
                              <div style={{ flex: 1, height: 14, background: 'var(--content-bg)', borderRadius: 4, overflow: 'hidden' }}>
                                <div style={{ height: '100%', width: `${Math.max(1, Number(t.percentage))}%`, background: colors[i], borderRadius: 4 }} />
                              </div>
                              <span style={{ color: 'var(--text-muted)', width: 50, textAlign: 'right' }}>{t.count}份 ({t.percentage}%)</span>
                            </div>
                          ))}
                          {(contractDist.typeDistribution || []).length === 0 && <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 10 }}>暂无数据</div>}
                        </div>
                      </div>

                      {/* Contract status distribution */}
                      <div>
                        <h4 style={{ fontSize: 13, fontWeight: 500, margin: '0 0 12px', color: 'var(--text-primary)' }}>合同状态分布</h4>
                        <div style={{ background: 'var(--bg-subtle)', borderRadius: 6, padding: 16 }}>
                          {(contractDist.statusDistribution || []).map((s: any, i: number) => (
                            <div key={s.name} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, fontSize: 12 }}>
                              <div style={{ width: 10, height: 10, borderRadius: '50%', background: colors[i + 2], flexShrink: 0 }} />
                              <span style={{ width: 80, color: 'var(--text-secondary)' }}>{s.name}</span>
                              <div style={{ flex: 1, height: 14, background: 'var(--content-bg)', borderRadius: 4, overflow: 'hidden' }}>
                                <div style={{ height: '100%', width: `${Math.max(1, Number(s.percentage))}%`, background: colors[i + 2], borderRadius: 4 }} />
                              </div>
                              <span style={{ color: 'var(--text-muted)', width: 50, textAlign: 'right' }}>{s.count}人 ({s.percentage}%)</span>
                            </div>
                          ))}
                          {(contractDist.statusDistribution || []).length === 0 && <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 10 }}>暂无数据</div>}
                        </div>
                      </div>
                    </div>

                    {/* Contract coverage */}
                    <div style={{ marginTop: 20, background: 'var(--bg-subtle)', borderRadius: 6, padding: 20, textAlign: 'center' }}>
                      <h4 style={{ fontSize: 13, fontWeight: 500, margin: '0 0 12px', color: 'var(--text-primary)' }}>合同签订覆盖率</h4>
                      <div style={{ fontSize: 40, fontWeight: 700, color: 'var(--primary-color)' }}>
                        {contractDist.totalEmployees > 0
                          ? Math.round((contractDist.totalEmployees - (contractDist.noContractCount || 0)) * 100 / contractDist.totalEmployees)
                          : 0}%
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                        已签订 {contractDist.totalEmployees - (contractDist.noContractCount || 0)} / {contractDist.totalEmployees} 人
                      </div>
                      <div style={{ marginTop: 12, height: 8, background: 'var(--content-bg)', borderRadius: 4, overflow: 'hidden' }}>
                        <div style={{
                          height: '100%',
                          width: `${contractDist.totalEmployees > 0 ? Math.round((contractDist.totalEmployees - (contractDist.noContractCount || 0)) * 100 / contractDist.totalEmployees) : 0}%`,
                          background: 'var(--primary-color)', borderRadius: 4, transition: 'width 0.3s',
                        }} />
                      </div>
                    </div>
                  </>
                ) : (
                  <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)', fontSize: 13 }}>
                    <div style={{ fontSize: 32, marginBottom: 12 }}>{'\u{1F4CB}'}</div>
                    <div>暂无合同数据</div>
                  </div>
                )}
              </div>
            )}

            {/* 6. 报表设计 */}
            {activeTab === 'report' && (
              <div>
                <div style={{ marginBottom: 16 }}>
                  <h4 style={{ fontSize: 14, fontWeight: 500, margin: '0 0 4px', color: 'var(--text-primary)' }}>报表设计与导出</h4>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>预置报表模板，支持一键导出</div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                  {reports.length > 0 ? reports.map(report => (
                    <button key={report.id} onClick={() => handleExport(report)} style={{
                      padding: '20px 16px', border: '1px solid var(--border-color)', borderRadius: 6, background: 'var(--white)',
                      cursor: 'pointer', fontSize: 12, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                      transition: 'box-shadow 0.15s',
                    }}
                      onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)'; }}
                      onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; }}
                    >
                      <span style={{ fontSize: 28 }}>{report.icon || '\u{1F4C4}'}</span>
                      <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{report.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{report.description || report.category || '点击导出'}</div>
                      <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>{'\u{2193}'}</span>
                    </button>
                  )) : (
                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, padding: 60 }}>
                      <div style={{ fontSize: 40, marginBottom: 12 }}>{'\u{1F4E5}'}</div>
                      <div>暂无报表模板</div>
                      <div style={{ fontSize: 11, marginTop: 4 }}>请先在报表管理中创建报表目录</div>
                    </div>
                  )}
                </div>
              </div>
            )}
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

const th: React.CSSProperties = { padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', fontSize: 12 };
const td: React.CSSProperties = { padding: '8px 12px', color: 'var(--text-primary)', fontSize: 12 };
