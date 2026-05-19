import { useState, useEffect, useCallback } from 'react';
import { ambassadorApi, type Ambassador } from '../api/client';
import ModuleSettings from '../components/ModuleSettings';
import FormModal, { type FormField } from '../components/shared/FormModal';

interface Props {
  currentPath: string;
  onNavigate: (path: string) => void;
}

const tabs = [
  { key: '/ambassador/workbench', label: '校园大使工作台', icon: '🏠' },
  { key: '/ambassador/members', label: '人员管理', icon: '👥' },
  { key: '/ambassador/referral', label: '推荐管理', icon: '📨' },
  { key: '/ambassador/bonus', label: '奖金管理', icon: '💰' },
  { key: '/ambassador/points', label: '积分管理', icon: '⭐' },
  { key: '/ambassador/rules', label: '奖励规则管理', icon: '📏' },
  { key: '/ambassador/settings', label: '设置', icon: '⚙️' },
];

const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12, borderBottom: '1px solid var(--border-color)' };
const td: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap', borderBottom: '1px solid var(--content-bg)' };
const linkBtn: React.CSSProperties = { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: '2px 6px' };

const titles: Record<string, string> = {
  '/ambassador/workbench': '校园大使工作台',
  '/ambassador/members': '人员管理',
  '/ambassador/referral': '推荐管理',
  '/ambassador/bonus': '奖金管理',
  '/ambassador/points': '积分管理',
  '/ambassador/rules': '奖励规则管理',
  '/ambassador/settings': '设置',
};

const statusBadge = (status: string) => {
  const bg = status === '活跃' ? '#f0fff4' : status === '待审核' ? '#fff7e6' : 'var(--content-bg)';
  const c = status === '活跃' ? 'var(--success)' : status === '待审核' ? '#f7ba1e' : 'var(--text-muted)';
  return <span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 11, background: bg, color: c }}>{status}</span>;
};

