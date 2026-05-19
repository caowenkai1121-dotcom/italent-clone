import { useState, useEffect, useCallback } from 'react';
import { certificateApi, type Certificate } from '../api/client';
import ModuleSettings from '../components/ModuleSettings';
import FormModal, { type FormField } from '../components/shared/FormModal';

interface Props {
  currentPath: string;
  onNavigate: (path: string) => void;
}

const tabs = [
  { key: '/service/cert', label: '开具证明', icon: '📄' },
  { key: '/service/settings', label: '设置', icon: '⚙️' },
];

const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12, borderBottom: '1px solid var(--border-color)' };
const td: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap', borderBottom: '1px solid var(--border-color)' };
const linkBtn: React.CSSProperties = { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: '2px 6px' };

const statusMap: Record<string, { label: string; color: string; bg: string }> = {
  '已颁发': { label: '已颁发', color: 'var(--success)', bg: '#e8f8ef' },
  '待审核': { label: '待审核', color: '#f7ba1e', bg: '#fff7e6' },
  '已驳回': { label: '已驳回', color: 'var(--danger)', bg: '#ffece8' },
};

function deriveStatus(name: string): string {
  if (name.includes('项目管理') || name.includes('PMP')) return '已颁发';
  if (name.includes('AWS') || name.includes('Solutions')) return '待审核';
  return '已颁发';
}

function deriveApplyDate(year: string): string {
  return `${year}-01-15`;
}

function deriveApproveDate(year: string): string {
  return `${year}-02-01`;
}

function deriveReason(name: string): string {
  if (name.includes('项目管理') || name.includes('PMP')) return '职称评定';
  if (name.includes('AWS') || name.includes('Solutions')) return '能力认证';
  return '个人申请';
}

const certTypeOptions = ['在职证明', '收入证明', '离职证明', '实习证明', '工作年限证明', '公积金证明'];
const certStatusOptions = ['已颁发', '待审核', '已驳回'];

const certFormFields: FormField[] = [
  { key: 'employeeId', label: '员工ID', type: 'number', required: true },
  { key: 'name', label: '证明名称', placeholder: '例如：PMP认证' },
  { key: 'employeeName', label: '员工姓名', placeholder: '例如：张三' },
  { key: 'certificateType', label: '证明类型', type: 'select', options: certTypeOptions },
  { key: 'issueDate', label: '颁发日期', type: 'date' },
  { key: 'status', label: '状态', type: 'select', options: certStatusOptions },
];

