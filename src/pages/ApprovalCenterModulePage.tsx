import { useState, useEffect, useCallback } from 'react';
import { approvalApi, type ApprovalItem } from '../api/client';
import ModuleSettings from '../components/ModuleSettings';
import FormModal from '../components/shared/FormModal';

interface Props {
  currentPath: string;
  onNavigate: (path: string) => void;
}

const tabs = [
  { key: '/approval-center/monitor', label: '流程监控', icon: '📊', group: '审批中心' },
  { key: '/approval-admin/flow', label: '流程管理', icon: '📋', group: '审批管理' },
  { key: '/approval-admin/delegate', label: '管理员委托', icon: '👤', group: '审批管理' },
];

const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12, borderBottom: '1px solid var(--border-color)' };
const td: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap', borderBottom: '1px solid var(--content-bg)' };

const titles: Record<string, string> = {
  '/approval-center/monitor': '流程监控',
  '/approval-admin/flow': '流程管理',
  '/approval-admin/delegate': '管理员委托',
};

export default function ApprovalCenterModulePage({ currentPath, onNavigate }: Props) {
  const [items, setItems] = useState<ApprovalItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);

  const loadItems = useCallback(() => {
    setLoading(true);
    approvalApi.items().then(res => {
      setItems(res.data || []); setLoading(false);
    }).catch(() => {
      setItems([]); setLoading(false);
    });
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const activeTab = (currentPath.startsWith('/approval-center/') || currentPath.startsWith('/approval-admin/')) ? currentPath : '/approval-center/monitor';

  const renderContent = () => {
    if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>加载中...</div>;
    switch (activeTab) {
      case '/approval-center/monitor': return <MonitorTab items={items} onRefresh={loadItems} />;
      case '/approval-admin/flow': return <FlowTab items={items} />;
      case '/approval-admin/delegate': return <ModuleSettings title="管理员委托" description="审批委托设置、代理人管理和自动委托规则" moduleKey="approval-delegate"
        fields={[
          { key: 'enableAutoDelegate', label: '启用自动委托', type: 'toggle', defaultValue: 'true' },
          { key: 'autoDelegateOnLeave', label: '请假时自动委托', type: 'toggle', defaultValue: 'true' },
          { key: 'delegateTimeoutDays', label: '委托超时天数', type: 'number', defaultValue: '7' },
          { key: 'remindDelegate', label: '委托到期提醒', type: 'toggle', defaultValue: 'true' },
        ]} />;
      default: return <MonitorTab items={items} onRefresh={loadItems} />;
    }
  };

  const moduleTitle = activeTab.startsWith('/approval-center/') ? '审批中心' : '审批管理';

  return (
    <div style={{ display: 'flex', minHeight: '100%', backgroundColor: 'var(--bg-hover)' }}>

      {error && <div className="error-banner">{error}</div>}      <div style={{ width: 220, background: 'var(--white)', borderRight: '1px solid var(--border-color)', padding: '12px 0', flexShrink: 0, overflow: 'auto' }}>
        {['审批中心', '审批管理'].map(group => (
          <div key={group}>
            <div style={{ padding: '8px 16px 4px', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)' }}>{group}</div>
            {tabs.filter(t => t.group === group).map(t => (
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
        ))}
      </div>
      <div style={{ flex: 1, padding: 20, overflow: 'auto' }}>
        <div style={{ marginBottom: 16 }}>
          <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 600 }}>{titles[activeTab] || moduleTitle}</h2>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{moduleTitle} / {titles[activeTab]}</span>
        </div>
        {renderContent()}
      </div>
    </div>
  );
}

function MonitorTab({ items, onRefresh }: { items: ApprovalItem[]; onRefresh: () => void }) {
  const [modalItem, setModalItem] = useState<ApprovalItem | null>(null);
  const [opinion, setOpinion] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);

  if (items.length === 0) return <Empty />;
  const pending = items.filter(i => i.status === '审批中').length;
  const done = items.filter(i => i.status === '已通过' || i.status === '已驳回').length;

  const handleApprove = async () => {
    if (!modalItem) return;
    setSubmitting(true);
    try {
      await approvalApi.updateItem(modalItem.id, { status: '已通过' });
      if (opinion.trim()) {
        await approvalApi.createOpinion({ text: opinion.trim(), category: 'approve' });
      }
      setModalItem(null); setOpinion(''); onRefresh();
    } catch { setError('操作失败'); }
    finally { setSubmitting(false); }
  };

  const handleReject = async () => {
    if (!modalItem) return;
    if (!opinion.trim()) { setError('驳回时必须填写审批意见'); return; }
    setSubmitting(true);
    try {
      await approvalApi.updateItem(modalItem.id, { status: '已驳回' });
      await approvalApi.createOpinion({ text: opinion.trim(), category: 'reject' });
      setModalItem(null); setOpinion(''); onRefresh();
    } catch { setError('操作失败'); }
    finally { setSubmitting(false); }
  };

  return (
    <div>
      {error && <div className="error-banner">{error}</div>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { label: '总流程数', value: String(items.length), color: 'var(--primary-color)' },
          { label: '审批中', value: String(pending), color: '#f7ba1e' },
          { label: '已完成', value: String(done), color: 'var(--success)' },
          { label: '超时流程', value: '0', color: 'var(--danger)' },
        ].map(s => (
          <div key={s.label} style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontSize: 22, fontWeight: 600, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>
      <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--content-bg)' }}>
          <span style={{ fontSize: 14, fontWeight: 500 }}>流程监控</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>共 {items.length} 条</span>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr style={{ background: 'var(--bg-subtle)' }}>
            <th style={th}>申请标题</th><th style={th}>申请人</th><th style={th}>类型</th><th style={th}>当前节点</th><th style={th}>状态</th><th style={{ ...th, width: 80 }}>操作</th>
          </tr></thead>
          <tbody>
            {items.map(i => (
              <tr key={i.id}>
                <td style={{ ...td, fontWeight: 500 }}>{i.title}</td>
                <td style={td}>{i.applicant || '-'}</td>
                <td style={td}>{i.type || '-'}</td>
                <td style={td}>{i.currentNode || '-'}</td>
                <td style={td}><StatusBadge status={i.status} /></td>
                <td style={td}>
                  {i.status === '审批中' && (
                    <button style={{ padding: '2px 10px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}
                      onClick={() => { setModalItem(i); setOpinion(''); }}>
                      审批
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalItem && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => { if (!submitting) { setModalItem(null); setOpinion(''); } }}>
          <div style={{ background: 'var(--white)', borderRadius: 8, padding: 24, width: 420, maxWidth: '90vw' }} onClick={e => e.stopPropagation()}>
            <h3 style={{ margin: '0 0 16px', fontSize: 16, fontWeight: 600 }}>审批 - {modalItem.title}</h3>
            <div style={{ marginBottom: 8, fontSize: 12, color: 'var(--text-muted)' }}>
              <span>申请人：{modalItem.applicant || '-'}</span>
              <span style={{ marginLeft: 16 }}>类型：{modalItem.type || '-'}</span>
            </div>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>审批意见</div>
              <textarea value={opinion} onChange={e => setOpinion(e.target.value)} placeholder="请输入审批意见（可选）"
                style={{ width: '100%', height: 80, border: '1px solid var(--border-color)', borderRadius: 4, padding: '8px 12px', fontSize: 13, resize: 'vertical', boxSizing: 'border-box' }} />
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button disabled={submitting} onClick={() => { setModalItem(null); setOpinion(''); }}
                style={{ padding: '6px 20px', background: 'var(--content-bg)', color: 'var(--text-secondary)', border: 'none', borderRadius: 4, cursor: submitting ? 'default' : 'pointer', fontSize: 13 }}>
                取消
              </button>
              <button disabled={submitting} onClick={handleReject}
                style={{ padding: '6px 20px', background: submitting ? '#fbb4b4' : 'var(--danger)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: submitting ? 'default' : 'pointer', fontSize: 13 }}>
                驳回
              </button>
              <button disabled={submitting} onClick={handleApprove}
                style={{ padding: '6px 20px', background: submitting ? '#93c5fd' : 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: submitting ? 'default' : 'pointer', fontSize: 13 }}>
                通过
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function FlowTab({ items }: { items: ApprovalItem[] }) {
  const [showCreate, setShowCreate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Record<string, string>>({ type: '通用', urgency: '普通' });

  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);  const types = [...new Set(items.map(i => i.type || '通用'))];

  const openCreate = () => {
    setForm({ type: '通用', urgency: '普通' });
    setShowCreate(true);
  };

  const handleCreate = async () => {
    setSaving(true);
    try {
      await approvalApi.createItem({
        type: form.type || '通用',
        title: form.title || '',
        applicant: 'admin',
        status: '审批中',
        urgency: form.urgency || '普通',
        time: new Date().toISOString().slice(0, 16),
      } as any);
      setShowCreate(false);
      window.location.reload();
    } catch { setError('创建失败'); }
    setSaving(false);
  };
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
      {types.map(type => {
        const count = items.filter(i => (i.type || '通用') === type).length;
        return (
          <div key={type} style={{ background: 'var(--white)', borderRadius: 8, padding: 20, border: '1px solid var(--content-bg)', cursor: 'pointer' }}>
            <h4 style={{ margin: '0 0 8px', fontSize: 14, fontWeight: 500 }}>{type}</h4>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{count} 个流程实例</div>
          </div>
        );
      })}
      <div onClick={openCreate} style={{ background: 'var(--white)', borderRadius: 8, padding: 20, border: '1px dashed var(--border-color)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ fontSize: 13, color: 'var(--primary-color)' }}>+ 创建新流程</span>
      </div>
      {showCreate && (
        <FormModal
          visible={showCreate}
          title="创建新流程"
          fields={[
            { key: 'type', label: '流程类型', type: 'select', options: ['通用', '请假', '出差', '报销', '加班', '离职', '入职', '调岗', '转正', '合同'], required: true },
            { key: 'title', label: '流程标题', required: true },
            { key: 'urgency', label: '紧急程度', type: 'select', options: ['普通', '紧急', '非常紧急'] },
          ]}
          form={form}
          setForm={setForm}
          onConfirm={handleCreate}
          onClose={() => setShowCreate(false)}
          confirmText={saving ? '创建中...' : '创建'}
        />
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const color = status === '已通过' ? 'var(--success)' : status === '审批中' ? '#f7ba1e' : status === '已驳回' ? 'var(--danger)' : 'var(--text-muted)';
  const bg = status === '已通过' ? '#f0fff4' : status === '审批中' ? '#fff7e6' : status === '已驳回' ? '#fff2f0' : 'var(--content-bg)';
  return <span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 11, background: bg, color }}>{status}</span>;
}

function Empty() {
  return <div style={{ background: 'var(--white)', borderRadius: 8, padding: 40, textAlign: 'center', color: 'var(--text-muted)', border: '1px solid var(--content-bg)' }}>暂无数据</div>;
}

