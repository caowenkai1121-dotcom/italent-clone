import { useState, useEffect } from 'react';
import { quickAppApi, type QuickApp } from '../../api/client';

interface ShortcutModalProps {
  visible: boolean;
  onClose: () => void;
}

function loadSelected(): string[] {
  try {
    const saved = localStorage.getItem('shortcuts');
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export default function ShortcutModal({ visible, onClose }: ShortcutModalProps) {
  const [available, setAvailable] = useState<string[]>([]);
  const [selected, setSelected] = useState<string[]>(loadSelected);

  useEffect(() => {
    quickAppApi.list({ category: 'shortcut' })
      .then(res => {
        const names: string[] = (res.data || []).map((app: QuickApp) => app.name);
        setAvailable(names);
      })
      .catch(() => setAvailable([]));
  }, []);

  const toggle = (name: string) => {
    setSelected(prev => prev.includes(name) ? prev.filter(s => s !== name) : [...prev, name]);
  };

  const handleSave = () => {
    localStorage.setItem('shortcuts', JSON.stringify(selected));
    onClose();
  };

  if (!visible) return null;

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 2000,
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    }} onClick={onClose}>
      <div style={{
        background: 'white', borderRadius: 8, width: 620, maxHeight: '80vh',
        display: 'flex', flexDirection: 'column', boxShadow: '0 8px 32px rgba(0,0,0,0.16)'
      }} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '16px 20px', borderBottom: '1px solid var(--border-color)'
        }}>
          <h3 style={{ fontSize: 16, fontWeight: 600 }}>设置快捷操作</h3>
          <button onClick={onClose} style={{
            background: 'none', border: 'none', fontSize: 20, color: 'var(--text-muted)',
            cursor: 'pointer', padding: '0 4px', lineHeight: 1
          }}>×</button>
        </div>

        {/* Body - Transfer style */}
        <div style={{ flex: 1, overflow: 'auto', padding: 20 }}>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>
            从可选功能中选择您常用的操作，已选中的将显示在顶部快捷入口
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {/* Available */}
            <div style={{
              border: '1px solid var(--border-color)', borderRadius: 6, overflow: 'hidden'
            }}>
              <div style={{
                padding: '8px 14px', background: '#fafbfc', fontSize: 13,
                fontWeight: 500, borderBottom: '1px solid var(--border-color)'
              }}>可选功能</div>
              <div style={{ padding: 8, maxHeight: 280, overflow: 'auto' }}>
                {available.filter(a => !selected.includes(a)).map(item => (
                  <div key={item} onClick={() => toggle(item)} style={{
                    padding: '8px 12px', fontSize: 13, cursor: 'pointer',
                    borderRadius: 4, color: 'var(--text-primary)',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                  }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = '#f0f4ff'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
                  >
                    {item}
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="#c9cdd4">
                      <path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z"/>
                    </svg>
                  </div>
                ))}
                {available.filter(a => !selected.includes(a)).length === 0 && (
                  <div style={{ padding: 20, textAlign: 'center', fontSize: 13, color: '#c9cdd4' }}>
                    所有功能已选中
                  </div>
                )}
              </div>
            </div>

            {/* Selected */}
            <div style={{
              border: '1px solid var(--primary-color)', borderRadius: 6, overflow: 'hidden'
            }}>
              <div style={{
                padding: '8px 14px', background: '#f0f4ff', fontSize: 13,
                fontWeight: 500, borderBottom: '1px solid var(--border-color)',
                color: 'var(--primary-color)'
              }}>已选功能 ({selected.length})</div>
              <div style={{ padding: 8, maxHeight: 280, overflow: 'auto' }}>
                {selected.map(item => (
                  <div key={item} onClick={() => toggle(item)} style={{
                    padding: '8px 12px', fontSize: 13, cursor: 'pointer',
                    borderRadius: 4, color: 'var(--primary-color)',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    background: '#fafbff'
                  }}>
                    {item}
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="var(--primary-color)">
                      <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                    </svg>
                  </div>
                ))}
                {selected.length === 0 && (
                  <div style={{ padding: 20, textAlign: 'center', fontSize: 13, color: '#c9cdd4' }}>
                    请从左侧选择功能
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          display: 'flex', justifyContent: 'flex-end', gap: 10,
          padding: '14px 20px', borderTop: '1px solid var(--border-color)'
        }}>
          <button onClick={onClose} style={{
            padding: '7px 20px', background: 'white', border: '1px solid var(--border-color)',
            borderRadius: 4, fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)'
          }}>取消</button>
          <button onClick={handleSave} style={{
            padding: '7px 20px', background: 'var(--primary-color)', color: 'white',
            border: 'none', borderRadius: 4, fontSize: 13, cursor: 'pointer'
          }}>确定</button>
        </div>
      </div>
    </div>
  );
}