export default function AmbassadorModulePage({ currentPath, onNavigate }: Props) {
  const [ambassadors, setAmbassadors] = useState<Ambassador[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});

  const fetchAmbassadors = useCallback(() => {
    setLoading(true);
    ambassadorApi.list().then(res => {
      setAmbassadors(res.data); setLoading(false);
    }).catch(() => {
      setAmbassadors([]); setLoading(false);
    });
  }, []);

  useEffect(() => { fetchAmbassadors(); }, [fetchAmbassadors]);

  const activeTab = currentPath.startsWith('/ambassador/') ? currentPath : '/ambassador/workbench';

  const openCreate = () => { setEditingId(null); setForm({}); setShowForm(true); };
  const openEdit = (a: Ambassador) => {
    setEditingId(a.id);
    setForm({ name: a.name, school: a.school, grade: a.grade, major: a.major, phone: a.phone, status: a.status });
    setShowForm(true);
  };

  const handleDelete = async (a: Ambassador) => {
    if (!window.confirm(`确定删除大使 ${a.name}？`)) return;
    try { await ambassadorApi.delete(a.id); fetchAmbassadors(); } catch { alert('删除失败'); }
  };

  const handleSubmit = async () => {
    if (!form.name || !form.school) return;
    const data = { name: form.name, school: form.school, grade: form.grade, major: form.major, phone: form.phone, status: form.status };
    try {
      if (editingId) {
        await ambassadorApi.update(editingId, data);
      } else {
        await ambassadorApi.create(data);
      }
    } catch { alert(editingId ? '更新失败' : '创建失败'); return; }
    setShowForm(false); setForm({}); setEditingId(null); fetchAmbassadors();
  };

  const ambassadorFields: FormField[] = [
    { key: 'name', label: '姓名', required: true },
    { key: 'school', label: '学校', required: true },
    { key: 'grade', label: '年级' },
    { key: 'major', label: '专业' },
    { key: 'phone', label: '电话' },
    { key: 'status', label: '状态', type: 'select', options: ['活跃', '待审核', '已退出'] },
  ];

  const renderContent = () => {
    if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>加载中...</div>;
    switch (activeTab) {
      case '/ambassador/workbench': return <WorkbenchTab ambassadors={ambassadors} />;
      case '/ambassador/members': return <MembersTab ambassadors={ambassadors} onCreate={openCreate} onEdit={openEdit} onDelete={handleDelete} />;
      case '/ambassador/referral': return <ReferralTab ambassadors={ambassadors} />;
      case '/ambassador/bonus': return <BonusTab ambassadors={ambassadors} />;
      case '/ambassador/points': return <PointsTab ambassadors={ambassadors} />;
      case '/ambassador/rules': return <ModuleSettings title="奖励规则管理" description="奖励规则、积分规则和奖金计算规则配置" moduleKey="ambassador-rules"
        fields={[
          { key: 'bonusPerReferral', label: '每推荐奖金(元)', type: 'number', defaultValue: '300' },
          { key: 'bonusOnHire', label: '入职奖金(元)', type: 'number', defaultValue: '1500' },
          { key: 'pointsPerReferral', label: '推荐积分', type: 'number', defaultValue: '80' },
          { key: 'pointsPerHire', label: '入职积分', type: 'number', defaultValue: '200' },
          { key: 'minReferralsForBonus', label: '最低推荐数(触发奖金)', type: 'number', defaultValue: '3' },
        ]} />;
      case '/ambassador/settings': return <ModuleSettings title="设置" description="校园大使招募设置、通知配置和权限管理" moduleKey="ambassador"
        fields={[
          { key: 'openRecruitment', label: '开放招募', type: 'toggle', defaultValue: 'true' },
          { key: 'requireApproval', label: '需要审核', type: 'toggle', defaultValue: 'true' },
          { key: 'maxAmbassadors', label: '大使人数上限', type: 'number', defaultValue: '50' },
          { key: 'campaignRegions', label: '招募区域', type: 'textarea', placeholder: '每行一个地区', defaultValue: '华北\n华东\n华南\n华中\n西南\n西北' },
        ]} />;
      default: return <WorkbenchTab ambassadors={ambassadors} />;
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100%', backgroundColor: 'var(--bg-hover)' }}>
      <div style={{ width: 220, background: 'var(--white)', borderRight: '1px solid var(--border-color)', padding: '12px 0', flexShrink: 0, overflow: 'auto' }}>
        <div style={{ padding: '0 16px 12px', fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>校园大使管理</div>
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
          <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 600 }}>{titles[activeTab] || '校园大使管理'}</h2>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>校园大使管理 / {titles[activeTab]}</span>
        </div>
        {renderContent()}
      </div>
      <FormModal
        visible={showForm}
        title={editingId ? '编辑大使' : '新建大使'}
        fields={ambassadorFields}
        form={form}
        setForm={setForm}
        onClose={() => { setShowForm(false); setEditingId(null); setForm({}); }}
        onConfirm={handleSubmit}
      />
    </div>
  );
}

