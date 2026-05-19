import { useState, useEffect, useMemo } from 'react';
import { authApi, salaryApi, type SalaryRecord } from '../../api/client';
import './Salary.css';

export default function SalaryPage() {
  const [unlocked, setUnlocked] = useState(false);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [expandedMonth, setExpandedMonth] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState('2026');
  const [exporting, setExporting] = useState(false);
  const [records, setRecords] = useState<SalaryRecord[]>([]);
  const [employeeId, setEmployeeId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState<string>('');

  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);

  useEffect(() => {
    authApi.me().then(user => {
      if (user?.id) {
        setEmployeeId(user.id);
        salaryApi.list({ employeeId: user.id }).then(res => {
          const data = res.data || [];
          setRecords(data);
          if (data.length > 0) setSelectedMonth(data[0].month);
          setLoading(false);
        }).catch(() => { setError('工资数据加载失败'); setLoading(false); });
      } else {
        setLoading(false);
      }
    }).catch(() => { setError('用户信息加载失败'); setLoading(false); });
  }, []);

  const years = [...new Set(records.map(r => r.month.substring(0, 4)))].sort().reverse();
  const filteredMonths = useMemo(() =>
    records
      .filter(r => r.month.startsWith(selectedYear))
      .sort((a, b) => b.month.localeCompare(a.month)),
    [records, selectedYear]
  );

  const ytdGross = filteredMonths.reduce((s, r) => s + (typeof r.gross === 'number' ? r.gross : 0), 0);
  const ytdNet = filteredMonths.reduce((s, r) => s + (typeof r.net === 'number' ? r.net : 0), 0);
  const ytdMonths = filteredMonths.length;
  const avgGross = ytdMonths > 0 ? ytdGross / ytdMonths : 0;

  // Month-over-month comparison data
  const momComparison = useMemo(() => {
    return filteredMonths.map((curr, i) => {
      if (i === filteredMonths.length - 1) return { ...curr, momGross: null, momNet: null };
      const prev = filteredMonths[i + 1];
      const prevGross = typeof prev.gross === 'number' ? prev.gross : 0;
      const prevNet = typeof prev.net === 'number' ? prev.net : 0;
      const currGross = typeof curr.gross === 'number' ? curr.gross : 0;
      const currNet = typeof curr.net === 'number' ? curr.net : 0;
      return {
        ...curr,
        momGross: prevGross !== 0 ? ((currGross - prevGross) / prevGross * 100) : null,
        momNet: prevNet !== 0 ? ((currNet - prevNet) / prevNet * 100) : null,
      };
    });
  }, [filteredMonths]);

  const selectedRecord = useMemo(() =>
    records.find(r => r.month === selectedMonth) || null,
    [records, selectedMonth]
  );

  const allMonths = useMemo(() =>
    [...new Set(records.map(r => r.month))].sort().reverse(),
    [records]
  );

  const monthIndex = allMonths.indexOf(selectedMonth);
  const hasPrevMonth = monthIndex < allMonths.length - 1;
  const hasNextMonth = monthIndex > 0;

  const displayMonth = (ym: string) => {
    const [y, m] = ym.split('-');
    return `${y}年${parseInt(m)}月`;
  };

  const goPrevMonth = () => { if (hasPrevMonth) setSelectedMonth(allMonths[monthIndex + 1]); };
  const goNextMonth = () => { if (hasNextMonth) setSelectedMonth(allMonths[monthIndex - 1]); };

  const selGross = selectedRecord?.gross ?? 0;
  const selNet = selectedRecord?.net ?? 0;
  const selInsurance = selectedRecord?.insurance ?? 0;
  const selTax = selectedRecord?.tax ?? 0;
  const selDeductions = selInsurance + selTax;

  const handleVerify = () => {
    if (password.trim()) {
      setUnlocked(true);
    }
  };

  const fmt = (val: number | string | undefined): string => {
    const n = typeof val === 'number' ? val : parseFloat(String(val || '0'));
    return isNaN(n) ? '0.00' : n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const fmtYtd = (n: number): string => {
    return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const thSalStyle: React.CSSProperties = { padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12 };
  const tdSalStyle: React.CSSProperties = { padding: '8px 12px', color: 'var(--text-primary)', fontSize: 12 };

  const handleExport = () => {
    if (filteredMonths.length === 0) return;
    setExporting(true);
    const head = '月份,基本工资,绩效奖金,津贴,社保公积金,个人所得税,应发工资,实发工资\n';
    const body = filteredMonths.map(r =>
      [r.month, fmt(r.base), fmt(r.bonus), fmt(r.allowance), fmt(r.insurance), fmt(r.tax), fmt(r.gross), fmt(r.net)].join(',')
    ).join('\n');
    const blob = new Blob(['﻿' + head + body], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `工资单_${selectedYear}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
    setTimeout(() => setExporting(false), 500);
  };

  const momFmt = (v: number | null): { text: string; color: string } => {
    if (v === null) return { text: '—', color: 'var(--text-muted)' };
    const pct = v.toFixed(1);
    if (v > 0) return { text: `↑ ${pct}%`, color: 'var(--danger)' };
    if (v < 0) return { text: `↓ ${Math.abs(v).toFixed(1)}%`, color: 'var(--success)' };
    return { text: '持平', color: 'var(--text-muted)' };
  };

  if (!unlocked) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 400 }}>
        <div className="salary-lock-card">
          <div className="salary-lock-icon">
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
              <rect width="48" height="48" rx="12" fill="#f0f4ff"/>
              <path d="M24 14c-5.52 0-10 4.48-10 10s4.48 10 10 10 10-4.48 10-10-4.48-10-10-10zm0 16c-3.31 0-6-2.69-6-6s2.69-6 6-6 6 2.69 6 6-2.69 6-6 6zm-1-10h2v4h-2zm0 6h2v2h-2z" fill="var(--primary-color)"/>
            </svg>
          </div>
          <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 24 }}>
            请输入薪酬密码（原工资条密码）
          </div>
          <div className="salary-password-wrap">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleVerify(); }}
              placeholder=" "
              className="salary-password-input"
            />
            <div
              onClick={() => setShowPassword(!showPassword)}
              className="salary-password-toggle"
            >
              {showPassword ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#86909c">
                  <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#86909c">
                  <path d="M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46C3.08 8.3 1.78 10.02 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm4.31-.78l3.15 3.15.02-.16c0-1.66-1.34-3-3-3l-.17.01z"/>
                </svg>
              )}
            </div>
          </div>
          <button onClick={handleVerify} className="salary-unlock-btn">
            查看工资条
          </button>
          <div className="salary-forgot-pw">
            忘记密码
            <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M7 10l5 5 5-5z"/></svg>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="salary-page">
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>加载中...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="salary-page">
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--danger)' }}>{error}</div>
      </div>
    );
  }

  return (
    <div className="salary-page">
      <div className="salary-header">
        <div>
          <h2>我的工资</h2>
          <div className="page-breadcrumb">员工自助 / 我的工资</div>
        </div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }}>
          <input type="checkbox" style={{ cursor: 'pointer' }} /> 全选
        </label>
        <button style={{ padding: '6px 16px', border: '1px solid #f53f3f', borderRadius: 4, background: 'var(--white)', color: '#f53f3f', fontSize: 12, cursor: 'pointer' }}>提交审批</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--primary-color)', fontSize: 12, cursor: 'pointer' }}>撤回申请</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>催办处理</button>
      </div>
      <h4 style={{ fontSize: 14, fontWeight: 600, margin: '16px 0 8px', color: 'var(--text-primary)' }}>薪资明细查询</h4>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        <button style={{ padding: '6px 16px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--primary-color)', color: '#fff', fontSize: 12, cursor: 'pointer' }}>新增</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>批量导入</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>导出Excel</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>筛选</button>
      </div>
      <div role="tablist" style={{ display: 'flex', gap: 0, background: 'var(--white)', borderRadius: 6, border: '1px solid var(--border-color)' }}>
          {['工资明细', '年度汇总', '个税计算', '社保查询', '工资对比', '公积金', '年终奖', '个税计算'].map((t, i) => (
            <button key={t} role="tab" aria-selected={i === 0} style={{
              padding: '8px 18px', border: 'none', background: i === 0 ? 'var(--primary-color)' : 'transparent',
              color: i === 0 ? 'var(--white)' : 'var(--text-secondary)', fontSize: 12,
              fontWeight: i === 0 ? 600 : 400, cursor: 'pointer', borderRadius: i === 0 ? '4px' : '0',
            }}>{t}</button>
          ))}
        </div>
        <div className="salary-actions">
          <select value={selectedYear} onChange={e => setSelectedYear(e.target.value)} style={{
            marginRight: 10, padding: '6px 12px', border: '1px solid var(--border-color)',
            borderRadius: 4, fontSize: 13, color: 'var(--text-secondary)'
          }}>
            {years.map(y => <option key={y}>{y}</option>)}
            {years.length === 0 && <option>2026</option>}
          </select>
          <button className="export-btn" onClick={handleExport} disabled={exporting || filteredMonths.length === 0}>
            {exporting ? '导出中...' : '⬇ 导出工资单'}
          </button>
        </div>
      </div>

      {/* Month Picker + Selected Month Summary */}
      {selectedRecord && (
        <div style={{ background: 'white', borderRadius: 8, padding: '16px 20px', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, marginBottom: 16 }}>
            <button onClick={goPrevMonth} disabled={!hasPrevMonth} style={{
              padding: '4px 10px', border: '1px solid var(--border-color)', borderRadius: 4,
              background: hasPrevMonth ? 'white' : 'var(--bg-disabled)', cursor: hasPrevMonth ? 'pointer' : 'default',
              fontSize: 14, color: hasPrevMonth ? 'var(--text-primary)' : 'var(--text-muted)'
            }}>&lt;</button>
            <span style={{ fontSize: 16, fontWeight: 600 }}>{displayMonth(selectedMonth)}</span>
            <button onClick={goNextMonth} disabled={!hasNextMonth} style={{
              padding: '4px 10px', border: '1px solid var(--border-color)', borderRadius: 4,
              background: hasNextMonth ? 'white' : 'var(--bg-disabled)', cursor: hasNextMonth ? 'pointer' : 'default',
              fontSize: 14, color: hasNextMonth ? 'var(--text-primary)' : 'var(--text-muted)'
            }}>&gt;</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
            {[
              { label: '应发工资', value: selGross, color: 'var(--primary-color)' },
              { label: '实发工资', value: selNet, color: '#00b42a' },
              { label: '扣款合计', value: selDeductions, color: 'var(--danger)' },
              { label: '社保公积金', value: selInsurance, color: '#ff7d00' },
            ].map(card => (
              <div key={card.label} style={{
                background: 'var(--bg-hover)', borderRadius: 8, padding: '14px 16px', textAlign: 'center'
              }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>{card.label}</div>
                <div style={{ fontSize: 20, fontWeight: 700, color: card.color }}>¥{fmt(card.value)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* YTD Summary Panel */}
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 8px', color: 'var(--text-primary)' }}>年度汇总</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 8px', color: 'var(--text-primary)' }}>个税计算查询</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 8px', color: 'var(--text-primary)' }}>社保缴纳明细</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 8px', color: 'var(--text-primary)' }}>工资条打印导出</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 8px', color: 'var(--text-primary)' }}>薪资对比分析</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 8px', color: 'var(--text-primary)' }}>薪酬结构分析</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 8px', color: 'var(--text-primary)' }}>福利补贴明细</h3>

      <h4 style={{ fontSize: 13, fontWeight: 500, margin: '0 0 12px', color: 'var(--text-secondary)' }}>工资统计概览</h4>
      <div className="salary-ytd-panel">
        <div className="salary-ytd-title">{selectedYear}年累计汇总</div>
        <div className="salary-ytd-grid">
          <div className="salary-ytd-card">
            <div className="salary-ytd-label">YTD应发</div>
            <div className="salary-ytd-value" style={{ color: 'var(--primary-color)' }}>¥{fmtYtd(ytdGross)}</div>
          </div>
          <div className="salary-ytd-card">
            <div className="salary-ytd-label">YTD实发</div>
            <div className="salary-ytd-value" style={{ color: '#00b42a' }}>¥{fmtYtd(ytdNet)}</div>
          </div>
          <div className="salary-ytd-card">
            <div className="salary-ytd-label">月均应发</div>
            <div className="salary-ytd-value" style={{ color: '#ff7d00' }}>¥{fmtYtd(avgGross)}</div>
          </div>
          <div className="salary-ytd-card">
            <div className="salary-ytd-label">统计月份</div>
            <div className="salary-ytd-value" style={{ color: '#722ed1' }}>{ytdMonths} 个月</div>
          </div>
        </div>
      </div>

      {/* Monthly Salary Detail Table */}
      {filteredMonths.length > 0 && (
        <div style={{ background: 'white', borderRadius: 8, padding: 16, marginBottom: 16 }}>
          <h4 style={{ fontSize: 13, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>月度工资明细</h4>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                <th style={thSalStyle}>月份</th>
                <th style={thSalStyle}>基本工资</th>
                <th style={thSalStyle}>绩效奖金</th>
                <th style={thSalStyle}>津贴</th>
                <th style={thSalStyle}>社保公积金</th>
                <th style={thSalStyle}>个税</th>
                <th style={thSalStyle}>应发</th>
                <th style={thSalStyle}>实发</th>
                <th style={thSalStyle}>备注</th>
                <th style={thSalStyle}>发放状态</th>
              </tr>
            </thead>
            <tbody>
              {filteredMonths.slice(0, 12).map((r, i) => (
                <tr key={r.month} style={{ borderBottom: '1px solid var(--content-bg)', background: i % 2 === 0 ? 'var(--white)' : 'var(--bg-subtle)' }}>
                  <td style={tdSalStyle}>{r.month}</td>
                  <td style={tdSalStyle}>{fmt(r.base)}</td>
                  <td style={tdSalStyle}>{fmt(r.bonus)}</td>
                  <td style={tdSalStyle}>{fmt(r.allowance)}</td>
                  <td style={tdSalStyle}>{fmt(r.insurance)}</td>
                  <td style={tdSalStyle}>{fmt(r.tax)}</td>
                  <td style={{ ...tdSalStyle, color: 'var(--primary-color)', fontWeight: 500 }}>{fmt(r.gross)}</td>
                  <td style={{ ...tdSalStyle, color: '#00b42a', fontWeight: 500 }}>{fmt(r.net)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {filteredMonths.length === 0 ? (
        <div className="salary-empty">
          <svg width="60" height="60" viewBox="0 0 120 120" fill="var(--border-color)">
            <rect width="120" height="120" rx="12"/><rect x="40" y="35" width="40" height="4" rx="2" fill="#c9cdd4"/><rect x="35" y="48" width="50" height="4" rx="2" fill="#c9cdd4"/><rect x="38" y="61" width="44" height="4" rx="2" fill="#c9cdd4"/>
          </svg>
          <p>暂无 {selectedYear} 年工资记录</p>
        </div>
      ) : (
        <div className="salary-list">
          {momComparison.map(r => {
            const momGrossInfo = momFmt(r.momGross);
            const momNetInfo = momFmt(r.momNet);
            return (
              <div key={r.month} className="salary-card">
                <div className="salary-card-main">
                  <div className="salary-month">{r.month}</div>
                  <div className="salary-detail">
                    <div className="salary-row">
                      <span>应发工资</span>
                      <span className="salary-amount">¥{fmt(r.gross)}</span>
                      <span className="salary-mom" style={{ color: momGrossInfo.color, fontSize: 11 }}>
                        {momGrossInfo.text}
                      </span>
                    </div>
                    <div className="salary-row">
                      <span>实发工资</span>
                      <span className="salary-amount highlight">¥{fmt(r.net)}</span>
                      <span className="salary-mom" style={{ color: momNetInfo.color, fontSize: 11 }}>
                        {momNetInfo.text}
                      </span>
                    </div>
                  </div>
                </div>
                {expandedMonth === r.month && (
                  <div className="salary-breakdown">
                    {[
                      { label: '基本工资', value: fmt(r.base), positive: true },
                      { label: '绩效奖金', value: fmt(r.bonus), positive: true },
                      { label: '津贴补贴', value: fmt(r.allowance), positive: true },
                      { label: '社保公积金', value: '-' + fmt(r.insurance), positive: false },
                      { label: '个人所得税', value: '-' + fmt(r.tax), positive: false },
                    ].map(item => (
                      <div key={item.label} className="salary-breakdown-row">
                        <span>{item.label}</span>
                        <span style={{ color: item.positive ? 'var(--text-secondary)' : 'var(--danger)', fontWeight: 500 }}>
                          {item.value}
                        </span>
                      </div>
                    ))}
                    <div className="salary-breakdown-row salary-breakdown-total">
                      <span>合计实发</span>
                      <span style={{ color: 'var(--primary-color)', fontWeight: 700 }}>¥{fmt(r.net)}</span>
                    </div>
                  </div>
                )}
                <button className="view-detail-btn" onClick={() => setExpandedMonth(expandedMonth === r.month ? null : r.month)}>
                  {expandedMonth === r.month ? '收起明细' : '查看明细'}
                </button>
              </div>
            );
          })}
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
