import './DetailModal.css';

export interface DetailModalProps {
  visible: boolean;
  title: string;
  onClose: () => void;
  fields?: { label: string; value: string }[];
  children?: React.ReactNode;
  footer?: React.ReactNode;
}

export default function DetailModal({ visible, title, onClose, fields, children, footer }: DetailModalProps) {
  if (!visible) return null;
  return (
    <div className="detail-modal-overlay" onClick={onClose}>
      <div className="detail-modal-content" onClick={e => e.stopPropagation()} role="dialog" aria-label={title}>
        <div className="detail-modal-header">
          <h3>{title}</h3>
          <button className="detail-modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="detail-modal-body">
          {fields ? (
            <div className="detail-modal-fields">
              {fields.map((f, _i) => (
                <div key={_i} className="detail-modal-field">
                  <span className="detail-modal-field-label">{f.label}</span>
                  <span className="detail-modal-field-value">{f.value}</span>
                </div>
              ))}
            </div>
          ) : children}
        </div>
        {footer && <div className="detail-modal-footer">{footer}</div>}
      </div>
    </div>
  );
}
