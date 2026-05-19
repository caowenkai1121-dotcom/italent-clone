import { useState, useEffect, useCallback, useMemo } from 'react';
import { budgetApi, type BudgetItem } from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';

interface Props {
  onNavigate: (path: string) => void;
}

const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12 };
const td: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' };

type TabKey = 'overview' | 'dept' | 'detail';

interface DeptSummary {
  department: string;
  totalBudget: number;
  usedAmount: number;
  remaining: number;
  usageRate: number;
  status: string;
}

const fmt = (n: number) => n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtInt = (n: number) => n.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 });

function computeDeptSummaries(items: BudgetItem[]): DeptSummary[] {
  const map: Record<string, { budget: number; used: number }> = {};
  items.forEach(i => {
    if (!map[i.department]) map[i.department] = { budget: 0, used: 0 };
    map[i.department].budget += i.budgetAmount;
    map[i.department].used += i.actualAmount;
  });
  return Object.entries(map).map(([dept, d]) => {
    const rate = d.budget > 0 ? d.used / d.budget * 100 : 0;
    return {
      department: dept,
      totalBudget: d.budget,
      usedAmount: d.used,
      remaining: d.budget - d.used,
      usageRate: rate,
      status: d.used > d.budget ? '超预算' : d.used > 0 ? '执行中' : '未执行',
    };
  });
}

function StatusTag({ status }: { status: string }) {
  const c = (
    status === '超预算' ? { bg: '#fff2f0', color: 'var(--danger)' } :
    status === '执行中' || status === '进行中' ? { bg: '#fff7e6', color: '#f7ba1e' } :
    status === '已执行' || status === '已完成' ? { bg: '#f0fff4', color: 'var(--success)' } :
    { bg: '#f5f5f5', color: 'var(--text-muted)' }
  );
  return <span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 11, background: c.bg, color: c.color }}>{status}</span>;
}

function ProgressBar({ pct, color }: { pct: number; color: string }) {
  return (
    <div style={{ width: 80, height: 6, background: 'var(--content-bg)', borderRadius: 3, overflow: 'hidden', flexShrink: 0 }}>
      <div style={{ height: '100%', width: `${Math.min(pct, 100)}%`, background: color, borderRadius: 3, transition: 'width 0.3s' }} />
    </div>
  );
}

function barColor(rate: number) { return rate > 90 ? 'var(--danger)' : rate > 70 ? '#f7ba1e' : 'var(--success)'; }

