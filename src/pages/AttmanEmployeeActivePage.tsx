import { useState, useEffect, useMemo, Fragment } from 'react';
import { employeeApi } from '../api/client';

interface Props { onNavigate: (path: string) => void; }

interface EmployeeRecord {
  id: string | number;
  employeeId: string | number;
  employeeNumber: string;
  realName: string;
  employeeName: string;
  department: string;
  departmentName: string;
  position: string;
  positionName: string;
  hireDate: string;
  employeeStatus: string;
}

interface StatCard { label: string; value: number; color: string; unit: string; }

interface DepartmentAgg { dept: string; count: number; }

const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12 };
const td: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' };

function pageBtn(disabled: boolean): React.CSSProperties {
  return { padding: '4px 10px', border: '1px solid var(--border-color)', borderRadius: 4, background: disabled ? 'var(--content-bg)' : '#fff', cursor: disabled ? 'not-allowed' : 'pointer', fontSize: 12, color: disabled ? 'var(--text-muted)' : 'var(--text-primary)', opacity: disabled ? 0.5 : 1 };
}

function statusBadge(status: string): { bg: string; color: string } {
  const s = (status || '').trim();
  if (s === '在职') return { bg: '#e8f8e8', color: '#00b42a' };
  if (s === '试用期') return { bg: '#fff3e0', color: '#ff7d00' };
  if (s === '实习') return { bg: '#e8f0fe', color: '#3370ff' };
  return { bg: 'var(--content-bg)', color: 'var(--text-muted)' };
}

function daysFrom(a: Date, b: Date): number {
  return Math.floor((b.getTime() - a.getTime()) / 86400000);
}

