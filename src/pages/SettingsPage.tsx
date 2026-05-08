export default function SettingsPage() {
  return (
    <div style={{ height: '100%', maxWidth: 1000, margin: '0 auto' }}>
      <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>应用设置</h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ background: 'white', borderRadius: 8, padding: 24 }}>
          <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>基本设置</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px 0', fontSize: 13 }}>
            <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>应用名称</span>
            <input style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}
              defaultValue="iTalent" />
            <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>默认语言</span>
            <select style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
              <option>简体中文</option>
              <option>English</option>
              <option>繁體中文</option>
            </select>
            <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>时区</span>
            <select style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
              <option>(GMT+08:00) 北京时间</option>
              <option>(GMT+09:00) 东京时间</option>
              <option>(GMT+00:00) 伦敦时间</option>
            </select>
          </div>
        </div>

        <div style={{ background: 'white', borderRadius: 8, padding: 24 }}>
          <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>安全设置</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '12px 0', fontSize: 13 }}>
            <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>密码复杂度</span>
            <select style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
              <option>中（8位以上含字母数字）</option>
              <option>高（8位以上含大小写字母数字符号）</option>
              <option>低（6位以上）</option>
            </select>
            <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>登录失败锁定</span>
            <select style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
              <option>5次失败后锁定30分钟</option>
              <option>3次失败后锁定15分钟</option>
              <option>不锁定</option>
            </select>
            <span style={{ color: 'var(--text-muted)', padding: '8px 0' }}>会话超时</span>
            <select style={{ padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13 }}>
              <option>4小时</option>
              <option>2小时</option>
              <option>8小时</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
          <button style={{
            padding: '8px 24px', background: 'white', border: '1px solid var(--border-color)',
            borderRadius: 4, fontSize: 14, cursor: 'pointer', color: 'var(--text-secondary)'
          }}>取消</button>
          <button style={{
            padding: '8px 24px', background: 'var(--primary-color)', color: 'white',
            border: 'none', borderRadius: 4, fontSize: 14, cursor: 'pointer'
          }}>保存设置</button>
        </div>
      </div>
    </div>
  );
}
