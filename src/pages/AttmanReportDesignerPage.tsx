import { useState, useCallback, useMemo } from 'react';
import type { DragEvent } from 'react';
import { request } from '../api/client';
import './Placeholder.css';

/* ── Types ── */
interface Props { onNavigate: (path: string) => void; }
interface FieldDef { key: string; label: string; category: 'dimension' | 'measure'; }
interface ReportTemplate { id: string; name: string; description: string; icon: string; category: string; fields: string[]; }
interface PreviewRow { [key: string]: string | number; }
type DropZoneType = 'rows' | 'columns' | 'values';
type TabKey = 'template' | 'custom';

/* ── Shared inline style fragments ── */
const S = {
  th: { padding: '10px 12px', textAlign: 'left' as const, fontWeight: 500, color: '#4e5969', fontSize: 12, whiteSpace: 'nowrap' as const, background: '#fafbfc', borderBottom: '1px solid var(--border-color)' },
  td: { padding: '10px 12px', color: '#4e5969', fontSize: 12 },
  tdMuted: { padding: '10px 12px', color: 'var(--text-muted)', fontSize: 12 },
  tr: { borderBottom: '1px solid #f5f6f7', transition: 'background 0.15s' },
  fieldTag: (cat: string, active: boolean): React.CSSProperties => ({
    padding: '5px 12px', borderRadius: 4, fontSize: 12, cursor: 'grab', userSelect: 'none',
    display: 'inline-flex', alignItems: 'center', gap: 4, transition: 'all 0.15s',
    background: active ? 'var(--primary-light)' : cat === 'dimension' ? '#f0f4ff' : '#f0fdf0',
    color: cat === 'dimension' ? 'var(--primary-color)' : 'var(--success)',
    border: active ? '1px dashed var(--primary-color)' : cat === 'dimension' ? '1px solid #dbe3ff' : '1px solid #c2f0c2',
  }),
  zoneItem: (zone: DropZoneType): React.CSSProperties => ({
    padding: '3px 10px', borderRadius: 4, fontSize: 11, cursor: 'pointer', userSelect: 'none',
    display: 'inline-flex', alignItems: 'center', gap: 4,
    background: zone === 'values' ? '#e8f8e8' : '#f0f4ff',
    color: zone === 'values' ? 'var(--success)' : 'var(--primary-color)',
    border: zone === 'values' ? '1px solid #c2f0c2' : '1px solid var(--border-color)',
  }),
  zone: (over: boolean): React.CSSProperties => ({
    flex: 1, minHeight: 72, borderRadius: 8, padding: 10, transition: 'all 0.15s',
    background: over ? 'var(--primary-light)' : 'var(--bg-subtle)',
    border: over ? '2px dashed var(--primary-color)' : '2px dashed var(--border-color)',
  }),
  card: (active: boolean): React.CSSProperties => ({
    background: 'var(--white)', borderRadius: 8, padding: 18, display: 'flex', flexDirection: 'column',
    transition: 'all 0.2s', cursor: 'default',
    border: active ? '2px solid var(--primary-color)' : '1px solid var(--border-color)',
  }),
  emptyState: { background: 'var(--white)', borderRadius: 8, border: '1px solid var(--border-color)', padding: 48, textAlign: 'center' as const },
};

/* ── Constants ── */
const ALL_FIELDS: FieldDef[] = [
  { key: 'employeeName', label: '员工姓名', category: 'dimension' },
  { key: 'department', label: '部门', category: 'dimension' },
  { key: 'date', label: '日期', category: 'dimension' },
  { key: 'shift', label: '班次', category: 'dimension' },
  { key: 'checkIn', label: '签到时间', category: 'measure' },
  { key: 'checkOut', label: '签退时间', category: 'measure' },
  { key: 'workHours', label: '工时', category: 'measure' },
  { key: 'overtimeHours', label: '加班时长', category: 'measure' },
  { key: 'leaveType', label: '请假类型', category: 'dimension' },
  { key: 'anomalyType', label: '异常类型', category: 'dimension' },
];

