import { useState, useEffect } from 'react';
import { announcementApi, cultureApi, medalGradeApi, type Announcement, type EnterpriseMedal, type MedalGradeItem } from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';

const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12 };
const td: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' };

interface Activity { id: number; title: string; type: string; date: string; participants: number; status: string; description: string; }
interface Award { id: number; employeeName: string; awardType: string; medalName: string; date: string; level: string; }
interface CompanyValue { id: number; title: string; description: string; icon: string; }

const seedActivities: Activity[] = [
  { id: 1, title: '春季团建活动', type: '团建', date: '2026-05-01', participants: 120, status: '已完成', description: '全体员工春季户外拓展团建' },
  { id: 2, title: 'AI技术分享会', type: '学习', date: '2026-05-15', participants: 45, status: '进行中', description: '大模型技术专题分享与研讨' },
  { id: 3, title: '五月员工生日会', type: '关怀', date: '2026-05-20', participants: 28, status: '筹备中', description: '五月寿星集体生日庆祝' },
];

const seedAwards: Award[] = [
  { id: 1, employeeName: '张三', awardType: '季度之星', medalName: '卓越贡献勋章', date: '2026-04-01', level: '金' },
  { id: 2, employeeName: '李四', awardType: '创新先锋', medalName: '创新突破勋章', date: '2026-04-15', level: '银' },
  { id: 3, employeeName: '王五', awardType: '服务之星', medalName: '客户满意勋章', date: '2026-03-20', level: '金' },
];

const companyValues: CompanyValue[] = [
  { id: 1, title: '客户第一', description: '始终以客户价值为导向，超越期望，创造惊喜。', icon: 'star' },
  { id: 2, title: '诚信正直', description: '言行一致，坦诚相待，坚守商业道德底线。', icon: 'shield' },
  { id: 3, title: '拥抱变化', description: '主动适应变化，勇于创新，持续学习成长。', icon: 'lightning' },
  { id: 4, title: '团队合作', description: '利他共赢，共享共担，平凡人做非凡事。', icon: 'team' },
];

const activityTypes = ['团建', '学习', '关怀', '庆典', '运动', '其他'];
const activityStatuses = ['筹备中', '进行中', '已完成', '已取消'];
const awardLevels = ['金', '银', '铜'];

function SvgIcon({ name, size = 16, color = 'var(--text-muted)' }: { name: string; size?: number; color?: string }) {
  const s = size;
  const icons: Record<string, React.ReactNode> = {
    announcement: <svg width={s} height={s} viewBox="0 0 24 24" fill={color}><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-1 14H5.17L4 17.17V4h16v12zM11 5h2v6h-2zm0 8h2v2h-2z"/></svg>,
    activity: <svg width={s} height={s} viewBox="0 0 24 24" fill={color}><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>,
    award: <svg width={s} height={s} viewBox="0 0 24 24" fill={color}><path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V19H7v2h10v-2h-4v-3.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z"/></svg>,
    value: <svg width={s} height={s} viewBox="0 0 24 24" fill={color}><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zm4.24 16L12 15.45 7.77 18l1.12-4.81-3.73-3.23 4.92-.42L12 5l1.92 4.54 4.92.42-3.73 3.23L16.23 18z"/></svg>,
    medal: <svg width={s} height={s} viewBox="0 0 24 24" fill={color}><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>,
    star: <svg width={s} height={s} viewBox="0 0 24 24" fill={color}><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>,
    shield: <svg width={s} height={s} viewBox="0 0 24 24" fill={color}><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z"/></svg>,
    lightning: <svg width={s} height={s} viewBox="0 0 24 24" fill={color}><path d="M13 3h-2v10h2V3zm4.83 2.17l-1.42 1.42C17.99 7.86 19 9.81 19 12c0 3.87-3.13 7-7 7s-7-3.13-7-7c0-2.19 1.01-4.14 2.59-5.42L6.17 5.17C4.23 6.82 3 9.26 3 12c0 4.97 4.03 9 9 9s9-4.03 9-9c0-2.74-1.23-5.18-3.17-6.83zM11 15h2v-2h-2v2z"/></svg>,
    team: <svg width={s} height={s} viewBox="0 0 24 24" fill={color}><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>,
    add: <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>,
    search: <svg width={s} height={s} viewBox="0 0 24 24" fill={color}><path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>,
    calendar: <svg width={s} height={s} viewBox="0 0 24 24" fill={color}><path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2z"/></svg>,
    people: <svg width={s} height={s} viewBox="0 0 24 24" fill={color}><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>,
    delete: <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>,
    edit: <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>,
    check: <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>,
    close: <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>,
  };
  return icons[name] || null;
}

