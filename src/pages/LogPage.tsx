import { useState } from 'react';

export default function LogPage() {
  const [activeTab, setActiveTab] = useState<'data' | 'checkin'>('data');
  const [searchOp, setSearchOp] = useState('');
  const [searchAction, setSearchAction] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [checkinDateFrom, setCheckinDateFrom] = useState('');
  const [checkinDateTo, setCheckinDateTo] = useState('');

  const dataLogs = [
    { id: 1, operator: '张三', action: '修改', target: '员工信息', detail: '修改李四的部门信息', time: '2026-05-08 10:30:15', ip: '192.168.1.100' },
    { id: 2, operator: '李四', action: '新增', target: '考勤记录', detail: '批量导入5月份考勤数据', time: '2026-05-08 09:45:22', ip: '192.168.1.101' },
    { id: 3, operator: '王五', action: '删除', target: '假期申请', detail: '删除已撤回的假期申请', time: '2026-05-08 09:12:08', ip: '192.168.1.102' },
    { id: 4, operator: '系统', action: '同步', target: '组织架构', detail: '从企业微信同步组织架构数据', time: '2026-05-08 08:00:00', ip: '10.0.0.1' },
    { id: 5, operator: '赵六', action: '导出', target: '薪酬报表', detail: '导出4月份薪酬汇总报表', time: '2026-05-07 17:30:45', ip: '192.168.1.103' },
  ];

  const checkinLogs = [
    { id: 1, user: '张三', location: '北京总部', time: '2026-05-08 08:55:30', type: '签到', device: 'iPhone 15' },
    { id: 2, user: '李四', location: '上海分部', time: '2026-05-08 08:58:12', type: '签到', device: 'Android' },
    { id: 3, user: '王五', location: '北京总部', time: '2026-05-08 09:02:45', type: '签到', device: 'iPhone 14' },
    { id: 4, user: '赵六', location: '深圳办事处', time: '2026-05-08 09:05:18', type: '外勤签到', device: 'Android' },
  ];

  const actionColors: Record<string, string> = {
    '修改': '#ff7d00', '新增': '#00b42a', '删除': '#f53f3f', '同步': '#3370ff', '导出': '#722ed1'
  };

  const filteredCheckinLogs = checkinLogs.filter(log => {
    if (checkinDateFrom && log.time < checkinDateFrom) return false;
    if (checkinDateTo && log.time > checkinDateTo + ' 23:59:59') return false;
    return true;
  });

  const filteredDataLogs = dataLogs.filter(log => {
    if (searchOp && !log.operator.toLowerCase().includes(searchOp.toLowerCase())) return false;
    if (searchAction && log.action !== searchAction) return false;
    if (dateFrom && log.time < dateFrom) return false;
    if (dateTo && log.time > dateTo + ' 23:59:59') return false;
    return true;
  });

  return (
    <div style={{ height: '100%', maxWidth: 1200, margin: '0 auto' }}>
      <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>操作日志</h3>

      <div style={{ display: 'flex', gap: 0, marginBottom: 20, borderBottom: '1px solid var(--border-color)' }}>
        {[
          { key: 'data', label: '数据变更日志' },
          { key: 'checkin', label: '签到日志' },
        ].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key as typeof activeTab)} style={{
            padding: '10px 20px', background: 'none', border: 'none', fontSize: 14,
            color: activeTab === tab.key ? 'var(--primary-color)' : 'var(--text-secondary)',
            fontWeight: activeTab === tab.key ? 500 : 400, cursor: 'pointer',
            borderBottom: activeTab === tab.key ? '2px solid var(--primary-color)' : '2px solid transparent'
          }}>{tab.label}</button>
        ))}
      </div>

      {activeTab === 'data' ? (
        <div style={{ background: 'white', borderRadius: 8 }}>
          <div style={{ padding: '16px 20px', display: 'flex', gap: 12, borderBottom: '1px solid var(--border-color)' }}>
            <input placeholder="操作人" value={searchOp} onChange={e => setSearchOp(e.target.value)} style={{
              padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, width: 140
            }} />
            <select value={searchAction} onChange={e => setSearchAction(e.target.value)} style={{
              padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, width: 140, color: searchAction ? 'var(--text-primary)' : 'var(--text-muted)'
            }}>
              <option value="">操作类型</option>
              <option>修改</option><option>新增</option><option>删除</option><option>同步</option><option>导出</option>
            </select>
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} style={{
              padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, width: 140
            }} />
            <span style={{ color: 'var(--text-muted)', fontSize: 13, padding: '6px 4px' }}>—</span>
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} style={{
              padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, width: 140
            }} />
            <button onClick={() => { setSearchOp(''); setSearchAction(''); setDateFrom(''); setDateTo(''); }} style={{
              padding: '6px 16px', background: 'white', color: 'var(--text-secondary)',
              border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, cursor: 'pointer'
            }}>重置</button>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', background: '#fafbfc' }}>
                <th style={{ padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 }}>操作人</th>
                <th style={{ padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 }}>操作类型</th>
                <th style={{ padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 }}>操作对象</th>
                <th style={{ padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 }}>详情</th>
                <th style={{ padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 }}>操作时间</th>
                <th style={{ padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 }}>IP地址</th>
              </tr>
            </thead>
            <tbody>
              {filteredDataLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: '60px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>暂无匹配记录</td>
                </tr>
              ) : (
                filteredDataLogs.map(log => (
                  <tr key={log.id} style={{ borderBottom: '1px solid #f5f6f7' }}>
                    <td style={{ padding: '12px 16px', fontSize: 13 }}>{log.operator}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{
                        padding: '2px 8px', borderRadius: 3, fontSize: 12,
                        background: (actionColors[log.action] || '#86909c') + '1a',
                        color: actionColors[log.action] || '#86909c'
                      }}>{log.action}</span>
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text-secondary)' }}>{log.target}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text-secondary)' }}>{log.detail}</td>
                    <td style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)' }}>{log.time}</td>
                    <td style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{log.ip}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          <div style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'right' }}>
            共 {filteredDataLogs.length} 条记录
          </div>
        </div>
      ) : (
        <div style={{ background: 'white', borderRadius: 8 }}>
          <div style={{ padding: '16px 20px', display: 'flex', gap: 12, borderBottom: '1px solid var(--border-color)' }}>
            <input type="date" value={checkinDateFrom} onChange={e => setCheckinDateFrom(e.target.value)} style={{
              padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, width: 140
            }} />
            <span style={{ color: 'var(--text-muted)', fontSize: 13, padding: '6px 4px' }}>—</span>
            <input type="date" value={checkinDateTo} onChange={e => setCheckinDateTo(e.target.value)} style={{
              padding: '6px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, width: 140
            }} />
            <button onClick={() => { setCheckinDateFrom(''); setCheckinDateTo(''); }} style={{
              padding: '6px 16px', background: 'white', color: 'var(--text-secondary)',
              border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, cursor: 'pointer'
            }}>重置</button>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', background: '#fafbfc' }}>
                <th style={{ padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 }}>员工</th>
                <th style={{ padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 }}>签到地点</th>
                <th style={{ padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 }}>签到时间</th>
                <th style={{ padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 }}>类型</th>
                <th style={{ padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 }}>设备</th>
              </tr>
            </thead>
            <tbody>
              {filteredCheckinLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: '60px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>暂无匹配记录</td>
                </tr>
              ) : (
                filteredCheckinLogs.map(log => (
                <tr key={log.id} style={{ borderBottom: '1px solid #f5f6f7' }}>
                  <td style={{ padding: '12px 16px', fontSize: 13 }}>{log.user}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text-secondary)' }}>{log.location}</td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)' }}>{log.time}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{
                      padding: '2px 8px', borderRadius: 3, fontSize: 12,
                      background: log.type === '签到' ? '#f0fff4' : '#fff7e6',
                      color: log.type === '签到' ? '#00b42a' : '#ff7d00'
                    }}>{log.type}</span>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)' }}>{log.device}</td>
                </tr>
              )))}
            </tbody>
          </table>
          <div style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'right' }}>
            共 {filteredCheckinLogs.length} 条记录
          </div>
        </div>
      )}
    </div>
  );
}
