import { useState, useEffect } from 'react';
import type { FeedPost } from '../../api/client';
import { feedApi, announcementApi, onlineApi, authApi, feedChannelApi } from '../../api/client';
import './Dynamic.css';

export default function DynamicPage() {
  const [activeFilter, setActiveFilter] = useState('全部');
  const [activeCategory, setActiveCategory] = useState('我的动态');
  const [postText, setPostText] = useState('');
  const [showPostBox, setShowPostBox] = useState(false);
  const [postSearch, setPostSearch] = useState('');
  const [showAllAnnouncements, setShowAllAnnouncements] = useState(false);
  const [likedPosts, setLikedPosts] = useState<Set<number>>(new Set());
  const [sharedPosts, setSharedPosts] = useState<Set<number>>(new Set());
  const [commentedPosts, setCommentedPosts] = useState<Set<number>>(new Set());

  const [announcements, setAnnouncements] = useState<{ title: string; time: string; dept: string }[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<{ name: string; dept: string; avatar: string }[]>([]);
  const [feedPosts, setFeedPosts] = useState<FeedPost[]>([]);
  const [currentUserName, setCurrentUserName] = useState('');
  const [currentUserDept, setCurrentUserDept] = useState('');
  const [feedCategories, setFeedCategories] = useState<string[]>([]);

  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);
  useEffect(() => {
    feedChannelApi.list().then(res => {
      const names = (res.data || []).map((c: any) => c.name);
      setFeedCategories(names);
    }).catch(() => setError('频道加载失败'));
  }, []);

  useEffect(() => {
    authApi.me().then(user => {
      setCurrentUserName(user.realName || user.nickname || '');
      setCurrentUserDept(user.department || '');
    }).catch(() => setError('用户信息加载失败'));
  }, []);

  useEffect(() => {
    let cancelled = false;
    announcementApi.list()
      .then(d => {
        if (!cancelled) setAnnouncements(d.map(a => ({
          title: a.title, dept: a.publisher,
          time: a.publishDate ? a.publishDate.replace('T', ' ').substring(0, 10) : '',
        })));
      }).catch(() => setError('公告加载失败'));
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    onlineApi.list()
      .then(d => { if (!cancelled) setOnlineUsers(d); })
      .catch(() => setError('在线用户加载失败'));
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    feedApi.posts()
      .then(res => { if (!cancelled) setFeedPosts(res.data || []); })
      .catch(() => setError('动态列表加载失败'));
    return () => { cancelled = true; };
  }, []);

  const filteredPosts = feedPosts.filter(p => {
    if (activeFilter === '我发布的') return p.author === currentUserName;
    if (activeFilter === '部门动态') return p.dept === (currentUserDept || '技术部');
    return true;
  }).filter(p => {
    if (activeCategory === '我的动态') return true;
    if (activeCategory === '公开动态') return p.type === '分享' || p.type === '动态';
    if (activeCategory === '工作计划') return p.type === '工作计划';
    const catTypeMap: Record<string, string> = { '招聘': '招聘', '假勤': '假勤', '薪酬': '薪酬', '审批中心': '审批中心', 'Ocean': 'Ocean', '其他': '其他' };
    if (catTypeMap[activeCategory]) return p.type === catTypeMap[activeCategory];
    return true;
  }).filter(p => !postSearch || p.content.includes(postSearch) || p.author.includes(postSearch) || p.type.includes(postSearch));
  return (
    <div className="dynamic-page">
      <div className="dynamic-left">
        <div className="dynamic-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <h4 style={{ margin: 0 }}>公告</h4>
            <a onClick={() => setShowAllAnnouncements(true)} style={{ fontSize: 12, color: 'var(--primary-color)', cursor: 'pointer' }}>查看全部 →</a>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {announcements.map((a, i) => (
              <div key={i} style={{ padding: '12px 0', borderBottom: i < announcements.length - 1 ? '1px solid var(--bg-hover)' : 'none' }}>
                <div onClick={() => setShowAllAnnouncements(true)} style={{ fontSize: 13, fontWeight: 500, marginBottom: 4, cursor: 'pointer' }}>{a.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', gap: 12 }}>
                  <span>{a.dept}</span><span>{a.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="dynamic-card">
          <div className="online-header">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="#14c9c9"><circle cx="12" cy="12" r="12"/></svg>
            <h4>在线同事</h4>
          </div>
          <p className="online-count">在线{onlineUsers.length}人</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {onlineUsers.map((u, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 0', width: '48%' }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--primary-color)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 500 }}>
                  {u.avatar}
                </div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 500 }}>{u.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{u.dept}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="dynamic-right">
        <div className="post-box" onClick={() => setShowPostBox(true)} style={{ cursor: showPostBox ? 'default' : 'pointer' }}>
          {showPostBox ? (
            <div style={{ width: '100%' }}>
              <textarea value={postText} onChange={e => setPostText(e.target.value)} placeholder="分享你的经验和想法..." rows={3} style={{
                width: '100%', border: 'none', outline: 'none', fontSize: 14, resize: 'vertical',
                padding: '4px 0', fontFamily: 'inherit'
              }} autoFocus />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                <button className="post-mention" onClick={e => e.stopPropagation()}>@Ta</button>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={e => { e.stopPropagation(); setShowPostBox(false); setPostText(''); }} style={{
                    padding: '5px 16px', border: '1px solid var(--border-color)', borderRadius: 4,
                    background: 'white', fontSize: 12, cursor: 'pointer', color: 'var(--text-secondary)'
                  }}>取消</button>
                  <button onClick={e => { e.stopPropagation(); setShowPostBox(false); setPostText(''); }} style={{
                    padding: '5px 16px', background: 'var(--primary-color)', color: 'white',
                    border: 'none', borderRadius: 4, fontSize: 12, cursor: 'pointer'
                  }}>发布</button>
                </div>
              </div>
            </div>
          ) : (
            <>
              <button className="post-mention" onClick={e => e.stopPropagation()}>发分享（@Ta）</button>
              <input type="text" placeholder="分享你的经验和想法..." readOnly />
            </>
          )}
        </div>

        <div className="feed-tabs">
          {feedCategories.map(cat => (
            <button key={cat} className={`feed-category ${activeCategory === cat ? 'active' : ''}`} onClick={() => setActiveCategory(cat)}>{cat}</button>
          ))}
        </div>

        <div className="feed-filters">
          <div className="filter-tabs">
            {['全部', '@我的', '回复我的', '我关注的', '我发布的', '部门动态'].map(f => (
              <button key={f} className={`filter-tab ${activeFilter === f ? 'active' : ''}`} onClick={() => setActiveFilter(f)}>{f}</button>
            ))}
          </div>
          <div className="filter-search">
            <input type="text" placeholder="搜索我的动态" value={postSearch} onChange={e => setPostSearch(e.target.value)} />
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#86909c">
              <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
            </svg>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {filteredPosts.map(post => (
            <div key={post.id} style={{ padding: '20px 0', borderBottom: '1px solid var(--bg-hover)' }}>
              <div style={{ display: 'flex', gap: 12 }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--primary-color)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 500, flexShrink: 0 }}>
                  {post.avatar}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <span style={{ fontSize: 14, fontWeight: 500 }}>{post.author}</span>
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{post.dept}</span>
                    <span style={{ fontSize: 11, padding: '1px 6px', background: '#f0f4ff', color: 'var(--primary-color)', borderRadius: 3 }}>{post.type}</span>
                  </div>
                  <div style={{ fontSize: 13, lineHeight: 1.8, marginBottom: 10 }}>{post.content}</div>
                  <div style={{ display: 'flex', gap: 16, fontSize: 12, color: 'var(--text-muted)' }}>
                    <span>{post.timeStr}</span>
                    <span onClick={() => { if (!likedPosts.has(post.id)) { feedApi.like(post.id); setLikedPosts(prev => { const next = new Set(prev); next.add(post.id); return next; }); } }} style={{ cursor: 'pointer', color: likedPosts.has(post.id) ? 'var(--primary-color)' : 'var(--text-muted)', fontWeight: likedPosts.has(post.id) ? 500 : 400 }}>👍 {post.likes + (likedPosts.has(post.id) ? 1 : 0)}</span>
                    <span onClick={() => { if (!commentedPosts.has(post.id)) { feedApi.comment(post.id); setCommentedPosts(prev => { const next = new Set(prev); next.add(post.id); return next; }); } }} style={{ cursor: 'pointer', color: commentedPosts.has(post.id) ? 'var(--primary-color)' : 'var(--text-muted)' }}>💬 {post.comments + (commentedPosts.has(post.id) ? 1 : 0)}</span>
                    <span onClick={() => { if (!sharedPosts.has(post.id)) { feedApi.share(post.id); setSharedPosts(prev => { const next = new Set(prev); next.add(post.id); return next; }); } }} style={{ cursor: 'pointer', color: sharedPosts.has(post.id) ? 'var(--success)' : 'var(--text-muted)' }}>{sharedPosts.has(post.id) ? '✓ 已分享' : '↗ 分享'}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {filteredPosts.length === 0 && (
            <div style={{ padding: '60px 0', textAlign: 'center' }}>
              <svg width="60" height="60" viewBox="0 0 120 120" fill="#e5e6eb">
                <rect width="120" height="120" rx="12"/>
                <rect x="35" y="38" width="50" height="5" rx="2" fill="#c9cdd4"/>
                <rect x="30" y="52" width="60" height="5" rx="2" fill="#c9cdd4"/>
              </svg>
              <p style={{ marginTop: 12, color: 'var(--text-muted)', fontSize: 13 }}>暂无匹配的动态</p>
            </div>
          )}
        </div>
      </div>
      {showAllAnnouncements && (
        <div onClick={() => setShowAllAnnouncements(false)} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'white', borderRadius: 12, width: 520, padding: 28,
            boxShadow: '0 8px 40px rgba(0,0,0,0.12)'
          }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>全部公告</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {announcements.map((a, i) => (
                <div key={i} style={{ padding: '14px 0', borderBottom: i < announcements.length - 1 ? '1px solid var(--bg-hover)' : 'none' }}>
                  <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 4 }}>{a.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{a.dept} · {a.time}</div>
                </div>
              ))}
            </div>
            <button onClick={() => setShowAllAnnouncements(false)} style={{
              marginTop: 20, padding: '8px 20px', background: 'var(--primary-color)', color: 'white',
              border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer', width: '100%'
            }}>关闭</button>
          </div>
        </div>
      )}
    </div>
  );
}