function exportCSV(records: EmployeeRecord[], filename: string): void {
  const header = ['工号', '姓名', '部门', '职位', '入职日期', '考勤状态'];
  const body = records.map(r => [r.employeeNumber || '', r.realName || r.employeeName || '', r.departmentName || r.department || '', r.positionName || r.position || '', r.hireDate || '', r.employeeStatus || '']);
  const lines = [header, ...body].map(row => row.map(c => `"${String(c).replace(/"/g, '""')}"`).join(','));
  const bom = '﻿';
  const blob = new Blob([bom + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

function ymd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function AttmanEmployeeActivePage({ onNavigate }: Props) {
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<EmployeeRecord[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [expandedId, setExpandedId] = useState<string | number | null>(null);

  useEffect(() => {
    if (!error) return;
    const t = setTimeout(() => setError(null), 5000);
    return () => clearTimeout(t);
  }, [error]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    employeeApi.list({ status: '在职', page: '0', size: '500' }).then(res => {
      if (cancelled) return;
      const raw = res.data || [];
      const mapped: EmployeeRecord[] = raw.map((r: Record<string, unknown>) => ({
        id: (r.id ?? '') as string | number,
        employeeId: (r.employeeId ?? '') as string | number,
        employeeNumber: (r.employeeNumber ?? '') as string,
        realName: (r.realName ?? '') as string,
        employeeName: (r.employeeName ?? '') as string,
        department: (r.department ?? '') as string,
        departmentName: (r.departmentName ?? '') as string,
        position: (r.position ?? '') as string,
        positionName: (r.positionName ?? '') as string,
        hireDate: (r.hireDate ?? '') as string,
        employeeStatus: (r.employeeStatus ?? '在职') as string,
      }));
      setRecords(mapped);
      setLoading(false);
    }).catch(() => { if (!cancelled) { setError('在职员工数据加载失败，请稍后重试'); setLoading(false); } });
    return () => { cancelled = true; };
  }, []);

  const departments = useMemo(() => {
    const s = new Set<string>();
    records.forEach(r => { const d = r.departmentName || r.department; if (d) s.add(d); });
    return Array.from(s).sort();
  }, [records]);

  const stats = useMemo((): StatCard[] => {
    const now = new Date();
    const curMonth = now.getMonth();
    const curYear = now.getFullYear();
    let monthHires = 0, monthRegular = 0, tenureSum = 0, tenureCount = 0;

    records.forEach(r => {
      if (!r.hireDate) return;
      const hd = new Date(r.hireDate);
      if (isNaN(hd.getTime())) return;
      if (hd.getMonth() === curMonth && hd.getFullYear() === curYear) monthHires++;
      const reg = new Date(hd); reg.setMonth(reg.getMonth() + 3);
      if (reg.getMonth() === curMonth && reg.getFullYear() === curYear) monthRegular++;
      const t = daysFrom(hd, now);
      if (t >= 0) { tenureSum += t; tenureCount++; }
    });

    return [
      { label: '在职总人数', value: records.length, color: '#3370ff', unit: '人' },
      { label: '本月入职', value: monthHires, color: '#00b42a', unit: '人' },
      { label: '本月转正', value: monthRegular, color: '#ff7d00', unit: '人' },
      { label: '平均司龄', value: tenureCount > 0 ? Math.round(tenureSum / tenureCount) : 0, color: '#722ed1', unit: '天' },
    ];
  }, [records]);

  const filtered = useMemo(() => records.filter(r => {
    if (search) {
      const q = search.toLowerCase();
      const name = (r.realName || r.employeeName || '').toLowerCase();
      const no = (r.employeeNumber || '').toLowerCase();
      if (!name.includes(q) && !no.includes(q)) return false;
    }
    if (deptFilter) { const d = r.departmentName || r.department || ''; if (d !== deptFilter) return false; }
    if (statusFilter) { if ((r.employeeStatus || '在职') !== statusFilter) return false; }
    return true;
  }), [records, search, deptFilter, statusFilter]);

  const deptDistribution = useMemo((): DepartmentAgg[] => {
    const agg: Record<string, number> = {};
    records.forEach(r => { const d = r.departmentName || r.department || '未知部门'; agg[d] = (agg[d] || 0) + 1; });
    return Object.entries(agg).map(([dept, count]) => ({ dept, count })).sort((a, b) => b.count - a.count);
  }, [records]);
  const maxDept = deptDistribution.length > 0 ? deptDistribution[0].count : 1;

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  useEffect(() => { setPage(1); }, [search, deptFilter, statusFilter]);

  const hasFilter = !!(search || deptFilter || statusFilter);
  const clearFilters = () => { setSearch(''); setDeptFilter(''); setStatusFilter(''); };

  const handleExport = () => {
    exportCSV(filtered.length > 0 ? filtered : records, `在职员工_${ymd(new Date())}.csv`);
  };

  return (
    <div style={{ padding: '20px 24px', minHeight: '100%' }}>
      {/* breadcrumb */}
      <h4 style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400, margin: '0 0 8px' }}>考勤管理 / 在职员工</h4>
      <h2 style={{ margin: '0 0 12px', fontSize: 18, fontWeight: 600 }}>在职员工</h2>

      <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }}>
          <input type="checkbox" style={{ cursor: 'pointer' }} /> 全选
        </label>
        <button style={{ padding: '6px 16px', border: '1px solid #f53f3f', borderRadius: 4, background: 'var(--white)', color: '#f53f3f', fontSize: 12, cursor: 'pointer' }}>提交审批</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--primary-color)', fontSize: 12, cursor: 'pointer' }}>撤回申请</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>催办处理</button>
      </div>
      <h4 style={{ fontSize: 14, fontWeight: 600, margin: '16px 0 8px', color: 'var(--text-primary)' }}>员工考勤明细</h4>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        <button style={{ padding: '6px 16px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--primary-color)', color: '#fff', fontSize: 12, cursor: 'pointer' }}>新增</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>批量导入</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>导出Excel</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>筛选</button>
      </div>
      <div role="tablist" style={{ display: 'flex', gap: 0, marginBottom: 16, background: 'var(--white)', borderRadius: 6, border: '1px solid var(--border-color)' }}>
        {['在职员工', '离职员工', '试用期员工', '实习员工', '劳务员工', '退休员工', '返聘员工', '异常汇总' ].map((t, i) => (
          <button key={t} role="tab" aria-selected={i === 0} style={{
            padding: '8px 18px', border: 'none', background: i === 0 ? 'var(--primary-color)' : 'transparent',
            color: i === 0 ? 'var(--white)' : 'var(--text-secondary)', fontSize: 12,
            fontWeight: i === 0 ? 600 : 400, cursor: 'pointer', borderRadius: i === 0 ? '4px' : '0',
          }}>{t}</button>
        ))}
      </div>

      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>员工数据概览</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>部门人员统计</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>异常出勤标记</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>考勤报表导出</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>考勤数据导入</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>考勤异常员工</h3>


      {/* error banner */}
      {error && (
        <div style={{ marginBottom: 12, padding: '8px 14px', background: '#fff2f0', border: '1px solid #ffccc7', borderRadius: 6, color: '#f53f3f', fontSize: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>{error}</span>
          <span onClick={() => setError(null)} style={{ cursor: 'pointer', fontSize: 16, lineHeight: 1, marginLeft: 12, color: '#f53f3f', fontWeight: 700 }}>&times;</span>
        </div>
      )}

      {/* stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
        {stats.map(c => (
          <div key={c.label} style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>{c.label}</div>
            <div style={{ fontSize: 24, fontWeight: 700, color: c.color }}>
              {c.value}<span style={{ fontSize: 12, fontWeight: 400, marginLeft: 4 }}>{c.unit}</span>
            </div>
          </div>
        ))}
      </div>

      {/* department distribution bars */}
      <div style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)', marginBottom: 16 }}>
        <h4 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 500 }}>部门分布</h4>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 16, color: 'var(--text-muted)', fontSize: 12 }}>加载中...</div>
        ) : deptDistribution.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 16, color: 'var(--text-muted)', fontSize: 12 }}>暂无数据</div>
        ) : deptDistribution.map(d => (
          <div key={d.dept} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, fontSize: 12 }}>
            <span style={{ width: 80, color: 'var(--text-secondary)', flexShrink: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={d.dept}>{d.dept}</span>
            <div style={{ flex: 1, height: 22, background: 'var(--content-bg)', borderRadius: 4, overflow: 'hidden', minWidth: 20 }}>
              <div style={{ height: '100%', width: `${Math.max(2, (d.count / maxDept) * 100)}%`, background: 'linear-gradient(90deg, #3370ff, #66a3ff)', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 8, color: '#fff', fontSize: 11, fontWeight: 500, minWidth: d.count > 0 ? 28 : 0 }}>
                {d.count > 0 ? d.count : ''}
              </div>
            </div>
            <span style={{ minWidth: 36, textAlign: 'right', fontWeight: 500, color: 'var(--text-primary)' }}>{d.count}</span>
          </div>
        ))}
      </div>

      {/* filter bar */}
      <div style={{ background: 'var(--white)', borderRadius: 8, padding: '12px 20px', border: '1px solid var(--content-bg)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <input type="text" placeholder="搜索姓名/工号" value={search} onChange={e => setSearch(e.target.value)} style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 10px', fontSize: 12, width: 200, outline: 'none' }} />
        <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)} style={{ padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, outline: 'none', background: 'var(--white)' }}>
          <option value="">全部部门</option>
          {departments.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={{ padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, outline: 'none', background: 'var(--white)' }}>
          <option value="">全部状态</option>
          <option value="在职">在职</option>
          <option value="试用期">试用期</option>
          <option value="实习">实习</option>
        </select>
        {hasFilter && (
          <button onClick={clearFilters} style={{ padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 12, color: 'var(--text-secondary)' }}>清除筛选</button>
        )}
        <div style={{ flex: 1 }} />
        <button onClick={handleExport} style={{ padding: '6px 14px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 12, color: 'var(--primary-color)', fontWeight: 500 }}>导出 CSV</button>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共 {filtered.length} 条</span>
      </div>

      {/* employee table */}
      <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)', fontSize: 13 }}>加载中...</div>
        ) : paged.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 60 }}>
            {hasFilter ? (
              <>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>暂无符合筛选条件的员工</div>
                <button onClick={clearFilters} style={{ padding: '6px 14px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 12, color: 'var(--primary-color)' }}>清除筛选</button>
              </>
            ) : (
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>暂无在职员工</div>
            )}
          </div>
        ) : (
          <>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--bg-subtle)' }}>
                  <th style={th}>工号</th><th style={th}>姓名</th><th style={th}>部门</th><th style={th}>职位</th><th style={th}>入职日期</th><th style={th}>考勤状态</th><th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>异常次数</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>直属上级</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>入职天数</th>
              </tr></thead>
              <tbody>
                {paged.map(r => {
                  const isExp = expandedId !== null && expandedId === (r.employeeId || r.id);
                  const name = r.realName || r.employeeName || '-';
                  const dept = r.departmentName || r.department || '-';
                  const pos = r.positionName || r.position || '-';
                  const num = r.employeeNumber || '-';
                  const status = r.employeeStatus || '在职';
                  const bad = statusBadge(status);

                  return (
                    <Fragment key={r.id}>
                      <tr style={{ cursor: 'pointer', background: isExp ? 'var(--bg-hover)' : undefined, borderBottom: '1px solid var(--content-bg)' }}
                        onClick={() => setExpandedId(isExp ? null : r.employeeId || r.id)}>
                        <td style={td}>{num}</td>
                        <td style={{ ...td, fontWeight: 500, color: 'var(--primary-color)', cursor: 'pointer' }}
                          onClick={e => { e.stopPropagation(); onNavigate(`/org/employee/${r.employeeId || r.id}`); }}>{name}</td>
                        <td style={td}>{dept}</td>
                        <td style={td}>{pos}</td>
                        <td style={td}>{r.hireDate || '-'}</td>
                        <td style={td}>
                          <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 3, fontSize: 11, fontWeight: 500, background: bad.bg, color: bad.color }}>{status}</span>
                        </td>
                      </tr>
                      {isExp && (
                        <tr>
                          <td colSpan={6} style={{ padding: '14px 20px', background: 'var(--bg-subtle)', borderBottom: '2px solid var(--primary-color)' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px 24px', fontSize: 12 }}>
                              <div><span style={{ color: 'var(--text-muted)' }}>姓名：</span><span style={{ fontWeight: 500 }}>{name}</span></div>
                              <div><span style={{ color: 'var(--text-muted)' }}>工号：</span><span style={{ fontWeight: 500 }}>{num}</span></div>
                              <div><span style={{ color: 'var(--text-muted)' }}>部门：</span><span style={{ fontWeight: 500 }}>{dept}</span></div>
                              <div><span style={{ color: 'var(--text-muted)' }}>职位：</span><span style={{ fontWeight: 500 }}>{pos}</span></div>
                              <div><span style={{ color: 'var(--text-muted)' }}>入职日期：</span><span style={{ fontWeight: 500 }}>{r.hireDate || '-'}</span></div>
                              <div><span style={{ color: 'var(--text-muted)' }}>考勤状态：</span><span style={{ fontWeight: 500, color: bad.color }}>{status}</span></div>
                              <div><span style={{ color: 'var(--text-muted)' }}>联系电话：</span><span style={{ color: 'var(--text-muted)' }}>暂未录入</span></div>
                              <div><span style={{ color: 'var(--text-muted)' }}>合同类型：</span><span style={{ color: 'var(--text-muted)' }}>暂未录入</span></div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>

            {/* pagination */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 20px', borderTop: '1px solid var(--content-bg)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }}
                  style={{ padding: '4px 8px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, background: 'var(--white)', outline: 'none' }}>
                  <option value={10}>10 条/页</option>
                  <option value={20}>20 条/页</option>
                  <option value={50}>50 条/页</option>
                </select>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共 {filtered.length} 条</span>
              </div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <button disabled={safePage <= 1} onClick={() => setPage(p => p - 1)} style={pageBtn(safePage <= 1)}>上一页</button>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>第 {safePage}/{totalPages} 页</span>
                <button disabled={safePage >= totalPages} onClick={() => setPage(p => p + 1)} style={pageBtn(safePage >= totalPages)}>下一页</button>
              </div>
            </div>
          </>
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