const TEMPLATES: ReportTemplate[] = [
  { id: 'daily', name: '考勤日报', description: '按日统计员工出勤、迟到、早退、缺勤等明细数据', icon: '📋', category: '考勤', fields: ['employeeName','department','date','checkIn','checkOut','workHours'] },
  { id: 'monthly', name: '考勤月报', description: '按月汇总部门及员工出勤率、加班、请假等月度统计', icon: '📊', category: '考勤', fields: ['employeeName','department','date','workHours','overtimeHours'] },
  { id: 'overtime', name: '加班统计', description: '统计员工加班时长、加班类型及加班明细数据', icon: '⏱️', category: '统计', fields: ['employeeName','department','date','overtimeHours','shift'] },
  { id: 'leave', name: '请假统计', description: '按类型统计员工请假天数、请假次数及剩余假期', icon: '📝', category: '统计', fields: ['employeeName','department','date','leaveType'] },
  { id: 'anomaly', name: '异常考勤', description: '统计缺卡、迟到、早退、旷工等异常考勤记录', icon: '⚠️', category: '异常', fields: ['employeeName','department','date','anomalyType','checkIn','checkOut'] },
  { id: 'deptSummary', name: '部门汇总', description: '按部门汇总出勤率、加班总时长、请假总天数等关键指标', icon: '🏢', category: '汇总', fields: ['department','date','workHours','overtimeHours'] },
  { id: 'lateEarly', name: '迟到早退明细', description: '统计员工迟到及早退次数、时长，支持按时间范围筛选', icon: '🔔', category: '异常', fields: ['employeeName','department','date','checkIn','checkOut'] },
  { id: 'bizTravel', name: '出差考勤', description: '统计员工出差期间的考勤打卡记录及工时情况', icon: '✈️', category: '统计', fields: ['employeeName','department','date','shift','workHours'] },
];

const DEPARTMENTS = ['全部部门','技术部','产品部','设计部','市场部','销售部','人力资源部','财务部','运营部','行政部'];

/* ── Sample data ── */
function sampleData(fields: FieldDef[], n = 8): PreviewRow[] {
  const names = ['张伟','李娜','王磊','刘洋','陈静','赵明','孙丽','周强'];
  const depts = ['技术部','产品部','设计部','市场部'];
  const shifts = ['早班','中班','晚班'];
  const leaveTypes = ['年假','事假','病假','婚假','产假'];
  const anomalyTypes = ['缺卡','迟到','早退','旷工'];
  const result: PreviewRow[] = [];
  for (let i = 0; i < n; i++) {
    const row: PreviewRow = {};
    for (const f of fields) {
      switch (f.key) {
        case 'employeeName': row[f.key] = names[i % names.length]; break;
        case 'department': row[f.key] = depts[i % depts.length]; break;
        case 'date': row[f.key] = `2026-05-${String((i % 28) + 1).padStart(2, '0')}`; break;
        case 'shift': row[f.key] = shifts[i % shifts.length]; break;
        case 'checkIn': row[f.key] = `0${7 + (i % 3)}:${String(15 + (i * 7) % 45).padStart(2, '0')}`; break;
        case 'checkOut': row[f.key] = `1${7 + (i % 3)}:${String(30 + (i * 11) % 30).padStart(2, '0')}`; break;
        case 'workHours': row[f.key] = Number((7.5 + Math.random() * 2.5).toFixed(1)); break;
        case 'overtimeHours': row[f.key] = Number((Math.random() * 4).toFixed(1)); break;
        case 'leaveType': row[f.key] = leaveTypes[i % leaveTypes.length]; break;
        case 'anomalyType': row[f.key] = anomalyTypes[i % anomalyTypes.length]; break;
        default: row[f.key] = '-';
      }
    }
    result.push(row);
  }
  return result;
}

/* ════════════════════════════════════════════════
   Component
   ════════════════════════════════════════════════ */
