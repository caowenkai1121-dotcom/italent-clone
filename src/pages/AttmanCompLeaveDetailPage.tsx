import { useState, useEffect, useMemo } from 'react';
import { request } from '../api/client';

interface CompLeaveDetail {
  id: number;
  employeeName: string;
  department: string;
  overtimeDate: string;
  compLeaveDate: string;
  hours: number;
  status: string;
  createdAt: string;
}

interface Props {
  onNavigate: (path: string) => void;
}

interface DepartmentSummary {
  department: string;
  totalHours: number;
  usedHours: number;
  remainingHours: number;
  count: number;
}

export default function AttmanCompLeaveDetailPage({ onNavigate }: Props) {
  const [records, setRecords] = useState<CompLeaveDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [nameFilter, setNameFilter] = useState('');
  const [departments, setDepartments] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (error) {
      const t = setTimeout(() => setError(null), 5000);
      return () => clearTimeout(t);
    }
  }, [error]);

  useEffect(() => {
    setLoading(true);
    setError(null);
    const p = new URLSearchParams();
    if (departmentFilter) p.set('department', departmentFilter);
    if (dateFrom) p.set('dateFrom', dateFrom);
    if (dateTo) p.set('dateTo', dateTo);
    request<{ data: CompLeaveDetail[] }>(`/attendance/comp-leave-detail?${p}`)
      .then((res) => {
        const data = res.data || [];
        setRecords(data);
        const depts = [...new Set(data.map((r) => r.department).filter(Boolean))];
        setDepartments(depts);
        setLoading(false);
      })
      .catch(() => {
        setError('调休假明细加载失败');
        setLoading(false);
      });
  }, [departmentFilter, dateFrom, dateTo]);

  // Client-side filtering
  const filtered = useMemo(() => {
    let result = records;
    if (statusFilter) {
      result = result.filter((r) => r.status === statusFilter);
    }
    if (nameFilter.trim()) {
      const keyword = nameFilter.trim().toLowerCase();
      result = result.filter((r) => r.employeeName.toLowerCase().includes(keyword));
    }
    return result;
  }, [records, statusFilter, nameFilter]);

  // Stats computed from all loaded records (server results, unfiltered)
  const totalHours = records.reduce((s, r) => s + r.hours, 0);
  const usedHours = records.filter((r) => r.status === '已使用').reduce((s, r) => s + r.hours, 0);
  const remainingHours = totalHours - usedHours;
  const totalDays = Math.round((totalHours / 8) * 10) / 10;
  const usedDays = Math.round((usedHours / 8) * 10) / 10;
  const remainingDays = Math.round((remainingHours / 8) * 10) / 10;

  const usedCount = records.filter((r) => r.status === '已使用').length;
  const unusedCount = records.filter((r) => r.status === '未使用').length;
  const statusRatioUsed = records.length > 0 ? Math.round((usedCount / records.length) * 100) : 0;

  // Department summary
  const departmentSummary: DepartmentSummary[] = useMemo(() => {
    const map = new Map<string, { totalHours: number; usedHours: number; count: number }>();
    records.forEach((r) => {
      const dept = r.department || '未知部门';
      const entry = map.get(dept) || { totalHours: 0, usedHours: 0, count: 0 };
      entry.totalHours += r.hours;
      entry.count += 1;
      if (r.status === '已使用') {
        entry.usedHours += r.hours;
      }
      map.set(dept, entry);
    });
    const result: DepartmentSummary[] = [];
    map.forEach((v, k) => {
      result.push({
        department: k,
        totalHours: v.totalHours,
        usedHours: v.usedHours,
        remainingHours: v.totalHours - v.usedHours,
        count: v.count,
      });
    });
    result.sort((a, b) => b.totalHours - a.totalHours);
    return result;
  }, [records]);

  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));

  const hasActiveFilters = !!(departmentFilter || dateFrom || dateTo || statusFilter || nameFilter.trim());

  const clearFilters = () => {
    setDepartmentFilter('');
    setDateFrom('');
    setDateTo('');
    setStatusFilter('');
    setNameFilter('');
    setPage(1);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  const handleNameClick = (record: CompLeaveDetail, index: number) => {
    // Navigate using index-based path since employeeId is not in the interface
    onNavigate(`/employee/${index}`);
  };

  return (
    <div style={{ padding: '20px 24px', backgroundColor: 'var(--bg-hover)', minHeight: '100%' }}>
      {/* Error banner */}
      {error && (
        <div
          style={{
            marginBottom: 16,
            padding: '10px 16px',
            backgroundColor: '#fff2f0',
            border: '1px solid #ffccc7',
            borderRadius: 6,
            color: '#ff4d4f',
            fontSize: 13,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span>{error}</span>
          <span
            onClick={() => setError(null)}
            style={{ cursor: 'pointer', fontSize: 16, lineHeight: 1, color: '#ff4d4f', marginLeft: 12 }}
          >
            x
          </span>
        </div>
      )}

      {/* Breadcrumb */}
      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
        考勤管理 / 调休明细
      </div>

      {/* Title */}
      <h2 style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 20px 0' }}>
        调休明细
      </h2>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
        {[
          { label: '累计调休天数', value: `${totalDays}天`, color: 'var(--primary-color)' },
          { label: '已用天数', value: `${usedDays}天`, color: '#ff7d00' },
          { label: '剩余天数', value: `${remainingDays}天`, color: 'var(--success)' },
          { label: '总记录数', value: `${records.length}`, color: '#722ed1' },
        ].map((c) => (
          <div
            key={c.label}
            style={{
              background: 'var(--white)',
              borderRadius: 8,
              padding: '16px 20px',
            }}
          >
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{c.label}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: c.color }}>{c.value}</div>
          </div>
        ))}
      </div>

      {/* Status distribution */}
      {records.length > 0 && (
        <div
          style={{
            background: 'var(--white)',
            borderRadius: 8,
            padding: '16px 20px',
            marginBottom: 16,
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 12 }}>
            状态分布
          </div>
          <div style={{ display: 'flex', gap: 24 }}>
            <div style={{ flex: 1 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 12,
                  color: 'var(--text-secondary)',
                  marginBottom: 6,
                }}
              >
                <span>已使用</span>
                <span>
                  {usedCount} 条 ({statusRatioUsed}%)
                </span>
              </div>
              <div
                style={{
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: 'var(--content-bg)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${statusRatioUsed}%`,
                    backgroundColor: 'var(--primary-color)',
                    borderRadius: 4,
                    transition: 'width 0.3s ease',
                  }}
                />
              </div>
            </div>
            <div style={{ flex: 1 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 12,
                  color: 'var(--text-secondary)',
                  marginBottom: 6,
                }}
              >
                <span>未使用</span>
                <span>
                  {unusedCount} 条 ({100 - statusRatioUsed}%)
                </span>
              </div>
              <div
                style={{
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: 'var(--content-bg)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${100 - statusRatioUsed}%`,
                    backgroundColor: 'var(--success)',
                    borderRadius: 4,
                    transition: 'width 0.3s ease',
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filter bar */}
      <div
        style={{
          background: 'var(--white)',
          borderRadius: 8,
          padding: '12px 16px',
          marginBottom: 16,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <span style={{ color: 'var(--text-secondary)', fontSize: 12, fontWeight: 500 }}>筛选条件</span>

        {/* Department */}
        <select
          value={departmentFilter}
          onChange={(e) => {
            setDepartmentFilter(e.target.value);
            setPage(1);
          }}
          style={{
            border: '1px solid var(--border-color)',
            borderRadius: 4,
            padding: '5px 10px',
            fontSize: 12,
            backgroundColor: 'var(--white)',
            color: 'var(--text-primary)',
            outline: 'none',
            minWidth: 120,
          }}
        >
          <option value="">全部部门</option>
          {departments.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        {/* Date range */}
        <input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          style={{
            border: '1px solid var(--border-color)',
            borderRadius: 4,
            padding: '5px 10px',
            fontSize: 12,
            backgroundColor: 'var(--white)',
            color: 'var(--text-primary)',
            outline: 'none',
          }}
        />
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>至</span>
        <input
          type="date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          style={{
            border: '1px solid var(--border-color)',
            borderRadius: 4,
            padding: '5px 10px',
            fontSize: 12,
            backgroundColor: 'var(--white)',
            color: 'var(--text-primary)',
            outline: 'none',
          }}
        />

        {/* Status filter */}
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          style={{
            border: '1px solid var(--border-color)',
            borderRadius: 4,
            padding: '5px 10px',
            fontSize: 12,
            backgroundColor: 'var(--white)',
            color: 'var(--text-primary)',
            outline: 'none',
            minWidth: 100,
          }}
        >
          <option value="">全部状态</option>
          <option value="已使用">已使用</option>
          <option value="未使用">未使用</option>
        </select>

        {/* Employee name search */}
        <input
          type="text"
          placeholder="搜索员工姓名"
          value={nameFilter}
          onChange={(e) => {
            setNameFilter(e.target.value);
            setPage(1);
          }}
          style={{
            border: '1px solid var(--border-color)',
            borderRadius: 4,
            padding: '5px 10px',
            fontSize: 12,
            backgroundColor: 'var(--white)',
            color: 'var(--text-primary)',
            outline: 'none',
            width: 160,
          }}
        />

        {/* Clear filters */}
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            style={{
              border: '1px solid var(--border-color)',
              borderRadius: 4,
              padding: '5px 12px',
              fontSize: 12,
              backgroundColor: 'var(--white)',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
            }}
          >
            清除筛选
          </button>
        )}
      </div>

      {/* Department summary section */}
      {departmentSummary.length > 0 && (
        <div
          style={{
            background: 'var(--white)',
            borderRadius: 8,
            padding: '16px 20px',
            marginBottom: 16,
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 12 }}>
            部门汇总
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {departmentSummary.map((ds) => (
              <div
                key={ds.department}
                style={{
                  border: '1px solid var(--border-color)',
                  borderRadius: 6,
                  padding: '10px 14px',
                  minWidth: 180,
                  flex: '0 0 auto',
                }}
              >
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 500,
                    color: 'var(--text-primary)',
                    marginBottom: 6,
                  }}
                >
                  {ds.department}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: '20px' }}>
                  <span>
                    累计: {Math.round((ds.totalHours / 8) * 10) / 10}天
                  </span>
                  <span style={{ margin: '0 6px', color: 'var(--border-color)' }}>|</span>
                  <span>
                    已用: {Math.round((ds.usedHours / 8) * 10) / 10}天
                  </span>
                  <span style={{ margin: '0 6px', color: 'var(--border-color)' }}>|</span>
                  <span>
                    剩余: {Math.round((ds.remainingHours / 8) * 10) / 10}天
                  </span>
                  <span style={{ margin: '0 6px', color: 'var(--border-color)' }}>|</span>
                  <span>{ds.count}条</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Table */}
      <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
              <th style={th}>姓名</th>
              <th style={th}>部门</th>
              <th style={th}>加班日期</th>
              <th style={th}>调休日期</th>
              <th style={th}>时长(小时)</th>
              <th style={th}>状态</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 13 }}>
                  加载中...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 13 }}
                >
                  {hasActiveFilters ? '没有匹配的调休记录' : '暂无调休明细记录'}
                </td>
              </tr>
            ) : (
              paged.map((r, idx) => (
                <tr key={r.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                  <td
                    style={{
                      ...td,
                      fontWeight: 500,
                      color: 'var(--primary-color)',
                      cursor: 'pointer',
                    }}
                    onClick={() => handleNameClick(r, idx)}
                  >
                    {r.employeeName}
                  </td>
                  <td style={td}>{r.department}</td>
                  <td style={td}>{r.overtimeDate}</td>
                  <td style={td}>{r.compLeaveDate}</td>
                  <td style={{ ...td, fontWeight: 500 }}>{r.hours}</td>
                  <td style={td}>
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '2px 8px',
                        borderRadius: 3,
                        fontSize: 11,
                        background: r.status === '已使用' ? '#e6f7ff' : '#e8ffea',
                        color: r.status === '已使用' ? 'var(--primary-color)' : 'var(--success)',
                      }}
                    >
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Pagination */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '12px 16px',
            borderTop: '1px solid var(--content-bg)',
          }}
        >
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            共 {filtered.length} 条
          </span>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 12 }}>
            {/* Page size selector */}
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              style={{
                padding: '4px 8px',
                border: '1px solid var(--border-color)',
                borderRadius: 4,
                fontSize: 12,
                backgroundColor: 'var(--white)',
                color: 'var(--text-primary)',
                outline: 'none',
              }}
            >
              <option value={10}>10条/页</option>
              <option value={20}>20条/页</option>
              <option value={50}>50条/页</option>
            </select>

            {/* Page info */}
            <span style={{ color: 'var(--text-muted)' }}>
              第 {page}/{totalPages} 页
            </span>

            {/* Previous button */}
            <button
              disabled={page <= 1}
              onClick={() => handlePageChange(page - 1)}
              style={{
                ...pageBtn,
                cursor: page <= 1 ? 'not-allowed' : 'pointer',
                opacity: page <= 1 ? 0.4 : 1,
              }}
            >
              &lt;
            </button>

            {/* Next button */}
            <button
              disabled={page >= totalPages}
              onClick={() => handlePageChange(page + 1)}
              style={{
                ...pageBtn,
                cursor: page >= totalPages ? 'not-allowed' : 'pointer',
                opacity: page >= totalPages ? 0.4 : 1,
              }}
            >
              &gt;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const th: React.CSSProperties = {
  padding: '10px 12px',
  textAlign: 'left',
  fontWeight: 500,
  color: 'var(--text-secondary)',
  whiteSpace: 'nowrap',
  fontSize: 12,
  borderBottom: '1px solid var(--border-color)',
};

const td: React.CSSProperties = {
  padding: '10px 12px',
  color: 'var(--text-primary)',
  fontSize: 12,
  whiteSpace: 'nowrap',
};

const pageBtn: React.CSSProperties = {
  padding: '4px 10px',
  border: '1px solid var(--border-color)',
  borderRadius: 4,
  background: 'var(--white)',
  color: 'var(--text-primary)',
  fontSize: 12,
};
