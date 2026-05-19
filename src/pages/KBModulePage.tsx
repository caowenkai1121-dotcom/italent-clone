import { useState, useEffect, useCallback } from 'react';
import { knowledgeArticleApi, type KnowledgeArticle } from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';
import ModuleSettings from '../components/ModuleSettings';

interface Props {
  currentPath: string;
  onNavigate: (path: string) => void;
}

const tabs = [
  { key: '/kb/mgmt', label: '知识库管理', icon: '📚' },
  { key: '/kb/dict', label: '词库管理', icon: '📖' },
];

const titles: Record<string, string> = {
  '/kb/mgmt': '知识库管理',
  '/kb/dict': '词库管理',
};

const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12, borderBottom: '1px solid var(--border-color)' };
const td: React.CSSProperties = { padding: '10px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap', borderBottom: '1px solid var(--content-bg)' };
const linkBtn: React.CSSProperties = { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: '2px 6px' };

const articleFields: FormField[] = [
  { key: 'title', label: '标题', required: true },
  { key: 'content', label: '内容', type: 'textarea', placeholder: '文章内容...' },
  { key: 'category', label: '分类', placeholder: '例如：人力资源' },
  { key: 'tags', label: '标签', placeholder: '用逗号分隔' },
  { key: 'author', label: '作者' },
  { key: 'status', label: '状态', type: 'select', options: ['已发布', '草稿', '待审核'] },
];

export default function KBModulePage({ currentPath, onNavigate }: Props) {
  const [articles, setArticles] = useState<KnowledgeArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});

  const loadArticles = useCallback(() => {
    setLoading(true);
    knowledgeArticleApi.list().then(res => {
      setArticles(res.data); setLoading(false);
    }).catch(() => {
      setArticles([]); setLoading(false);
    });
  }, []);

  useEffect(() => { loadArticles(); }, [loadArticles]);

  const refresh = () => loadArticles();

  const openCreate = () => { setEditingId(null); setForm({}); setShowForm(true); };
  const openEdit = (a: KnowledgeArticle) => {
    setEditingId(a.id);
    setForm({ title: a.title, content: a.content || '', category: a.category || '', tags: a.tags || '', author: a.author || '', status: a.status });
    setShowForm(true);
  };

  const handleDelete = async (a: KnowledgeArticle) => {
    if (!window.confirm(`确定删除文章「${a.title}」？`)) return;
    try { await knowledgeArticleApi.delete(a.id); refresh(); } catch { alert('删除失败'); }
  };

  const handleSubmit = async () => {
    if (!form.title) return;
    const data: Partial<KnowledgeArticle> = {
      title: form.title, content: form.content, category: form.category,
      tags: form.tags, author: form.author, status: form.status || '草稿',
    };
    try {
      if (editingId) {
        await knowledgeArticleApi.update(editingId, data);
      } else {
        await knowledgeArticleApi.create(data);
      }
    } catch { alert(editingId ? '更新失败' : '创建失败'); return; }
    setShowForm(false); setForm({}); setEditingId(null); refresh();
  };

  const activeTab = currentPath.startsWith('/kb/') ? currentPath : '/kb/mgmt';

  const renderContent = () => {
    if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>加载中...</div>;
    switch (activeTab) {
      case '/kb/mgmt': return <KBMgmtTab articles={articles} onEdit={openEdit} onDelete={handleDelete} onCreate={openCreate} />;
      case '/kb/dict': return <ModuleSettings title="词库管理" description="专业术语词库管理、同义词配置和搜索优化" moduleKey="kb-dict"
        fields={[
          { key: 'enableSynonyms', label: '启用同义词搜索', type: 'toggle', defaultValue: 'true' },
          { key: 'autoTag', label: '自动标签生成', type: 'toggle', defaultValue: 'true' },
          { key: 'maxTermsPerCategory', label: '每分类最大词条数', type: 'number', defaultValue: '1000' },
          { key: 'searchMode', label: '搜索模式', type: 'select', options: ['精确匹配', '模糊匹配', '语义搜索'], defaultValue: '模糊匹配' },
          { key: 'dictionaryCategories', label: '词库分类', type: 'textarea', placeholder: '每行一个分类', defaultValue: '人力资源管理\n财务管理\n技术开发\n市场营销\n法律法规' },
        ]} />;
      default: return <KBMgmtTab articles={articles} onEdit={openEdit} onDelete={handleDelete} onCreate={openCreate} />;
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100%', backgroundColor: 'var(--bg-hover)' }}>
      <div style={{ width: 220, background: 'var(--white)', borderRight: '1px solid var(--border-color)', padding: '12px 0', flexShrink: 0, overflow: 'auto' }}>
        <div style={{ padding: '0 16px 12px', fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>知识库</div>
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
          <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 600 }}>{titles[activeTab] || '知识库'}</h2>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>知识库 / {titles[activeTab]}</span>
        </div>
        {renderContent()}
      </div>
      <FormModal
        visible={showForm}
        title={editingId ? '编辑文章' : '新建文章'}
        fields={articleFields}
        form={form}
        setForm={setForm}
        onClose={() => { setShowForm(false); setEditingId(null); setForm({}); }}
        onConfirm={handleSubmit}
      />
    </div>
  );
}