export default function ServiceModulePage({ currentPath, onNavigate }: Props) {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});

  const loadData = useCallback(() => {
    setLoading(true);
    certificateApi.list().then(res => {
      setCertificates(res);
      setLoading(false);
    }).catch(() => {
      setCertificates([]);
      setLoading(false);
    });
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const openCreate = () => { setEditingId(null); setForm({}); setShowForm(true); };
  const openEdit = (c: Certificate) => {
    setEditingId(c.id);
    setForm({
      employeeId: String(c.employeeId ?? ''),
      name: c.name ?? '',
      employeeName: (c as any).employeeName ?? '',
      certificateType: (c as any).certificateType ?? c.name ?? '',
      issueDate: (c as any).issueDate ?? '',
      status: (c as any).status ?? '已颁发',
    });
    setShowForm(true);
  };

  const handleDelete = async (c: Certificate) => {
    if (!window.confirm(`确定删除证明 ${c.name || 'ID:' + c.id}？`)) return;
    try { await certificateApi.delete(c.id); loadData(); } catch { alert('删除失败'); }
  };

  const handleSubmit = async () => {
    if (!form.employeeId) return;
    const data: Record<string, any> = {
      employeeId: Number(form.employeeId),
      name: form.name,
      employeeName: form.employeeName,
      certificateType: form.certificateType,
      issueDate: form.issueDate,
      status: form.status || '已颁发',
    };
    try {
      if (editingId) {
        await certificateApi.update(editingId, data as any);
      } else {
        await certificateApi.create(data as any);
      }
    } catch { alert(editingId ? '更新失败' : '创建失败'); return; }
    setShowForm(false); setForm({}); setEditingId(null); loadData();
  };

  const activeTab = currentPath.startsWith('/service/') ? currentPath : '/service/cert';
  const titles: Record<string, string> = {
    '/service/cert': '开具证明',
    '/service/settings': '设置',
  };

  const renderContent = () => {
    if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>加载中...</div>;
    switch (activeTab) {
      case '/service/cert': return <CertTable certificates={certificates} onCreate={openCreate} onEdit={openEdit} onDelete={handleDelete} />;
      case '/service/settings': return <ServiceSettings />;
      default: return <CertTable certificates={certificates} onCreate={openCreate} onEdit={openEdit} onDelete={handleDelete} />;
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100%', backgroundColor: 'var(--bg-hover)' }}>
      <div style={{ width: 220, background: 'var(--white)', borderRight: '1px solid var(--border-color)', padding: '12px 0', flexShrink: 0 }}>
        <div style={{ padding: '0 16px 12px', fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>服务中心</div>
        {tabs.map(t => (
          <div key={t.key} onClick={() => onNavigate(t.key)}
            style={{
              padding: '9px 16px', cursor: 'pointer', fontSize: 13,
              background: activeTab === t.key ? '#e8f3ff' : 'transparent',
              color: activeTab === t.key ? 'var(--primary-color)' : 'var(--text-secondary)',
              borderRight: activeTab === t.key ? '3px solid var(--primary-color)' : '3px solid transparent',
              fontWeight: activeTab === t.key ? 500 : 400, display: 'flex', alignItems: 'center', gap: 8,
            }}>
            <span>{t.icon}</span><span>{t.label}</span>
          </div>
        ))}
      </div>
      <div style={{ flex: 1, padding: 20, overflow: 'auto' }}>
        <div style={{ marginBottom: 16 }}>
          <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 600 }}>{titles[activeTab] || '服务中心'}</h2>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>服务中心 / {titles[activeTab]}</span>
        </div>
        {renderContent()}
      </div>
      <FormModal
        visible={showForm}
        title={editingId ? '编辑证明' : '新建证明'}
        fields={certFormFields}
        form={form}
        setForm={setForm}
        onClose={() => { setShowForm(false); setEditingId(null); setForm({}); }}
        onConfirm={handleSubmit}
      />
    </div>
  );
}

function CertTable({ certificates, onCreate, onEdit, onDelete }: {
  certificates: Certificate[];
  onCreate: () => void;
  onEdit: (c: Certificate) => void;
  onDelete: (c: Certificate) => void;
}) {
  return (
    <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border-color)' }}>
      <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span>
          <span style={{ fontSize: 14, fontWeight: 500 }}>证明列表</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>共 {certificates.length} 条记录</span>
        </span>
        <button onClick={onCreate} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>
          + 新建证明
        </button>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr style={{ background: 'var(--bg-subtle)' }}>
          <th style={th}>员工ID</th>
          <th style={th}>证明类型</th>
          <th style={th}>颁发机构</th>
          <th style={th}>状态</th>
          <th style={th}>年份</th>
          <th style={th}>申请日期</th>
          <th style={th}>批准日期</th>
          <th style={th}>申请原因</th>
          <th style={{ ...th, width: 120 }}>操作</th>
        </tr></thead>
        <tbody>
          {certificates.map(c => {
            const status = deriveStatus(c.name);
            const st = statusMap[status] || statusMap['已颁发'];
            return (
              <tr key={c.id}>
                <td style={{ ...td, fontWeight: 500 }}>{c.employeeId}</td>
                <td style={td}>{c.name}</td>
                <td style={td}>{c.org}</td>
                <td style={td}>
                  <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 4, fontSize: 11, color: st.color, background: st.bg }}>{st.label}</span>
                </td>
                <td style={td}>{c.year}</td>
                <td style={td}>{deriveApplyDate(c.year)}</td>
                <td style={td}>{deriveApproveDate(c.year)}</td>
                <td style={td}>{deriveReason(c.name)}</td>
                <td style={td}>
                  <button style={linkBtn} onClick={() => onEdit(c)}>编辑</button>
                  <button style={{ ...linkBtn, color: 'var(--danger)' }} onClick={() => onDelete(c)}>删除</button>
                </td>
              </tr>
            );
          })}
          {certificates.length === 0 && <tr><td colSpan={9} style={{ ...td, textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>暂无证明记录</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

function ServiceSettings() {
  return <ModuleSettings title="服务中心设置" description="管理证明模板、审批流程和自动盖章配置" moduleKey="service"
    fields={[
      { key: 'autoApproval', label: '自动审批', type: 'toggle', defaultValue: 'true' },
      { key: 'autoStamp', label: '自动盖章', type: 'toggle', defaultValue: 'false' },
      { key: 'maxDailyCertificates', label: '每日开具上限', type: 'number', defaultValue: '50' },
      { key: 'approvalRequired', label: '需要审批的证明类型', type: 'text', placeholder: '用逗号分隔，如：收入证明,离职证明' },
      { key: 'defaultValidDays', label: '默认有效天数', type: 'number', defaultValue: '90' },
      { key: 'templateEngine', label: '模板引擎', type: 'select', options: ['标准引擎', '高级引擎', '自定义'], defaultValue: '标准引擎' },
    ]} />;
}
