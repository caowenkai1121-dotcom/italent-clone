import { useState, useEffect, useCallback, useMemo } from 'react';
import { salaryApi, employeeApi, attendanceApi, type SalaryRecord, type Employee } from '../api/client';
import ModuleSettings from '../components/ModuleSettings';
import FormModal, { type FormField } from '../components/shared/FormModal';
import PageToolbar from '../components/PageToolbar';
import './Placeholder.css';

interface Props {
  currentPath: string;
  onNavigate: (path: string) => void;
}

const tabs = [
  { key: '/payroll/profile', label: '薪资档案', icon: '📋' },
  { key: '/payroll/calc', label: '薪酬核算', icon: '🧮' },
  { key: '/payroll/data', label: '核算相关数据', icon: '📊' },
  { key: '/payroll/social', label: '社保管理', icon: '🏥' },
  { key: '/payroll/payment', label: '薪酬支付', icon: '💳' },
  { key: '/payroll/incentive', label: '薪酬激励', icon: '🎁' },
  { key: '/payroll/analytics', label: '数据分析', icon: '📈' },
  { key: '/payroll/settings', label: '设置', icon: '⚙️' },
];

const td: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap', borderBottom: '1px solid var(--content-bg)' };
const pageBtnStyle: React.CSSProperties = { padding: '3px 10px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 12 };
const linkBtn: React.CSSProperties = { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: '2px 6px' };

const titles: Record<string, string> = {
  '/payroll/profile': '薪资档案',
  '/payroll/calc': '薪酬核算',
  '/payroll/data': '核算相关数据',
  '/payroll/social': '社保管理',
  '/payroll/payment': '薪酬支付',
  '/payroll/incentive': '薪酬激励',
  '/payroll/analytics': '数据分析',
  '/payroll/settings': '设置',
};

function fmt(n: number): string {
  return n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtInt(n: number): string {
  return n.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

const currentMonth = new Date().toISOString().substring(0, 7);

function displayMonth(ym: string): string {
  const [y, m] = ym.split('-');
  return `${y}年${parseInt(m)}月`;
}

function prevMonthStr(ym: string): string {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 2, 1);
  return d.toISOString().substring(0, 7);
}

function nextMonthStr(ym: string): string {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m, 1);
  return d.toISOString().substring(0, 7);
}

export default function PayrollModulePage({ currentPath, onNavigate }: Props) {
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [records, setRecords] = useState<SalaryRecord[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => { setToastMsg(msg); setTimeout(() => setToastMsg(null), 2000); };

  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);

  useEffect(() => {
    Promise.all([
      salaryApi.list(),
      employeeApi.list({ pageSize: '500' }),
    ]).then(([salaryRes, empRes]) => {
      setRecords(salaryRes.data || []);
      setEmployees(empRes.data || []);
      setLoading(false);
    }).catch(() => {
      setError('数据加载失败');
      setLoading(false);
    });
  }, []);

  const refresh = useCallback(() => {
    salaryApi.list().then(res => setRecords(res.data || [])).catch(() => setError('数据刷新失败'));
  }, []);

  const handleExportCSV = useCallback(() => {
    const header = ['员工ID', '月份', '基本工资', '奖金', '津贴', '社保', '个税', '应发', '实发'];
    const csvContent = header.join(',') + '\n' + monthRecords.map(r =>
      [r.employeeId, r.month, r.base, r.bonus, r.allowance, r.insurance, r.tax, r.gross, r.net].join(',')
    ).join('\n');
    const blob = new Blob(['﻿' + csvContent], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `薪酬数据_${selectedMonth}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [monthRecords, selectedMonth]);

  const empMap = useMemo(() => {
    const m = new Map<number, Employee>();
    employees.forEach(e => m.set(e.id, e));
    return m;
  }, [employees]);

  const monthRecords = useMemo(() => records.filter(r => r.month === selectedMonth), [records, selectedMonth]);
  // ---- Salary aggregates for selected month ----
  const totalGross = monthRecords.reduce((s, r) => s + r.gross, 0);
  const totalNet = monthRecords.reduce((s, r) => s + r.net, 0);
  const totalDeductions = monthRecords.reduce((s, r) => s + r.insurance + r.tax, 0);
  const totalInsurance = monthRecords.reduce((s, r) => s + r.insurance, 0);
  const totalHousingFund = Math.round(totalInsurance * 0.5);
  const totalSocialHousing = totalInsurance + totalHousingFund;
  const totalBase = monthRecords.reduce((s, r) => s + r.base, 0);
  const totalAllowance = monthRecords.reduce((s, r) => s + r.allowance, 0);
  const totalBonus = monthRecords.reduce((s, r) => s + r.bonus, 0);
  const totalTax = monthRecords.reduce((s, r) => s + r.tax, 0);

  const navBtnStyle: React.CSSProperties = {
    width: 32, height: 32, borderRadius: 4, border: '1px solid var(--border-color)',
    background: 'var(--white)', cursor: 'pointer', fontSize: 14, display: 'flex',
    alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)',
  };

  const breakdownItems = [
    { name: '基本工资', amount: totalBase, type: 'income' as const },
    { name: '岗位津贴', amount: totalAllowance, type: 'income' as const },
    { name: '绩效工资', amount: totalBonus, type: 'income' as const },
    { name: '加班费', amount: 0, type: 'income' as const },
    { name: '餐补', amount: 0, type: 'income' as const },
    { name: '交通补贴', amount: 0, type: 'income' as const },
    { name: '社保个人', amount: totalInsurance, type: 'deduction' as const },
    { name: '公积金个人', amount: totalHousingFund, type: 'deduction' as const },
    { name: '个税', amount: totalTax, type: 'deduction' as const },
    { name: '其他扣款', amount: 0, type: 'deduction' as const },
  ];

  return (
    <div style={{ minHeight: '100%', backgroundColor: 'var(--bg-hover)', padding: '20px 24px' }}>
      {toastMsg && (
        <div style={{
          position: 'fixed', top: 20, left: '50%', transform: 'translateX(-50%)',
          background: 'var(--primary-color)', color: '#fff', padding: '8px 20px',
          borderRadius: 4, fontSize: 13, zIndex: 9999, boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        }}>
          {toastMsg}
        </div>
      )}
      {/* ---- Month Picker ---- */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24, gap: 10 }}>
        <button onClick={() => setSelectedMonth(prevMonthStr(selectedMonth))} style={navBtnStyle}>&lt;</button>
        <span style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-primary)', minWidth: 120, textAlign: 'center' }}>
          {displayMonth(selectedMonth)}
        </span>
        <button onClick={() => setSelectedMonth(nextMonthStr(selectedMonth))} style={navBtnStyle}>&gt;</button>
      </div>

      {/* ---- PageToolbar ---- */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, alignItems: 'center', justifyContent: 'center' }}>
        <PageToolbar showApproval={false} showImport={false} showExport showFilter={false}
          onExport={handleExportCSV}
        />
      </div>

      {/* ---- Loading / Error ---- */}
      {loading && <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>加载中...</div>}
      {error && <div style={{ padding: 40, textAlign: 'center', color: 'var(--danger)' }}>{error}</div>}

      {/* ---- Salary Content ---- */}
      {!loading && !error && (
        <>
          {/* Summary Cards */}
          <div className="summary-cards" style={{ marginBottom: 20 }}>
            <div className="summary-card">
              <div className="summary-card-value" style={{ color: 'var(--primary-color)' }}>¥{fmtInt(totalGross)}</div>
              <div className="summary-card-label">应发工资</div>
            </div>
            <div className="summary-card">
              <div className="summary-card-value" style={{ color: 'var(--success)' }}>¥{fmtInt(totalNet)}</div>
              <div className="summary-card-label">实发工资</div>
            </div>
            <div className="summary-card">
              <div className="summary-card-value" style={{ color: 'var(--danger)' }}>¥{fmtInt(totalDeductions)}</div>
              <div className="summary-card-label">扣款合计</div>
            </div>
            <div className="summary-card">
              <div className="summary-card-value" style={{ color: '#f7ba1e' }}>¥{fmtInt(totalSocialHousing)}</div>
              <div className="summary-card-label">社保公积金</div>
            </div>
          </div>

          {/* Salary Breakdown Table */}
          <div className="data-table-wrap">
            <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--content-bg)', fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
              薪资明细
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>项目</th>
                  <th style={{ textAlign: 'right' }}>金额</th>
                  <th style={{ textAlign: 'center', width: 80 }}>类型</th>
                </tr>
              </thead>
              <tbody>
                {breakdownItems.map((item, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 500 }}>{item.name}</td>
                    <td style={{
                      textAlign: 'right',
                      color: item.type === 'deduction' ? 'var(--danger)' : 'var(--text-primary)',
                      fontWeight: 500,
                    }}>
                      {item.type === 'deduction' ? '-' : ''}¥{fmt(item.amount)}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span className={`status-badge ${item.type === 'income' ? 'success' : 'danger'}`}>
                        {item.type === 'income' ? '收入' : '扣除'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ background: '#fafbfc', borderTop: '2px solid var(--primary-color)' }}>
                  <td style={{ fontWeight: 600, fontSize: 13, padding: '12px 20px' }}>合计</td>
                  <td style={{ textAlign: 'right', fontWeight: 600, fontSize: 13, padding: '12px 20px' }}>
                    应发 ¥{fmt(totalGross)} &nbsp; 实发 ¥{fmt(totalNet)}
                  </td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Employee Count Info */}
          <div style={{ marginTop: 16, fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' }}>
            {monthRecords.length > 0
              ? `${displayMonth(selectedMonth)} · ${new Set(monthRecords.map(r => r.employeeId)).size} 名员工 · ${monthRecords.length} 条薪资记录`
              : `${displayMonth(selectedMonth)} · 暂无薪资数据`}
          </div>
        </>
      )}
    </div>
  );
}

/* ==================== ProfileTab - 薪资档案 ==================== */

function ProfileTab({ records, empMap, onRefresh }: { records: SalaryRecord[]; empMap: Map<number, Employee>; onRefresh: () => void }) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const enriched = records.map(r => {
    const emp = empMap.get(r.employeeId);
    return {
      ...r,
      name: emp?.realName || `员工${r.employeeId}`,
      dept: emp?.department || '未知部门',
      positionWage: Math.round(r.base * 0.3),
    };
  });

  const departments = [...new Set(enriched.map(r => r.dept))].sort();
  const filtered = enriched.filter(r => {
    if (search && !r.name.includes(search) && !r.dept.includes(search)) return false;
    if (deptFilter && r.dept !== deptFilter) return false;
    return true;
  });

  const totalFiltered = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const openCreate = () => { setEditingId(null); setForm({}); setMsg(null); setShowForm(true); };
  const openEdit = (r: SalaryRecord) => {
    setEditingId(r.id);
    setForm({
      employeeId: String(r.employeeId ?? ''),
      month: r.month,
      base: String(r.base),
      bonus: String(r.bonus),
      allowance: String(r.allowance),
      insurance: String(r.insurance),
      tax: String(r.tax),
      gross: String(r.gross),
      net: String(r.net),
    });
    setMsg(null);
    setShowForm(true);
  };

  const handleDelete = async (r: SalaryRecord) => {
    if (!window.confirm(`确定删除 ${r.month} 的薪资记录？`)) return;
    try { await salaryApi.delete(r.id); setMsg({ text: '删除成功', type: 'success' }); onRefresh(); } catch { setMsg({ text: '删除失败', type: 'error' }); }
  };

  const handleSubmit = async () => {
    if (!form.month || !form.base) { setMsg({ text: '请填写月份和基本工资', type: 'error' }); return; }
    const data: Partial<SalaryRecord> = {
      employeeId: form.employeeId ? Number(form.employeeId) : undefined,
      month: form.month,
      base: Number(form.base) || 0,
      bonus: Number(form.bonus) || 0,
      allowance: Number(form.allowance) || 0,
      insurance: Number(form.insurance) || 0,
      tax: Number(form.tax) || 0,
      gross: Number(form.gross) || 0,
      net: Number(form.net) || 0,
    };
    try {
      if (editingId) {
        await salaryApi.update(editingId, data);
        setMsg({ text: '更新成功', type: 'success' });
      } else {
        await salaryApi.create(data);
        setMsg({ text: '创建成功', type: 'success' });
      }
    } catch { setMsg({ text: editingId ? '更新失败' : '创建失败', type: 'error' }); return; }
    setShowForm(false); setForm({}); setEditingId(null); onRefresh();
  };

  const salaryFields: FormField[] = [
    { key: 'employeeId', label: '员工ID', type: 'number', placeholder: '请输入员工ID' },
    { key: 'month', label: '月份', placeholder: '例如：2025-01', required: true },
    { key: 'base', label: '基本工资', type: 'number', required: true },
    { key: 'bonus', label: '奖金', type: 'number' },
    { key: 'allowance', label: '津贴', type: 'number' },
    { key: 'insurance', label: '社保扣款', type: 'number' },
    { key: 'tax', label: '个税', type: 'number' },
    { key: 'gross', label: '应发', type: 'number' },
    { key: 'net', label: '实发', type: 'number' },
  ];

  const renderPagination = () => (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 16px', alignItems: 'center', borderTop: '1px solid var(--content-bg)' }}>
      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共 {totalFiltered} 条</span>
      <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
        <button style={pageBtnStyle} disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>&lt;</button>
        {(() => {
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
        <button style={pageBtnStyle} disabled={page >= totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))}>&gt;</button>
      </div>
    </div>
  );

  if (records.length === 0 && !showForm) return (
    <div style={{ background: 'var(--white)', borderRadius: 8, padding: 40, textAlign: 'center', color: 'var(--text-muted)', border: '1px solid var(--content-bg)' }}>
      <div style={{ marginBottom: 16 }}>暂无薪资记录</div>
      <button onClick={openCreate} className="btn-primary">+ 新建薪资记录</button>
    </div>
  );

  return (
    <div>
      {msg && (
        <div style={{ marginBottom: 12, padding: '8px 16px', borderRadius: 4, fontSize: 12, background: msg.type === 'success' ? '#e8f8ef' : '#ffece8', color: msg.type === 'success' ? 'var(--success)' : 'var(--danger)' }}>
          {msg.text}
          <button onClick={() => setMsg(null)} style={{ marginLeft: 12, background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, color: 'inherit' }}>x</button>
        </div>
      )}
      <div className="filter-bar">
        <input placeholder="搜索姓名/部门" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} style={{ width: 200 }} />
        <select value={deptFilter} onChange={e => { setDeptFilter(e.target.value); setPage(1); }} style={{ width: 140 }}>
          <option value="">全部部门</option>
          {departments.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <button className="btn-primary" onClick={openCreate}>+ 新建薪资记录</button>
      </div>
      <div className="data-table-wrap">
        <table className="data-table">
          <thead><tr>
            <th>姓名</th><th>部门</th><th>基本工资</th><th>岗位工资</th><th>绩效工资(奖金)</th><th>补贴</th><th>操作</th>
          </tr></thead>
          <tbody>
            {paged.map(r => (
              <tr key={r.id}>
                <td style={{ fontWeight: 500 }}>{r.name}</td>
                <td>{r.dept}</td>
                <td>¥{fmt(r.base)}</td>
                <td>¥{fmt(r.positionWage)}</td>
                <td>¥{fmt(r.bonus)}</td>
                <td>¥{fmt(r.allowance)}</td>
                <td>
                  <button style={linkBtn} onClick={() => openEdit(r)}>编辑</button>
                  <button style={{ ...linkBtn, color: 'var(--danger)' }} onClick={() => handleDelete(r)}>删除</button>
                </td>
              </tr>
            ))}
            {paged.length === 0 && <tr><td colSpan={7} style={{ ...td, textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>无匹配记录</td></tr>}
          </tbody>
        </table>
        {renderPagination()}
      </div>
      <FormModal
        visible={showForm}
        title={editingId ? '编辑薪资记录' : '新建薪资记录'}
        fields={salaryFields}
        form={form}
        setForm={setForm}
        onClose={() => { setShowForm(false); setEditingId(null); setForm({}); setMsg(null); }}
        onConfirm={handleSubmit}
      />
    </div>
  );
}

/* ==================== PayrollCalcTab - 薪酬核算 ==================== */

function PayrollCalcTab({ records, empMap: _empMap, onRefresh: _onRefresh }: { records: SalaryRecord[]; empMap: Map<number, Employee>; onRefresh: () => void }) {
  const [searchMonth, setSearchMonth] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const months = [...new Set(records.map(r => r.month))].sort().reverse();
  const monthGroups = months.map(m => {
    const items = records.filter(r => r.month === m);
    return {
      month: m,
      count: items.length,
      grossTotal: items.reduce((s, r) => s + r.gross, 0),
      netTotal: items.reduce((s, r) => s + r.net, 0),
      taxTotal: items.reduce((s, r) => s + r.tax, 0),
      insuranceTotal: items.reduce((s, r) => s + r.insurance, 0),
      status: items.length > 0 ? '已完成' : '待核算',
    };
  });

  const filtered = searchMonth ? monthGroups.filter(g => g.month.includes(searchMonth)) : monthGroups;
  const totalFiltered = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const completedCount = monthGroups.filter(g => g.status === '已完成').length;
  const totalGross = records.reduce((s, r) => s + r.gross, 0);

  const renderPagination = () => (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 16px', alignItems: 'center', borderTop: '1px solid var(--content-bg)' }}>
      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共 {totalFiltered} 个月份</span>
      <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
        <button style={pageBtnStyle} disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>&lt;</button>
        {(() => {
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
        <button style={pageBtnStyle} disabled={page >= totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))}>&gt;</button>
      </div>
    </div>
  );

  return (
    <div>
      <div className="filter-bar">
        <input placeholder="搜索月份，如 2026-05" value={searchMonth} onChange={e => { setSearchMonth(e.target.value); setPage(1); }} style={{ width: 200 }} />
        <div style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text-muted)' }}>
          已核算 {completedCount}/{months.length} 个月份，累计应发 ¥{fmtInt(totalGross)}
        </div>
      </div>
      <div className="data-table-wrap">
        <table className="data-table">
          <thead><tr>
            <th>核算月份</th><th>人数</th><th>应发合计</th><th>实发合计</th><th>个税合计</th><th>社保合计</th><th>状态</th><th>操作</th>
          </tr></thead>
          <tbody>
            {paged.map(g => (
              <tr key={g.month}>
                <td style={{ fontWeight: 500 }}>{g.month}</td>
                <td>{g.count}</td>
                <td style={{ color: 'var(--primary-color)', fontWeight: 500 }}>¥{fmt(g.grossTotal)}</td>
                <td style={{ color: 'var(--success)', fontWeight: 500 }}>¥{fmt(g.netTotal)}</td>
                <td>¥{fmt(g.taxTotal)}</td>
                <td>¥{fmt(g.insuranceTotal)}</td>
                <td><span className={`status-badge ${g.status === '已完成' ? 'success' : 'warning'}`}>{g.status}</span></td>
                <td>
                  <button style={linkBtn} onClick={() => {
                    const items = records.filter(r => r.month === g.month);
                    const detail = items.map(r => `员工${r.employeeId}: 应发¥${fmt(r.gross)} 实发¥${fmt(r.net)}`).join('\n');
                    alert(`核算详情 - ${g.month}\n\n${detail || '暂无明细'}`);
                  }}>查看详情</button>
                </td>
              </tr>
            ))}
            {paged.length === 0 && <tr><td colSpan={8} style={{ ...td, textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>暂无核算数据</td></tr>}
          </tbody>
        </table>
        {renderPagination()}
      </div>
    </div>
  );
}

/* ==================== PayrollDataTab - 核算相关数据 ==================== */

function PayrollDataTab({ records }: { records: SalaryRecord[] }) {
  const [attendance, setAttendance] = useState<{ totalEmployees: number; presentCount: number; absentCount: number; late: number } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    attendanceApi.summary().then(res => {
      if (!cancelled) { setAttendance(res); setLoading(false); }
    }).catch(() => {
      if (!cancelled) { setLoading(false); }
    });
    return () => { cancelled = true; };
  }, []);

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>加载中...</div>;

  const empCount = records.length;
  const avgGross = empCount > 0 ? records.reduce((s, r) => s + r.gross, 0) / empCount : 0;
  const avgInsurance = empCount > 0 ? records.reduce((s, r) => s + r.insurance, 0) / empCount : 0;
  const avgTax = empCount > 0 ? records.reduce((s, r) => s + r.tax, 0) / empCount : 0;
  const bonusRecipients = records.filter(r => r.bonus > 0).length;

  const cards = [
    { icon: '📅', title: '考勤数据导入', desc: attendance
      ? `应到 ${attendance.totalEmployees} 人 · 实到 ${attendance.presentCount} 人 · 缺勤 ${attendance.absentCount} 人` + (attendance.late > 0 ? ` · 迟到 ${attendance.late} 人` : '')
      : '暂无考勤数据', stat: attendance ? `${attendance.presentCount}/${attendance.totalEmployees}` : '—', color: 'var(--primary-color)' },
    { icon: '📈', title: '绩效数据同步', desc: empCount > 0
      ? `覆盖 ${empCount} 人 · 发放奖金 ${bonusRecipients} 人 · 人均应发 ¥${fmt(avgGross)}`
      : '暂无薪资数据', stat: empCount > 0 ? String(bonusRecipients) : '—', color: 'var(--success)' },
    { icon: '🏥', title: '社保基数维护', desc: empCount > 0
      ? `在缴 ${empCount} 人 · 人均社保 ¥${fmt(avgInsurance)} · 占应发 ${avgGross > 0 ? (avgInsurance / avgGross * 100).toFixed(1) : '0'}%`
      : '暂无薪资数据', stat: empCount > 0 ? `¥${Math.round(avgInsurance).toLocaleString()}` : '—', color: '#f7ba1e' },
    { icon: '📝', title: '专项附加扣除', desc: empCount > 0
      ? `个税缴纳 ${empCount} 人 · 人均个税 ¥${fmt(avgTax)} · 占应发 ${avgGross > 0 ? (avgTax / avgGross * 100).toFixed(1) : '0'}%`
      : '暂无薪资数据', stat: empCount > 0 ? `¥${Math.round(avgTax).toLocaleString()}` : '—', color: 'var(--danger)' },
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
      {cards.map(c => (
        <div key={c.title} style={{ background: 'var(--white)', borderRadius: 8, padding: 24, border: '1px solid var(--content-bg)', cursor: 'pointer' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ fontSize: 28, marginBottom: 12 }}>{c.icon}</div>
            <div style={{ fontSize: 22, fontWeight: 600, color: c.color }}>{c.stat}</div>
          </div>
          <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 6 }}>{c.title}</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>{c.desc}</div>
        </div>
      ))}
    </div>
  );
}

/* ==================== SocialTab - 社保管理 ==================== */

function SocialTab({ records, empMap, onRefresh: _onRefresh }: { records: SalaryRecord[]; empMap: Map<number, Employee>; onRefresh: () => void }) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const enriched = records.map(r => {
    const emp = empMap.get(r.employeeId);
    const base = r.base || 5000;
    const housingBase = base;
    const personalPay = r.insurance || 0;
    const companyPay = Math.round(personalPay * 1.8);
    return {
      id: r.id,
      employeeId: r.employeeId,
      name: emp?.realName || `员工${r.employeeId}`,
      dept: emp?.department || '未知部门',
      insuranceBase: base,
      housingFundBase: housingBase,
      personalPay,
      companyPay,
      totalPay: personalPay + companyPay,
      month: r.month,
      status: personalPay > 0 ? '正常缴纳' : '待处理',
    };
  });

  const filtered = enriched.filter(r => {
    if (search && !r.name.includes(search) && !r.dept.includes(search)) return false;
    return true;
  }).filter((r, i, arr) => arr.findIndex(x => x.employeeId === r.employeeId) === i);

  const totalFiltered = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const renderPagination = () => (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 16px', alignItems: 'center', borderTop: '1px solid var(--content-bg)' }}>
      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共 {totalFiltered} 人</span>
      <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
        <button style={pageBtnStyle} disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>&lt;</button>
        {(() => {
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
        <button style={pageBtnStyle} disabled={page >= totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))}>&gt;</button>
      </div>
    </div>
  );

  if (records.length === 0) return (
    <div style={{ background: 'var(--white)', borderRadius: 8, padding: 40, textAlign: 'center', color: 'var(--text-muted)', border: '1px solid var(--content-bg)' }}>暂无社保数据</div>
  );

  return (
    <div>
      <div className="filter-bar">
        <input placeholder="搜索员工姓名" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} style={{ width: 200 }} />
        <div style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text-muted)' }}>
          总缴纳人数 {totalFiltered} · 社保总额 ¥{fmtInt(filtered.reduce((s, r) => s + r.totalPay, 0))}
        </div>
      </div>
      <div className="data-table-wrap">
        <table className="data-table">
          <thead><tr>
            <th>员工</th><th>部门</th><th>社保基数</th><th>公积金基数</th><th>个人缴纳</th><th>公司缴纳</th><th>合计</th><th>状态</th>
          </tr></thead>
          <tbody>
            {paged.map(r => (
              <tr key={r.id}>
                <td style={{ fontWeight: 500 }}>{r.name}</td>
                <td>{r.dept}</td>
                <td>¥{fmtInt(r.insuranceBase)}</td>
                <td>¥{fmtInt(r.housingFundBase)}</td>
                <td style={{ color: 'var(--danger)' }}>¥{fmt(r.personalPay)}</td>
                <td style={{ color: 'var(--primary-color)' }}>¥{fmt(r.companyPay)}</td>
                <td style={{ fontWeight: 500 }}>¥{fmt(r.totalPay)}</td>
                <td><span className={`status-badge ${r.status === '正常缴纳' ? 'success' : 'warning'}`}>{r.status}</span></td>
              </tr>
            ))}
            {paged.length === 0 && <tr><td colSpan={8} style={{ ...td, textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>无匹配记录</td></tr>}
          </tbody>
        </table>
        {renderPagination()}
      </div>
    </div>
  );
}

/* ==================== PaymentTab - 薪酬支付 ==================== */

function PaymentTab({ records }: { records: SalaryRecord[]; empMap?: Map<number, Employee> }) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const payments = records.map(r => {
    const payDate = r.month + '-10';
    const isPaid = true;
    return {
      id: r.id,
      month: r.month,
      payDate,
      status: isPaid ? '已发放' : '待发放',
      netAmount: r.net,
      grossAmount: r.gross,
      employeeId: r.employeeId,
    };
  }).sort((a, b) => b.month.localeCompare(a.month));

  const filtered = search ? payments.filter(p => p.month.includes(search)) : payments;
  const totalFiltered = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const totalPaid = filtered.reduce((s, p) => s + p.netAmount, 0);
  const paidMonths = new Set(filtered.map(p => p.month)).size;

  const renderPagination = () => (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 16px', alignItems: 'center', borderTop: '1px solid var(--content-bg)' }}>
      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共 {totalFiltered} 条发放记录</span>
      <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
        <button style={pageBtnStyle} disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>&lt;</button>
        {(() => {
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
        <button style={pageBtnStyle} disabled={page >= totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))}>&gt;</button>
      </div>
    </div>
  );

  const handleExport = () => {
    if (filtered.length === 0) return;
    const head = '发放月份,发放日期,发放状态,实发金额\n';
    const body = filtered.map(p => [p.month, p.payDate, p.status, p.netAmount].join(',')).join('\n');
    const blob = new Blob(['﻿' + head + body], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `薪酬支付记录_${currentMonth}.csv`; a.click();
  };

  if (records.length === 0) return (
    <div style={{ background: 'var(--white)', borderRadius: 8, padding: 40, textAlign: 'center', color: 'var(--text-muted)', border: '1px solid var(--content-bg)' }}>暂无支付记录</div>
  );

  return (
    <div>
      <div className="filter-bar">
        <input placeholder="搜索月份，如 2026-05" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} style={{ width: 200 }} />
        <div style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text-muted)' }}>
          {paidMonths} 个月份 · 实发总额 ¥{fmtInt(totalPaid)}
        </div>
        <button className="btn-primary" onClick={handleExport}>⬇ 导出CSV</button>
      </div>
      <div className="data-table-wrap">
        <table className="data-table">
          <thead><tr>
            <th>发放月份</th><th>发放日期</th><th>发放状态</th><th>实发金额</th><th>操作</th>
          </tr></thead>
          <tbody>
            {paged.map(p => (
              <tr key={p.id}>
                <td style={{ fontWeight: 500 }}>{p.month}</td>
                <td>{p.payDate}</td>
                <td><span className={`status-badge ${p.status === '已发放' ? 'success' : 'warning'}`}>{p.status}</span></td>
                <td style={{ color: 'var(--success)', fontWeight: 600 }}>¥{fmt(p.netAmount)}</td>
                <td><button style={linkBtn} onClick={() => alert(`发放详情\n月份：${p.month}\n日期：${p.payDate}\n实发金额：¥${fmt(p.netAmount)}\n状态：${p.status}`)}>查看</button></td>
              </tr>
            ))}
            {paged.length === 0 && <tr><td colSpan={5} style={{ ...td, textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>无匹配记录</td></tr>}
          </tbody>
        </table>
        {renderPagination()}
      </div>
    </div>
  );
}

/* ==================== AnalyticsTab - 数据分析 ==================== */

function AnalyticsTab({ records }: { records: SalaryRecord[] }) {
  if (records.length === 0) return <div style={{ background: 'var(--white)', borderRadius: 8, padding: 40, textAlign: 'center', color: 'var(--text-muted)', border: '1px solid var(--content-bg)' }}>暂无数据</div>;
  const avgGross = records.reduce((s, r) => s + r.gross, 0) / records.length;
  const avgTax = records.reduce((s, r) => s + r.tax, 0) / records.length;
  const avgInsurance = records.reduce((s, r) => s + r.insurance, 0) / records.length;

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
        <div style={{ background: 'var(--white)', borderRadius: 8, padding: 20, border: '1px solid var(--content-bg)' }}>
          <h4 style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 500 }}>薪资构成分析</h4>
          {[
            { label: '基本工资', value: records.reduce((s, r) => s + r.base, 0) / records.length, pct: avgGross > 0 ? records.reduce((s, r) => s + r.base, 0) / records.length / avgGross * 100 : 0, color: 'var(--primary-color)' },
            { label: '奖金', value: records.reduce((s, r) => s + r.bonus, 0) / records.length, pct: avgGross > 0 ? records.reduce((s, r) => s + r.bonus, 0) / records.length / avgGross * 100 : 0, color: 'var(--success)' },
            { label: '津贴', value: records.reduce((s, r) => s + r.allowance, 0) / records.length, pct: avgGross > 0 ? records.reduce((s, r) => s + r.allowance, 0) / records.length / avgGross * 100 : 0, color: '#f7ba1e' },
            { label: '社保扣款', value: avgInsurance, pct: avgGross > 0 ? avgInsurance / avgGross * 100 : 0, color: 'var(--danger)' },
            { label: '个税', value: avgTax, pct: avgGross > 0 ? avgTax / avgGross * 100 : 0, color: 'var(--text-muted)' },
          ].map(item => (
            <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10, fontSize: 12 }}>
              <span style={{ width: 70, color: 'var(--text-secondary)' }}>{item.label}</span>
              <div className="progress-bar" style={{ flex: 1 }}>
                <div style={{ height: '100%', width: `${Math.min(item.pct, 100).toFixed(0)}%`, background: item.color, borderRadius: 3 }} />
              </div>
              <span style={{ minWidth: 100, textAlign: 'right', color: 'var(--text-primary)' }}>¥{fmtInt(item.value)} ({item.pct.toFixed(1)}%)</span>
            </div>
          ))}
        </div>
        <div style={{ background: 'var(--white)', borderRadius: 8, padding: 20, border: '1px solid var(--content-bg)' }}>
          <h4 style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 500 }}>月度趋势</h4>
          {records.map(r => (
            <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10, fontSize: 12 }}>
              <span style={{ width: 56, color: 'var(--text-secondary)', fontWeight: 500 }}>{r.month}</span>
              <div className="progress-bar" style={{ flex: 1 }}>
                <div style={{ height: '100%', width: `${r.gross > 0 ? (r.gross / (avgGross * 1.3) * 100).toFixed(0) : 0}%`, background: 'var(--primary-color)', borderRadius: 3 }} />
              </div>
              <span style={{ minWidth: 80, textAlign: 'right', color: 'var(--text-primary)' }}>¥{fmtInt(r.gross)}</span>
              <span style={{ minWidth: 60, textAlign: 'right', color: 'var(--success)' }}>实发 ¥{fmtInt(r.net)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
