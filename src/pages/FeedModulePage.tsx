import { useState, useEffect } from 'react';
import { feedApi, feedChannelApi, type FeedPost, type FeedChannel } from '../api/client';
import ModuleSettings from '../components/ModuleSettings';
import FormModal, { type FormField } from '../components/shared/FormModal';

interface Props {
  currentPath: string;
  onNavigate: (path: string) => void;
}

const tabs = [
  { key: '/feed/channel', label: '频道管理', icon: '📺' },
  { key: '/feed/content', label: '内容管理', icon: '📝' },
  { key: '/feed/settings', label: '动态设置', icon: '⚙️' },
];

const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12, borderBottom: '1px solid var(--border-color)' };
const td: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap', borderBottom: '1px solid var(--content-bg)' };

export default function FeedModulePage({ currentPath, onNavigate }: Props) {
  const [channels, setChannels] = useState<FeedChannel[]>([]);
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      feedChannelApi.list().catch(() => ({ data: [] as FeedChannel[] })),
      feedApi.posts().catch(() => ({ data: [] as FeedPost[], total: 0 })),
    ]).then(([c, p]) => {
      if (!cancelled) { setChannels(c.data); setPosts(p.data); setLoading(false); }
    });
    return () => { cancelled = true; };
  }, []);

  const refreshChannels = () => feedChannelApi.list().then(res => setChannels(res.data)).catch(() => {});
  const refreshPosts = () => feedApi.posts().then(res => setPosts(res.data)).catch(() => {});

  const activeTab = currentPath.startsWith('/feed/') ? currentPath : '/feed/channel';
  const titles: Record<string, string> = {
    '/feed/channel': '频道管理',
    '/feed/content': '内容管理',
    '/feed/settings': '动态设置',
  };

  const renderContent = () => {
    if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>加载中...</div>;
    switch (activeTab) {
      case '/feed/channel': return <ChannelTable channels={channels} onRefresh={refreshChannels} />;
      case '/feed/content': return <PostTable posts={posts} onRefresh={refreshPosts} />;
      case '/feed/settings': return <FeedSettings />;
      default: return <ChannelTable channels={channels} onRefresh={refreshChannels} />;
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100%', backgroundColor: 'var(--bg-hover)' }}>
      <div style={{ width: 220, background: 'var(--white)', borderRight: '1px solid var(--border-color)', padding: '12px 0', flexShrink: 0 }}>
        <div style={{ padding: '0 16px 12px', fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>动态管理</div>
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
          <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 600 }}>{titles[activeTab] || '动态管理'}</h2>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>动态管理系统 / {titles[activeTab]}</span>
        </div>
        {renderContent()}
      </div>
    </div>
  );
}

function ChannelTable({ channels, onRefresh }: { channels: FeedChannel[]; onRefresh: () => void }) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);
  const channelFields: FormField[] = [
    { key: 'name', label: '频道名称', required: true, placeholder: '输入频道名称' },
    { key: 'sortOrder', label: '排序', type: 'number' },
  ];

  const openCreate = () => { setEditingId(null); setForm({}); setShowForm(true); };
  const openEdit = (c: FeedChannel) => {
    setEditingId(c.id);
    setForm({ name: c.name, sortOrder: String(c.sortOrder) });
    setShowForm(true);
  };
  const handleDelete = async (c: FeedChannel) => {
    if (!window.confirm(`确定删除频道「${c.name}」？`)) return;
    try { await feedChannelApi.delete(c.id); onRefresh(); } catch { setError('删除失败'); }
  };
  const handleSubmit = async () => {
    if (!form.name) return;
    const data = { name: form.name, sortOrder: Number(form.sortOrder) || 0 };
    try {
      if (editingId) {
        await feedChannelApi.update(editingId, data);
      } else {
        await feedChannelApi.create(data);
      }
    } catch { setError(editingId ? '更新失败' : '创建失败'); return; }
    setShowForm(false); setForm({}); setEditingId(null); onRefresh();
  };
  return (
    <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
      <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--content-bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span style={{ fontSize: 14, fontWeight: 500 }}>频道列表</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>共 {channels.length} 个频道</span>
        </div>
        <button onClick={openCreate} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>+ 新建频道</button>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr style={{ background: 'var(--bg-subtle)' }}>
          <th style={th}>ID</th><th style={th}>频道名称</th><th style={th}>排序</th><th style={th}>创建时间</th><th style={th}>操作</th>
        </tr></thead>
        <tbody>
          {channels.map(c => (
            <tr key={c.id}>
              <td style={td}>{c.id}</td>
              <td style={{ ...td, fontWeight: 500 }}>{c.name}</td>
              <td style={td}>{c.sortOrder}</td>
              <td style={td}>{c.createdAt?.slice(0, 10) || '-'}</td>
              <td style={td}>
                <button onClick={() => openEdit(c)} style={{ background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, marginRight: 12 }}>编辑</button>
                <button onClick={() => handleDelete(c)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontSize: 12 }}>删除</button>
              </td>
            </tr>
          ))}
          {channels.length === 0 && <tr><td colSpan={5} style={{ ...td, textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>暂无频道数据</td></tr>}
        </tbody>
      </table>
      <FormModal visible={showForm} title={editingId ? '编辑频道' : '新建频道'} fields={channelFields} form={form} setForm={setForm}
        onClose={() => { setShowForm(false); setEditingId(null); setForm({}); }}
        onConfirm={handleSubmit}
      />
    </div>
  );
}

