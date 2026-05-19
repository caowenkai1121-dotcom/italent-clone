import { useState, useEffect } from 'react';
import { referralRecordApi, type ReferralRecord } from '../api/client';
import ModuleSettings from '../components/ModuleSettings';
import FormModal, { type FormField } from '../components/shared/FormModal';

interface Props {
  currentPath: string;
  onNavigate: (path: string) => void;
}

const tabs = [
  { key: '/referral/workbench', label: '工作台', icon: '🏠' },
  { key: '/referral/bonus', label: '奖金管理', icon: '💰' },
  { key: '/referral/points', label: '积分管理', icon: '⭐' },
  { key: '/referral/records', label: '推荐记录', icon: '📋' },
  { key: '/referral/settings', label: '设置', icon: '⚙️' },
];

const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12, borderBottom: '1px solid var(--border-color)' };
const td: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap', borderBottom: '1px solid var(--content-bg)' };
const linkBtn: React.CSSProperties = { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: '2px 6px' };

const titles: Record<string, string> = {
  '/referral/workbench': '工作台',
  '/referral/bonus': '奖金管理',
  '/referral/points': '积分管理',
  '/referral/records': '推荐记录',
  '/referral/settings': '设置',
};

export default function ReferralModulePage({ currentPath, onNavigate }: Props) {
  const [records, setRecords] = useState<ReferralRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});

  const refresh = () => {
    setLoading(true);
    referralRecordApi.list().then(res => {
      setRecords(res.data); setLoading(false);
    }).catch(() => {
      setRecords([]); setLoading(false);
    });
  };

  useEffect(() => {
    let cancelled = false;
    referralRecordApi.list().then(res => {
      if (!cancelled) { setRecords(res.data); setLoading(false); }
    }).catch(() => {
      if (!cancelled) { setRecords([]); setLoading(false); }
    });
    return () => { cancelled = true; };
  }, []);

  const openCreate = () => { setEditingId(null); setForm({ createdAt: new Date().toISOString().slice(0, 10) }); setShowForm(true); };
  const openEdit = (r: ReferralRecord) => {
    setEditingId(r.id);
    setForm({ candidateName: r.candidateName, position: r.position, department: r.department || '', referrerName: r.referrerName, status: r.status || '', createdAt: r.referralDate ? r.referralDate.slice(0, 10) : '' });
    setShowForm(true);
  };
  const handleDelete = async (r: ReferralRecord) => {
    if (!window.confirm(`确定删除 ${r.candidateName} 的推荐记录？`)) return;
    try { await referralRecordApi.delete(r.id); refresh(); } catch { alert('删除失败'); }
  };
  const handleSubmit = async () => {
    if (!form.candidateName || !form.referrerName) return;
    const data = { candidateName: form.candidateName, position: form.position || '', department: form.department || '', referrerName: form.referrerName, referralDate: form.createdAt || '', interviewStatus: form.status || '', offerStatus: '', bonusAmount: 0, bonusStatus: '', points: 0, status: form.status || '' };
    try {
      if (editingId) { await referralRecordApi.update(editingId, data); }
      else { await referralRecordApi.create(data); }
    } catch { alert(editingId ? '更新失败' : '创建失败'); return; }
    setShowForm(false); setForm({}); setEditingId(null); refresh();
  };
  const closeForm = () => { setShowForm(false); setEditingId(null); setForm({}); };

  const activeTab = currentPath.startsWith('/referral/') ? currentPath : '/referral/workbench';

  const renderContent = () => {
    if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>加载中...</div>;
    switch (activeTab) {
      case '/referral/workbench': return <WorkbenchTab records={records} />;
      case '/referral/records': return <RecordsTab records={records} onCreate={openCreate} onEdit={openEdit} onDelete={handleDelete} showForm={showForm} editingId={editingId} form={form} setForm={setForm} onSubmit={handleSubmit} onCloseForm={closeForm} />;
      case '/referral/bonus': return <BonusTab records={records} />;
      case '/referral/points': return <PointsTab records={records} />;
      case '/referral/settings': return <ModuleSettings title="设置" description="奖励规则配置、审批流程设置和通知模板管理" moduleKey="referral"
        fields={[
          { key: 'bonusOnPassInterview', label: '通过面试奖金(元)', type: 'number', defaultValue: '500' },
          { key: 'bonusOnJoin', label: '入职奖金(元)', type: 'number', defaultValue: '2000' },
          { key: 'bonusOnPassProbation', label: '转正奖金(元)', type: 'number', defaultValue: '3000' },
          { key: 'requireApproval', label: '奖金需要审批', type: 'toggle', defaultValue: 'true' },
          { key: 'pointsPerReferral', label: '推荐积分', type: 'number', defaultValue: '100' },
          { key: 'maxActiveReferrals', label: '同时推荐上限', type: 'number', defaultValue: '10' },
        ]} />;
      default: return <WorkbenchTab records={records} />;
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100%', backgroundColor: 'var(--bg-hover)' }}>
      <div style={{ width: 220, background: 'var(--white)', borderRight: '1px solid var(--border-color)', padding: '12px 0', flexShrink: 0, overflow: 'auto' }}>
        <div style={{ padding: '0 16px 12px', fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>推荐运营中心</div>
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
          <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 600 }}>{titles[activeTab] || '推荐运营中心'}</h2>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>推荐运营中心 / {titles[activeTab]}</span>
        </div>
        {renderContent()}
      </div>
    </div>
  );
}