function KBMgmtTab({ articles, onEdit, onDelete, onCreate }: {
  articles: KnowledgeArticle[];
  onEdit: (a: KnowledgeArticle) => void;
  onDelete: (a: KnowledgeArticle) => void;
  onCreate: () => void;
}) {
  if (articles.length === 0) return (
    <div style={{ background: 'var(--white)', borderRadius: 8, padding: 40, textAlign: 'center', color: 'var(--text-muted)', border: '1px solid var(--content-bg)' }}>
      <div style={{ marginBottom: 16 }}>暂无知识文章</div>
      <button onClick={onCreate} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>+ 新建文章</button>
    </div>
  );

  const totalViews = articles.reduce((s, a) => s + a.viewCount, 0);
  const publishedCount = articles.filter(a => a.status === '已发布').length;

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { label: '文章总数', value: String(articles.length), color: 'var(--primary-color)' },
          { label: '已发布', value: String(publishedCount), color: 'var(--success)' },
          { label: '总阅读量', value: totalViews.toLocaleString(), color: '#f7ba1e' },
          { label: '分类数', value: String(new Set(articles.map(a => a.category)).size), color: 'var(--danger)' },
        ].map(s => (
          <div key={s.label} style={{ background: 'var(--white)', borderRadius: 8, padding: '16px 20px', border: '1px solid var(--content-bg)' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontSize: 22, fontWeight: 600, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>
      <div style={{ background: 'var(--white)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--content-bg)' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--content-bg)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>
            <span style={{ fontSize: 14, fontWeight: 500 }}>知识文章</span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>共 {articles.length} 篇</span>
          </span>
          <button onClick={onCreate} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>+ 新建文章</button>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr style={{ background: 'var(--bg-subtle)' }}>
            <th style={th}>标题</th><th style={th}>分类</th><th style={th}>标签</th><th style={th}>作者</th><th style={th}>阅读量</th><th style={th}>状态</th><th style={{ ...th, width: 120 }}>操作</th>
          </tr></thead>
          <tbody>
            {articles.map(a => (
              <tr key={a.id}>
                <td style={{ ...td, fontWeight: 500 }}>{a.title}</td>
                <td style={td}>{a.category}</td>
                <td style={td}>{a.tags}</td>
                <td style={td}>{a.author}</td>
                <td style={td}>{a.viewCount.toLocaleString()}</td>
                <td style={td}>
                  <span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 11, background: a.status === '已发布' ? '#f0fff4' : '#fff7e6', color: a.status === '已发布' ? 'var(--success)' : '#f7ba1e' }}>{a.status}</span>
                </td>
                <td style={td}>
                  <button style={linkBtn} onClick={() => onEdit(a)}>编辑</button>
                  <button style={{ ...linkBtn, color: 'var(--danger)' }} onClick={() => onDelete(a)}>删除</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
