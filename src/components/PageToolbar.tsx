import { useState, useRef } from 'react';

interface PageToolbarProps {
  onImport?: (file: File) => void;
  onExport?: () => void;
  onSubmitApproval?: () => void;
  onWithdraw?: () => void;
  onUrge?: () => void;
  onFilter?: () => void;
  onBatchImport?: (file: File) => void;
  extraActions?: { label: string; onClick: () => void }[];
  showFilter?: boolean;
  showApproval?: boolean;
  showImport?: boolean;
  showExport?: boolean;
}

export default function PageToolbar({
  onImport, onExport, onSubmitApproval, onWithdraw, onUrge,
  onFilter, onBatchImport, extraActions, showFilter = true,
  showApproval = true, showImport = true, showExport = true,
}: PageToolbarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [toast, setToast] = useState<string | null>(null);

  const toast_ = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  };

  const handleImport = () => fileInputRef.current?.click();
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (onImport) onImport(file);
      else if (onBatchImport) onBatchImport(file);
      else toast_(`已选择文件: ${file.name}`);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div style={{ position: 'relative' }}>
      {toast && (
        <div style={{
          position: 'fixed', top: 20, left: '50%', transform: 'translateX(-50%)',
          background: 'var(--primary-color)', color: 'white', padding: '8px 20px',
          borderRadius: 4, fontSize: 13, zIndex: 9999, boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        }}>
          {toast}
        </div>
      )}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        {showApproval && (
          <>
            {onSubmitApproval ? (
              <button onClick={onSubmitApproval} className="toolbar-btn toolbar-btn-danger">提交审批</button>
            ) : (
              <button onClick={() => toast_('请选择要提交审批的记录')} className="toolbar-btn toolbar-btn-danger">提交审批</button>
            )}
            {onWithdraw ? (
              <button onClick={onWithdraw} className="toolbar-btn toolbar-btn-primary">撤回申请</button>
            ) : (
              <button onClick={() => toast_('请选择要撤回的申请')} className="toolbar-btn toolbar-btn-primary">撤回申请</button>
            )}
            {onUrge ? (
              <button onClick={onUrge} className="toolbar-btn toolbar-btn-default">催办处理</button>
            ) : (
              <button onClick={() => toast_('请选择要催办的审批')} className="toolbar-btn toolbar-btn-default">催办处理</button>
            )}
          </>
        )}

        {showImport && (
          <>
            <input ref={fileInputRef} type="file" accept=".csv,.xlsx,.xls" onChange={handleFileChange} style={{ display: 'none' }} />
            <button onClick={handleImport} className="toolbar-btn toolbar-btn-default">批量导入</button>
          </>
        )}

        {showExport && (
          <button onClick={onExport || (() => toast_('正在导出数据...'))} className="toolbar-btn toolbar-btn-default">导出Excel</button>
        )}

        {showFilter && (
          <button onClick={onFilter || (() => toast_('筛选功能'))} className="toolbar-btn toolbar-btn-default">筛选</button>
        )}

        {extraActions?.map(a => (
          <button key={a.label} onClick={a.onClick} className="toolbar-btn toolbar-btn-default">{a.label}</button>
        ))}
      </div>
    </div>
  );
}
