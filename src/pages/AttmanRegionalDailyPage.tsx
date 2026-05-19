import { useState, useEffect, useMemo, useCallback } from 'react';
import { attendanceApi } from '../api/client';
/* ----- types ----- */
interface RegionalDailyRecord {
  id: number;
  date: string;
  region: string;
  realName: string;
  applicant: string;
  todayWork: string;
  tomorrowPlan: string;
  supportNeeded: string;
}

interface FormData {
  date: string;
  region: string;
  todayWork: string;
  tomorrowPlan: string;
  supportNeeded: string;
}
interface FormErrors {
  date?: string;
  region?: string;
  todayWork?: string;
}
interface Props {
  onNavigate: (path: string) => void;
}
/* ----- helpers ----- */
function fmtDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

const MAX_WORK = 500;
const MAX_PLAN = 500;
const MAX_SUPPORT = 300;

/* ----- styles ----- */

function inputBase(w?: number): React.CSSProperties {
  return { width: w ?? '100%', border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 10px', fontSize: 12, boxSizing: 'border-box' as const, outline: 'none' };
}

const S = {
  page: { padding: 16, backgroundColor: 'var(--bg-hover)', minHeight: '100%', fontSize: 13 } as React.CSSProperties,
  banner: (color: string, bg: string) =>
    ({ padding: '10px 16px', marginBottom: 12, borderRadius: 6, background: bg, color, fontSize: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' } as React.CSSProperties),
  breadcrumb: { fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 } as React.CSSProperties,
  breadcrumbLink: { cursor: 'pointer', color: 'var(--primary-color)' } as React.CSSProperties,
  title: { margin: 0, fontSize: 18, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 16 } as React.CSSProperties,
  statCards: { display: 'flex', gap: 12, marginBottom: 16 } as React.CSSProperties,
  statCard: { flex: 1, padding: '14px 20px', background: 'var(--white)', borderRadius: 8, border: '1px solid var(--border-color)', textAlign: 'center' as const },
  statValue: (color: string) => ({ fontSize: 24, fontWeight: 700, color } as React.CSSProperties),
  statLabel: { fontSize: 11, color: 'var(--text-muted)', marginTop: 2 } as React.CSSProperties,
  regionBar: { padding: '10px 14px', marginBottom: 16, background: 'var(--white)', borderRadius: 6, border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' as const } as React.CSSProperties,
  regionBadge: { padding: '2px 10px', background: 'var(--bg-subtle)', borderRadius: 10, fontSize: 11, color: 'var(--text-primary)', border: '1px solid var(--border-color)', whiteSpace: 'nowrap' as const } as React.CSSProperties,
  filterBar: { display: 'flex', gap: 8, marginBottom: 12, padding: '10px 14px', background: 'var(--white)', borderRadius: 6, border: '1px solid var(--border-color)', alignItems: 'center', flexWrap: 'wrap' as const, fontSize: 12 } as React.CSSProperties,
  inputBase,
  inputErr: (hasErr: boolean) => ({ ...inputBase(), borderColor: hasErr ? 'var(--red-500, #f53f3f)' : 'var(--border-color)' } as React.CSSProperties),
  errText: { fontSize: 11, color: 'var(--red-500, #f53f3f)', marginTop: 2 } as React.CSSProperties,
  charCount: { textAlign: 'right' as const, fontSize: 11, color: 'var(--text-muted)', marginTop: 2 } as React.CSSProperties,
  formCard: { background: 'var(--white)', borderRadius: 6, padding: 16, marginBottom: 12, border: '1px solid var(--border-color)' } as React.CSSProperties,
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 } as React.CSSProperties,
  formFullWidth: { gridColumn: '1 / -1' } as React.CSSProperties,
  label: { display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4 } as React.CSSProperties,
  textarea: { ...inputBase(), minHeight: 80, resize: 'vertical' as const } as React.CSSProperties,
  textareaSmall: { ...inputBase(), minHeight: 60, resize: 'vertical' as const } as React.CSSProperties,
  formFooter: { marginTop: 12, display: 'flex', justifyContent: 'flex-end' } as React.CSSProperties,
  primaryBtn: (disabled?: boolean) => ({ background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, padding: '6px 20px', cursor: disabled ? 'not-allowed' : 'pointer', fontSize: 12, opacity: disabled ? 0.7 : 1 } as React.CSSProperties),
  modalOverlay: { position: 'fixed' as const, inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 } as React.CSSProperties,
  modalBox: { background: 'var(--white)', borderRadius: 8, padding: 24, minWidth: 420, maxWidth: 520, boxShadow: '0 6px 30px rgba(0,0,0,0.15)' } as React.CSSProperties,
  modalBoxSm: { background: 'var(--white)', borderRadius: 8, padding: 24, minWidth: 320, boxShadow: '0 6px 30px rgba(0,0,0,0.15)' } as React.CSSProperties,
  modalTitle: { fontSize: 15, fontWeight: 600, marginBottom: 16, color: 'var(--text-primary)' } as React.CSSProperties,
  modalLabel: { fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 } as React.CSSProperties,
  modalValue: { fontSize: 13, color: 'var(--text-primary)', whiteSpace: 'pre-wrap' as const, lineHeight: 1.5 } as React.CSSProperties,
  cancelBtn: { background: 'var(--bg-subtle)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 16px', cursor: 'pointer', fontSize: 12 } as React.CSSProperties,
  dangerBtn: { background: 'var(--red-500, #f53f3f)', color: 'var(--white)', border: 'none', borderRadius: 4, padding: '6px 16px', cursor: 'pointer', fontSize: 12 } as React.CSSProperties,
  tableWrap: { background: 'var(--white)', borderRadius: 6, border: '1px solid var(--border-color)', overflow: 'auto' } as React.CSSProperties,
  tableHeader: { padding: '10px 16px', borderBottom: '1px solid var(--border-color)', fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' } as React.CSSProperties,
  th: { padding: '10px 12px', textAlign: 'left' as const, fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap' as const, fontSize: 12 } as React.CSSProperties,
  td: { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' as const } as React.CSSProperties,
  ellipsisTd: (w?: number) => ({ ...S.td, maxWidth: w ?? 180, overflow: 'hidden', textOverflow: 'ellipsis' } as React.CSSProperties),
  actionBtn: (color: string) => ({ padding: '3px 8px', border: `1px solid ${color}`, borderRadius: 3, background: 'transparent', color, cursor: 'pointer', fontSize: 11 } as React.CSSProperties),
  paginationRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderTop: '1px solid var(--border-color)', fontSize: 12 } as React.CSSProperties,
  pageBtn: (disabled: boolean) => ({ padding: '4px 10px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: disabled ? 'not-allowed' : 'pointer', fontSize: 12, color: 'var(--text-primary)', opacity: disabled ? 0.4 : 1 } as React.CSSProperties),
  select: { padding: '4px 8px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, background: 'var(--white)', cursor: 'pointer' } as React.CSSProperties,
  expandedRow: { background: 'var(--bg-subtle)' } as React.CSSProperties,
  expandedContent: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, fontSize: 12 } as React.CSSProperties,
  expandedLabel: { fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 4 } as React.CSSProperties,
  expandedValue: { color: 'var(--text-primary)', whiteSpace: 'pre-wrap' as const, lineHeight: 1.6 } as React.CSSProperties,
};

/* ----- component ----- */

export default function AttmanRegionalDailyPage({ onNavigate }: Props) {
  /* state */
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<RegionalDailyRecord[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [regionFilter, setRegionFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [form, setForm] = useState<FormData>({ date: fmtDate(new Date()), region: '', todayWork: '', tomorrowPlan: '', supportNeeded: '' });
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  /* auto-dismiss */
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);
  useEffect(() => { if (successMsg) { const t = setTimeout(() => setSuccessMsg(null), 5000); return () => clearTimeout(t); } }, [successMsg]);

  /* fetch records */
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    attendanceApi.list({ type: '区域日报', page: '0', size: '500' })
      .then((res: RegionalDailyRecord[] | { data: RegionalDailyRecord[] }) => {
        if (!cancelled) { setRecords(Array.isArray(res) ? res : res.data || []); setLoading(false); }
      })
      .catch(() => { if (!cancelled) { setError('日报记录加载失败'); setLoading(false); } });
    return () => { cancelled = true; };
  }, []);

  /* computed */
  const uniqueRegions = useMemo(() => [...new Set(records.map(r => r.region).filter(Boolean))].sort(), [records]);
  const now = new Date();
  const currentMonth = fmtDate(new Date(now.getFullYear(), now.getMonth(), 1));
  const today = fmtDate(now);
  const stats = useMemo(() => ({
    total: records.length,
    monthly: records.filter(r => r.date >= currentMonth).length,
    regions: uniqueRegions.length,
    todayCount: records.filter(r => r.date === today).length,
  }), [records, currentMonth, today, uniqueRegions]);

  const filtered = useMemo(() => {
    let list = records;
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(r => (r.region || '').toLowerCase().includes(q) || (r.realName || '').toLowerCase().includes(q) || (r.applicant || '').toLowerCase().includes(q));
    }
    if (dateFrom) list = list.filter(r => r.date >= dateFrom);
    if (dateTo) list = list.filter(r => r.date <= dateTo);
    if (regionFilter) list = list.filter(r => r.region === regionFilter);
    return list;
  }, [records, search, dateFrom, dateTo, regionFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);
  const hasActiveFilters = search !== '' || dateFrom !== '' || dateTo !== '' || regionFilter !== '';

  /* handlers */
  const validateForm = useCallback((): FormErrors => {
    const errs: FormErrors = {};
    if (!form.date) errs.date = '请选择日期';
    if (!form.region.trim()) errs.region = '请填写区域';
    if (!form.todayWork.trim()) errs.todayWork = '请填写今日工作';
    return errs;
  }, [form]);

  const openConfirm = useCallback(() => {
    const errs = validateForm();
    setFormErrors(errs);
    if (Object.keys(errs).length === 0) setConfirmVisible(true);
  }, [validateForm]);

  const doSubmit = useCallback(() => {
    setSubmitting(true);
    attendanceApi.create({ ...form, type: '区域日报' } as unknown as Partial<RegionalDailyRecord>)
      .then(() => {
        setSubmitting(false); setConfirmVisible(false);
        setForm({ date: fmtDate(new Date()), region: '', todayWork: '', tomorrowPlan: '', supportNeeded: '' });
        setFormErrors({}); setSuccessMsg('日报提交成功');
        return attendanceApi.list({ type: '区域日报', page: '0', size: '500' });
      })
      .then((res: RegionalDailyRecord[] | { data: RegionalDailyRecord[] }) => {
        setRecords(Array.isArray(res) ? res : res.data || []);
      })
      .catch(() => { setError('提交失败，请重试'); setSubmitting(false); setConfirmVisible(false); });
  }, [form]);

  const doDelete = useCallback((id: number) => {
    attendanceApi.delete(id).then(() => {
      setSuccessMsg('删除成功'); setDeleteConfirmId(null);
      setRecords(prev => prev.filter(r => r.id !== id));
      if (expandedId === id) setExpandedId(null);
    }).catch(() => setError('删除失败'));
  }, [expandedId]);

  const clearFilters = useCallback(() => { setSearch(''); setDateFrom(''); setDateTo(''); setRegionFilter(''); setPage(1); }, []);
  const toggleExpand = useCallback((id: number) => setExpandedId(prev => prev === id ? null : id), []);

  /* render */
  return (
    <div style={S.page}>
      {/* banners */}
      {error && (
        <div style={S.banner('var(--red-500, #f53f3f)', 'var(--red-50, #ffece8)')}>
          <span>{error}</span><span style={{ cursor: 'pointer', marginLeft: 12 }} onClick={() => setError(null)}>&#10005;</span>
        </div>
      )}
      {successMsg && (
        <div style={S.banner('var(--green-500, #00b42a)', 'var(--green-50, #e8f8e8)')}>
          <span>{successMsg}</span><span style={{ cursor: 'pointer', marginLeft: 12 }} onClick={() => setSuccessMsg(null)}>&#10005;</span>
        </div>
      )}

      {/* breadcrumb + title */}
      <div style={S.breadcrumb}>
        <span style={S.breadcrumbLink} onClick={() => onNavigate('/attendance')}>考勤管理</span>
        <span style={{ margin: '0 6px' }}>/</span><span>区域日报</span>
      </div>
      <h2 style={S.title}>区域日报</h2>

      {/* stat cards */}
      <div style={S.statCards}>
        {[
          { label: '日报总数', value: stats.total, color: 'var(--primary-color)' },
          { label: '本月日报', value: stats.monthly, color: 'var(--green-500, #00b42a)' },
          { label: '覆盖区域数', value: stats.regions, color: 'var(--orange-500, #f77234)' },
          { label: '今日提交', value: stats.todayCount, color: 'var(--accent, #722ed1)' },
        ].map(c => (
          <div key={c.label} style={S.statCard}>
            <div style={S.statValue(c.color)}>{loading ? '-' : c.value}</div>
            <div style={S.statLabel}>{c.label}</div>
          </div>
        ))}
      </div>

      {/* region coverage */}
      {uniqueRegions.length > 0 && (
        <div style={S.regionBar}>
          <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 }}>已覆盖区域:</span>
          {uniqueRegions.map(r => <span key={r} style={S.regionBadge}>{r}</span>)}
        </div>
      )}

      {/* filter bar */}
      <div style={S.filterBar}>
        <input type="text" placeholder="搜索区域/提交人" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} style={S.inputBase(170)} />
        <span style={{ color: 'var(--text-muted)' }}>从</span>
        <input type="date" value={dateFrom} onChange={e => { setDateFrom(e.target.value); setPage(1); }} style={S.inputBase(130)} />
        <span style={{ color: 'var(--text-muted)' }}>至</span>
        <input type="date" value={dateTo} onChange={e => { setDateTo(e.target.value); setPage(1); }} style={S.inputBase(130)} />
        <select value={regionFilter} onChange={e => { setRegionFilter(e.target.value); setPage(1); }} style={{ ...S.select, width: 130 }}>
          <option value="">全部区域</option>
          {uniqueRegions.map(r => <option key={r} value={r}>{r}</option>)}
        </select>
        {hasActiveFilters && <button onClick={clearFilters} style={{ padding: '5px 12px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--bg-subtle)', cursor: 'pointer', fontSize: 12, color: 'var(--text-muted)' }}>清除筛选</button>}
        <span style={{ color: 'var(--text-muted)', marginLeft: 'auto', fontSize: 11 }}>共 {filtered.length} 条</span>
      </div>

      {/* submission form */}
      <div style={S.formCard}>
        <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12, color: 'var(--text-primary)' }}>大区经理日报填写</div>
        <div style={S.formGrid}>
          <div>
            <label style={S.label}>日期</label>
            <input type="date" value={form.date} onChange={e => { setForm({ ...form, date: e.target.value }); if (formErrors.date) setFormErrors({ ...formErrors, date: undefined }); }} style={S.inputErr(!!formErrors.date)} />
            {formErrors.date && <div style={S.errText}>{formErrors.date}</div>}
          </div>
          <div>
            <label style={S.label}>区域</label>
            <input value={form.region} onChange={e => { setForm({ ...form, region: e.target.value }); if (formErrors.region) setFormErrors({ ...formErrors, region: undefined }); }} style={S.inputErr(!!formErrors.region)} placeholder="如: 华东大区" />
            {formErrors.region && <div style={S.errText}>{formErrors.region}</div>}
          </div>
          <div style={S.formFullWidth}>
            <label style={S.label}>今日工作</label>
            <textarea value={form.todayWork} onChange={e => { setForm({ ...form, todayWork: e.target.value }); if (formErrors.todayWork) setFormErrors({ ...formErrors, todayWork: undefined }); }} style={{ ...S.textarea, borderColor: formErrors.todayWork ? 'var(--red-500, #f53f3f)' : 'var(--border-color)' }} placeholder="今日工作内容..." maxLength={MAX_WORK} />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 2, fontSize: 11 }}>
              {formErrors.todayWork ? <span style={{ color: 'var(--red-500, #f53f3f)' }}>{formErrors.todayWork}</span> : <span />}
              <span style={{ color: 'var(--text-muted)' }}>{form.todayWork.length}/{MAX_WORK}</span>
            </div>
          </div>
          <div style={S.formFullWidth}>
            <label style={S.label}>明日计划</label>
            <textarea value={form.tomorrowPlan} onChange={e => setForm({ ...form, tomorrowPlan: e.target.value })} style={S.textarea} placeholder="明日计划..." maxLength={MAX_PLAN} />
            <div style={S.charCount}>{form.tomorrowPlan.length}/{MAX_PLAN}</div>
          </div>
          <div style={S.formFullWidth}>
            <label style={S.label}>需要支持</label>
            <textarea value={form.supportNeeded} onChange={e => setForm({ ...form, supportNeeded: e.target.value })} style={S.textareaSmall} placeholder="需要公司支持的事项..." maxLength={MAX_SUPPORT} />
            <div style={S.charCount}>{form.supportNeeded.length}/{MAX_SUPPORT}</div>
          </div>
        </div>
        <div style={S.formFooter}>
          <button onClick={openConfirm} disabled={submitting} style={S.primaryBtn(submitting)}>{submitting ? '提交中...' : '提交日报'}</button>
        </div>
      </div>

      {/* confirmation modal */}
      {confirmVisible && (
        <div style={S.modalOverlay} onClick={() => setConfirmVisible(false)}>
          <div style={S.modalBox} onClick={e => e.stopPropagation()}>
            <div style={S.modalTitle}>确认提交</div>
            {[
              { label: '日期', value: form.date },
              { label: '区域', value: form.region || '未填写' },
              { label: '今日工作', value: form.todayWork },
              { label: '明日计划', value: form.tomorrowPlan || '（无）' },
              { label: '需要支持', value: form.supportNeeded || '（无）' },
            ].map(item => (
              <div key={item.label} style={{ marginBottom: 10 }}>
                <div style={S.modalLabel}>{item.label}</div>
                <div style={S.modalValue}>{item.value}</div>
              </div>
            ))}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 20 }}>
              <button onClick={() => setConfirmVisible(false)} style={S.cancelBtn}>取消</button>
              <button onClick={doSubmit} disabled={submitting} style={S.primaryBtn(submitting)}>{submitting ? '提交中...' : '确认提交'}</button>
            </div>
          </div>
        </div>
      )}

      {/* delete confirmation modal */}
      {deleteConfirmId !== null && (
        <div style={S.modalOverlay} onClick={() => setDeleteConfirmId(null)}>
          <div style={S.modalBoxSm} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 12, color: 'var(--text-primary)' }}>确认删除</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>确定要删除这条日报记录吗？此操作不可撤销。</div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button onClick={() => setDeleteConfirmId(null)} style={S.cancelBtn}>取消</button>
              <button onClick={() => doDelete(deleteConfirmId)} style={S.dangerBtn}>确认删除</button>
            </div>
          </div>
        </div>
      )}

      {/* history table */}
      <div style={S.tableWrap}>
        <div style={S.tableHeader}>已提交日报</div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
              <th style={S.th}>日期</th><th style={S.th}>区域</th><th style={S.th}>提交人</th>
              <th style={{ ...S.th, maxWidth: 180 }}>今日工作</th><th style={{ ...S.th, maxWidth: 180 }}>明日计划</th>
              <th style={{ ...S.th, maxWidth: 160 }}>需要支持</th><th style={{ ...S.th, textAlign: 'center', width: 120 }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>加载中...</td></tr>
            ) : paged.length === 0 ? (
              <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>{hasActiveFilters ? '无匹配的日报记录，请调整筛选条件' : '暂无日报记录'}</td></tr>
            ) : (
              <>
                {paged.map(r => (
                  <tr key={r.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                    <td style={S.td}>{r.date || '-'}</td>
                    <td style={{ ...S.td, fontWeight: 500 }}>{r.region || '-'}</td>
                    <td style={S.td}>{r.realName || r.applicant || '-'}</td>
                    <td style={S.ellipsisTd()}>{r.todayWork || '-'}</td>
                    <td style={S.ellipsisTd()}>{r.tomorrowPlan || '-'}</td>
                    <td style={S.ellipsisTd(160)}>{r.supportNeeded || '-'}</td>
                    <td style={{ ...S.td, textAlign: 'center' }}>
                      <button onClick={() => toggleExpand(r.id)} style={{ ...S.actionBtn('var(--primary-color)'), marginRight: 4 }}>{expandedId === r.id ? '收起' : '查看'}</button>
                      <button onClick={() => setDeleteConfirmId(r.id)} style={S.actionBtn('var(--red-500, #f53f3f)')}>删除</button>
                    </td>
                  </tr>
                ))}
                {expandedId !== null && paged.filter(r => r.id === expandedId).map(r => (
                  <tr key={`exp-${r.id}`} style={S.expandedRow}>
                    <td colSpan={7} style={{ padding: '12px 16px' }}>
                      <div style={S.expandedContent}>
                        <div><div style={S.expandedLabel}>今日工作详情</div><div style={S.expandedValue}>{r.todayWork || '-'}</div></div>
                        <div><div style={S.expandedLabel}>明日计划详情</div><div style={S.expandedValue}>{r.tomorrowPlan || '-'}</div></div>
                        <div><div style={S.expandedLabel}>需要支持详情</div><div style={S.expandedValue}>{r.supportNeeded || '-'}</div></div>
                      </div>
                    </td>
                  </tr>
                ))}
              </>
            )}
          </tbody>
        </table>

        {/* pagination */}
        <div style={S.paginationRow}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }} style={S.select}>
              <option value={10}>10 条/页</option><option value={20}>20 条/页</option><option value={50}>50 条/页</option>
            </select>
            <span style={{ color: 'var(--text-muted)' }}>共 {filtered.length} 条</span>
          </div>
          <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
            <span style={{ color: 'var(--text-muted)' }}>第 {page}/{totalPages} 页</span>
            <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} style={S.pageBtn(page <= 1)}>上一页</button>
            <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} style={S.pageBtn(page >= totalPages)}>下一页</button>
          </div>
        </div>
      </div>
    </div>
  );
}