function WorkbenchTab({ records }: { records: ReferralRecord[] }) {
  if (records.length === 0) return <div style={{ background: 'var(--white)', borderRadius: 8, padding: 40, textAlign: 'center', color: 'var(--text-muted)', border: '1px solid var(--content-bg)' }}>暂无推荐数据</div>;

  const totalReferrals = records.length;
  const totalBonus = records.reduce((s, r) => s + r.bonusAmount, 0);
  const totalPoints = records.reduce((s, r) => s + r.points, 0);
  const activeCount = records.filter(r => r.interviewStatus !== '未通过' && r.offerStatus !== '已拒绝').length;

  const recentRecords = [...records].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);
  const bonusRecords = records.filter(r => r.bonusAmount > 0).slice(0, 5);

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { label: '推荐总数', value: String(totalReferrals), color: 'var(--primary-color)' },
          { label: '奖金总额', value: '¥' + totalBonus.toLocaleString(), color: 'var(--success)' },
          { label: '积分总数', value: totalPoints.toLocaleString(), color: '#f7ba1e' },
          { label: '进行中', value: String(activeCount), color: 'var(--danger)' },
        ].map(s => (
          <div key={s.label} style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontSize: 22, fontWeight: 600, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
        <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--content-bg)' }}>
            <span style={{ fontSize: 14, fontWeight: 500 }}>最近推荐</span>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr style={{ background: 'var(--bg-subtle)' }}>
              <th style={th}>推荐人</th><th style={th}>候选人</th><th style={th}>职位</th><th style={th}>面试状态</th>
            </tr></thead>
            <tbody>
              {recentRecords.map(r => (
                <tr key={r.id}>
                  <td style={{ ...td, fontWeight: 500 }}>{r.referrerName}</td>
                  <td style={td}>{r.candidateName}</td>
                  <td style={td}>{r.position}</td>
                  <td style={td}>{r.interviewStatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--content-bg)' }}>
            <span style={{ fontSize: 14, fontWeight: 500 }}>奖金状态</span>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr style={{ background: 'var(--bg-subtle)' }}>
              <th style={th}>推荐人</th><th style={th}>候选人</th><th style={th}>奖金额</th><th style={th}>奖金状态</th>
            </tr></thead>
            <tbody>
              {bonusRecords.map(r => (
                <tr key={r.id}>
                  <td style={{ ...td, fontWeight: 500 }}>{r.referrerName}</td>
                  <td style={td}>{r.candidateName}</td>
                  <td style={td}>¥{r.bonusAmount.toLocaleString()}</td>
                  <td style={td}>{r.bonusStatus}</td>
                </tr>
              ))}
              {bonusRecords.length === 0 && (
                <tr><td colSpan={4} style={{ ...td, textAlign: 'center', color: 'var(--text-muted)' }}>暂无奖金记录</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const recFields: FormField[] = [
  { key: 'candidateName', label: '候选人', required: true },
  { key: 'position', label: '职位' },
  { key: 'department', label: '部门' },
  { key: 'referrerName', label: '推荐人', required: true },
  { key: 'status', label: '状态', type: 'select', options: ['待面试', '面试中', '已通过', '未通过', '已入职', '已拒绝'] },
  { key: 'createdAt', label: '推荐日期', type: 'date' },
];

function RecordsTab({ records, onCreate, onEdit, onDelete, showForm, editingId, form, setForm, onSubmit, onCloseForm }: {
  records: ReferralRecord[];
  onCreate: () => void;
  onEdit: (r: ReferralRecord) => void;
  onDelete: (r: ReferralRecord) => void;
  showForm: boolean;
  editingId: number | null;
  form: Record<string, string>;
  setForm: (f: Record<string, string>) => void;
  onSubmit: () => void;
  onCloseForm: () => void;
}) {
  return (
    <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
      <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--content-bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>
          <span style={{ fontSize: 14, fontWeight: 500 }}>推荐记录</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>共 {records.length} 条</span>
        </span>
        <button onClick={onCreate} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>+ 新建推荐</button>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr style={{ background: 'var(--bg-subtle)' }}>
          <th style={th}>推荐人</th>
          <th style={th}>候选人</th>
          <th style={th}>职位</th>
          <th style={th}>部门</th>
          <th style={th}>推荐日期</th>
          <th style={th}>面试状态</th>
          <th style={th}>状态</th>
          <th style={th}>操作</th>
        </tr></thead>
        <tbody>
          {records.map(r => (
            <tr key={r.id}>
              <td style={{ ...td, fontWeight: 500 }}>{r.referrerName}</td>
              <td style={td}>{r.candidateName}</td>
              <td style={td}>{r.position}</td>
              <td style={td}>{r.department || '-'}</td>
              <td style={td}>{r.referralDate || '-'}</td>
              <td style={td}>{r.interviewStatus || '-'}</td>
              <td style={td}>{r.status || '-'}</td>
              <td style={td}>
                <button style={linkBtn} onClick={() => onEdit(r)}>编辑</button>
                <button style={{ ...linkBtn, color: 'var(--danger)' }} onClick={() => onDelete(r)}>删除</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {records.length === 0 && <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>暂无推荐记录</div>}
      <FormModal
        visible={showForm}
        title={editingId ? '编辑推荐记录' : '新建推荐记录'}
        fields={recFields}
        form={form}
        setForm={setForm}
        onClose={onCloseForm}
        onConfirm={onSubmit}
      />
    </div>
  );
}

function BonusTab({ records }: { records: ReferralRecord[] }) {
  if (records.length === 0) return <div style={{ background: 'var(--white)', borderRadius: 8, padding: 40, textAlign: 'center', color: 'var(--text-muted)', border: '1px solid var(--content-bg)' }}>暂无奖金数据</div>;

  const agg: Record<string, { totalBonus: number; count: number }> = {};
  records.forEach(r => {
    if (!agg[r.referrerName]) agg[r.referrerName] = { totalBonus: 0, count: 0 };
    agg[r.referrerName].totalBonus += r.bonusAmount;
    agg[r.referrerName].count += 1;
  });

  const entries = Object.entries(agg).sort((a, b) => b[1].totalBonus - a[1].totalBonus);
  const totalBonus = records.reduce((s, r) => s + r.bonusAmount, 0);

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { label: '奖金总额', value: '¥' + totalBonus.toLocaleString(), color: 'var(--primary-color)' },
          { label: '推荐人数', value: String(entries.length), color: 'var(--success)' },
          { label: '人均奖金', value: '¥' + (entries.length > 0 ? (totalBonus / entries.length).toLocaleString(undefined, { maximumFractionDigits: 0 }) : '0'), color: '#f7ba1e' },
        ].map(s => (
          <div key={s.label} style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontSize: 22, fontWeight: 600, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>
      <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--content-bg)' }}>
          <span style={{ fontSize: 14, fontWeight: 500 }}>推荐人奖金汇总</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>共 {entries.length} 人</span>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr style={{ background: 'var(--bg-subtle)' }}>
            <th style={th}>排名</th>
            <th style={th}>推荐人</th>
            <th style={th}>推荐次数</th>
            <th style={th}>奖金总额</th>
          </tr></thead>
          <tbody>
            {entries.map(([name, data], idx) => (
              <tr key={name}>
                <td style={td}>{idx + 1}</td>
                <td style={{ ...td, fontWeight: 500 }}>{name}</td>
                <td style={td}>{data.count}</td>
                <td style={{ ...td, color: 'var(--success)', fontWeight: 500 }}>¥{data.totalBonus.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PointsTab({ records }: { records: ReferralRecord[] }) {
  if (records.length === 0) return <div style={{ background: 'var(--white)', borderRadius: 8, padding: 40, textAlign: 'center', color: 'var(--text-muted)', border: '1px solid var(--content-bg)' }}>暂无积分数据</div>;

  const agg: Record<string, { totalPoints: number; count: number }> = {};
  records.forEach(r => {
    if (!agg[r.referrerName]) agg[r.referrerName] = { totalPoints: 0, count: 0 };
    agg[r.referrerName].totalPoints += r.points;
    agg[r.referrerName].count += 1;
  });

  const entries = Object.entries(agg).sort((a, b) => b[1].totalPoints - a[1].totalPoints);
  const totalPoints = records.reduce((s, r) => s + r.points, 0);

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { label: '积分总数', value: totalPoints.toLocaleString(), color: 'var(--primary-color)' },
          { label: '推荐人数', value: String(entries.length), color: 'var(--success)' },
          { label: '人均积分', value: (entries.length > 0 ? (totalPoints / entries.length).toFixed(0) : '0'), color: '#f7ba1e' },
        ].map(s => (
          <div key={s.label} style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontSize: 22, fontWeight: 600, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>
      <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--content-bg)' }}>
          <span style={{ fontSize: 14, fontWeight: 500 }}>积分排行榜</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>共 {entries.length} 人</span>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr style={{ background: 'var(--bg-subtle)' }}>
            <th style={th}>排名</th>
            <th style={th}>推荐人</th>
            <th style={th}>推荐次数</th>
            <th style={th}>积分</th>
          </tr></thead>
          <tbody>
            {entries.map(([name, data], idx) => (
              <tr key={name}>
                <td style={td}>{idx + 1}</td>
                <td style={{ ...td, fontWeight: 500 }}>{name}</td>
                <td style={td}>{data.count}</td>
                <td style={{ ...td, color: '#f7ba1e', fontWeight: 500 }}>{data.totalPoints.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
