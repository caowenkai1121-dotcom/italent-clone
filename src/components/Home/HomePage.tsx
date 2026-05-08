import { useState } from 'react';
import { useShortcut } from '../Layout/ShortcutContext';
import './Home.css';

interface AppCard {
  name: string;
  icon: string;
  color: string;
}

interface TodoItem {
  id: number;
  title: string;
  applicant: string;
  type: string;
  time: string;
  status: 'pending' | 'done' | 'applied';
}

const todoData: TodoItem[] = [
  { id: 1, title: '张三的年假申请', applicant: '张三', type: '请假审批', time: '2026-05-08 09:30', status: 'pending' },
  { id: 2, title: '李四的报销申请', applicant: '李四', type: '报销审批', time: '2026-05-08 08:15', status: 'pending' },
  { id: 3, title: '王五的出差申请', applicant: '王五', type: '出差审批', time: '2026-05-07 17:20', status: 'pending' },
  { id: 4, title: '赵六的加班申请', applicant: '赵六', type: '加班审批', time: '2026-05-07 16:45', status: 'pending' },
  { id: 5, title: '孙七的外出申请', applicant: '孙七', type: '公出审批', time: '2026-05-07 15:10', status: 'pending' },
  { id: 6, title: '陈八的调岗申请', applicant: '陈八', type: '调动审批', time: '2026-05-07 14:00', status: 'done' },
  { id: 7, title: '周九的休假申请', applicant: '周九', type: '请假审批', time: '2026-05-07 11:30', status: 'done' },
  { id: 8, title: '吴十的合同审批', applicant: '吴十', type: '合同审批', time: '2026-05-06 10:00', status: 'done' },
  { id: 9, title: '我的请假申请', applicant: 'admin', type: '请假审批', time: '2026-05-06 09:30', status: 'applied' },
  { id: 10, title: '我的报销申请', applicant: 'admin', type: '报销审批', time: '2026-05-05 14:00', status: 'applied' },
  { id: 11, title: '我的年假申请', applicant: 'admin', type: '请假审批', time: '2026-05-04 08:30', status: 'applied' },
];

const myApps: AppCard[] = [
  { name: '文化激励', icon: '🏆', color: '#3370ff' },
  { name: '开放应用连接', icon: '🔗', color: '#00b42a' },
  { name: '北森iTalent', icon: '🏢', color: '#ff7d00' },
  { name: '操作日志', icon: '📋', color: '#722ed1' },
  { name: '企业设置', icon: '⚙️', color: '#f53f3f' },
];

const employeeApps: AppCard[] = [
  { name: '动态', icon: '📢', color: '#3370ff' },
  { name: '日程', icon: '📅', color: '#00b42a' },
  { name: '我的工资', icon: '💰', color: '#ff7d00' },
  { name: '我的审批', icon: '✅', color: '#722ed1' },
  { name: '我的档案', icon: '📁', color: '#14c9c9' },
  { name: '我的假勤', icon: '🕐', color: '#f77234' },
  { name: '自助申请', icon: '📝', color: '#3370ff' },
  { name: '我的招聘', icon: '💼', color: '#00b42a' },
  { name: '我的签署', icon: '✍️', color: '#ff7d00' },
  { name: '常用功能', icon: '⭐', color: '#722ed1' },
  { name: '我的融入计划', icon: '🎯', color: '#14c9c9' },
  { name: '报表', icon: '📊', color: '#f77234' },
];

const tabLabels: Record<string, string> = { pending: '待处理', done: '已处理', applied: '已申请' };

