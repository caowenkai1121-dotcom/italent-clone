import { useState } from 'react';
import './Salary.css';

export default function SalaryPage() {
  const [expandedMonth, setExpandedMonth] = useState<string | null>(null);

  const months = [
    { month: '2026-04', gross: '18,500.00', net: '15,230.50', base: '12,000.00', bonus: '3,500.00', allowance: '2,000.00', insurance: '2,569.50', tax: '700.00' },
    { month: '2026-03', gross: '17,800.00', net: '14,680.00', base: '12,000.00', bonus: '2,800.00', allowance: '2,000.00', insurance: '2,469.00', tax: '651.00' },
    { month: '2026-02', gross: '16,500.00', net: '13,590.00', base: '12,000.00', bonus: '1,500.00', allowance: '2,000.00', insurance: '2,310.00', tax: '600.00' },
    { month: '2026-01', gross: '20,000.00', net: '16,400.00', base: '12,000.00', bonus: '5,000.00', allowance: '2,000.00', insurance: '2,800.00', tax: '800.00' },
    { month: '2025-12', gross: '17,200.00', net: '14,150.00', base: '12,000.00', bonus: '2,200.00', allowance: '2,000.00', insurance: '2,420.00', tax: '630.00' },
  ];

  return (
    <div className="salary-page">
      <div className="salary-header">
        <h2>我的工资</h2>
        <div className="salary-actions">
          <button className="export-btn">导出工资单</button>
        </div>
      </div>
      <div className="salary-list">
        {months.map(m => (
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
    </div>
  );
}