function PostTable({ posts, onRefresh }: { posts: FeedPost[]; onRefresh: () => void }) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});

  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);  const postFields: FormField[] = [
    { key: 'author', label: '作者', required: true, placeholder: '发帖人姓名' },
    { key: 'dept', label: '部门', placeholder: '所属部门' },
    { key: 'content', label: '内容', type: 'textarea', required: true, placeholder: '动态内容' },
    { key: 'type', label: '类型', type: 'select', options: ['post', 'news', 'notice', 'activity'] },
  ];

  const openCreate = () => { setEditingId(null); setForm({}); setShowForm(true); };
  const openEdit = (p: FeedPost) => {
    setEditingId(p.id);
    setForm({ author: p.author, dept: p.dept, content: p.content, type: p.type });
    setShowForm(true);
  };
  const handleDelete = async (p: FeedPost) => {
    if (!window.confirm(`确定删除动态「${p.content.slice(0, 30)}...」？`)) return;
    try { await feedApi.deletePost(p.id); onRefresh(); } catch { setError('删除失败'); }
  };
  const handleSubmit = async () => {
    if (!form.author || !form.content) return;
    const data: Partial<FeedPost> = { author: form.author, dept: form.dept, content: form.content, type: form.type || 'post' };
    try {
      if (editingId) {
        await feedApi.updatePost(editingId, data);
      } else {
        await feedApi.createPost(data);
      }
    } catch { setError(editingId ? '更新失败' : '发布失败'); return; }
    setShowForm(false); setForm({}); setEditingId(null); onRefresh();
  };
  return (
    <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
      <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--content-bg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span style={{ fontSize: 14, fontWeight: 500 }}>内容列表</span>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>共 {posts.length} 条内容</span>
        </div>
        <button onClick={openCreate} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>+ 发布动态</button>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr style={{ background: 'var(--bg-subtle)' }}>
          <th style={th}>作者</th><th style={th}>部门</th><th style={th}>内容</th><th style={th}>类型</th><th style={th}>点赞</th><th style={th}>评论</th><th style={th}>时间</th><th style={th}>操作</th>
        </tr></thead>
        <tbody>
          {posts.map(p => (
            <tr key={p.id}>
              <td style={{ ...td, fontWeight: 500 }}>{p.author}</td>
              <td style={td}>{p.dept}</td>
              <td style={{ ...td, maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.content}</td>
              <td style={td}>
                <span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 11, background: '#e8f3ff', color: 'var(--primary-color)' }}>{p.type}</span>
              </td>
              <td style={td}>{p.likes}</td>
              <td style={td}>{p.comments}</td>
              <td style={td}>{p.timeStr}</td>
              <td style={td}>
                <button onClick={() => openEdit(p)} style={{ background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12 }}>编辑</button>
                <button onClick={() => handleDelete(p)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontSize: 12 }}>删除</button>
              </td>
            </tr>
          ))}
          {posts.length === 0 && <tr><td colSpan={8} style={{ ...td, textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>暂无内容数据</td></tr>}
        </tbody>
      </table>
      <FormModal visible={showForm} title={editingId ? '编辑动态' : '发布动态'} fields={postFields} form={form} setForm={setForm}
        onClose={() => { setShowForm(false); setEditingId(null); setForm({}); }}
        onConfirm={handleSubmit}
      />
    </div>
  );
}

function FeedSettings() {
  return <ModuleSettings title="动态设置" description="频道管理、审核规则、推送设置和敏感词过滤" moduleKey="feed"
    fields={[
      { key: 'requireApproval', label: '内容审核', type: 'toggle', defaultValue: 'true' },
      { key: 'allowAnonymous', label: '允许匿名发帖', type: 'toggle', defaultValue: 'false' },
      { key: 'sensitiveFilter', label: '敏感词过滤', type: 'toggle', defaultValue: 'true' },
      { key: 'maxPostLength', label: '帖子最大长度', type: 'number', defaultValue: '5000' },
      { key: 'pushEnabled', label: '推送通知', type: 'toggle', defaultValue: 'true' },
      { key: 'dailyDigest', label: '每日摘要邮件', type: 'toggle', defaultValue: 'false' },
    ]} />;
}
