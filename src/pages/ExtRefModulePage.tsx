import { useState, useEffect, useCallback } from 'react';
import { referralRecordApi, type ReferralRecord } from '../api/client';
import ModuleSettings from '../components/ModuleSettings';
import FormModal, { type FormField } from '../components/shared/FormModal';

interface Props {
  currentPath: string;
  onNavigate: (path: string) => void;
}

const tabs = [
  { key: '/ext-ref/members', label: '人员管理', icon: '👥' },
  { key: '/ext-ref/referral', label: '推荐管理', icon: '📨' },
  { key: '/ext-ref/bonus', label: '奖金管理', icon: '💰' },
  { key: '/ext-ref/points', label: '积分管理', icon: '⭐' },
  { key: '/ext-ref/rules', label: '奖励规则', icon: '📏' },
  { key: '/ext-ref/settings', label: '设置', icon: '⚙️' },
];

const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12, borderBottom: '1px solid var(--border-color)' };
const td: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap', borderBottom: '1px solid var(--content-bg)' };

const titles: Record<string, string> = {
  '/ext-ref/members': '人员管理',
  '/ext-ref/referral': '推荐管理',
  '/ext-ref/bonus': '奖金管理',
  '/ext-ref/points': '积分管理',
  '/ext-ref/rules': '奖励规则',
  '/ext-ref/settings': '设置',
};

