import { useState, useEffect, useCallback } from 'react';
import { settingsApi, systemSettingApi, reportApi, type SystemSettingItem, type ReportSubscription } from '../api/client';
import type { NotificationSetting } from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';

export default function SettingsPage() {
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  useEffect(() => { if (saveError) { const t = setTimeout(() => setSaveError(null), 5000); return () => clearTimeout(t); } }, [saveError]);
  const [notifToggles, setNotifToggles] = useState<NotificationSetting[]>([]);
  const [notifLoading, setNotifLoading] = useState(true);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [appName, setAppName] = useState('iTalent');
  const [language, setLanguage] = useState('简体中文');
  const [timezone, setTimezone] = useState('(GMT+08:00) 北京时间');
  const [pwdComplexity, setPwdComplexity] = useState('中（8位以上含字母数字）');
  const [lockPolicy, setLockPolicy] = useState('5次失败后锁定30分钟');
  const [sessionTimeout, setSessionTimeout] = useState('4小时');
  const [passwordForm, setPasswordForm] = useState<Record<string, string>>({});
  const [subscriptions, setSubscriptions] = useState<ReportSubscription[]>([]);
  const [subLoading, setSubLoading] = useState(true);
  const [subShowForm, setSubShowForm] = useState(false);
  const [subEditingId, setSubEditingId] = useState<number | null>(null);
  const [subForm, setSubForm] = useState<Record<string, string>>({});

  const subFields: FormField[] = [
    { key: 'reportName', label: '报表名称', required: true },
    { key: 'frequency', label: '频率', type: 'select', options: ['每日', '每周', '每月', '每季度'] },
    { key: 'recipients', label: '接收人', placeholder: '邮箱地址，逗号分隔' },
    { key: 'format', label: '格式', type: 'select', options: ['PDF', 'Excel', 'CSV'] },
    { key: 'status', label: '状态', type: 'select', options: ['启用', '停用'] },
    { key: 'nextRun', label: '下次执行' },
  ];

  const loadSubscriptions = useCallback(() => {
    reportApi.subscriptions().then(res => {
      setSubscriptions(res.data); setSubLoading(false);
    }).catch(() => { setSubscriptions([]); setSubLoading(false); });
  }, []);

  const openSubCreate = () => { setSubEditingId(null); setSubForm({}); setSubShowForm(true); };
  const openSubEdit = (s: ReportSubscription) => {
    setSubEditingId(s.id);
    setSubForm({ reportName: s.reportName, frequency: s.frequency, recipients: s.recipients || '', format: s.format || '', status: s.status || '', nextRun: s.nextRun || '' });
    setSubShowForm(true);
  };
  const handleSubDelete = async (s: ReportSubscription) => {
    if (!window.confirm(`确定删除订阅「${s.reportName}」？`)) return;
    try { await reportApi.deleteSubscription(s.id); loadSubscriptions(); } catch { alert('删除失败'); }
  };
  const handleSubSubmit = async () => {
    if (!subForm.reportName) return;
    const data: Partial<ReportSubscription> = {
      reportName: subForm.reportName, frequency: subForm.frequency || '每日',
      recipients: subForm.recipients, format: subForm.format || 'PDF',
      status: subForm.status || '启用', nextRun: subForm.nextRun,
    };
    try {
      if (subEditingId) {
        await reportApi.updateSubscription(subEditingId, data);
      } else {
        await reportApi.createSubscription(data);
      }
    } catch { alert(subEditingId ? '更新失败' : '创建失败'); return; }
    setSubShowForm(false); setSubForm({}); setSubEditingId(null); loadSubscriptions();
  };

  useEffect(() => {
    let cancelled = false;
    loadSubscriptions();
    Promise.all([
      settingsApi.notifications(),
      systemSettingApi.list().then(res => res.data).catch(() => [] as SystemSettingItem[]),
    ]).then(([notifRes, settings]) => {
      if (!cancelled) {
        setNotifToggles(notifRes.data); setNotifLoading(false);
        const map: Record<string, string> = {};
        settings.forEach(s => { map[s.settingKey] = s.settingValue; });
        if (map.app_name) setAppName(map.app_name);
        if (map.default_language) setLanguage(map.default_language);
        if (map.timezone) setTimezone(map.timezone);
        if (map.password_complexity) setPwdComplexity(map.password_complexity);
        if (map.lock_policy) setLockPolicy(map.lock_policy);
        if (map.session_timeout) setSessionTimeout(map.session_timeout);
        setSettingsLoading(false);
      }
    }).catch(() => { if (!cancelled) { setNotifLoading(false); setSettingsLoading(false); } });
    return () => { cancelled = true; };
  }, []);

  if (settingsLoading) return <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>加载中...</div>;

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
              <tr style={{ borderBottom: '1px solid var(--border-color)', background: 'var(--bg-disabled)' }}>
                <th style={{ ...thStyle, textAlign: 'left' }}>通知类型</th>
                <th style={{ ...thStyle, textAlign: 'left' }}>说明</th>
                <th style={{ ...thStyle, textAlign: 'center', width: 80 }}>邮件</th>
                <th style={{ ...thStyle, textAlign: 'center', width: 80 }}>短信</th>
                <th style={{ ...thStyle, textAlign: 'center', width: 80 }}>App内</th>
              </tr>
            </thead>
            <tbody>
              {notifLoading ? (
                <tr><td colSpan={5} style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>加载中...</td></tr>
              ) : notifToggles.map((n, i) => (
                <tr key={n.id || i} style={{ borderBottom: i < notifToggles.length - 1 ? '1px solid var(--bg-hover)' : 'none' }}>
                  <td style={{ ...nLabelStyle }}>{n.label}</td>
                  <td style={{ ...nDescStyle }}>{n.description}</td>
                  <td style={{ textAlign: 'center', padding: '10px 0' }}>
                    <Toggle on={n.emailEnabled} onClick={() => setNotifToggles(prev => prev.map((t, j) => j === i ? { ...t, emailEnabled: !t.emailEnabled } : t))} />
                  </td>
                  <td style={{ textAlign: 'center', padding: '10px 0' }}>
                    <Toggle on={n.smsEnabled} onClick={() => setNotifToggles(prev => prev.map((t, j) => j === i ? { ...t, smsEnabled: !t.smsEnabled } : t))} />
                  </td>
                  <td style={{ textAlign: 'center', padding: '10px 0' }}>
                    <Toggle on={n.appEnabled} onClick={() => setNotifToggles(prev => prev.map((t, j) => j === i ? { ...t, appEnabled: !t.appEnabled } : t))} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ background: 'white', borderRadius: 8, padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h4 style={{ fontSize: 14, fontWeight: 600, margin: 0 }}>报表订阅</h4>
            <button onClick={openSubCreate} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>+ 新建订阅</button>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', background: 'var(--bg-disabled)' }}>
                <th style={{ ...thStyle, textAlign: 'left' }}>报表名称</th>
                <th style={{ ...thStyle, textAlign: 'left' }}>频率</th>
                <th style={{ ...thStyle, textAlign: 'left' }}>格式</th>
                <th style={{ ...thStyle, textAlign: 'left' }}>接收人</th>
                <th style={{ ...thStyle, textAlign: 'left' }}>状态</th>
                <th style={{ ...thStyle, textAlign: 'left' }}>下次执行</th>
                <th style={{ ...thStyle, textAlign: 'center', width: 120 }}>操作</th>
              </tr>
            </thead>
            <tbody>
              {subLoading ? (
                <tr><td colSpan={7} style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>加载中...</td></tr>
              ) : subscriptions.length === 0 ? (
                <tr><td colSpan={7} style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>暂无报表订阅</td></tr>
              ) : subscriptions.map((s, i) => (
                <tr key={s.id} style={{ borderBottom: i < subscriptions.length - 1 ? '1px solid var(--bg-hover)' : 'none' }}>
                  <td style={{ ...nLabelStyle }}>{s.reportName}</td>
                  <td style={{ ...nDescStyle, fontSize: 13 }}>{s.frequency}</td>
                  <td style={{ ...nDescStyle, fontSize: 13 }}>{s.format}</td>
                  <td style={{ ...nDescStyle, fontSize: 13 }}>{s.recipients}</td>
                  <td style={nDescStyle}>
                    <span style={{ padding: '2px 8px', borderRadius: 4, fontSize: 11, background: s.status === '启用' ? '#f0fff4' : '#fff7e6', color: s.status === '启用' ? 'var(--success)' : '#f7ba1e' }}>{s.status}</span>
                  </td>
                  <td style={{ ...nDescStyle, fontSize: 13 }}>{s.nextRun}</td>
                  <td style={{ textAlign: 'center', padding: '10px 0' }}>
                    <button style={{ background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: '2px 6px' }} onClick={() => openSubEdit(s)}>编辑</button>
                    <button style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontSize: 12, padding: '2px 6px' }} onClick={() => handleSubDelete(s)}>删除</button>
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
          {saved && <span style={{ fontSize: 13, color: 'var(--success)' }}>✓ 设置已保存</span>}
          {saveError && <span style={{ fontSize: 13, color: 'var(--danger)' }}>{saveError}</span>}
          <button onClick={() => { setSaved(false); setSaveError(null); setPasswordForm({}); }} style={{
            padding: '8px 24px', background: 'white', border: '1px solid var(--border-color)',
            borderRadius: 4, fontSize: 14, cursor: 'pointer', color: 'var(--text-secondary)'
          }} disabled={saving}>取消</button>
          <button onClick={async () => {
            setSaving(true); setSaved(false); setSaveError(null);
            try {
              await systemSettingApi.saveBatch([
                { settingKey: 'app_name', settingValue: appName },
                { settingKey: 'default_language', settingValue: language },
                { settingKey: 'timezone', settingValue: timezone },
                { settingKey: 'password_complexity', settingValue: pwdComplexity },
                { settingKey: 'lock_policy', settingValue: lockPolicy },
                { settingKey: 'session_timeout', settingValue: sessionTimeout },
              ]);
              setSaved(true);
              // Persist notification toggles
              const notificationsToUpdate = notifToggles.filter(n => n.id);
              await Promise.all(notificationsToUpdate.map(n =>
                settingsApi.updateNotification(n.id, {
                  emailEnabled: n.emailEnabled,
                  smsEnabled: n.smsEnabled,
                  appEnabled: n.appEnabled,
                }).catch(() => {})
              ));
            } catch {
              setSaveError('保存失败，请重试');
            } finally {
              setSaving(false);
            }
            setPasswordForm({});
          }} style={{
            padding: '8px 24px', background: 'var(--primary-color)', color: 'white',
            border: 'none', borderRadius: 4, fontSize: 14, cursor: saving ? 'default' : 'pointer',
            opacity: saving ? 0.7 : 1,
          }} disabled={saving}>{saving ? '保存中...' : '保存设置'}</button>
        </div>
      </div>
      <FormModal
        visible={subShowForm}
        title={subEditingId ? '编辑订阅' : '新建订阅'}
        fields={subFields}
        form={subForm}
        setForm={setSubForm}
        onClose={() => { setSubShowForm(false); setSubEditingId(null); setSubForm({}); }}
        onConfirm={handleSubSubmit}
      />
    </div>
  );
}

function Toggle({ on, onClick }: { on: boolean; onClick?: () => void }) {
  return (
    <span onClick={onClick} style={{
      display: 'inline-block', width: 40, height: 22, borderRadius: 11,
      background: on ? 'var(--primary-color)' : '#c9cdd4', position: 'relative',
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
