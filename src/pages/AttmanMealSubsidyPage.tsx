import { useState, useEffect, useMemo } from 'react';
import { request } from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';

interface Props { onNavigate: (path: string) => void; }

interface MealSubsidyRecord {
  id: number; employeeId: number; employeeName: string; department: string;
  attendDays: number; subsidyAmount: number; status: string; month: string;
}

const thStyle: React.CSSProperties = {
  padding: '10px 12px', textAlign: 'left', fontWeight: 500,
  color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12,
};

const tdStyle: React.CSSProperties = {
  padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap',
};

function pageBtnStyle(disabled: boolean): React.CSSProperties {
  return {
    padding: '4px 10px', border: '1px solid var(--border-color)', borderRadius: 4,
    background: disabled ? 'var(--content-bg)' : 'var(--white)',
    cursor: disabled ? 'not-allowed' : 'pointer',
    fontSize: 12, color: disabled ? 'var(--text-muted)' : 'var(--text-primary)',
    opacity: disabled ? 0.5 : 1,
  };
}

export default function AttmanMealSubsidyPage({ onNavigate }: Props) {
  // ── Data state ──
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<MealSubsidyRecord[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // ── Filter state ──
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [searchName, setSearchName] = useState('');

  // ── Pagination state ──
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // ── Modal state ──
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({
    employeeName: '', department: '', month: '', attendDays: '', subsidyAmount: '', status: '待发放',
  });

  // ── Refresh trigger ──
  const [refreshTick, setRefreshTick] = useState(0);

  // ── Auto-dismiss messages ──
  useEffect(() => {
    if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); }
  }, [error]);

  useEffect(() => {
    if (successMsg) { const t = setTimeout(() => setSuccessMsg(null), 3000); return () => clearTimeout(t); }
  }, [successMsg]);

  // ── Fetch data ──
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    request<{ data: MealSubsidyRecord[] }>(`/attendance/meal-subsidy?month=${month}`)
      .then(res => {
        if (cancelled) return;
        const data = res.data || [];
        setRecords(data);
        setDepartments([...new Set(data.map(r => r.department).filter(Boolean))] as string[]);
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) { setError('餐补数据加载失败'); setLoading(false); }
      });
    return () => { cancelled = true; };
  }, [month, refreshTick]);

  // ── Reset page when filters change ──
  const resetPage = () => setPage(1);

  // ── Computed values ──
  const filtered = useMemo(() => {
    return records.filter(r => {
      if (departmentFilter && r.department !== departmentFilter) return false;
      if (statusFilter && r.status !== statusFilter) return false;
      if (searchName && !r.employeeName.toLowerCase().includes(searchName.toLowerCase())) return false;
      return true;
    });
  }, [records, departmentFilter, statusFilter, searchName]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = useMemo(() => {
    return filtered.slice((page - 1) * pageSize, page * pageSize);
  }, [filtered, page, pageSize]);

  const safePage = Math.min(page, totalPages);

  const totalSubsidy = useMemo(() => filtered.reduce((s, r) => s + r.subsidyAmount, 0), [filtered]);
  const avgSubsidy = filtered.length ? Math.round(totalSubsidy / filtered.length) : 0;
  const totalDays = useMemo(() => filtered.reduce((s, r) => s + r.attendDays, 0), [filtered]);
  const personCount = filtered.length;

  const hasFilters = departmentFilter !== '' || statusFilter !== '' || searchName !== '';

  // ── Department distribution ──
  const deptDistribution = useMemo(() => {
    const map: Record<string, number> = {};
    records.forEach(r => {
      map[r.department] = (map[r.department] || 0) + r.subsidyAmount;
    });
    const entries = Object.entries(map).sort((a, b) => b[1] - a[1]);
    const max = Math.max(...entries.map(e => e[1]), 1);
    return entries.map(([dept, amount]) => ({ dept, amount, max }));
  }, [records]);

  // ── Stat cards ──
  const statCards = [
    { label: '本月餐补总额', value: `¥${totalSubsidy.toLocaleString()}`, color: 'var(--primary-color)' },
    { label: '人均补贴', value: `¥${avgSubsidy.toLocaleString()}`, color: 'var(--success)' },
    { label: '补贴天数', value: `${totalDays}天`, color: '#ff7d00' },
    { label: '发放人数', value: `${personCount}人`, color: '#722ed1' },
  ];

  // ── Modal helpers ──
  const modalFields: FormField[] = [
    { key: 'employeeName', label: '姓名', type: 'text', placeholder: '请输入员工姓名', required: true },
    { key: 'department', label: '部门', type: 'text', placeholder: '请输入部门', required: true },
    { key: 'month', label: '月份', type: 'date', required: true },
    { key: 'attendDays', label: '出勤天数', type: 'number', placeholder: '请输入出勤天数', required: true },
    { key: 'subsidyAmount', label: '补贴金额', type: 'number', placeholder: '请输入补贴金额', required: true },
    { key: 'status', label: '状态', type: 'select', options: ['待发放', '已发放'], required: true },
  ];

  const openCreateModal = () => {
    setEditingId(null);
    setForm({ employeeName: '', department: '', month: month, attendDays: '', subsidyAmount: '', status: '待发放' });
    setModalVisible(true);
  };

  const openEditModal = (r: MealSubsidyRecord) => {
    setEditingId(r.id);
    setForm({
      employeeName: r.employeeName,
      department: r.department,
      month: r.month,
      attendDays: String(r.attendDays),
      subsidyAmount: String(r.subsidyAmount),
      status: r.status,
    });
    setModalVisible(true);
  };

  const handleModalConfirm = async () => {
    const payload = {
      employeeName: form.employeeName.trim(),
      department: form.department.trim(),
      month: form.month,
      attendDays: Number(form.attendDays) || 0,
      subsidyAmount: Number(form.subsidyAmount) || 0,
      status: form.status,
    };
    if (!payload.employeeName || !payload.department || !payload.month || !payload.attendDays || !payload.subsidyAmount) {
      setError('请填写所有必填字段');
      return;
    }
    try {
      if (editingId) {
        await request(`/attendance/meal-subsidy/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
        setSuccessMsg('餐补记录已更新');
      } else {
        await request('/attendance/meal-subsidy', { method: 'POST', body: JSON.stringify(payload) });
        setSuccessMsg('餐补记录已创建');
      }
      setModalVisible(false);
      setRefreshTick(t => t + 1);
    } catch {
      setError(editingId ? '更新失败，请稍后重试' : '创建失败，请稍后重试');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确认删除该餐补记录？删除后不可恢复。')) return;
    try {
      await request(`/attendance/meal-subsidy/${id}`, { method: 'DELETE' });
      setSuccessMsg('记录已删除');
      setRefreshTick(t => t + 1);
    } catch {
      setError('删除失败，请稍后重试');
    }
  };

  const handleGrant = async (id: number) => {
    try {
      await request(`/attendance/meal-subsidy/${id}`, { method: 'PUT', body: JSON.stringify({ status: '已发放' }) });
      setSuccessMsg('餐补已发放');
      setRefreshTick(t => t + 1);
    } catch {
      setError('发放失败，请稍后重试');
    }
  };

  const handleClearFilters = () => {
    setDepartmentFilter('');
    setStatusFilter('');
    setSearchName('');
    resetPage();
  };

  // ── Status badge ──
  const renderStatusBadge = (status: string) => {
    const isGranted = status === '已发放';
    return (
      <span style={{
        display: 'inline-block', padding: '2px 10px', borderRadius: 10, fontSize: 11,
        fontWeight: 500, lineHeight: '20px',
        background: isGranted ? 'rgba(0,180,42,0.1)' : 'rgba(255,125,0,0.1)',
        color: isGranted ? 'var(--success)' : 'var(--warning)',
      }}>
        {status}
      </span>
    );
  };

  // ── Empty text based on context ──
  const emptyText = hasFilters ? '未找到匹配的餐补记录' : '暂无餐补记录';

  return (
    <div style={{ padding: '20px 24px', minHeight: '100%' }}>
      {/* Breadcrumb + Title */}
      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>考勤管理 / 餐补管理</div>
      <h2 style={{ margin: '0 0 16px', fontSize: 18, fontWeight: 600 }}>餐补管理</h2>

      {/* Success message */}
      {successMsg && (
        <div style={{ marginBottom: 12, padding: '8px 14px', background: '#e8ffea', border: '1px solid #b7eb8f', borderRadius: 6, color: 'var(--success)', fontSize: 12 }}>
          {successMsg}
        </div>
      )}

      {/* Error banner */}
      {error && (
        <div style={{ marginBottom: 12, padding: '8px 14px', background: '#fff2f0', border: '1px solid #ffccc7', borderRadius: 6, color: '#f53f3f', fontSize: 12 }}>
          {error}
        </div>
      )}

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {statCards.map(c => (
          <div key={c.label} style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{c.label}</div>
            <div style={{ fontSize: 24, fontWeight: 700, color: c.color }}>{c.value}</div>
          </div>
        ))}
      </div>

      {/* Department distribution bar chart */}
      {!loading && deptDistribution.length > 0 && (
        <div style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)', marginBottom: 20 }}>
          <h4 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 500 }}>部门餐补分布</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {deptDistribution.map(d => (
              <div key={d.dept} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12 }}>
                <span style={{ width: 80, color: 'var(--text-secondary)', flexShrink: 0 }}>{d.dept}</span>
                <div style={{ flex: 1, height: 22, background: 'var(--content-bg)', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    width: `${(d.amount / d.max) * 100}%`,
                    background: 'var(--primary-color)',
                    borderRadius: 4,
                    display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
                    paddingRight: 8, minWidth: d.amount > 0 ? 40 : 0,
                    transition: 'width 0.3s ease',
                  }}>
                    {d.amount > 0 && <span style={{ fontSize: 11, color: '#fff', fontWeight: 500 }}>¥{d.amount.toLocaleString()}</span>}
                  </div>
                </div>
              </div>
            ))}
            <div style={{ borderTop: '1px solid var(--content-bg)', paddingTop: 10, marginTop: 4, display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-secondary)' }}>
              <span>合计</span>
              <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>¥{totalSubsidy.toLocaleString()}</span>
            </div>
          </div>
        </div>
      )}

      {/* Filter bar */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, alignItems: 'center', flexWrap: 'wrap' }}>
        <input
          type="month"
          value={month}
          onChange={e => { setMonth(e.target.value); resetPage(); }}
          style={{ padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, outline: 'none' }}
        />
        <select
          value={departmentFilter}
          onChange={e => { setDepartmentFilter(e.target.value); resetPage(); }}
          style={{ padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, outline: 'none', color: 'var(--text-primary)' }}
        >
          <option value="">全部部门</option>
          {departments.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <select
          value={statusFilter}
          onChange={e => { setStatusFilter(e.target.value); resetPage(); }}
          style={{ padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, outline: 'none', color: 'var(--text-primary)' }}
        >
          <option value="">全部状态</option>
          <option value="待发放">待发放</option>
          <option value="已发放">已发放</option>
        </select>
        <input
          placeholder="搜索员工姓名"
          value={searchName}
          onChange={e => { setSearchName(e.target.value); resetPage(); }}
          style={{ padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, outline: 'none', width: 150 }}
        />
        {hasFilters && (
          <button onClick={handleClearFilters} style={{ padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 12, color: 'var(--text-secondary)' }}>
            清除筛选
          </button>
        )}
        <div style={{ flex: 1 }} />
        <button onClick={openCreateModal} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: '#fff', border: 'none', borderRadius: 4, fontSize: 12, cursor: 'pointer' }}>
          + 新增餐补
        </button>
      </div>

      {/* Table */}
      <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
        <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--content-bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 14, fontWeight: 500 }}>餐补明细</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共 {filtered.length} 条</span>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)', fontSize: 13 }}>
            <div style={{ marginBottom: 8, fontSize: 24 }}>&#8635;</div>
            加载中...
          </div>
        ) : paged.length > 0 ? (
          <>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--bg-subtle)' }}>
                  <th style={thStyle}>姓名</th>
                  <th style={thStyle}>部门</th>
                  <th style={thStyle}>出勤天数</th>
                  <th style={thStyle}>补贴金额</th>
                  <th style={thStyle}>状态</th>
                  <th style={thStyle}>月份</th>
                  <th style={{ ...thStyle, width: 120 }}>操作</th>
                </tr>
              </thead>
              <tbody>
                {paged.map(r => (
                  <tr key={r.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                    <td
                      style={{ ...tdStyle, fontWeight: 500, color: 'var(--primary-color)', cursor: 'pointer' }}
                      onClick={() => onNavigate(`/org/employee/${r.employeeId}`)}
                    >
                      {r.employeeName}
                    </td>
                    <td style={tdStyle}>{r.department}</td>
                    <td style={tdStyle}>{r.attendDays}天</td>
                    <td style={{ ...tdStyle, color: 'var(--primary-color)', fontWeight: 500 }}>¥{r.subsidyAmount.toLocaleString()}</td>
                    <td style={tdStyle}>{renderStatusBadge(r.status)}</td>
                    <td style={tdStyle}>{r.month}</td>
                    <td style={tdStyle}>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        {r.status === '待发放' && (
                          <button
                            onClick={() => handleGrant(r.id)}
                            style={{ padding: '2px 8px', border: '1px solid var(--success)', borderRadius: 4, background: 'var(--white)', color: 'var(--success)', cursor: 'pointer', fontSize: 11 }}
                          >
                            发放
                          </button>
                        )}
                        <button
                          onClick={() => openEditModal(r)}
                          style={{ padding: '2px 8px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 11 }}
                        >
                          编辑
                        </button>
                        <button
                          onClick={() => handleDelete(r.id)}
                          style={{ padding: '2px 8px', border: '1px solid var(--danger)', borderRadius: 4, background: 'var(--white)', color: 'var(--danger)', cursor: 'pointer', fontSize: 11 }}
                        >
                          删除
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Enhanced pagination */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 20px', borderTop: '1px solid var(--content-bg)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--text-muted)' }}>
                <span>共 {filtered.length} 条</span>
                <select
                  value={pageSize}
                  onChange={e => { setPageSize(Number(e.target.value)); resetPage(); }}
                  style={{ padding: '2px 6px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, outline: 'none' }}
                >
                  <option value={10}>10条/页</option>
                  <option value={20}>20条/页</option>
                  <option value={50}>50条/页</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <button disabled={safePage <= 1} onClick={() => setPage(p => p - 1)} style={pageBtnStyle(safePage <= 1)}>上一页</button>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>第 {safePage}/{totalPages} 页</span>
                <button disabled={safePage >= totalPages} onClick={() => setPage(p => p + 1)} style={pageBtnStyle(safePage >= totalPages)}>下一页</button>
              </div>
            </div>
          </>
        ) : (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)', fontSize: 13 }}>
            <div style={{ fontSize: 40, marginBottom: 12, opacity: 0.3 }}>&#128203;</div>
            <div>{emptyText}</div>
          </div>
        )}
      </div>

      {/* FormModal for create/edit */}
      <FormModal
        visible={modalVisible}
        title={editingId ? '编辑餐补记录' : '新增餐补记录'}
        onClose={() => setModalVisible(false)}
        fields={modalFields}
        form={form}
        setForm={setForm}
        onConfirm={handleModalConfirm}
        confirmText={editingId ? '保存修改' : '创建记录'}
      />
    </div>
  );
}
