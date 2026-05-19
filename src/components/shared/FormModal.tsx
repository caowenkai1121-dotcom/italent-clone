import { useState, useCallback } from 'react';
import './DetailModal.css';

export interface OptionItem { label: string; value: string; }

export interface FormField {
  key: string; label: string; type?: 'text' | 'select' | 'date' | 'textarea' | 'number';
  options?: string[] | OptionItem[]; placeholder?: string; required?: boolean;
}

export interface FormModalProps {
  visible: boolean;
  title: string;
  onClose: () => void;
  fields: FormField[];
  form: Record<string, string>;
  setForm: (f: Record<string, string>) => void;
  onConfirm: () => void;
  confirmText?: string;
}

export default function FormModal({ visible, title, onClose, fields, form, setForm, onConfirm, confirmText }: FormModalProps) {
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateField = useCallback((field: FormField, value: string): string => {
    if (field.required && !value.trim()) {
      return `${field.label}不能为空`;
    }
    return '';
  }, []);

  const handleBlur = (field: FormField) => {
    setTouched(prev => ({ ...prev, [field.key]: true }));
    const error = validateField(field, form[field.key] ?? '');
    setErrors(prev => ({ ...prev, [field.key]: error }));
  };

  const handleChange = (field: FormField, value: string) => {
    setForm({ ...form, [field.key]: value });
    if (touched[field.key]) {
      const error = validateField(field, value);
      setErrors(prev => ({ ...prev, [field.key]: error }));
    }
  };

  const getFieldStyle = (field: FormField): React.CSSProperties => {
    const baseStyle: React.CSSProperties = {
      flex: 1, padding: '7px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13,
      transition: 'border-color 0.2s, box-shadow 0.2s',
    };
    if (!touched[field.key]) return baseStyle;
    const val = form[field.key] ?? '';
    if (field.required && !val.trim()) {
      return { ...baseStyle, borderColor: 'var(--danger)', boxShadow: '0 0 0 2px rgba(245,63,63,0.1)' };
    }
    if (field.required && val.trim()) {
      return { ...baseStyle, borderColor: 'var(--success)', boxShadow: '0 0 0 2px rgba(0,180,42,0.1)' };
    }
    return baseStyle;
  };

  if (!visible) return null;

  const renderField = (f: FormField) => {
    const val = form[f.key] ?? '';
    const fieldStyle = getFieldStyle(f);
    const error = errors[f.key];

    if (f.type === 'select' && f.options) {
      const options = f.options;
      const isStringArray = typeof options[0] === 'string';
      return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <select
            id={`form-field-${f.key}`}
            aria-label={f.label}
            aria-required={f.required}
            value={val}
            onChange={e => handleChange(f, e.target.value)}
            onBlur={() => handleBlur(f)}
            style={fieldStyle}
          >
            <option value="">请选择</option>
            {isStringArray
              ? (options as string[]).map(o => <option key={o} value={o}>{o}</option>)
              : (options as OptionItem[]).map(o => <option key={o.value} value={o.value}>{o.label}</option>)
            }
          </select>
          {touched[f.key] && error && <div className="form-field-error">{error}</div>}
        </div>
      );
    }
    if (f.type === 'textarea') {
      return (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <textarea
            id={`form-field-${f.key}`}
            aria-label={f.label}
            aria-required={f.required}
            rows={3}
            value={val}
            onChange={e => handleChange(f, e.target.value)}
            onBlur={() => handleBlur(f)}
            style={{ ...fieldStyle, resize: 'vertical' }}
            placeholder={f.placeholder}
          />
          {touched[f.key] && error && <div className="form-field-error">{error}</div>}
        </div>
      );
    }
    return (
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <input
          id={`form-field-${f.key}`}
          aria-label={f.label}
          aria-required={f.required}
          type={f.type === 'date' ? 'date' : f.type === 'number' ? 'number' : 'text'}
          value={val}
          onChange={e => handleChange(f, e.target.value)}
          onBlur={() => handleBlur(f)}
          style={fieldStyle}
          placeholder={f.placeholder}
        />
        {touched[f.key] && error && <div className="form-field-error">{error}</div>}
      </div>
    );
  };

  return (
    <div className="detail-modal-overlay" onClick={onClose}>
      <div className="detail-modal-content" onClick={e => e.stopPropagation()} style={{ width: 480 }} role="dialog" aria-label={title}>
        <div className="detail-modal-header">
          <h3>{title}</h3>
          <button className="detail-modal-close" onClick={onClose}>&times;</button>
        </div>
        <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12, maxHeight: '50vh', overflow: 'auto' }}>
          {fields.map(f => (
            <div key={f.key} style={{ display: 'flex', alignItems: f.type === 'textarea' ? 'flex-start' : 'center', gap: 12 }}>
              <span style={{ width: 72, fontSize: 13, color: 'var(--text-secondary)', flexShrink: 0, textAlign: 'right' }}>
                {f.required && <span className="form-field-required" aria-hidden="true">*</span>}<label htmlFor={`form-field-${f.key}`}>{f.label}</label>
              </span>
              {renderField(f)}
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', padding: '12px 20px', borderTop: '1px solid var(--content-bg)' }}>
          <button onClick={() => onClose()} style={{ padding: '8px 20px', border: '1px solid var(--border-color)', borderRadius: 6, background: 'white', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)' }}>取消</button>
          <button onClick={onConfirm} style={{ padding: '8px 20px', background: 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 6, fontSize: 13, cursor: 'pointer' }}>{confirmText || '确认'}</button>
        </div>
      </div>
    </div>
  );
}