function StatCard({ label, value, color, icon }: { label: string; value: number | string; color: string; icon: string }) {
  return (
    <div style={{ background: 'white', borderRadius: 8, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
      <div style={{ width: 44, height: 44, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', background: `${color}12` }}>
        <SvgIcon name={icon} size={22} color={color} />
      </div>
      <div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{label}</div>
        <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)' }}>{value}</div>
      </div>
    </div>
  );
}

const tabs = [
  { key: 'announcement', label: '公告通知', icon: 'announcement' },
  { key: 'activity', label: '文化活动', icon: 'activity' },
  { key: 'award', label: '荣誉奖项', icon: 'award' },
  { key: 'value', label: '企业价值观', icon: 'value' },
];

export default function CulturePage({ onNavigate: _onNavigate }: { onNavigate: (path: string) => void }) {
  const [activeTab, setActiveTab] = useState('announcement');
  const [announcements, setAnnouncements] = useState<(Announcement & { published: boolean; important: boolean })[]>([]);
  const [activities, setActivities] = useState<Activity[]>(seedActivities);
  const [awards, setAwards] = useState<Award[]>(seedAwards);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    announcementApi.list().then(data => {
      if (!cancelled) {
        setAnnouncements(data.map(a => ({ ...a, published: true, important: a.category === '重要' })));
        setLoading(false);
      }
    }).catch(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return (
    <div style={{ height: '100%', maxWidth: 1100, margin: '0 auto' }}>
      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>组织员工 / 企业文化</div>
      <h3 style={{ fontSize: 18, fontWeight: 600, margin: '0 0 16px 0' }}>企业文化</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 16 }}>
        <StatCard label="公告通知" value={announcements.length} color="var(--primary-color)" icon="announcement" />
        <StatCard label="文化活动" value={activities.length} color="var(--success)" icon="activity" />
        <StatCard label="荣誉奖项" value={awards.length} color="var(--warning)" icon="award" />
      </div>
      <div style={{ display: 'flex', gap: 0, marginBottom: 0, background: 'white', borderRadius: '8px 8px 0 0', borderBottom: '1px solid var(--border-color)' }}>
        {tabs.map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)} style={{
            padding: '10px 20px', background: 'none', border: 'none', fontSize: 13, cursor: 'pointer',
            color: activeTab === tab.key ? 'var(--primary-color)' : 'var(--text-secondary)',
            fontWeight: activeTab === tab.key ? 500 : 400,
            borderBottom: activeTab === tab.key ? '2px solid var(--primary-color)' : '2px solid transparent',
            display: 'flex', alignItems: 'center', gap: 6,
          }}><SvgIcon name={tab.icon} size={14} color={activeTab === tab.key ? 'var(--primary-color)' : 'var(--text-muted)'} />{tab.label}</button>
        ))}
      </div>
      <div style={{ background: 'white', borderRadius: '0 0 8px 8px', padding: 0 }}>
        {activeTab === 'announcement' && <AnnouncementTab announcements={announcements} setAnnouncements={setAnnouncements} loading={loading} />}
        {activeTab === 'activity' && <ActivityTab activities={activities} setActivities={setActivities} />}
        {activeTab === 'award' && <AwardTab awards={awards} setAwards={setAwards} />}
        {activeTab === 'value' && <ValueTab />}
      </div>
    </div>
  );
}