export default function HomePage({ onNavigate, username }: { onNavigate: (path: string) => void; username?: string }) {
  const { openShortcutModal } = useShortcut();
  const [activeTodoTab, setActiveTodoTab] = useState<string>('pending');
  const [todoSearch, setTodoSearch] = useState('');
  const [selectedTodo, setSelectedTodo] = useState<TodoItem | null>(null);
  const today = new Date();
  const weekDays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

  const pathMap: Record<string, string> = {
    '动态': '/dynamic',
    '日程': '/schedule',
    '我的工资': '/salary',
    '我的审批': '/approval',
    '我的档案': '/profile',
    '我的假勤': '/attendance',
    '自助申请': '/self-service',
    '我的招聘': '/recruitment',
    '我的签署': '/sign',
    '常用功能': '/common',
    '我的融入计划': '/integration',
    '报表': '/reports',
  };

  const filteredTodos = todoData
    .filter(t => t.status === activeTodoTab)
    .filter(t => !todoSearch || t.title.toLowerCase().includes(todoSearch.toLowerCase()) || t.applicant.toLowerCase().includes(todoSearch.toLowerCase()));

  const dateStr = `${today.getFullYear()}年${today.getMonth() + 1}月${today.getDate()}日 ${weekDays[today.getDay()]}`;

  return (
    <div className="home-page">
      <div style={{
        background: 'linear-gradient(135deg, #3370ff 0%, #5b8cff 100%)',
        borderRadius: 8, padding: '18px 24px', marginBottom: 16,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        color: 'white'
      }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>
            {today.getHours() < 12 ? '早上好' : today.getHours() < 18 ? '下午好' : '晚上好'}，{username || 'admin'}
          </div>
          <div style={{ fontSize: 12, opacity: 0.8 }}>{dateStr} · 祝你工作愉快！</div>
        </div>
        <div style={{ fontSize: 14, opacity: 0.85, textAlign: 'right' }}>
          <div>待办事项 <b>{todoData.filter(t => t.status === 'pending').length}</b> 条</div>
        </div>
      </div>

      <div style={{
        background: 'white', borderRadius: 8, padding: '12px 20px', marginBottom: 16,
        border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: 12
      }}>
        <span style={{ fontSize: 14 }}>📢</span>
        <span style={{ fontSize: 13, color: 'var(--text-secondary)', flex: 1 }}>
          【公告】Q2绩效考核已于5月6日启动，请在5月20日前完成自评 —— 查看详情
        </span>
        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>2026-05-06</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 16 }}>
        {[
          { label: '待审批', count: 5, path: '/approval/todo', color: '#ff7d00' },
          { label: '待签署', count: 2, path: '/sign', color: '#3370ff' },
          { label: '我的日程', count: 4, path: '/schedule', color: '#00b42a' },
          { label: '融入任务', count: 4, path: '/integration', color: '#722ed1' },
        ].map(item => (
          <div key={item.label} onClick={() => onNavigate(item.path)} style={{
            background: 'white', borderRadius: 8, padding: '14px 16px', cursor: 'pointer',
            border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between',
            alignItems: 'center', transition: 'box-shadow 0.2s'
          }}
          onMouseEnter={e => (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)'}
          onMouseLeave={e => (e.currentTarget as HTMLElement).style.boxShadow = 'none'}
          >
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{item.label}</span>
            <span style={{ fontSize: 20, fontWeight: 700, color: item.color }}>{item.count}</span>
          </div>
        ))}
      </div>

      <div className="home-section">
        <div className="section-header">
          <span className="section-title">我的应用</span>
          <button className="section-setting" onClick={openShortcutModal}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#86909c">
              <path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 00.12-.61l-1.92-3.32a.488.488 0 00-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 00-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.07.62-.07.94s.02.64.07.94l-2.03 1.58a.49.49 0 00-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/>
            </svg>
            设置
          </button>
        </div>
        <div className="app-grid">
          {myApps.map(app => (
            <div key={app.name} className="app-card" onClick={() => onNavigate(pathMap[app.name] || '/')}>
              <div className="app-card-icon" style={{ background: app.color + '15' }}>
                <span>{app.icon}</span>
              </div>
              <span className="app-card-name">{app.name}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="home-section">
        <div className="section-header">
          <span className="section-title">员工自助</span>
          <button className="section-setting" onClick={openShortcutModal}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#86909c">
              <path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 00.12-.61l-1.92-3.32a.488.488 0 00-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 00-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.07.62-.07.94s.02.64.07.94l-2.03 1.58a.49.49 0 00-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/>
            </svg>
            设置
          </button>
        </div>
        <div className="app-grid">
          {employeeApps.map(app => (
            <div key={app.name} className="app-card" onClick={() => onNavigate(pathMap[app.name] || '/')}>
              <div className="app-card-icon" style={{ background: app.color + '15' }}>
                <span>{app.icon}</span>
              </div>
              <span className="app-card-name">{app.name}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="home-section">
        <div className="todo-tabs">
          {(['pending', 'done', 'applied'] as const).map(tab => (
            <button
              key={tab}
              className={`todo-tab ${activeTodoTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTodoTab(tab)}
            >{tabLabels[tab]}</button>
          ))}
        </div>
        <div className="todo-search">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="#86909c">
            <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
          </svg>
          <input type="text" placeholder="搜索内容/发起人" value={todoSearch} onChange={e => setTodoSearch(e.target.value)} />
          <button className="todo-center-btn" onClick={() => onNavigate('/approval/todo')}>
            待办中心
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3h-4.18C14.4 1.84 13.3 1 12 1S9.6 1.84 9.18 3H5C3.9 3 3 3.9 3 5v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm-2 14l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/></svg>
          </button>
        </div>
        {filteredTodos.length === 0 ? (
          <div className="todo-empty">
            <svg width="60" height="60" viewBox="0 0 120 120" fill="#e5e6eb">
              <rect width="120" height="120" rx="12"/>
              <rect x="40" y="35" width="40" height="4" rx="2" fill="#c9cdd4"/>
              <rect x="35" y="48" width="50" height="4" rx="2" fill="#c9cdd4"/>
              <rect x="38" y="61" width="44" height="4" rx="2" fill="#c9cdd4"/>
            </svg>
            <p className="todo-empty-title">暂无{tabLabels[activeTodoTab]}</p>
            <p className="todo-empty-desc">成功是清晨醒来，对自己的人生充满期待。</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {filteredTodos.map(todo => (
              <div key={todo.id} onClick={() => setSelectedTodo(todo)} style={{
                display: 'flex', alignItems: 'center', padding: '14px 0', fontSize: 13,
                borderBottom: '1px solid #f5f6f7', cursor: 'pointer'
              }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#f0f4ff', color: '#3370ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, marginRight: 12, flexShrink: 0 }}>
                  {todo.applicant[0]}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 500 }}>{todo.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                    {todo.type} · {todo.applicant}
                  </div>
                </div>
                <div style={{ textAlign: 'right', color: 'var(--text-muted)', fontSize: 12 }}>
                  <div>{todo.time.split(' ')[0]}</div>
                  <div style={{ marginTop: 2 }}>{todo.time.split(' ')[1]}</div>
                </div>
              </div>
            ))}
            <div style={{ padding: '12px 0', fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' }}>
              共 {filteredTodos.length} 条记录
            </div>
          </div>
        )}
      </div>

      <div className="home-section" style={{ marginTop: 16 }}>
        <div className="section-header">
          <span className="section-title">最近动态</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {[
            { text: '张三 提交了年假申请', time: '10分钟前', icon: '🏖' },
            { text: '李总监 审批通过了你的加班申请', time: '30分钟前', icon: '✅' },
            { text: 'HR小助手 发布了一条公告', time: '1小时前', icon: '📢' },
            { text: '薪酬系统 生成了4月工资单', time: '2小时前', icon: '💰' },
            { text: '王五 评论了你的动态', time: '3小时前', icon: '💬' },
          ].map((activity, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '12px 0', borderBottom: i < 4 ? '1px solid #f5f6f7' : 'none',
              fontSize: 13
            }}>
              <span style={{ fontSize: 18 }}>{activity.icon}</span>
              <span style={{ flex: 1, color: 'var(--text-secondary)' }}>{activity.text}</span>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{activity.time}</span>
            </div>
          ))}
        </div>
      </div>
      {selectedTodo && (
        <div onClick={() => setSelectedTodo(null)} style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'white', borderRadius: 12, width: 440, padding: 28,
            boxShadow: '0 8px 40px rgba(0,0,0,0.12)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600 }}>{selectedTodo.title}</h3>
              <button onClick={() => setSelectedTodo(null)} style={{
                background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: 'var(--text-muted)', padding: 4
              }}>×</button>
            </div>
            <div style={{ background: '#fafbfc', borderRadius: 8, padding: 16, marginBottom: 16 }}>
              {[
                { label: '类型', value: selectedTodo.type },
                { label: '申请人', value: selectedTodo.applicant },
                { label: '提交时间', value: selectedTodo.time },
                { label: '状态', value: selectedTodo.status === 'pending' ? '待处理' : selectedTodo.status === 'done' ? '已处理' : '已申请' },
              ].map(row => (
                <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
                  <span style={{ color: 'var(--text-muted)' }}>{row.label}</span>
                  <span style={{ color: row.label === '状态' ? (selectedTodo.status === 'pending' ? '#ff7d00' : '#00b42a') : 'var(--text-primary)', fontWeight: row.label === '状态' ? 500 : 400 }}>{row.value}</span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setSelectedTodo(null)} style={{
                flex: 1, padding: '8px 20px', border: '1px solid var(--border-color)', borderRadius: 6,
                background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)'
              }}>关闭</button>
              <button onClick={() => { setSelectedTodo(null); onNavigate('/approval/todo'); }} style={{
                flex: 1, padding: '8px 20px', background: 'var(--primary-color)', color: 'white',
                border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer'
              }}>前往审批</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
