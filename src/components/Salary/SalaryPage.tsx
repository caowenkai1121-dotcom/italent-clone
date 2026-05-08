import { useState } from 'react';
import './Salary.css';

export default function SalaryPage() {
  const [expandedMonth, setExpandedMonth] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState('2026');
  const [exported, setExported] = useState(false);

  const months = [
    { month: '2026-04', gross: '18,500.00', net: '15,230.50', base: '12,000.00', bonus: '3,500.00', allowance: '2,000.00', insurance: '2,569.50', tax: '700.00' },
    { month: '2026-03', gross: '17,800.00', net: '14,680.00', base: '12,000.00', bonus: '2,800.00', allowance: '2,000.00', insurance: '2,469.00', tax: '651.00' },
    { month: '2026-02', gross: '16,500.00', net: '13,590.00', base: '12,000.00', bonus: '1,500.00', allowance: '2,000.00', insurance: '2,310.00', tax: '600.00' },
    { month: '2026-01', gross: '20,000.00', net: '16,400.00', base: '12,000.00', bonus: '5,000.00', allowance: '2,000.00', insurance: '2,800.00', tax: '800.00' },
    { month: '2025-12', gross: '17,200.00', net: '14,150.00', base: '12,000.00', bonus: '2,200.00', allowance: '2,000.00', insurance: '2,420.00', tax: '630.00' },
  ];

  const years = [...new Set(months.map(m => m.month.split('-')[0]))];
  const filteredMonths = months.filter(m => m.month.startsWith(selectedYear));
  const ytdGross = filteredMonths.reduce((s, m) => s + parseFloat(m.gross.replace(/,/g, '')), 0);
  const ytdNet = filteredMonths.reduce((s, m) => s + parseFloat(m.net.replace(/,/g, '')), 0);
  const ytdMonths = filteredMonths.length;
  const avgGross = ytdMonths > 0 ? ytdGross / ytdMonths : 0;

  return (
    <div className="salary-page">
      <div className="salary-header">
        <h2>我的工资</h2>
        <div className="salary-actions">
          <select value={selectedYear} onChange={e => setSelectedYear(e.target.value)} style={{
            marginRight: 10, padding: '6px 12px', border: '1px solid var(--border-color)',
            borderRadius: 4, fontSize: 13, color: 'var(--text-secondary)'
          }}>
            {years.map(y => <option key={y}>{y}</option>)}
          </select>
          <button className="export-btn" onClick={() => setExported(true)}>{exported ? '✓ 已导出' : '导出工资单'}</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { label: `${selectedYear}年累计应发`, value: `¥${ytdGross.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, color: '#3370ff', bg: '#f0f4ff' },
          { label: `${selectedYear}年累计实发`, value: `¥${ytdNet.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, color: '#00b42a', bg: '#f0fff4' },
          { label: '月均应发', value: `¥${avgGross.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, color: '#ff7d00', bg: '#fff7e6' },
          { label: '统计月份', value: `${ytdMonths} 个月`, color: '#722ed1', bg: '#f5f0ff' },
        ].map(s => (
          <div key={s.label} style={{
            background: 'white', borderRadius: 8, padding: '14px 18px',
            border: '1px solid var(--border-color)'
          }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>{s.label}</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {filteredMonths.length === 0 ? (
        <div className="salary-empty">
          <svg width="60" height="60" viewBox="0 0 120 120" fill="#e5e6eb">
            <rect width="120" height="120" rx="12"/><rect x="40" y="35" width="40" height="4" rx="2" fill="#c9cdd4"/><rect x="35" y="48" width="50" height="4" rx="2" fill="#c9cdd4"/><rect x="38" y="61" width="44" height="4" rx="2" fill="#c9cdd4"/>
          </svg>
          <p>暂无 {selectedYear} 年工资记录</p>
        </div>
      ) : (
      <div className="salary-list">
        {filteredMonths.map(m => (
          <div key={m.month} className="salary-card">
            <div className="salary-month">{m.month}</div>
            <div className="salary-detail">
              <div className="salary-row">
                <span>应发工资</span>
                <span className="salary-amount">{m.gross}</span>
              </div>
              <div className="salary-row">
                <span>实发工资</span>
                <span className="salary-amount highlight">{m.net}</span>
              </div>
            </div>
            {expandedMonth === m.month && (
              <div style={{ marginTop: 12, padding: '12px 0', borderTop: '1px solid #f5f6f7', fontSize: 12 }}>
                {[
                  { label: '基本工资', value: m.base },
                  { label: '绩效奖金', value: m.bonus },
                  { label: '津贴', value: m.allowance },
                  { label: '社保公积金', value: '-' + m.insurance },
                  { label: '个人所得税', value: '-' + m.tax },
                ].map(r => (
                  <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', color: 'var(--text-muted)' }}>
                    <span>{r.label}</span>
                    <span style={{ color: r.value.startsWith('-') ? '#f53f3f' : 'var(--text-secondary)', fontWeight: 500 }}>{r.value}</span>
                  </div>
                ))}
              </div>
            )}
            <button className="view-detail-btn" onClick={() => setExpandedMonth(expandedMonth === m.month ? null : m.month)}>
              {expandedMonth === m.month ? '收起' : '查看详情'}
            </button>
          </div>
        ))}
      </div>
      )}
    </div>
  );
}
