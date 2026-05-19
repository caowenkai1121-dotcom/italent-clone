import { useState, useEffect } from 'react';
import { systemSettingApi, type SystemSettingItem } from '../api/client';

interface SettingField {
  key: string;
  label: string;
  type: 'text' | 'toggle' | 'select' | 'number' | 'textarea';
  options?: string[];
  placeholder?: string;
  defaultValue?: string;
}

interface Props {
  title: string;
  description: string;
  moduleKey: string;
  fields: SettingField[];
}

const labelStyle: React.CSSProperties = { fontSize: 13, color: '#4e5969', marginBottom: 4, fontWeight: 500 };
const inputStyle: React.CSSProperties = { padding: '7px 12px', border: '1px solid #e5e6eb', borderRadius: 4, fontSize: 13, outline: 'none', width: '100%', boxSizing: 'border-box' };

export default function ModuleSettings({ title, description, moduleKey, fields }: Props) {
  const [settings, setSettings] = useState<SystemSettingItem[]>([]);
  const [values, setValues] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);
  useEffect(() => {
    systemSettingApi.list().then(res => {
      const data = res.data || [];
      setSettings(data);
      const map: Record<string, string> = {};
      fields.forEach(f => {
        const existing = data.find((s: SystemSettingItem) => s.settingKey === `${moduleKey}.${f.key}`);
        map[f.key] = existing?.settingValue ?? f.defaultValue ?? '';
      });
      setValues(map);
    }).catch(() => {
      const map: Record<string, string> = {};
      fields.forEach(f => { map[f.key] = f.defaultValue ?? ''; });
      setValues(map);
    });
  }, []);

  const handleChange = (key: string, value: string) => {
    setValues(prev => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const handleSave = () => {
    const entries = Object.entries(values).map(([key, value]) => ({
      settingKey: `${moduleKey}.${key}`,
      settingValue: String(value),
    }));
    systemSettingApi.saveBatch(entries).then(() => {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }).catch(() => {
      setError('保存失败，请重试');
    });
  };

  return (
    <div style={{ background: '#fff', borderRadius: 8, border: '1px solid #f2f3f5' }}>
      <div style={{ padding: '16px 20px', borderBottom: '1px solid #f2f3f5' }}>
        <span style={{ fontSize: 14, fontWeight: 500 }}>{title}</span>
        <span style={{ fontSize: 12, color: '#86909c', marginLeft: 8 }}>{description}</span>
      </div>
      <div style={{ padding: 20 }}>
        <div style={{ display: 'grid', gap: 16, maxWidth: 600 }}>
          {fields.map(f => (
            <div key={f.key}>
              <div style={labelStyle}>{f.label}</div>
              {f.type === 'toggle' ? (
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <div
                    onClick={() => handleChange(f.key, values[f.key] === 'true' ? 'false' : 'true')}
                    style={{
                      width: 40, height: 22, borderRadius: 11, background: values[f.key] === 'true' ? '#3370ff' : '#c9cdd4',
                      position: 'relative', transition: 'background 0.2s',
                    }}>
                    <div style={{
                      position: 'absolute', top: 2, left: values[f.key] === 'true' ? 20 : 2,
                      width: 18, height: 18, borderRadius: '50%', background: '#fff',
                      transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                    }} />
                  </div>
                  <span style={{ fontSize: 13, color: '#4e5969' }}>{values[f.key] === 'true' ? '已开启' : '已关闭'}</span>
                </label>
              ) : f.type === 'select' && f.options ? (
                <select value={values[f.key] || ''} onChange={e => handleChange(f.key, e.target.value)}
                  style={{ ...inputStyle, width: '100%', background: '#fff' }}>
                  {f.options.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              ) : f.type === 'textarea' ? (
                <textarea rows={3} value={values[f.key] || ''} onChange={e => handleChange(f.key, e.target.value)}
                  placeholder={f.placeholder} style={{ ...inputStyle, resize: 'vertical' }} />
              ) : (
                <input type={f.type === 'number' ? 'number' : 'text'} value={values[f.key] || ''}
                  onChange={e => handleChange(f.key, e.target.value)} placeholder={f.placeholder}
                  style={inputStyle} />
              )}
            </div>
          ))}
        </div>
        <div style={{ marginTop: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={handleSave}
            style={{ padding: '8px 24px', background: '#3370ff', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13, fontWeight: 500 }}>
            保存设置
          </button>
          {saved && <span style={{ fontSize: 12, color: '#00b42a' }}>设置已保存</span>}
        </div>
      </div>
    </div>
  );
}