export default function AttmanReportDesignerPage({ onNavigate: _onNavigate }: Props) {
  /* ── tab ── */
  const [activeTab, setActiveTab] = useState<TabKey>('template');

  /* ── template tab ── */
  const [usingTemplate, setUsingTemplate] = useState<string | null>(null);
  const [templateData, setTemplateData] = useState<PreviewRow[] | null>(null);
  const [templateLoading, setTemplateLoading] = useState(false);

  /* ── custom tab: zones ── */
  const [rows, setRows] = useState<FieldDef[]>([]);
  const [columns, setColumns] = useState<FieldDef[]>([]);
  const [values, setValues] = useState<FieldDef[]>([]);
  const [available, setAvailable] = useState<FieldDef[]>([...ALL_FIELDS]);
  const [dragOverZone, setDragOverZone] = useState<DropZoneType | null>(null);
  const [dragField, setDragField] = useState<string | null>(null);

  /* ── custom tab: filters ── */
  const [dateFrom, setDateFrom] = useState('2026-05-01');
  const [dateTo, setDateTo] = useState('2026-05-17');
  const [department, setDepartment] = useState('全部部门');

  /* ── custom tab: preview ── */
  const [previewData, setPreviewData] = useState<PreviewRow[] | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);

  /* ── shared ── */
  const [error, setError] = useState<string | null>(null);

  const stats = useMemo(() => ({ templates: TEMPLATES.length, myReports: 12, monthlyExports: 45, lastUpdated: '2026-05-17 14:30' }), []);
  const allAssigned = useMemo(() => [...rows, ...columns, ...values], [rows, columns, values]);
  const previewFields = useMemo(() => (hasGenerated && previewData ? [...rows, ...columns, ...values] : allAssigned), [hasGenerated, previewData, rows, columns, values, allAssigned]);
  const displayData = useMemo(() => (previewData && previewData.length > 0 ? previewData : []), [previewData]);

  /* ── helpers ── */
  const showError = useCallback((msg: string) => { setError(msg); setTimeout(() => setError(null), 5000); }, []);

  const addToZone = useCallback((zone: DropZoneType, field: FieldDef) => {
    const all = [...rows, ...columns, ...values];
    if (all.find(f => f.key === field.key)) return;
    (zone === 'rows' ? setRows : zone === 'columns' ? setColumns : setValues)(prev => [...prev, field]);
    setAvailable(prev => prev.filter(f => f.key !== field.key));
    setHasGenerated(false); setPreviewData(null);
  }, [rows, columns, values]);

  const removeFromZone = useCallback((zone: DropZoneType, field: FieldDef) => {
    (zone === 'rows' ? setRows : zone === 'columns' ? setColumns : setValues)(prev => prev.filter(f => f.key !== field.key));
    if (!available.find(f => f.key === field.key)) setAvailable(prev => [...prev, field]);
    setHasGenerated(false); setPreviewData(null);
  }, [available]);

  const resetAll = useCallback(() => {
    setRows([]); setColumns([]); setValues([]); setAvailable([...ALL_FIELDS]);
    setPreviewData(null); setHasGenerated(false);
  }, []);

  /* ── template handler ── */
  const handleUseTemplate = useCallback((tmpl: ReportTemplate) => {
    setUsingTemplate(tmpl.id); setTemplateLoading(true); setTemplateData(null);
    const fields = tmpl.fields.map(k => ALL_FIELDS.find(f => f.key === k)).filter(Boolean) as FieldDef[];
    setTimeout(() => { setTemplateData(sampleData(fields, 10)); setTemplateLoading(false); }, 500);
  }, []);

  /* ── custom: generate ── */
  const handleGenerate = useCallback(() => {
    if (allAssigned.length === 0) { showError('请至少选择1个字段（行/列/值）'); return; }
    setPreviewLoading(true); setPreviewData(null);
    const fieldKeys = allAssigned.map(f => f.key).join(',');
    request<{ data: PreviewRow[] }>(`/attman/reports/generate?cols=${fieldKeys}`)
      .then(r => { setPreviewData(r.data); setHasGenerated(true); setPreviewLoading(false); })
      .catch(() => { setPreviewData(sampleData(allAssigned, 12)); setHasGenerated(true); setPreviewLoading(false); });
  }, [allAssigned, showError]);

  /* ── export ── */
  const handleExport = useCallback((fmt: string) => {
    if (!hasGenerated || !previewData || previewData.length === 0) { showError('请先生成报表数据后再导出'); return; }
    alert(`${fmt === 'excel' ? 'Excel' : fmt === 'pdf' ? 'PDF' : 'CSV'} 导出成功\n导出数据行数: ${previewData.length}`);
  }, [hasGenerated, previewData, showError]);

  /* ── drag handlers ── */
  const handleDragStart = useCallback((e: DragEvent, field: FieldDef) => { e.dataTransfer.setData('field', field.key); setDragField(field.key); }, []);
  const handleDragOver = useCallback((e: DragEvent, zone: DropZoneType) => { e.preventDefault(); setDragOverZone(zone); }, []);
  const handleDrop = useCallback((e: DragEvent, zone: DropZoneType) => {
    e.preventDefault(); setDragOverZone(null); setDragField(null);
    const key = e.dataTransfer.getData('field');
    const field = ALL_FIELDS.find(f => f.key === key);
    if (field) addToZone(zone, field);
  }, [addToZone]);
  const handleDragLeave = useCallback(() => setDragOverZone(null), []);

  /* ── drop zone renderer ── */
  const renderZone = (zone: DropZoneType, label: string, items: FieldDef[], hint: string) => {
    const over = dragOverZone === zone;
    return (
      <div style={S.zone(over)} onDragOver={e => handleDragOver(e, zone)} onDragLeave={handleDragLeave} onDrop={e => handleDrop(e, zone)}>
        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
          {label}{items.length > 0 && <span style={{ marginLeft: 6, fontSize: 11, fontWeight: 400, color: 'var(--text-muted)' }}>({items.length})</span>}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          {items.length === 0 && <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{hint}</span>}
          {items.map(f => <span key={f.key} onClick={() => removeFromZone(zone, f)} style={S.zoneItem(zone)}>{f.label}<span style={{ fontSize: 10, opacity: 0.6 }}>x</span></span>)}
        </div>
      </div>
    );
  };

  /* ── table renderer ── */
  const renderTable = (fields: FieldDef[], data: PreviewRow[], loading: boolean) => {
    if (loading) return <div style={S.emptyState}><div className="skeleton-line w-80" style={{ margin: '0 auto 8px' }} /><div className="skeleton-line w-60" style={{ margin: '0 auto 8px' }} /><div className="skeleton-line w-90" style={{ margin: '0 auto 8px' }} /><div className="skeleton-line w-70" style={{ margin: '0 auto' }} /><div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 12 }}>正在加载...</div></div>;
    if (!data) return null;
    return (
      <div className="data-table-wrap">
        {data.length > 0 ? (
          <table className="data-table">
            <thead><tr><th style={S.th}>#</th>{data.length > 0 && Object.keys(data[0]).map(k => { const d = ALL_FIELDS.find(f => f.key === k); return <th key={k} style={S.th}>{d ? d.label : k}</th>; })}</tr></thead>
            <tbody>{data.map((row, i) => <tr key={i} style={S.tr}><td style={S.tdMuted}>{i + 1}</td>{Object.keys(data[0]).map(k => <td key={k} style={S.td}>{row[k] ?? '-'}</td>)}</tr>)}</tbody>
          </table>
        ) : <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 12 }}>无符合条件的数据</div>}
      </div>
    );
  };

  /* ════════════════════════════════════════════════
     JSX
     ════════════════════════════════════════════════ */
  return (
    <div className="placeholder-content">
      {/* Breadcrumb */}
      <nav style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4, display: 'flex', gap: 4, alignItems: 'center' }}>
        <span>考勤管理</span><span style={{ color: 'var(--border-color)' }}>/</span><span style={{ color: 'var(--text-primary)' }}>报表设计器</span>
      </nav>

      {/* Title */}
      <h2 style={{ margin: '0 0 16px', fontSize: 20, fontWeight: 600, color: 'var(--text-primary)' }}>报表设计器</h2>

      {/* Error toast */}
      {error && <div style={{ marginBottom: 12, padding: '8px 14px', background: '#fff2f0', border: '1px solid #ffccc7', borderRadius: 6, color: 'var(--danger)', fontSize: 12, display: 'flex', alignItems: 'center', gap: 8 }}><span>{error}</span><button onClick={() => setError(null)} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, color: 'var(--danger)', padding: 0, lineHeight: 1 }}>x</button></div>}

      {/* Stat cards */}
      <div className="summary-cards">
        {[{ v: stats.templates, l: '报表模板数', c: 'var(--primary-color)' }, { v: stats.myReports, l: '我的报表', c: 'var(--success)' }, { v: stats.monthlyExports, l: '本月导出', c: 'var(--warning)' }, { v: stats.lastUpdated, l: '最近更新', c: 'var(--text-secondary)', s: 14 }].map((s, i) => (
          <div key={i} className="summary-card"><div className="summary-card-value" style={{ color: s.c, fontSize: s.s }}>{s.v}</div><div className="summary-card-label">{s.l}</div></div>
        ))}
      </div>

      {/* Tabs */}
      <div className="category-tabs">
        {(['template', 'custom'] as TabKey[]).map(k => (
          <button key={k} className={`category-tab${activeTab === k ? ' active' : ''}`} onClick={() => setActiveTab(k)}>
            <span className="category-tab-value" style={{ fontSize: 16 }}>{k === 'template' ? '📑' : '⚙️'}</span>
            <span className="category-tab-label">{k === 'template' ? '报表模板' : '自定义报表'}</span>
          </button>
        ))}
      </div>

      {/* ═══ TAB: 报表模板 ═══ */}
      {activeTab === 'template' && (<>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12, marginBottom: 16 }}>
          {TEMPLATES.map(tmpl => {
            const active = usingTemplate === tmpl.id;
            return <div key={tmpl.id} style={S.card(active)} onMouseEnter={e => { if (!active) (e.currentTarget as HTMLDivElement).style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)'; }} onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = ''; }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10 }}>
                <span style={{ fontSize: 28 }}>{tmpl.icon}</span>
                <span style={{ fontSize: 11, padding: '2px 8px', background: 'var(--primary-light)', color: 'var(--primary-color)', borderRadius: 10 }}>{tmpl.category}</span>
              </div>
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>{tmpl.name}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12, lineHeight: 1.6, flex: 1 }}>{tmpl.description}</div>
              <button className="btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={templateLoading && active} onClick={() => handleUseTemplate(tmpl)}>{templateLoading && active ? '加载中...' : '使用模板'}</button>
            </div>;
          })}
        </div>
        {renderTable([], templateData ?? [], templateLoading)}
        {!templateLoading && !templateData && <div style={S.emptyState}><div style={{ fontSize: 40, marginBottom: 12 }}>📑</div><div style={{ fontSize: 13, color: 'var(--text-muted)' }}>选择一个报表模板开始使用</div><div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>支持考勤日报、月报、加班统计等多种预置模板</div></div>}
      </>)}

      {/* ═══ TAB: 自定义报表 ═══ */}
      {activeTab === 'custom' && (<>
        {/* Filter bar */}
        <div className="filter-bar">
          <label style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
            日期范围:
            <input type="date" value={dateFrom} onChange={e => { setDateFrom(e.target.value); setHasGenerated(false); setPreviewData(null); }} style={{ padding: '5px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, background: 'var(--white)', outline: 'none' }} />
            <span style={{ color: 'var(--text-muted)' }}>至</span>
            <input type="date" value={dateTo} onChange={e => { setDateTo(e.target.value); setHasGenerated(false); setPreviewData(null); }} style={{ padding: '5px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, background: 'var(--white)', outline: 'none' }} />
          </label>
          <label style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
            部门:
            <select value={department} onChange={e => { setDepartment(e.target.value); setHasGenerated(false); setPreviewData(null); }} style={{ padding: '5px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, background: 'var(--white)', outline: 'none' }}>
              {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </label>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>已选 {allAssigned.length} 个字段</span>
        </div>

        {/* Available fields */}
        <div style={{ background: 'var(--white)', borderRadius: 8, border: '1px solid var(--border-color)', padding: 12, marginBottom: 12 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>可选字段 <span style={{ marginLeft: 8, fontSize: 11, fontWeight: 400, color: 'var(--text-muted)' }}>(拖拽字段到下方区域)</span></div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {available.length === 0 && <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>所有字段已分配完毕</span>}
            {available.map(f => (
              <span key={f.key} draggable onDragStart={e => handleDragStart(e, f)} onDragEnd={() => setDragField(null)} style={S.fieldTag(f.category, dragField === f.key)}>
                <span style={{ fontSize: 10 }}>{f.category === 'dimension' ? '▦' : '# '}</span>{f.label}
              </span>
            ))}
          </div>
        </div>

        {/* Drop zones */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
          {renderZone('rows', '行', rows, '拖拽行维度字段到此处')}
          {renderZone('columns', '列', columns, '拖拽列维度字段到此处')}
          {renderZone('values', '值', values, '拖拽度量字段到此处')}
        </div>

        {/* Action bar */}
        <div className="action-bar" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn-primary" onClick={handleGenerate} disabled={previewLoading || allAssigned.length === 0}>{previewLoading ? '生成中...' : '生成报表'}</button>
            {allAssigned.length > 0 && <button className="btn-secondary" onClick={resetAll}>重置</button>}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {[{ label: '导出Excel', fmt: 'excel' }, { label: '导出PDF', fmt: 'pdf' }, { label: '导出CSV', fmt: 'csv' }].map(e => (
              <button key={e.fmt} className="btn-secondary" onClick={() => handleExport(e.fmt)} disabled={!hasGenerated || previewData?.length === 0}>{e.label}</button>
            ))}
          </div>
        </div>

        {/* Preview table */}
        {renderTable(previewFields, displayData, previewLoading)}

        {/* Empty state */}
        {!hasGenerated && !previewLoading && (
          <div style={S.emptyState}><div style={{ fontSize: 40, marginBottom: 12 }}>📊</div><div style={{ fontSize: 13, color: 'var(--text-muted)' }}>从上方选择字段并拖拽到行、列、值区域</div><div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>设置日期范围和部门筛选后，点击"生成报表"预览结果</div></div>
        )}
      </>)}
    </div>
  );
}