export default function ExtRefModulePage({ currentPath, onNavigate }: Props) {
  const [records, setRecords] = useState<ReferralRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});

  const refresh = useCallback(() => {
    setLoading(true);
    referralRecordApi.list().then(res => {
      setRecords(res.data); setLoading(false);
    }).catch(() => {
      setRecords([]); setLoading(false);
    });
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const openCreate = () => { setEditingId(null); setForm({}); setShowForm(true); };
  const openEdit = (r: ReferralRecord) => {
    setEditingId(r.id);
    setForm({
      referrerName: r.referrerName, candidateName: r.candidateName, position: r.position || '',
      referralDate: r.referralDate || '', interviewStatus: r.interviewStatus || '',
      offerStatus: r.offerStatus || '', bonusAmount: String(r.bonusAmount ?? ''), bonusStatus: r.bonusStatus || '', points: String(r.points ?? ''),
    });
    setShowForm(true);
  };

  const handleDelete = async (r: ReferralRecord) => {
    if (!window.confirm(`确定删除 ${r.referrerName} 推荐 ${r.candidateName} 的记录？`)) return;
    try { await referralRecordApi.delete(r.id); refresh(); } catch { alert('删除失败'); }
  };

  const handleSubmit = async () => {
    if (!form.referrerName || !form.candidateName) return;
    const data: Partial<ReferralRecord> = {
      referrerName: form.referrerName, candidateName: form.candidateName,
      position: form.position, referralDate: form.referralDate,
      interviewStatus: form.interviewStatus, offerStatus: form.offerStatus,
      bonusAmount: Number(form.bonusAmount) || 0, bonusStatus: form.bonusStatus, points: Number(form.points) || 0,
    };
    try {
      if (editingId) {
        await referralRecordApi.update(editingId, data);
      } else {
        await referralRecordApi.create(data);
      }
    } catch { alert(editingId ? '更新失败' : '创建失败'); return; }
    setShowForm(false); setForm({}); setEditingId(null); refresh();
  };

  const referralFields: FormField[] = [
    { key: 'referrerName', label: '推荐人', required: true },
    { key: 'candidateName', label: '候选人', required: true },
    { key: 'position', label: '职位' },
    { key: 'referralDate', label: '推荐日期', type: 'date' },
    { key: 'interviewStatus', label: '面试状态', type: 'select', options: ['待面试', '面试中', '已通过', '未通过'] },
    { key: 'offerStatus', label: 'Offer状态', type: 'select', options: ['待定', '已接受', '已拒绝'] },
    { key: 'bonusAmount', label: '奖金金额', type: 'number', placeholder: '0' },
    { key: 'bonusStatus', label: '奖金状态', type: 'select', options: ['待发放', '已发放'] },
    { key: 'points', label: '积分', type: 'number', placeholder: '0' },
  ];

  const activeTab = currentPath.startsWith('/ext-ref/') ? currentPath : '/ext-ref/members';

  const renderContent = () => {
    if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>加载中...</div>;
    switch (activeTab) {
      case '/ext-ref/members': return <MembersTab records={records} />;
      case '/ext-ref/referral': return <ReferralTab records={records} onEdit={openEdit} onDelete={handleDelete} onCreate={openCreate} />;
      case '/ext-ref/bonus': return <BonusTab records={records} />;
      case '/ext-ref/points': return <PointsTab records={records} />;
      case '/ext-ref/rules': return <ModuleSettings title="奖励规则" description="外部推荐奖励规则配置和审批流程设置" moduleKey="extref-rules"
        fields={[
          { key: 'bonusPerReferral', label: '每推荐奖励金额(元)', type: 'number', defaultValue: '500' },
          { key: 'bonusOnHire', label: '入职奖励(元)', type: 'number', defaultValue: '2000' },
          { key: 'bonusOnPassProbation', label: '转正奖励(元)', type: 'number', defaultValue: '3000' },
          { key: 'maxBonusPerYear', label: '年度奖金上限(元)', type: 'number', defaultValue: '50000' },
          { key: 'pointsPerReferral', label: '推荐积分', type: 'number', defaultValue: '100' },
        ]} />;
      case '/ext-ref/settings': return <ModuleSettings title="设置" description="外部推荐系统配置、通知模板和权限管理" moduleKey="extref"
        fields={[
          { key: 'openRegistration', label: '开放注册', type: 'toggle', defaultValue: 'true' },
          { key: 'requireApproval', label: '需要审核', type: 'toggle', defaultValue: 'true' },
          { key: 'autoNotify', label: '自动通知', type: 'toggle', defaultValue: 'true' },
          { key: 'recommendationLimit', label: '每人推荐上限', type: 'number', defaultValue: '10' },
        ]} />;
      default: return <MembersTab records={records} />;
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100%', backgroundColor: 'var(--bg-hover)' }}>
      <div style={{ width: 220, background: 'var(--white)', borderRight: '1px solid var(--border-color)', padding: '12px 0', flexShrink: 0, overflow: 'auto' }}>
        <div style={{ padding: '0 16px 12px', fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>外部推荐管理</div>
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
          <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 600 }}>{titles[activeTab] || '外部推荐管理'}</h2>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>外部推荐管理 / {titles[activeTab]}</span>
        </div>
        {renderContent()}
      </div>
      <FormModal
        visible={showForm}
        title={editingId ? '编辑推荐记录' : '新建推荐记录'}
        fields={referralFields}
        form={form}
        setForm={setForm}
        onClose={() => { setShowForm(false); setEditingId(null); setForm({}); }}
        onConfirm={handleSubmit}
      />
    </div>
  );
}

function MembersTab({ records }: { records: ReferralRecord[] }) {
  const uniqReferrers = [...new Set(records.map(r => r.referrerName))];
  if (records.length === 0) return <Empty />;
  const fmt = (n: number) => n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { label: '外部推荐人', value: String(uniqReferrers.length), color: 'var(--primary-color)' },
          { label: '总推荐数', value: String(records.length), color: 'var(--success)' },
          { label: '已发奖金', value: '¥' + fmt(records.filter(r => r.bonusStatus === '已发放').reduce((s, r) => s + r.bonusAmount, 0)), color: '#f7ba1e' },
          { label: '总积分', value: String(records.reduce((s, r) => s + r.points, 0)), color: 'var(--danger)' },
        ].map(s => (
          <div key={s.label} style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontSize: 22, fontWeight: 600, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>
      <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--content-bg)' }}>
          <span style={{ fontSize: 14, fontWeight: 500 }}>推荐人概览</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>共 {uniqReferrers.length} 人</span>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr style={{ background: 'var(--bg-subtle)' }}>
            <th style={th}>推荐人</th><th style={th}>推荐数</th><th style={th}>成功数</th><th style={th}>累计奖金</th><th style={th}>累计积分</th>
          </tr></thead>
          <tbody>
            {uniqReferrers.map(name => {
              const refs = records.filter(r => r.referrerName === name);
              const successCount = refs.filter(r => r.offerStatus === '已接受').length;
              const totalBonus = refs.reduce((s, r) => s + r.bonusAmount, 0);
              const totalPoints = refs.reduce((s, r) => s + r.points, 0);
              return (
                <tr key={name}>
                  <td style={{ ...td, fontWeight: 500 }}>{name}</td>
                  <td style={td}>{refs.length}</td>
                  <td style={{ ...td, color: 'var(--success)' }}>{successCount}</td>
                  <td style={td}>¥{fmt(totalBonus)}</td>
                  <td style={td}>{totalPoints}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ReferralTab({ records, onEdit, onDelete, onCreate }: { records: ReferralRecord[]; onEdit: (r: ReferralRecord) => void; onDelete: (r: ReferralRecord) => void; onCreate: () => void }) {
  if (records.length === 0) return <Empty onCreate={onCreate} />;
  const fmt = (n: number) => n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (
    <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
      <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--content-bg)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <span style={{ fontSize: 14, fontWeight: 500 }}>推荐记录</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>共 {records.length} 条</span>
        </div>
        <button onClick={onCreate} style={{ padding: '5px 14px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>+ 新建推荐</button>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr style={{ background: 'var(--bg-subtle)' }}>
          <th style={th}>推荐人</th><th style={th}>候选人</th><th style={th}>职位</th><th style={th}>推荐日期</th><th style={th}>面试状态</th><th style={th}>Offer状态</th><th style={th}>奖金</th><th style={th}>积分</th><th style={{ ...th, width: 100 }}>操作</th>
        </tr></thead>
        <tbody>
          {records.map(r => (
            <tr key={r.id}>
              <td style={{ ...td, fontWeight: 500 }}>{r.referrerName}</td>
              <td style={td}>{r.candidateName}</td>
              <td style={td}>{r.position}</td>
              <td style={td}>{r.referralDate}</td>
              <td style={td}><StatusBadge status={r.interviewStatus} /></td>
              <td style={td}><StatusBadge status={r.offerStatus} /></td>
              <td style={td}>{r.bonusAmount > 0 ? '¥' + fmt(r.bonusAmount) : '-'} <StatusBadge status={r.bonusStatus} /></td>
              <td style={td}>{r.points || '-'}</td>
              <td style={td}>
                <button style={linkBtn} onClick={() => onEdit(r)}>编辑</button>
                <button style={{ ...linkBtn, color: 'var(--danger)' }} onClick={() => onDelete(r)}>删除</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function BonusTab({ records }: { records: ReferralRecord[] }) {
  const uniqReferrers = [...new Set(records.map(r => r.referrerName))];
  if (records.length === 0) return <Empty />;
  const fmt = (n: number) => n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (
    <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
      <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--content-bg)' }}>
        <span style={{ fontSize: 14, fontWeight: 500 }}>奖金汇总</span>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr style={{ background: 'var(--bg-subtle)' }}>
          <th style={th}>推荐人</th><th style={th}>累计奖金</th><th style={th}>已发放</th><th style={th}>待发放</th>
        </tr></thead>
        <tbody>
          {uniqReferrers.map(name => {
            const refs = records.filter(r => r.referrerName === name);
            const total = refs.reduce((s, r) => s + r.bonusAmount, 0);
            const paid = refs.filter(r => r.bonusStatus === '已发放').reduce((s, r) => s + r.bonusAmount, 0);
            const pending = refs.filter(r => r.bonusStatus === '待发放').reduce((s, r) => s + r.bonusAmount, 0);
            return (
              <tr key={name}>
                <td style={{ ...td, fontWeight: 500 }}>{name}</td>
                <td style={{ ...td, color: 'var(--primary-color)', fontWeight: 500 }}>¥{fmt(total)}</td>
                <td style={{ ...td, color: 'var(--success)' }}>¥{fmt(paid)}</td>
                <td style={{ ...td, color: '#f7ba1e' }}>¥{fmt(pending)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function PointsTab({ records }: { records: ReferralRecord[] }) {
  const uniqReferrers = [...new Set(records.map(r => r.referrerName))];
  if (records.length === 0) return <Empty />;
  const sorted = uniqReferrers.map(name => ({ name, points: records.filter(r => r.referrerName === name).reduce((s, r) => s + r.points, 0) })).sort((a, b) => b.points - a.points);
  const maxPts = sorted[0]?.points || 1;
  return (
    <div style={{ background: 'var(--white)', borderRadius: 8, padding: 20, border: '1px solid var(--content-bg)' }}>
      <h4 style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 500 }}>积分排行榜</h4>
      {sorted.map((s, i) => (
        <div key={s.name} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10, fontSize: 12 }}>
          <span style={{ width: 24, color: 'var(--text-secondary)', fontWeight: 500 }}>#{i + 1}</span>
          <span style={{ width: 70, color: 'var(--text-secondary)' }}>{s.name}</span>
          <div style={{ flex: 1, height: 6, background: 'var(--content-bg)', borderRadius: 3, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${(s.points / maxPts * 100).toFixed(0)}%`, background: 'var(--primary-color)', borderRadius: 3 }} />
          </div>
          <span style={{ minWidth: 60, textAlign: 'right', color: 'var(--text-primary)', fontWeight: 500 }}>{s.points}分</span>
        </div>
      ))}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const color = status === '已通过' || status === '已接受' || status === '已发放' ? 'var(--success)' : status === '面试中' || status === '待定' || status === '待发放' ? '#f7ba1e' : status === '未通过' || status === '已拒绝' ? 'var(--danger)' : 'var(--text-muted)';
  const bg = status === '已通过' || status === '已接受' || status === '已发放' ? '#f0fff4' : status === '面试中' || status === '待定' || status === '待发放' ? '#fff7e6' : status === '未通过' || status === '已拒绝' ? '#fff2f0' : 'var(--content-bg)';
  return <span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 11, background: bg, color }}>{status}</span>;
}

const linkBtn: React.CSSProperties = { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: '2px 6px' };

function Empty({ onCreate }: { onCreate?: () => void }) {
  return (
    <div style={{ background: 'var(--white)', borderRadius: 8, padding: 40, textAlign: 'center', color: 'var(--text-muted)', border: '1px solid var(--content-bg)' }}>
      <div style={{ marginBottom: 12 }}>暂无数据</div>
      {onCreate && <button onClick={onCreate} style={{ padding: '5px 14px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>+ 新建推荐</button>}
    </div>
  );
}
