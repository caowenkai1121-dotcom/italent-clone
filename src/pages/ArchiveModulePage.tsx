import { useState, useEffect, useCallback, useMemo } from 'react';
import { archiveRecordApi, type ArchiveRecord } from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';

interface Props { currentPath: string; onNavigate: (path: string) => void; }

const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12 };
const td: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' };
const linkBtn: React.CSSProperties = { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: 0 };
const pageBtnStyle: React.CSSProperties = { padding: '3px 10px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 12 };
const statCard: React.CSSProperties = { background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--border-color)' };
const inputStyle: React.CSSProperties = { padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, outline: 'none' };
const selectStyle: React.CSSProperties = { padding: '6px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12 };
const badgeBlue: React.CSSProperties = { padding: '2px 8px', borderRadius: 4, fontSize: 12, background: '#e8f3ff', color: 'var(--primary-color)' };

const recordTypeOptions = ['合同记录', '员工档案', '考勤记录', '薪酬记录', '培训记录', '招聘记录', '其他'];
const statusOptions = ['活跃', '已归档', '已删除'];
const sourceModuleOptions = ['合同管理', '员工管理', '考勤管理', '薪酬管理', '培训管理', '招聘管理', '其他'];

const archiveFormFields: FormField[] = [
  { key: 'employeeId', label: '员工ID', placeholder: '员工ID' },
  { key: 'employeeName', label: '员工姓名', required: true, placeholder: '请输入员工姓名' },
  { key: 'recordType', label: '档案类型', type: 'select', options: recordTypeOptions, required: true },
  { key: 'recordNumber', label: '档案编号', required: true, placeholder: '请输入档案编号' },
  { key: 'sourceModule', label: '来源模块', type: 'select', options: sourceModuleOptions },
  { key: 'archiveDate', label: '归档日期', type: 'date' },
  { key: 'status', label: '状态', type: 'select', options: statusOptions },
  { key: 'description', label: '描述', type: 'textarea', placeholder: '备注信息' },
  { key: 'recordCount', label: '记录数', type: 'number' },
  { key: 'retentionPeriod', label: '保留期', placeholder: '例如：永久 / 3年' },
  { key: 'storageLocation', label: '存储位置', placeholder: '例如：云存储 / 本地服务器' },
];

export default function ArchiveModulePage({ currentPath: _currentPath, onNavigate }: Props) {
  const [records, setRecords] = useState<ArchiveRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [searchName, setSearchName] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const loadData = useCallback(() => {
    setLoading(true); setError(null);
    archiveRecordApi.list()
      .then(res => { setRecords(Array.isArray(res) ? res : (res.data ?? [])); setLoading(false); })
      .catch((e: Error) => { setRecords([]); setError(e.message || '加载失败'); setLoading(false); });
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const filtered = useMemo(() => records.filter(r => {
    const name = (r as any).employeeName || r.operator || '';
    if (searchName && !name.toLowerCase().includes(searchName.toLowerCase())) return false;
    if (filterType && r.dataType !== filterType) return false;
    if (filterStatus && r.status !== filterStatus) return false;
    if (dateStart && r.archiveDate < dateStart) return false;
    if (dateEnd && r.archiveDate > dateEnd) return false;
    return true;
  }), [records, searchName, filterType, filterStatus, dateStart, dateEnd]);

  const totalFiltered = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);
  useEffect(() => { setPage(1); }, [searchName, filterType, filterStatus, dateStart, dateEnd]);

  const uniqueCategories = useMemo(() => new Set(records.map(r => r.dataType).filter(Boolean)), [records]);
  const recentCount = records.filter(r => r.archiveDate >= '2026-01-01').length;

  const openCreate = () => {
    setEditingId(null);
    setForm({ status: '活跃', recordCount: '0', retentionPeriod: '永久', sourceModule: '员工管理' });
    setShowForm(true);
  };

  const openEdit = (r: any) => {
    setEditingId(r.id);
    setForm({
      employeeId: r.employeeId || '', employeeName: r.operator || '',
      recordType: r.dataType || '', recordNumber: r.archiveName || '',
      sourceModule: r.sourceModule || '', archiveDate: r.archiveDate || '',
      status: r.status || '', description: r.description || r.storageLocation || '',
      recordCount: String(r.recordCount ?? ''), retentionPeriod: r.retentionPeriod || '',
      storageLocation: r.storageLocation || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (r: ArchiveRecord) => {
    if (!window.confirm(`确定删除档案"${r.archiveName}"？`)) return;
    try { await archiveRecordApi.delete(r.id); loadData(); } catch { alert('删除失败'); }
  };

  const handleSubmit = async () => {
    if (!form.employeeName || !form.recordType || !form.recordNumber) {
      alert('请填写必填字段（员工姓名、档案类型、档案编号）'); return;
    }
    const payload: Record<string, any> = {
      archiveName: form.recordNumber, dataType: form.recordType,
      sourceModule: form.sourceModule || '员工管理', recordCount: Number(form.recordCount) || 0,
      archiveDate: form.archiveDate || new Date().toISOString().slice(0, 10),
      retentionPeriod: form.retentionPeriod || '',
      storageLocation: form.description || form.storageLocation || '',
      status: form.status || '活跃', operator: form.employeeName,
      employeeId: form.employeeId, description: form.description,
    };
    try {
      editingId ? await archiveRecordApi.update(editingId, payload) : await archiveRecordApi.create(payload);
    } catch { alert(editingId ? '更新失败' : '创建失败'); return; }
    setShowForm(false); setForm({}); setEditingId(null); loadData();
  };

  const getEmployeeLink = (r: any) => r.employeeId ? `/org/employee/${r.employeeId}` : `/org/employee/${r.id}`;
  const resetFilters = () => { setSearchName(''); setFilterType(''); setFilterStatus(''); setDateStart(''); setDateEnd(''); };
  const hasActiveFilters = searchName || filterType || filterStatus || dateStart || dateEnd;

  const renderPagination = () => (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0 0', alignItems: 'center', borderTop: '1px solid var(--content-bg)' }}>
      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共{totalFiltered}条</span>
      <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
        <button style={pageBtnStyle} disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>上一页</button>
        {(() => {
          const pages: number[] = [];
          const start = Math.max(1, page - 2);
          const end = Math.min(totalPages, page + 2);
          for (let i = start; i <= end; i++) pages.push(i);
          return pages.map(p => (
            <button key={p} onClick={() => setPage(p)} style={{
              minWidth: 28, padding: '3px 8px',
              border: `1px solid ${p === page ? 'var(--primary-color)' : 'var(--border-color)'}`,
              borderRadius: 4, background: p === page ? 'var(--primary-color)' : 'var(--white)',
              color: p === page ? 'var(--white)' : 'var(--text-secondary)', cursor: 'pointer', fontSize: 12,
            }}>{p}</button>
          ));
        })()}
        <button style={pageBtnStyle} disabled={page >= totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))}>下一页</button>
        <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }}
          style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '4px 8px', fontSize: 12, color: 'var(--text-secondary)', marginLeft: 8 }}>
          <option value={10}>10条/页</option>
          <option value={20}>20条/页</option>
          <option value={50}>50条/页</option>
          <option value={100}>100条/页</option>
        </select>
        <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 4 }}>共{totalPages}页</span>
      </div>
    </div>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100%', backgroundColor: 'var(--bg-hover)' }}>
      {/* left sidebar */}
      <div style={{ width: 220, background: 'var(--white)', borderRight: '1px solid var(--border-color)', padding: '12px 0', flexShrink: 0, overflow: 'auto' }}>
        <div style={{ padding: '0 16px 12px', fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>档案管理</div>
        <div style={{ padding: '9px 16px', cursor: 'pointer', fontSize: 13, background: '#e8f3ff', color: 'var(--primary-color)', borderRight: '3px solid var(--primary-color)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span>📦</span><span>归档查询</span>
        </div>
      </div>

      {/* main content */}
      <div style={{ flex: 1, padding: 20, overflow: 'auto' }}>
        <div style={{ marginBottom: 16 }}>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>组织员工 / 档案管理</span>
          <h2 style={{ margin: '4px 0 0', fontSize: 18, fontWeight: 600 }}>档案管理</h2>
        </div>

        {/* stat cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 20 }}>
          {[
            { label: '档案总数', value: records.length },
            { label: '档案类别', value: uniqueCategories.size },
            { label: '活跃归档', value: records.filter(r => r.status === '活跃').length },
            { label: '近期新增', value: recentCount },
          ].map((c, i) => (
            <div key={i} style={statCard}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{c.label}</div>
              <div style={{ fontSize: 28, fontWeight: 600, color: 'var(--text-primary)' }}>{c.value}</div>
            </div>
          ))}
        </div>

        {/* filter bar */}
        <div style={{ background: 'var(--white)', borderRadius: '8px 8px 0 0', padding: '12px 20px', border: '1px solid var(--border-color)', borderBottom: 'none' }}>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <input placeholder="搜索员工姓名..." value={searchName} onChange={e => setSearchName(e.target.value)} style={{ ...inputStyle, width: 180 }} />
            <select value={filterType} onChange={e => setFilterType(e.target.value)}
              style={{ ...selectStyle, color: filterType ? 'var(--text-primary)' : 'var(--text-muted)' }}>
              <option value="">全部类型</option>
              {recordTypeOptions.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
              style={{ ...selectStyle, color: filterStatus ? 'var(--text-primary)' : 'var(--text-muted)' }}>
              <option value="">全部状态</option>
              {statusOptions.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
            <input type="date" value={dateStart} onChange={e => setDateStart(e.target.value)}
              style={{ ...inputStyle, width: 130, color: 'var(--text-secondary)' }} title="开始日期" aria-label="开始日期" />
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>至</span>
            <input type="date" value={dateEnd} onChange={e => setDateEnd(e.target.value)}
              style={{ ...inputStyle, width: 130, color: 'var(--text-secondary)' }} title="结束日期" aria-label="结束日期" />
            {hasActiveFilters && (
              <button onClick={resetFilters} style={{ padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 12, color: 'var(--text-secondary)' }}>清除筛选</button>
            )}
          </div>
        </div>

        {/* table */}
        <div style={{ background: 'var(--white)', borderRadius: '0 0 8px 8px', padding: '0 20px 20px', border: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, paddingTop: 16 }}>
            <div style={{ fontSize: 14, fontWeight: 500 }}>
              档案记录 <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400 }}>共 {totalFiltered} 条</span>
            </div>
            <button onClick={openCreate} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>+ 新建档案</button>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>加载中...</div>
          ) : error ? (
            <div style={{ textAlign: 'center', padding: 60 }}>
              <div style={{ color: 'var(--danger)', fontSize: 14, marginBottom: 12 }}>加载失败: {error}</div>
              <button onClick={loadData} style={{ padding: '6px 20px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>重试</button>
            </div>
          ) : paged.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>
              {hasActiveFilters ? '没有匹配的记录，请调整筛选条件' : '暂无数据'}
            </div>
          ) : (
            <>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr>
                  <th style={th}>员工姓名</th>
                  <th style={th}>档案类型</th>
                  <th style={th}>档案编号</th>
                  <th style={th}>来源模块</th>
                  <th style={th}>归档日期</th>
                  <th style={th}>状态</th>
                  <th style={{ ...th, width: 120 }}>操作</th>
                </tr></thead>
                <tbody>
                  {paged.map(r => (
                    <tr key={r.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                      <td style={td}>
                        <button style={linkBtn} onClick={() => onNavigate(getEmployeeLink(r))} title="查看员工详情">
                          {(r as any).employeeName || r.operator || '-'}
                        </button>
                      </td>
                      <td style={td}><span style={badgeBlue}>{r.dataType || '-'}</span></td>
                      <td style={{ ...td, fontWeight: 500 }}>{r.archiveName || '-'}</td>
                      <td style={td}>{r.sourceModule || '-'}</td>
                      <td style={td}>{r.archiveDate || '-'}</td>
                      <td style={td}>
                        <span style={{
                          padding: '2px 8px', borderRadius: 4, fontSize: 12,
                          background: r.status === '活跃' ? '#e8ffea' : 'var(--content-bg)',
                          color: r.status === '活跃' ? 'var(--success)' : 'var(--text-muted)',
                        }}>{r.status || '-'}</span>
                      </td>
                      <td style={td}>
                        <button style={linkBtn} onClick={() => openEdit(r)}>编辑</button>
                        <button style={{ ...linkBtn, color: 'var(--danger)', marginLeft: 8 }} onClick={() => handleDelete(r)}>删除</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {renderPagination()}
            </>
          )}
        </div>
      </div>

      <FormModal
        visible={showForm}
        title={editingId ? '编辑档案' : '新建档案'}
        fields={archiveFormFields}
        form={form}
        setForm={setForm}
        onClose={() => { setShowForm(false); setEditingId(null); setForm({}); }}
        onConfirm={handleSubmit}
        confirmText={editingId ? '保存' : '创建'}
      />
    </div>
  );
}
