import { useState } from 'react';

const notificationToggles = [
  { label: '审批通知', desc: '待审批事项到达时通知', email: true, sms: false, app: true },
  { label: '公告通知', desc: '公司公告发布时通知', email: true, sms: true, app: true },
  { label: '打卡提醒', desc: '上下班打卡前提醒', email: false, sms: false, app: true },
  { label: '薪酬通知', desc: '工资单生成时通知', email: true, sms: false, app: true },
  { label: '动态提醒', desc: '有人@我或回复我的动态时通知', email: false, sms: false, app: true },
  { label: '系统通知', desc: '系统升级或维护通知', email: true, sms: true, app: true },
];

export default function SettingsPage() {
  const [saved, setSaved] = useState(false);
  const [notifToggles, setNotifToggles] = useState(notificationToggles);
  const [appName, setAppName] = useState('iTalent');
  const [language, setLanguage] = useState('简体中文');
  const [timezone, setTimezone] = useState('(GMT+08:00) 北京时间');
  const [pwdComplexity, setPwdComplexity] = useState('中（8位以上含字母数字）');
  const [lockPolicy, setLockPolicy] = useState('5次失败后锁定30分钟');
  const [sessionTimeout, setSessionTimeout] = useState('4小时');
  const [passwordForm, setPasswordForm] = useState<Record<string, string>>({});

  return (
    <div style={{ height: '100%', maxWidth: 1000, margin: '0 auto' }}>
      <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>应用设置</h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ background: 'white', borderRadius: 8, padding: 24 }}>
          <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>基本设置</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px 0', fontSize: 13 }}>
            <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>应用名称</span>
            <input value={appName} onChange={e => setAppName(e.target.value)} style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
            <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>默认语言</span>
            <select value={language} onChange={e => setLanguage(e.target.value)} style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
              <option>简体中文</option>
              <option>English</option>
              <option>繁體中文</option>
            </select>
            <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>时区</span>
            <select value={timezone} onChange={e => setTimezone(e.target.value)} style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
              <option>(GMT+08:00) 北京时间</option>
              <option>(GMT+09:00) 东京时间</option>
              <option>(GMT+00:00) 伦敦时间</option>
            </select>
          </div>
        </div>

        <div style={{ background: 'white', borderRadius: 8, padding: 24 }}>
          <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>通知设置</h4>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', background: '#fafbfc' }}>
                <th style={{ ...thStyle, textAlign: 'left' }}>通知类型</th>
                <th style={{ ...thStyle, textAlign: 'left' }}>说明</th>
                <th style={{ ...thStyle, textAlign: 'center', width: 80 }}>邮件</th>
                <th style={{ ...thStyle, textAlign: 'center', width: 80 }}>短信</th>
                <th style={{ ...thStyle, textAlign: 'center', width: 80 }}>App内</th>
              </tr>
            </thead>
            <tbody>
              {notifToggles.map((n, i) => (
                <tr key={n.label} style={{ borderBottom: i < notificationToggles.length - 1 ? '1px solid #f5f6f7' : 'none' }}>
                  <td style={{ ...nLabelStyle }}>{n.label}</td>
                  <td style={{ ...nDescStyle }}>{n.desc}</td>
                  <td style={{ textAlign: 'center', padding: '10px 0' }}>
                    <Toggle on={n.email} onClick={() => setNotifToggles(prev => prev.map((t, j) => j === i ? { ...t, email: !t.email } : t))} />
                  </td>
                  <td style={{ textAlign: 'center', padding: '10px 0' }}>
                    <Toggle on={n.sms} onClick={() => setNotifToggles(prev => prev.map((t, j) => j === i ? { ...t, sms: !t.sms } : t))} />
                  </td>
                  <td style={{ textAlign: 'center', padding: '10px 0' }}>
                    <Toggle on={n.app} onClick={() => setNotifToggles(prev => prev.map((t, j) => j === i ? { ...t, app: !t.app } : t))} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ background: 'white', borderRadius: 8, padding: 24 }}>
          <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>安全设置</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px 0', fontSize: 13 }}>
            <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>密码复杂度</span>
            <select value={pwdComplexity} onChange={e => setPwdComplexity(e.target.value)} style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
              <option>中（8位以上含字母数字）</option>
              <option>高（8位以上含大小写字母数字符号）</option>
              <option>低（6位以上）</option>
            </select>
            <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>登录失败锁定</span>
            <select value={lockPolicy} onChange={e => setLockPolicy(e.target.value)} style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
              <option>5次失败后锁定30分钟</option>
              <option>3次失败后锁定15分钟</option>
              <option>不锁定</option>
            </select>
            <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>会话超时</span>
            <select value={sessionTimeout} onChange={e => setSessionTimeout(e.target.value)} style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
              <option>4小时</option>
              <option>2小时</option>
              <option>8小时</option>
            </select>
          </div>
        </div>

        <div style={{ background: 'white', borderRadius: 8, padding: 24 }}>
          <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>修改密码</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px 0', fontSize: 13, maxWidth: 480 }}>
            {[
              { label: '当前密码', placeholder: '请输入当前密码' },
              { label: '新密码', placeholder: '请输入新密码' },
              { label: '确认密码', placeholder: '请再次输入新密码' },
            ].map(f => (
              <div key={f.label} style={{ display: 'contents' }}>
                <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>{f.label}</span>
                <input type="password" placeholder={f.placeholder} value={passwordForm[f.label] || ''} onChange={e => setPasswordForm(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }} />
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, alignItems: 'center' }}>
          {saved && <span style={{ fontSize: 13, color: '#00b42a' }}>✓ 设置已保存</span>}
          <button onClick={() => { setSaved(false); setPasswordForm({}); }} style={{
            padding: '8px 24px', background: 'white', border: '1px solid var(--border-color)',
            borderRadius: 4, fontSize: 14, cursor: 'pointer', color: 'var(--text-secondary)'
          }}>取消</button>
          <button onClick={() => { setSaved(true); setPasswordForm({}); }} style={{
            padding: '8px 24px', background: 'var(--primary-color)', color: 'white',
            border: 'none', borderRadius: 4, fontSize: 14, cursor: 'pointer'
          }}>保存设置</button>
        </div>
      </div>
    </div>
  );
}

function Toggle({ on, onClick }: { on: boolean; onClick?: () => void }) {
  return (
    <span onClick={onClick} style={{
      display: 'inline-block', width: 40, height: 22, borderRadius: 11,
      background: on ? '#3370ff' : '#c9cdd4', position: 'relative',
      transition: 'background 0.2s', verticalAlign: 'middle',
      cursor: onClick ? 'pointer' : 'default'
    }}>
      <span style={{
        position: 'absolute', top: 2, left: on ? 20 : 2, width: 18, height: 18,
        borderRadius: '50%', background: 'white', transition: 'left 0.2s',
        boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
      }} />
    </span>
  );
}

const thStyle: React.CSSProperties = { padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', fontWeight: 400 };
const nLabelStyle: React.CSSProperties = { padding: '10px 16px', fontSize: 13, fontWeight: 500 };
const nDescStyle: React.CSSProperties = { padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)' };