export default function BudgetModulePage({ onNavigate }: Props) {
  const [items, setItems] = useState<BudgetItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>('overview');

  const loadData = useCallback(() => {
    setLoading(true);
    setError(null);
    budgetApi.list().then(res => {
      setItems(res.data);
      setLoading(false);
    }).catch(() => {
      setError('加载预算数据失败，请稍后重试');
      setItems([]);
      setLoading(false);
    });
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const deptSummaries = useMemo(() => computeDeptSummaries(items), [items]);

  const totalBudget = items.reduce((s, i) => s + i.budgetAmount, 0);
  const totalUsed = items.reduce((s, i) => s + i.actualAmount, 0);
  const totalRemaining = totalBudget - totalUsed;
  const usageRate = totalBudget > 0 ? totalUsed / totalBudget * 100 : 0;
  const rateColor = barColor(usageRate);

  const card: React.CSSProperties = { background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' };

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'overview', label: '预算概览' },
    { key: 'dept', label: '部门预算' },
    { key: 'detail', label: '预算明细' },
  ];

  return (
    <div style={{ minHeight: '100%', backgroundColor: 'var(--bg-hover)', padding: 20 }}>
      <div style={{ marginBottom: 16, fontSize: 12, color: 'var(--text-muted)' }}>
        <span style={{ cursor: 'pointer' }} onClick={() => onNavigate('/org')}>组织员工</span>
        <span style={{ margin: '0 6px' }}>/</span>
        <span style={{ color: 'var(--text-primary)' }}>预算管理</span>
      </div>

      <h2 style={{ margin: '0 0 16px', fontSize: 18, fontWeight: 600 }}>预算管理</h2>

      {error && (
        <div style={{ background: '#fff2f0', border: '1px solid #ffccc7', borderRadius: 6, padding: '10px 16px', marginBottom: 16, fontSize: 13, color: 'var(--danger)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>{error}</span>
          <button onClick={loadData} style={{ border: 'none', background: 'none', color: 'var(--danger)', cursor: 'pointer', fontSize: 12, fontWeight: 500 }}>重试</button>
        </div>
      )}

      {!loading && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
          <div style={card}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>总预算</div>
            <div style={{ fontSize: 22, fontWeight: 600, color: 'var(--primary-color)' }}>¥{fmt(totalBudget)}</div>
          </div>
          <div style={card}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>已使用</div>
            <div style={{ fontSize: 22, fontWeight: 600, color: 'var(--success)' }}>¥{fmt(totalUsed)}</div>
          </div>
          <div style={card}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>剩余</div>
            <div style={{ fontSize: 22, fontWeight: 600, color: totalRemaining >= 0 ? '#f7ba1e' : 'var(--danger)' }}>¥{fmt(totalRemaining)}</div>
          </div>
          <div style={card}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>使用率</div>
            <div style={{ fontSize: 22, fontWeight: 600, color: rateColor }}>{usageRate.toFixed(1)}%</div>
            <div style={{ marginTop: 8, height: 4, background: 'var(--content-bg)', borderRadius: 2, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${Math.min(usageRate, 100)}%`, background: rateColor, borderRadius: 2, transition: 'width 0.3s' }} />
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 0, marginBottom: 20, borderBottom: '2px solid var(--content-bg)' }}>
        {tabs.map(t => (
          <div key={t.key} onClick={() => setActiveTab(t.key)}
            style={{
              padding: '8px 20px', cursor: 'pointer', fontSize: 13,
              fontWeight: activeTab === t.key ? 600 : 400,
              color: activeTab === t.key ? 'var(--primary-color)' : 'var(--text-secondary)',
              borderBottom: activeTab === t.key ? '2px solid var(--primary-color)' : '2px solid transparent',
              marginBottom: -2,
            }}>
            {t.label}
          </div>
        ))}
      </div>

      {loading ? (
        <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)', fontSize: 14 }}>加载中...</div>
      ) : items.length === 0 ? (
        <div style={{ background: 'var(--white)', borderRadius: 8, padding: 60, textAlign: 'center', color: 'var(--text-muted)', border: '1px solid var(--content-bg)' }}>
          <div style={{ fontSize: 14, marginBottom: 12 }}>暂无预算数据</div>
          <button onClick={loadData} style={{ padding: '6px 16px', background: 'var(--white)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>刷新</button>
        </div>
      ) : (
        <>
          {activeTab === 'overview' && <OverviewTab deptSummaries={deptSummaries} />}
          {activeTab === 'dept' && <DeptBudgetTab deptSummaries={deptSummaries} />}
          {activeTab === 'detail' && <DetailTab items={items} onRefresh={loadData} />}
        </>
      )}
    </div>
  );
}

function OverviewTab({ deptSummaries }: { deptSummaries: DeptSummary[] }) {
  return (
    <div style={{ background: 'var(--white)', borderRadius: 8, padding: 20, border: '1px solid var(--content-bg)' }}>
      <h4 style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 500 }}>部门预算执行情况</h4>
      {deptSummaries.map(d => {
        const color = barColor(d.usageRate);
        return (
          <div key={d.department} style={{ marginBottom: 16, fontSize: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{d.department}</span>
              <span style={{ color: 'var(--text-secondary)' }}>
                已用 ¥{fmtInt(d.usedAmount)} / 预算 ¥{fmtInt(d.totalBudget)}
                <span style={{ marginLeft: 8, fontWeight: 500, color }}>{d.usageRate.toFixed(1)}%</span>
              </span>
            </div>
            <div style={{ height: 10, background: 'var(--content-bg)', borderRadius: 5, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${Math.min(d.usageRate, 100)}%`, background: color, borderRadius: 5, transition: 'width 0.3s' }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function DeptBudgetTab({ deptSummaries }: { deptSummaries: DeptSummary[] }) {
  return (
    <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
      <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--content-bg)', fontSize: 12, color: 'var(--text-muted)' }}>
        共 {deptSummaries.length} 个部门
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr style={{ background: 'var(--bg-subtle)' }}>
          <th style={th}>部门</th>
          <th style={th}>年度预算</th>
          <th style={th}>已使用</th>
          <th style={th}>剩余</th>
          <th style={th}>使用率</th>
          <th style={th}>状态</th>
        </tr></thead>
        <tbody>
          {deptSummaries.map(d => (
            <tr key={d.department}>
              <td style={{ ...td, fontWeight: 500 }}>{d.department}</td>
              <td style={td}>¥{fmt(d.totalBudget)}</td>
              <td style={td}>¥{fmt(d.usedAmount)}</td>
              <td style={{ ...td, color: d.remaining < 0 ? 'var(--danger)' : 'var(--text-primary)' }}>¥{fmt(d.remaining)}</td>
              <td style={td}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <ProgressBar pct={d.usageRate} color={barColor(d.usageRate)} />
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{d.usageRate.toFixed(1)}%</span>
                </div>
              </td>
              <td style={td}><StatusTag status={d.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DetailTab({ items, onRefresh }: { items: BudgetItem[]; onRefresh: () => void }) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [localError, setLocalError] = useState<string | null>(null);
  const [deptFilter, setDeptFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');

  useEffect(() => { if (localError) { const t = setTimeout(() => setLocalError(null), 5000); return () => clearTimeout(t); } }, [localError]);

  const departments = useMemo(() => [...new Set(items.map(i => i.department))], [items]);
  const years = useMemo(() => [...new Set(items.map(i => String(i.year)))].sort(), [items]);

  const filtered = items.filter(i => {
    if (deptFilter && i.department !== deptFilter) return false;
    if (yearFilter && String(i.year) !== yearFilter) return false;
    return true;
  });

  const openCreate = () => { setEditingId(null); setForm({}); setShowForm(true); };

  const openEdit = (item: BudgetItem) => {
    setEditingId(item.id);
    setForm({
      department: item.department,
      year: String(item.year),
      month: String(item.month),
      category: item.category,
      totalBudget: String(item.budgetAmount),
      usedAmount: String(item.actualAmount),
      status: item.status,
    });
    setShowForm(true);
  };

  const handleDelete = async (item: BudgetItem) => {
    if (!window.confirm(`确定删除 ${item.department} ${item.year}年${item.month}月 ${item.category} 预算？`)) return;
    try { await budgetApi.delete(item.id); onRefresh(); } catch { setLocalError('删除失败'); }
  };

  const handleSubmit = async () => {
    if (!form.department || !form.year || !form.month || !form.category || !form.totalBudget) {
      setLocalError('请填写必填字段：部门、年份、月份、类别、预算金额');
      return;
    }
    const data: Partial<BudgetItem> = {
      department: form.department,
      year: Number(form.year),
      month: Number(form.month),
      category: form.category,
      budgetAmount: Number(form.totalBudget),
      actualAmount: form.usedAmount ? Number(form.usedAmount) : 0,
      status: form.status || '进行中',
    };
    try {
      if (editingId) {
        await budgetApi.update(editingId, data);
      } else {
        await budgetApi.create(data);
      }
    } catch { setLocalError(editingId ? '更新失败' : '创建失败'); return; }
    setShowForm(false); setForm({}); setEditingId(null); onRefresh();
  };

  const statusOptions = ['进行中', '已执行', '超预算', '已完成', '已关闭'];

  const formFields: FormField[] = [
    { key: 'department', label: '部门', required: true, placeholder: '例如：研发部' },
    { key: 'year', label: '年份', type: 'number', required: true, placeholder: '例如：2026' },
    { key: 'month', label: '月份', type: 'number', required: true, placeholder: '例如：5' },
    { key: 'category', label: '预算类别', required: true, placeholder: '例如：人力成本' },
    { key: 'totalBudget', label: '预算金额', type: 'number', required: true, placeholder: '例如：100000' },
    { key: 'usedAmount', label: '已用金额', type: 'number', placeholder: '例如：50000' },
    { key: 'status', label: '状态', type: 'select', options: statusOptions },
  ];

  const linkBtn: React.CSSProperties = { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: '2px 6px' };

  return (
    <div>
      {localError && (
        <div style={{ background: '#fff2f0', border: '1px solid #ffccc7', borderRadius: 6, padding: '8px 16px', marginBottom: 12, fontSize: 13, color: 'var(--danger)' }}>{localError}</div>
      )}

      <div style={{ display: 'flex', gap: 12, marginBottom: 16, alignItems: 'center' }}>
        <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)}
          style={{ padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, background: 'var(--white)', color: 'var(--text-primary)' }}>
          <option value="">全部部门</option>
          {departments.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <select value={yearFilter} onChange={e => setYearFilter(e.target.value)}
          style={{ padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, background: 'var(--white)', color: 'var(--text-primary)' }}>
          <option value="">全部年份</option>
          {years.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
        <div style={{ flex: 1, textAlign: 'right' }}>
          <button onClick={openCreate} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>
            + 新建预算
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div style={{ background: 'var(--white)', borderRadius: 8, padding: 40, textAlign: 'center', color: 'var(--text-muted)', border: '1px solid var(--content-bg)' }}>
          {deptFilter || yearFilter ? '没有匹配筛选条件的预算数据' : '暂无预算明细'}
          <div style={{ marginTop: 12 }}>
            <button onClick={openCreate} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>+ 新建预算</button>
          </div>
        </div>
      ) : (
        <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
          <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--content-bg)', fontSize: 12, color: 'var(--text-muted)' }}>
            共 {filtered.length} 条记录
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr style={{ background: 'var(--bg-subtle)' }}>
              <th style={th}>部门</th>
              <th style={th}>年份</th>
              <th style={th}>月份</th>
              <th style={th}>类别</th>
              <th style={th}>预算金额</th>
              <th style={th}>已用金额</th>
              <th style={th}>状态</th>
              <th style={{ ...th, width: 100 }}>操作</th>
            </tr></thead>
            <tbody>
              {filtered.map(item => (
                <tr key={item.id}>
                  <td style={{ ...td, fontWeight: 500 }}>{item.department}</td>
                  <td style={td}>{item.year}</td>
                  <td style={td}>{item.month}月</td>
                  <td style={td}>{item.category}</td>
                  <td style={td}>¥{fmt(item.budgetAmount)}</td>
                  <td style={{ ...td, color: item.actualAmount > item.budgetAmount ? 'var(--danger)' : 'var(--text-primary)' }}>¥{fmt(item.actualAmount)}</td>
                  <td style={td}><StatusTag status={item.status} /></td>
                  <td style={td}>
                    <button style={linkBtn} onClick={() => openEdit(item)}>编辑</button>
                    <button style={{ ...linkBtn, color: 'var(--danger)' }} onClick={() => handleDelete(item)}>删除</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <FormModal
        visible={showForm}
        title={editingId ? '编辑预算' : '新建预算'}
        fields={formFields}
        form={form}
        setForm={setForm}
        onClose={() => { setShowForm(false); setEditingId(null); setForm({}); }}
        onConfirm={handleSubmit}
      />
    </div>
  );
}
