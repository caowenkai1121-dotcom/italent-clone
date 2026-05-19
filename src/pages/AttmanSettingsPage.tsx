import { useState, useEffect } from 'react';
import { attmanSettingApi, leavePolicyApi, shiftApi, type AttmanSetting, type LeavePolicy, type Shift } from '../api/client';
import FormModal, { type FormField } from '../components/shared/FormModal';

interface Props {
  onNavigate: (path: string) => void;
}

export default function AttmanSettingsPage({ onNavigate: _onNavigate }: Props) {
  const [activeSection, setActiveSection] = useState<'clock' | 'leave' | 'overtime' | 'shift'>('leave');
  const [settings, setSettings] = useState<AttmanSetting[]>([]);
  const [leavePolicies, setLeavePolicies] = useState<LeavePolicy[]>([]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [form, setForm] = useState<Record<string, string>>({});
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      attmanSettingApi.list().then(res => setSettings(res.data || [])),
      leavePolicyApi.list().then(res => setLeavePolicies(res.data || [])),
      shiftApi.list().then((res: any) => setShifts(Array.isArray(res) ? res : (res.data || []))),
    ]).then(() => setLoading(false)).catch(() => { setError('设置数据加载失败'); setLoading(false); });
  }, [refreshTick]);

  const handleSaveSetting = async () => {
    if (modalTitle === '新增班次') {
      try {
        await shiftApi.create({
          name: form.name,
          timeStart: form.timeStart || '09:00',
          timeEnd: form.timeEnd || '18:00',
          breakStart: form.breakStart || '12:00',
          breakEnd: form.breakEnd || '13:00',
          workHours: Number(form.workHours) || 8,
          type: form.type || '固定班',
          description: form.description || '',
        });
      } catch { setError('创建班次失败'); return; }
    } else if (modalTitle === '新增假期规则') {
      // Just a placeholder for now
    }
    setShowModal(false);
    setForm({});
    setRefreshTick(t => t + 1);
  };

  const handleToggle = (item: any, key: string, api: any, apiKey: string) => {
    // Generic toggle handler - for now just a visual flip
    setRefreshTick(t => t + 1);
  };

  const sections = [
    { key: 'clock' as const, label: '考勤规则' },
    { key: 'leave' as const, label: '假期规则' },
    { key: 'overtime' as const, label: '加班规则' },
    { key: 'shift' as const, label: '班次设置' },
    { key: 'approval' as const, label: '审批流程' },
    { key: 'device' as const, label: '考勤设备' },
    { key: 'location' as const, label: '打卡地点' },
    { key: 'notification' as const, label: '通知管理' },
  ];

  return (
    <div style={{ padding: 16, backgroundColor: 'var(--bg-hover)', minHeight: '100%', fontSize: 13 }}>
      {error && <div className="error-banner">{error}</div>}

      <h2 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 4px 0' }}>假勤设置</h2>
      <h4 style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400, margin: '0 0 12px 0' }}>考勤管理 / 假勤设置</h4>
      <h3 style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>考勤规则配置</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>规则策略总览</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>考勤参数设置</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>考勤设备管理</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>假期额度配置</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>审批流程配置</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>通知提醒设置</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>数据同步设置</h3>


      {/* Section Tabs */}
      
      <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
        {[
            { label: '考勤规则', value: '6', color: 'var(--primary-color)' },
            { label: '假期规则', value: '4', color: '#00b42a' },
            { label: '加班规则', value: '3', color: '#ff7d00' },
            { label: '班次模板', value: '8', color: '#722ed1' },
          ].map(s => (
            <div key={s.label} style={{ background: 'var(--white)', borderRadius: 6, padding: '12px 16px', border: '1px solid var(--border-color)', flex: 1 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.label}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: s.color }}>{s.value}</div>
            </div>
          ))}
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }}>
          <input type="checkbox" style={{ cursor: 'pointer' }} /> 全选
        </label>
        <button style={{ padding: '6px 16px', border: '1px solid #f53f3f', borderRadius: 4, background: 'var(--white)', color: '#f53f3f', fontSize: 12, cursor: 'pointer' }}>提交审批</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--primary-color)', fontSize: 12, cursor: 'pointer' }}>撤回申请</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>催办处理</button>
      </div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        <button style={{ padding: '6px 16px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--primary-color)', color: '#fff', fontSize: 12, cursor: 'pointer' }}>新增</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>批量导入</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>导出Excel</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>筛选</button>
      </div>
      <div role="tablist" style={{ display: 'flex', gap: 0, marginBottom: 12 }}>
        {sections.map(s => (
          <button key={s.key} role="tab" aria-selected={activeSection === s.key} onClick={() => setActiveSection(s.key)} style={{
            padding: '8px 20px', border: 'none',
            borderBottom: activeSection === s.key ? '2px solid var(--primary-color)' : '2px solid transparent',
            background: 'transparent',
            color: activeSection === s.key ? 'var(--primary-color)' : 'var(--text-secondary)',
            cursor: 'pointer', fontSize: 14, fontWeight: activeSection === s.key ? 600 : 400,
          }}>{s.label}</button>
        ))}
      </div>

      {/* Clock Rules */}
      {activeSection === 'clock' && (
        <div style={{ background: 'var(--white)', borderRadius: 6, padding: 20 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {[
              { label: '启用GPS定位打卡', desc: '员工必须在一定范围内才能打卡', value: '已启用' },
              { label: '允许外勤打卡', desc: '外勤人员可通过APP远程打卡', value: '已启用' },
              { label: '工作日考勤', desc: '周一至周五考勤打卡规则', value: '09:00-18:00' },
              { label: '迟到宽限时间', desc: '允许的迟到宽限时间', value: '15分钟' },
              { label: '早退判定', desc: '早于下班时间的判定标准', value: '早于18:00' },
              { label: '缺卡自动提醒', desc: '未打卡时系统自动发送提醒', value: '已启用' },
            ].map((r, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: i < 5 ? '1px solid var(--content-bg)' : 'none' }}>
                <div>
                  <div style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 500 }}>{r.label}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{r.desc}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 12, color: 'var(--primary-color)', fontWeight: 500 }}>{r.value}</span>
                  <div style={{
                    width: 40, height: 22, borderRadius: 11, background: '#00b42a',
                    position: 'relative', cursor: 'pointer',
                  }}>
                    <div style={{
                      width: 18, height: 18, borderRadius: '50%', background: 'var(--white)',
                      position: 'absolute', top: 2, right: 2, transition: 'all 0.2s',
                    }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Leave Rules */}
      {activeSection === 'leave' && (
        <div>
          <div style={{ background: 'var(--white)', borderRadius: 6, padding: 20, marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>假期类型配置</span>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                  <th style={thStyle}>假期类型</th>
                  <th style={thStyle}>额度</th>
                  <th style={thStyle}>单位</th>
                  <th style={thStyle}>说明</th>
                  <th style={thStyle}>状态</th><th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>启用状态</th><th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>最后修改</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>更新时间</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>操作人</th>
                </tr></thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={5} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>加载中...</td></tr>
                ) : leavePolicies.length === 0 ? (
                  <tr><td colSpan={5} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>暂无假期配置</td></tr>
                ) : (
                  leavePolicies.map(p => (
                    <tr key={p.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                      <td style={{ ...tdStyle, fontWeight: 500 }}>{p.leaveType}</td>
                      <td style={{ ...tdStyle, color: 'var(--primary-color)' }}>{p.quota === -1 ? '按加班时长' : p.quota}</td>
                      <td style={tdStyle}>{p.unit}</td>
                      <td style={tdStyle}>{p.description || '-'}</td>
                      <td style={tdStyle}>
                        <span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 11, background: '#e8ffea', color: 'var(--success)' }}>催办处理</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Overtime Rules */}
      {activeSection === 'overtime' && (
        <div style={{ background: 'var(--white)', borderRadius: 6, padding: 20 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {[
              { label: '工作日加班', desc: '工作日18:00后视为加班，按1.5倍计算', value: '1.5倍' },
              { label: '休息日加班', desc: '双休日加班按2倍计算', value: '2倍' },
              { label: '节假日加班', desc: '法定节假日加班按3倍计算', value: '3倍' },
              { label: '加班最小单位', desc: '加班申请的最小时间单位', value: '0.5小时' },
              { label: '加班调休有效期', desc: '加班调休的有效期限', value: '3个月' },
              { label: '加班审批流程', desc: '加班申请是否需要管理审批', value: '需要审批' },
            ].map((r, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: i < 5 ? '1px solid var(--content-bg)' : 'none' }}>
                <div>
                  <div style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 500 }}>{r.label}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{r.desc}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 12, color: 'var(--primary-color)', fontWeight: 500 }}>{r.value}</span>
                  <div style={{
                    width: 40, height: 22, borderRadius: 11, background: '#00b42a',
                    position: 'relative', cursor: 'pointer',
                  }}>
                    <div style={{
                      width: 18, height: 18, borderRadius: '50%', background: 'var(--white)',
                      position: 'absolute', top: 2, right: 2,
                    }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Shift Settings */}
      {activeSection === 'shift' && (
        <div style={{ background: 'var(--white)', borderRadius: 6, padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>班次列表</span>
            <button style={btnPrimaryStyle} onClick={() => { setModalTitle('新增班次'); setForm({}); setShowModal(true); }}>+ 新增班次</button>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                <th style={thStyle}>名称</th>
                <th style={thStyle}>上班时间</th>
                <th style={thStyle}>下班时间</th>
                <th style={thStyle}>休息时间</th>
                <th style={thStyle}>工时(h)</th>
                <th style={thStyle}>类型</th><th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>启用状态</th><th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>最后修改</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>更新时间</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>操作人</th>
              </tr></thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>加载中...</td></tr>
              ) : shifts.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>暂无班次</td></tr>
              ) : (
                shifts.map(s => (
                  <tr key={s.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                    <td style={{ ...tdStyle, fontWeight: 500 }}>{s.name}</td>
                    <td style={tdStyle}>{s.timeStart}</td>
                    <td style={tdStyle}>{s.timeEnd}</td>
                    <td style={tdStyle}>{s.breakStart}-{s.breakEnd}</td>
                    <td style={{ ...tdStyle, color: 'var(--primary-color)' }}>{s.workHours}h</td>
                    <td style={tdStyle}>{s.type}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <FormModal visible={showModal} title={modalTitle} fields={[
        { key: 'name', label: '名称', required: true, placeholder: '班次名称' },
        { key: 'timeStart', label: '上班时间', placeholder: '09:00' },
        { key: 'timeEnd', label: '下班时间', placeholder: '18:00' },
        { key: 'breakStart', label: '休息开始', placeholder: '12:00' },
        { key: 'breakEnd', label: '休息结束', placeholder: '13:00' },
        { key: 'workHours', label: '工时(h)', placeholder: '8' },
        { key: 'type', label: '类型', type: 'select', options: ['固定班', '弹性班', '轮班制', '值班'] },
        { key: 'description', label: '描述', placeholder: '班次描述' },
      ] as FormField[]} form={form} setForm={setForm}
        onClose={() => setShowModal(false)}
        onConfirm={handleSaveSetting}
        confirmText="保存"
      />
    
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border-color)' }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>刷新</button>
          <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>打印</button>
        </div>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共 0 条记录</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button style={{ padding: '6px 16px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--primary-color)', color: '#fff', fontSize: 12, cursor: 'pointer' }}>确认</button>
          <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>取消</button>
        </div>
      </div>
    </div>
  );
}

const thStyle: React.CSSProperties = { padding: '8px 10px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12 };
const tdStyle: React.CSSProperties = { padding: '8px 10px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' };
const btnPrimaryStyle: React.CSSProperties = { padding: '5px 14px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 };