function WorkbenchTab({ ambassadors }: { ambassadors: Ambassador[] }) {
  if (ambassadors.length === 0) return <div style={{ background: 'var(--white)', borderRadius: 8, padding: 40, textAlign: 'center', color: 'var(--text-muted)', border: '1px solid var(--content-bg)' }}>暂无校园大使数据</div>;

  const activeCount = ambassadors.filter(a => a.status === '活跃').length;
  const totalReferrals = ambassadors.reduce((s, a) => s + a.referralCount, 0);
  const totalBonus = ambassadors.reduce((s, a) => s + a.totalBonus, 0);
  const fmt = (n: number) => n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { label: '大使总数', value: String(ambassadors.length), color: 'var(--primary-color)' },
          { label: '活跃大使', value: String(activeCount), color: 'var(--success)' },
          { label: '总推荐数', value: totalReferrals.toLocaleString(), color: '#f7ba1e' },
          { label: '累计奖金', value: '¥' + fmt(totalBonus), color: 'var(--danger)' },
        ].map(s => (
          <div key={s.label} style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontSize: 22, fontWeight: 600, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>
      <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--content-bg)' }}>
          <span style={{ fontSize: 14, fontWeight: 500 }}>最近大使</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>共 {ambassadors.length} 人</span>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr style={{ background: 'var(--bg-subtle)' }}>
            <th style={th}>姓名</th><th style={th}>学校</th><th style={th}>年级</th><th style={th}>状态</th><th style={th}>推荐数</th><th style={th}>积分</th><th style={th}>累计奖金</th><th style={th}>加入日期</th>
          </tr></thead>
          <tbody>
            {ambassadors.slice(0, 10).map(a => (
              <tr key={a.id}>
                <td style={{ ...td, fontWeight: 500 }}>{a.name}</td>
                <td style={td}>{a.school}</td>
                <td style={td}>{a.grade}</td>
                <td style={td}>{statusBadge(a.status)}</td>
                <td style={td}>{a.referralCount}</td>
                <td style={td}>{a.points}</td>
                <td style={td}>¥{a.totalBonus.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                <td style={td}>{a.joinDate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function MembersTab({ ambassadors, onCreate, onEdit, onDelete }: { ambassadors: Ambassador[]; onCreate: () => void; onEdit: (a: Ambassador) => void; onDelete: (a: Ambassador) => void }) {
  if (ambassadors.length === 0) return <div style={{ background: 'var(--white)', borderRadius: 8, padding: 40, textAlign: 'center', color: 'var(--text-muted)', border: '1px solid var(--content-bg)' }}>暂无人员数据</div>;

  return (
    <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
      <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--content-bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span style={{ fontSize: 14, fontWeight: 500 }}>人员列表</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>共 {ambassadors.length} 人</span>
        </div>
        <button onClick={onCreate} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>
          + 新建大使
        </button>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr style={{ background: 'var(--bg-subtle)' }}>
          <th style={th}>姓名</th><th style={th}>学校</th><th style={th}>年级</th><th style={th}>专业</th><th style={th}>电话</th><th style={th}>状态</th><th style={th}>推荐数</th><th style={th}>积分</th><th style={th}>累计奖金</th><th style={th}>加入日期</th><th style={th}>操作</th>
        </tr></thead>
        <tbody>
          {ambassadors.map(a => (
            <tr key={a.id}>
              <td style={{ ...td, fontWeight: 500 }}>{a.name}</td>
              <td style={td}>{a.school}</td>
              <td style={td}>{a.grade}</td>
              <td style={td}>{a.major}</td>
              <td style={td}>{a.phone}</td>
              <td style={td}>{statusBadge(a.status)}</td>
              <td style={td}>{a.referralCount}</td>
              <td style={td}>{a.points}</td>
              <td style={td}>¥{a.totalBonus.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              <td style={td}>{a.joinDate}</td>
              <td style={td}>
                <button style={linkBtn} onClick={() => onEdit(a)}>编辑</button>
                <button style={{ ...linkBtn, color: 'var(--danger)' }} onClick={() => onDelete(a)}>删除</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ReferralTab({ ambassadors }: { ambassadors: Ambassador[] }) {
  if (ambassadors.length === 0) return <div style={{ background: 'var(--white)', borderRadius: 8, padding: 40, textAlign: 'center', color: 'var(--text-muted)', border: '1px solid var(--content-bg)' }}>暂无推荐数据</div>;

  const sorted = [...ambassadors].sort((a, b) => b.referralCount - a.referralCount);

  return (
    <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
      <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--content-bg)' }}>
        <span style={{ fontSize: 14, fontWeight: 500 }}>推荐排名</span>
        <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>按推荐数降序</span>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr style={{ background: 'var(--bg-subtle)' }}>
          <th style={th}>排名</th><th style={th}>姓名</th><th style={th}>学校</th><th style={th}>年级</th><th style={th}>状态</th><th style={th}>推荐数</th><th style={th}>加入日期</th>
        </tr></thead>
        <tbody>
          {sorted.map((a, i) => (
            <tr key={a.id}>
              <td style={{ ...td, fontWeight: 500, color: i < 3 ? 'var(--danger)' : 'var(--text-secondary)' }}>{i + 1}</td>
              <td style={{ ...td, fontWeight: 500 }}>{a.name}</td>
              <td style={td}>{a.school}</td>
              <td style={td}>{a.grade}</td>
              <td style={td}>{statusBadge(a.status)}</td>
              <td style={{ ...td, fontWeight: 500, color: 'var(--primary-color)' }}>{a.referralCount}</td>
              <td style={td}>{a.joinDate}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function BonusTab({ ambassadors }: { ambassadors: Ambassador[] }) {
  if (ambassadors.length === 0) return <div style={{ background: 'var(--white)', borderRadius: 8, padding: 40, textAlign: 'center', color: 'var(--text-muted)', border: '1px solid var(--content-bg)' }}>暂无奖金数据</div>;

  const totalBonus = ambassadors.reduce((s, a) => s + a.totalBonus, 0);
  const fmt = (n: number) => n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { label: '累计奖金总额', value: '¥' + fmt(totalBonus), color: 'var(--primary-color)' },
          { label: '人均奖金', value: '¥' + fmt(totalBonus / ambassadors.length), color: 'var(--success)' },
          { label: '最高奖金', value: '¥' + fmt(Math.max(...ambassadors.map(a => a.totalBonus))), color: '#f7ba1e' },
          { label: '获奖人数', value: String(ambassadors.filter(a => a.totalBonus > 0).length), color: 'var(--danger)' },
        ].map(s => (
          <div key={s.label} style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontSize: 22, fontWeight: 600, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>
      <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--content-bg)' }}>
          <span style={{ fontSize: 14, fontWeight: 500 }}>奖金明细</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>共 {ambassadors.length} 人</span>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr style={{ background: 'var(--bg-subtle)' }}>
            <th style={th}>姓名</th><th style={th}>学校</th><th style={th}>状态</th><th style={th}>推荐数</th><th style={th}>积分</th><th style={th}>累计奖金</th><th style={th}>加入日期</th>
          </tr></thead>
          <tbody>
            {ambassadors.map(a => (
              <tr key={a.id}>
                <td style={{ ...td, fontWeight: 500 }}>{a.name}</td>
                <td style={td}>{a.school}</td>
                <td style={td}>{statusBadge(a.status)}</td>
                <td style={td}>{a.referralCount}</td>
                <td style={td}>{a.points}</td>
                <td style={{ ...td, fontWeight: 500, color: 'var(--danger)' }}>¥{fmt(a.totalBonus)}</td>
                <td style={td}>{a.joinDate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PointsTab({ ambassadors }: { ambassadors: Ambassador[] }) {
  if (ambassadors.length === 0) return <div style={{ background: 'var(--white)', borderRadius: 8, padding: 40, textAlign: 'center', color: 'var(--text-muted)', border: '1px solid var(--content-bg)' }}>暂无积分数据</div>;

  const sorted = [...ambassadors].sort((a, b) => b.points - a.points);

  return (
    <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
      <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--content-bg)' }}>
        <span style={{ fontSize: 14, fontWeight: 500 }}>积分排行榜</span>
        <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>按积分降序</span>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr style={{ background: 'var(--bg-subtle)' }}>
          <th style={th}>排名</th><th style={th}>姓名</th><th style={th}>学校</th><th style={th}>年级</th><th style={th}>状态</th><th style={th}>积分</th><th style={th}>推荐数</th><th style={th}>加入日期</th>
        </tr></thead>
        <tbody>
          {sorted.map((a, i) => (
            <tr key={a.id}>
              <td style={{ ...td, fontWeight: 500, color: i < 3 ? 'var(--danger)' : 'var(--text-secondary)' }}>{i + 1}</td>
              <td style={{ ...td, fontWeight: 500 }}>{a.name}</td>
              <td style={td}>{a.school}</td>
              <td style={td}>{a.grade}</td>
              <td style={td}>{statusBadge(a.status)}</td>
              <td style={{ ...td, fontWeight: 500, color: '#f7ba1e' }}>{a.points}</td>
              <td style={td}>{a.referralCount}</td>
              <td style={td}>{a.joinDate}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