function AnnouncementTab({ announcements, setAnnouncements, loading }: {
  announcements: (Announcement & { published: boolean; important: boolean })[];
  setAnnouncements: React.Dispatch<React.SetStateAction<(Announcement & { published: boolean; important: boolean })[]>>;
  loading: boolean;
}) {
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [categoryFilter, setCategoryFilter] = useState('全部');
  const categories = ['全部', '重要', '紧急', '普通', '制度'];

  const filtered = announcements
    .filter(a => categoryFilter === '全部' || a.category === categoryFilter)
    .filter(a => !search || a.title.toLowerCase().includes(search.toLowerCase()) || a.publisher?.toLowerCase().includes(search.toLowerCase()))
    .filter(a => !dateFilter || (a.publishDate && a.publishDate.startsWith(dateFilter)));

  const togglePublished = (id: number) => {
    setAnnouncements(prev => prev.map(a => a.id === id ? { ...a, published: !a.published } : a));
  };

  const openCreate = () => { setEditId(null); setForm({}); setShowModal(true); };
  const openEdit = (a: Announcement & { published: boolean; important: boolean }) => {
    setEditId(a.id);
    setForm({ title: a.title, content: a.content, category: a.category, publisher: a.publisher, publishDate: a.publishDate || '' });
    setShowModal(true);
  };

  const handleConfirm = () => {
    if (!form.title) return;
    if (editId) {
      setAnnouncements(prev => prev.map(a => a.id === editId ? { ...a, title: form.title, content: form.content || '', category: form.category || '普通', publisher: form.publisher || '', publishDate: form.publishDate || '' } : a));
    } else {
      const newId = Math.max(0, ...announcements.map(a => a.id)) + 1;
      setAnnouncements(prev => [...prev, { id: newId, title: form.title, content: form.content || '', category: form.category || '普通', publisher: form.publisher || '', publishDate: form.publishDate || '', createdAt: new Date().toISOString(), published: true, important: form.category === '重要' }]);
    }
    setShowModal(false);
  };

  const deleteAnnouncement = (id: number) => {
    if (window.confirm('确定删除此公告？')) setAnnouncements(prev => prev.filter(a => a.id !== id));
  };

  const announcementFields: FormField[] = [
    { key: 'title', label: '公告标题', type: 'text', placeholder: '输入公告标题', required: true },
    { key: 'category', label: '分类', type: 'select', options: ['重要', '紧急', '普通', '制度'] },
    { key: 'publisher', label: '发布人', type: 'text', placeholder: '发布人姓名' },
    { key: 'publishDate', label: '发布日期', type: 'date' },
    { key: 'content', label: '内容', type: 'textarea', placeholder: '公告正文内容...' },
  ];

  const categoryColors: Record<string, string> = { '重要': 'var(--danger)', '紧急': 'var(--warning)', '普通': 'var(--text-muted)', '制度': 'var(--primary-color)' };

  return (
    <div style={{ padding: 16 }}>
      <div style={{ display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap', alignItems: 'center' }}>
        {categories.map(c => (
          <button key={c} onClick={() => setCategoryFilter(c)} style={{
            padding: '4px 14px', border: categoryFilter === c ? 'none' : '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, cursor: 'pointer',
            background: categoryFilter === c ? 'var(--primary-color)' : 'white', color: categoryFilter === c ? 'white' : 'var(--text-secondary)',
          }}>{c}</button>
        ))}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, border: '1px solid var(--border-color)', borderRadius: 4, padding: '0 8px', marginLeft: 'auto' }}>
          <SvgIcon name="search" size={14} /><input placeholder="搜索公告" value={search} onChange={e => setSearch(e.target.value)} style={{ border: 'none', outline: 'none', padding: '5px 4px', fontSize: 12, width: 140 }} />
        </div>
        <input type="date" value={dateFilter} onChange={e => setDateFilter(e.target.value)} style={{ padding: '4px 10px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12 }} />
        <button onClick={openCreate} style={{ padding: '5px 14px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
          <SvgIcon name="add" size={14} color="white" />新建公告
        </button>
      </div>
      {loading ? <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>加载中...</div> : filtered.length === 0 ? <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>暂无公告</div> : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr style={{ borderBottom: '1px solid var(--border-color)', background: 'var(--bg-disabled, #fafafa)' }}>
            <th style={th}>标题</th><th style={th}>分类</th><th style={th}>发布人</th><th style={th}>日期</th><th style={th}>状态</th><th style={{ ...th, textAlign: 'center' }}>操作</th>
          </tr></thead>
          <tbody>
            {filtered.map((a, i) => (
              <tr key={a.id} style={{ borderBottom: i < filtered.length - 1 ? '1px solid var(--bg-hover, #f5f5f5)' : 'none' }}>
                <td style={{ ...td, fontWeight: a.important ? 600 : 400, display: 'flex', alignItems: 'center', gap: 6 }}>
                  {a.important && <span style={{ fontSize: 14 }}>🔴</span>}{a.title}
                </td>
                <td style={td}><span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 11, background: `${categoryColors[a.category] || 'var(--text-muted)'}15`, color: categoryColors[a.category] || 'var(--text-muted)' }}>{a.category}</span></td>
                <td style={td}>{a.publisher}</td>
                <td style={{ ...td, color: 'var(--text-muted)' }}>{a.publishDate?.substring(0, 10) || '-'}</td>
                <td style={td}>
                  <button onClick={() => togglePublished(a.id)} style={{
                    padding: '2px 10px', borderRadius: 3, fontSize: 11, cursor: 'pointer', border: 'none',
                    background: a.published ? 'var(--success)' : 'var(--text-muted)', color: 'white',
                  }}>{a.published ? '已发布' : '未发布'}</button>
                </td>
                <td style={{ ...td, textAlign: 'center' }}>
                  <button onClick={() => openEdit(a)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2 }}><SvgIcon name="edit" size={14} color="var(--primary-color)" /></button>
                  <button onClick={() => deleteAnnouncement(a.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, marginLeft: 4 }}><SvgIcon name="delete" size={14} color="var(--danger)" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <FormModal visible={showModal} title={editId ? '编辑公告' : '新建公告'} fields={announcementFields} form={form} setForm={setForm} onConfirm={handleConfirm} confirmText={editId ? '保存' : '创建'} onClose={() => setShowModal(false)} />
    </div>
  );
}

function ActivityTab({ activities, setActivities }: { activities: Activity[]; setActivities: React.Dispatch<React.SetStateAction<Activity[]>> }) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('全部');
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});

  const filtered = activities
    .filter(a => typeFilter === '全部' || a.type === typeFilter)
    .filter(a => !search || a.title.toLowerCase().includes(search.toLowerCase()));

  const openCreate = () => { setEditId(null); setForm({}); setShowModal(true); };
  const openEdit = (a: Activity) => { setEditId(a.id); setForm({ title: a.title, type: a.type, date: a.date, participants: String(a.participants), status: a.status, description: a.description }); setShowModal(true); };

  const handleConfirm = () => {
    if (!form.title) return;
    if (editId) {
      setActivities(prev => prev.map(a => a.id === editId ? { ...a, title: form.title, type: form.type, date: form.date, participants: Number(form.participants) || 0, status: form.status, description: form.description || '' } : a));
    } else {
      const newId = Math.max(0, ...activities.map(a => a.id)) + 1;
      setActivities(prev => [...prev, { id: newId, title: form.title, type: form.type || '团建', date: form.date || '', participants: Number(form.participants) || 0, status: form.status || '筹备中', description: form.description || '' }]);
    }
    setShowModal(false);
  };

  const deleteActivity = (id: number) => {
    if (window.confirm('确定删除此活动？')) setActivities(prev => prev.filter(a => a.id !== id));
  };

  const activityFields: FormField[] = [
    { key: 'title', label: '活动名称', type: 'text', placeholder: '输入活动名称', required: true },
    { key: 'type', label: '活动类型', type: 'select', options: activityTypes },
    { key: 'date', label: '活动日期', type: 'date' },
    { key: 'participants', label: '参与人数', type: 'number', placeholder: '预计参与人数' },
    { key: 'status', label: '状态', type: 'select', options: activityStatuses },
    { key: 'description', label: '活动描述', type: 'textarea', placeholder: '活动详情...' },
  ];

  const statusColors: Record<string, string> = { '已完成': 'var(--success)', '进行中': 'var(--primary-color)', '筹备中': 'var(--warning)', '已取消': 'var(--text-muted)' };

  return (
    <div style={{ padding: 16 }}>
      <div style={{ display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap', alignItems: 'center' }}>
        {['全部', ...activityTypes].map(t => (
          <button key={t} onClick={() => setTypeFilter(t)} style={{
            padding: '4px 14px', border: typeFilter === t ? 'none' : '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, cursor: 'pointer',
            background: typeFilter === t ? 'var(--primary-color)' : 'white', color: typeFilter === t ? 'white' : 'var(--text-secondary)',
          }}>{t}</button>
        ))}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, border: '1px solid var(--border-color)', borderRadius: 4, padding: '0 8px', marginLeft: 'auto' }}>
          <SvgIcon name="search" size={14} /><input placeholder="搜索活动" value={search} onChange={e => setSearch(e.target.value)} style={{ border: 'none', outline: 'none', padding: '5px 4px', fontSize: 12, width: 140 }} />
        </div>
        <button onClick={openCreate} style={{ padding: '5px 14px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
          <SvgIcon name="add" size={14} color="white" />新建活动
        </button>
      </div>
      {filtered.length === 0 ? <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>暂无文化活动</div> : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr style={{ borderBottom: '1px solid var(--border-color)', background: 'var(--bg-disabled, #fafafa)' }}>
            <th style={th}>活动名称</th><th style={th}>类型</th><th style={th}>日期</th><th style={{ ...th, textAlign: 'right' }}>参与人数</th><th style={th}>状态</th><th style={{ ...th, textAlign: 'center' }}>操作</th>
          </tr></thead>
          <tbody>
            {filtered.map((a, i) => (
              <tr key={a.id} style={{ borderBottom: i < filtered.length - 1 ? '1px solid var(--bg-hover, #f5f5f5)' : 'none' }}>
                <td style={{ ...td, fontWeight: 500 }}>{a.title}</td>
                <td style={td}><span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 11, background: 'var(--bg-hover, #f5f5f5)', color: 'var(--text-secondary)' }}>{a.type}</span></td>
                <td style={{ ...td, color: 'var(--text-muted)' }}>{a.date}</td>
                <td style={{ ...td, textAlign: 'right' }}>{a.participants}人</td>
                <td style={td}><span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 11, background: `${statusColors[a.status] || 'var(--text-muted)'}15`, color: statusColors[a.status] || 'var(--text-muted)' }}>{a.status}</span></td>
                <td style={{ ...td, textAlign: 'center' }}>
                  <button onClick={() => openEdit(a)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2 }}><SvgIcon name="edit" size={14} color="var(--primary-color)" /></button>
                  <button onClick={() => deleteActivity(a.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, marginLeft: 4 }}><SvgIcon name="delete" size={14} color="var(--danger)" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <FormModal visible={showModal} title={editId ? '编辑活动' : '新建活动'} fields={activityFields} form={form} setForm={setForm} onConfirm={handleConfirm} confirmText={editId ? '保存' : '创建'} onClose={() => setShowModal(false)} />
    </div>
  );
}

function AwardTab({ awards, setAwards }: { awards: Award[]; setAwards: React.Dispatch<React.SetStateAction<Award[]>> }) {
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('全部');
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});

  const filtered = awards
    .filter(a => levelFilter === '全部' || a.level === levelFilter)
    .filter(a => !search || a.employeeName.toLowerCase().includes(search.toLowerCase()) || a.awardType.toLowerCase().includes(search.toLowerCase()));

  const openCreate = () => { setEditId(null); setForm({}); setShowModal(true); };
  const openEdit = (a: Award) => { setEditId(a.id); setForm({ employeeName: a.employeeName, awardType: a.awardType, medalName: a.medalName, date: a.date, level: a.level }); setShowModal(true); };

  const handleConfirm = () => {
    if (!form.employeeName || !form.awardType) return;
    if (editId) {
      setAwards(prev => prev.map(a => a.id === editId ? { ...a, employeeName: form.employeeName, awardType: form.awardType, medalName: form.medalName || '', date: form.date, level: form.level || '铜' } : a));
    } else {
      const newId = Math.max(0, ...awards.map(a => a.id)) + 1;
      setAwards(prev => [...prev, { id: newId, employeeName: form.employeeName, awardType: form.awardType, medalName: form.medalName || '', date: form.date || '', level: form.level || '铜' }]);
    }
    setShowModal(false);
  };

  const deleteAward = (id: number) => {
    if (window.confirm('确定删除此获奖记录？')) setAwards(prev => prev.filter(a => a.id !== id));
  };

  const awardFields: FormField[] = [
    { key: 'employeeName', label: '获奖人', type: 'text', placeholder: '员工姓名', required: true },
    { key: 'awardType', label: '奖项类型', type: 'text', placeholder: '如：季度之星、创新先锋', required: true },
    { key: 'medalName', label: '勋章名称', type: 'text', placeholder: '如：卓越贡献勋章' },
    { key: 'level', label: '勋章等级', type: 'select', options: awardLevels },
    { key: 'date', label: '获奖日期', type: 'date' },
  ];

  const levelColors: Record<string, string> = { '金': 'var(--warning)', '银': 'var(--text-muted)', '铜': '#c9cdd4' };

  return (
    <div style={{ padding: 16 }}>
      <div style={{ display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap', alignItems: 'center' }}>
        {['全部', ...awardLevels].map(l => (
          <button key={l} onClick={() => setLevelFilter(l)} style={{
            padding: '4px 14px', border: levelFilter === l ? 'none' : '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, cursor: 'pointer',
            background: levelFilter === l ? 'var(--primary-color)' : 'white', color: levelFilter === l ? 'white' : 'var(--text-secondary)',
          }}>{l === '全部' ? l : `${l}勋章`}</button>
        ))}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, border: '1px solid var(--border-color)', borderRadius: 4, padding: '0 8px', marginLeft: 'auto' }}>
          <SvgIcon name="search" size={14} /><input placeholder="搜索获奖人或奖项" value={search} onChange={e => setSearch(e.target.value)} style={{ border: 'none', outline: 'none', padding: '5px 4px', fontSize: 12, width: 160 }} />
        </div>
        <button onClick={openCreate} style={{ padding: '5px 14px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
          <SvgIcon name="add" size={14} color="white" />新增获奖
        </button>
      </div>
      {filtered.length === 0 ? <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>暂无荣誉奖项</div> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          {filtered.map(a => (
            <div key={a.id} style={{ border: '1px solid var(--border-color)', borderRadius: 8, padding: 16, background: 'var(--bg-disabled, #fafafa)' }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <div style={{ width: 42, height: 42, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', background: a.level === '金' ? '#fff7e6' : a.level === '银' ? '#f2f3f5' : '#fdf6ec', fontSize: 20, flexShrink: 0 }}>
                  <SvgIcon name="medal" size={22} color={levelColors[a.level] || 'var(--text-muted)'} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 2 }}>{a.employeeName}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4 }}>{a.awardType} - {a.medalName}</div>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{a.date}</span>
                    <span style={{ padding: '1px 6px', borderRadius: 3, fontSize: 10, background: `${levelColors[a.level]}15`, color: levelColors[a.level] }}>{a.level}</span>
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 4, marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--border-color)' }}>
                <button onClick={() => openEdit(a)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, color: 'var(--primary-color)', display: 'flex', alignItems: 'center', gap: 2 }}><SvgIcon name="edit" size={12} color="var(--primary-color)" />编辑</button>
                <button onClick={() => deleteAward(a.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: 2 }}><SvgIcon name="delete" size={12} color="var(--danger)" />删除</button>
              </div>
            </div>
          ))}
        </div>
      )}
      <FormModal visible={showModal} title={editId ? '编辑获奖' : '新增获奖'} fields={awardFields} form={form} setForm={setForm} onConfirm={handleConfirm} confirmText={editId ? '保存' : '创建'} onClose={() => setShowModal(false)} />
    </div>
  );
}

function ValueTab() {
  const valueIcons: Record<string, string> = { '客户第一': 'star', '诚信正直': 'shield', '拥抱变化': 'lightning', '团队合作': 'team' };
  const valueColors: Record<string, string> = { '客户第一': 'var(--warning)', '诚信正直': 'var(--primary-color)', '拥抱变化': 'var(--success)', '团队合作': '#722ed1' };

  return (
    <div style={{ padding: 16 }}>
      <div style={{ marginBottom: 12, fontSize: 13, color: 'var(--text-secondary)' }}>
        我们的核心价值观是公司文化的基石，指引每一位员工的行为与决策。
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
        {companyValues.map(v => {
          const color = valueColors[v.title] || 'var(--primary-color)';
          const icon = valueIcons[v.title] || 'star';
          return (
            <div key={v.id} style={{ border: '1px solid var(--border-color)', borderRadius: 10, padding: 22, background: 'white', display: 'flex', gap: 14, alignItems: 'flex-start' }}>
              <div style={{ width: 52, height: 52, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', background: `${color}12`, flexShrink: 0 }}>
                <SvgIcon name={icon} size={26} color={color} />
              </div>
              <div>
                <h4 style={{ margin: '0 0 8px 0', fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' }}>{v.title}</h4>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{v.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
