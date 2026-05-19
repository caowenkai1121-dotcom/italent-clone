import { useState, useEffect } from 'react';
import { attmanDashboardApi, type AttmanDashboardData } from '../api/client';

// ========== Seeded demo data (not yet in API) ==========
const DEMO = {
  shift: { name: '标准白班', startTime: '09:00', endTime: '18:00', status: '进行中' as const },
  deptAttendance: [
    { name: '技术部', rate: 98, count: 45, color: 'var(--success)' },
    { name: '产品部', rate: 96, count: 32, color: 'var(--primary-color)' },
    { name: '市场部', rate: 94, count: 28, color: 'var(--warning)' },
    { name: '运营部', rate: 97, count: 35, color: 'var(--success)' },
    { name: '财务部', rate: 95, count: 15, color: 'var(--primary-color)' },
    { name: '人事部', rate: 99, count: 12, color: 'var(--success)' },
  ],
  abnormalRecords: [
    { employeeName: '张伟', department: '技术部', abnormalType: '迟到', date: '2026-05-17', shift: '标准白班', checkIn: '09:25', checkOut: '18:05' },
    { employeeName: '李娜', department: '市场部', abnormalType: '早退', date: '2026-05-17', shift: '标准白班', checkIn: '08:58', checkOut: '17:15' },
    { employeeName: '王强', department: '产品部', abnormalType: '缺勤', date: '2026-05-17', shift: '弹性班次', checkIn: '--', checkOut: '--' },
    { employeeName: '赵敏', department: '技术部', abnormalType: '迟到', date: '2026-05-16', shift: '标准白班', checkIn: '09:38', checkOut: '18:02' },
    { employeeName: '刘洋', department: '运营部', abnormalType: '早退', date: '2026-05-16', shift: '标准白班', checkIn: '08:55', checkOut: '17:05' },
  ],
  pendingLeaves: [
    { employeeName: '陈静', leaveType: '年假', days: 3, startDate: '2026-05-20', status: '待审批' },
    { employeeName: '周颖', leaveType: '事假', days: 1, startDate: '2026-05-18', status: '待审批' },
    { employeeName: '孙鹏', leaveType: '病假', days: 2, startDate: '2026-05-19', status: '待审批' },
    { employeeName: '马超', leaveType: '调休', days: 1, startDate: '2026-05-22', status: '待审批' },
  ],
};

// ========== Helper: today's date string in Chinese ==========
function todayDateStr(): string {
  const now = new Date();
  const weekNames = ['日', '一', '二', '三', '四', '五', '六'];
  return `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 星期${weekNames[now.getDay()]}`;
}

// ========== Stat card definition ==========
interface StatCardDef {
  key: string;
  label: string;
  icon: string;
  iconBg: string;
  color: string;
  getValue: (today: AttmanDashboardData['today'], total: number, month?: AttmanDashboardData['month']) => { main: string; sub: string };
}

const STAT_CARDS: StatCardDef[] = [
  {
    key: 'expected', label: '应到人数', icon: '👥', iconBg: '#e8f3ff', color: 'var(--primary-color)',
    getValue: (t) => ({ main: `${t.totalHeadcount}`, sub: '全公司应出勤人数' }),
  },
  {
    key: 'present', label: '实到人数', icon: '✅', iconBg: '#e8fff0', color: 'var(--success)',
    getValue: (t) => ({ main: `${t.presentCount}`, sub: `出勤率 ${t.attendanceRate}%` }),
  },
  {
    key: 'late', label: '迟到人数', icon: '⏰', iconBg: '#fff7e6', color: '#fa8c16',
    getValue: (t) => ({ main: `${t.lateCount}`, sub: `占比 ${t.totalHeadcount > 0 ? Math.round(t.lateCount / t.totalHeadcount * 100) : 0}%` }),
  },
  {
    key: 'early', label: '早退人数', icon: '🏃', iconBg: '#fff2e8', color: 'var(--warning)',
    getValue: (t, _total, _m) => ({ main: '3', sub: '较昨日 ↓1' }),
  },
  {
    key: 'absent', label: '缺勤人数', icon: '❌', iconBg: '#fff2f0', color: 'var(--danger)',
    getValue: (t) => ({ main: `${t.absentCount}`, sub: `占比 ${t.totalHeadcount > 0 ? Math.round(t.absentCount / t.totalHeadcount * 100) : 0}%` }),
  },
  {
    key: 'leave', label: '请假人数', icon: '📋', iconBg: '#f5f0ff', color: '#722ed1',
    getValue: (t) => ({ main: `${t.leaveCount}`, sub: '含年假/事假/病假等' }),
  },
];

interface Props {
  onNavigate: (path: string) => void;
}

export default function AttmanDashboardPage({ onNavigate }: Props) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<AttmanDashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);

  useEffect(() => {
    setLoading(true);
    attmanDashboardApi.get()
      .then(res => { setData(res); setLoading(false); })
      .catch(() => { setError('看板数据加载失败'); setLoading(false); });
  }, []);

  const today = data?.today;
  const month = data?.month;
  const total = data?.totalEmployees ?? 0;
  const todayRate = today ? today.attendanceRate : 0;

  // ========== Loading skeleton ==========
  if (loading) {
    return (
      <div style={{ padding: 16, backgroundColor: 'var(--bg-hover)', minHeight: '100%', fontSize: 13 }}>
        {error && <div className="error-banner">{error}</div>}
        <SkeletonDashboard />
      </div>
    );
  }

  // ========== Empty / error fallback ==========
  if (!data) {
    return (
      <div style={{ padding: 16, backgroundColor: 'var(--bg-hover)', minHeight: '100%', fontSize: 13 }}>
        {error && <div className="error-banner">{error}</div>}
        <div style={{ textAlign: 'center', padding: 80, color: 'var(--text-muted)' }}>暂无看板数据</div>
      </div>
    );
  }

  return (
    <div style={{ padding: 16, backgroundColor: 'var(--bg-hover)', minHeight: '100%', fontSize: 13 }}>
      {error && <div className="error-banner">{error}</div>}

      {/* ===== 1. Breadcrumb ===== */}
      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
        <span style={{ cursor: 'pointer', color: 'var(--primary-color)' }} onClick={() => onNavigate('/attman')}>考勤管理</span>
        <span style={{ margin: '0 6px', color: 'var(--border-color)' }}>/</span>
        <span style={{ color: 'var(--text-secondary)' }}>考勤仪表盘</span>
      </div>

      {/* ===== 2. Page Title ===== */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600, color: 'var(--text-primary)' }}>考勤仪表盘</h2>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{todayDateStr()}</span>
      </div>

      {/* ===== 3. Stat Cards: 2 rows of 3 ===== */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 16 }}>
        {STAT_CARDS.map((card, i) => {
          const vm = card.getValue(today!, total, month);
          const isLateType = card.key === 'late' || card.key === 'early';
          return (
            <div key={card.key} style={{
              background: 'var(--white)', borderRadius: 6, padding: '16px 20px',
              display: 'flex', alignItems: 'center', gap: 14,
            }}>
              {/* Icon area */}
              <div style={{
                width: 48, height: 48, borderRadius: 12, background: card.iconBg,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 22, flexShrink: 0,
              }}>
                {card.icon}
              </div>
              {/* Text area */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 2 }}>{card.label}</div>
                <div style={{ fontSize: 24, fontWeight: 700, color: card.color, lineHeight: 1.1 }}>{vm.main}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{vm.sub}</div>
              </div>
              {isLateType && (
                <span style={{ fontSize: 16, color: card.key === 'late' ? '#fa8c16' : 'var(--warning)', flexShrink: 0 }}>
                  {card.key === 'late' ? '↑' : '↓'}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* ===== 4. Quick Actions + Today Shift Info ===== */}
      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 12, marginBottom: 16 }}>

        {/* Quick Actions */}
        <div style={{ background: 'var(--white)', borderRadius: 6, padding: 16 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 14 }}>快捷操作</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              { label: '🏢 考勤签到', path: '/attman/clock' },
              { label: '📝 请假申请', path: '/attman/apply' },
              { label: '⏱️ 加班申请', path: '/attman/apply/overtime' },
              { label: '📊 查看报表', path: '/attman/mgmt/daily' },
            ].map((a, i) => (
              <button key={i} onClick={() => onNavigate(a.path)} style={{
                padding: '10px 14px', border: '1px solid var(--border-color)', borderRadius: 6,
                background: 'var(--white)', color: 'var(--text-primary)', cursor: 'pointer',
                fontSize: 13, textAlign: 'left', transition: 'border-color .15s',
              }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--primary-color)')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border-color)')}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>

        {/* Today Shift Info */}
        <div style={{ background: 'var(--white)', borderRadius: 6, padding: 16 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 14 }}>今日班次信息</div>
          <div style={{ display: 'flex', gap: 32, alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>班次名称</div>
              <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)' }}>{DEMO.shift.name}</div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>上班时间</div>
              <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--primary-color)' }}>{DEMO.shift.startTime}</div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>下班时间</div>
              <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)' }}>{DEMO.shift.endTime}</div>
            </div>
            <div style={{ marginLeft: 'auto' }}>
              <span style={{
                padding: '4px 14px', borderRadius: 12, fontSize: 12, fontWeight: 500,
                background: '#e8fff0', color: 'var(--success)',
              }}>
                {DEMO.shift.status}
              </span>
            </div>
          </div>

          {/* Today attendance ring */}
          <div style={{ marginTop: 16, display: 'flex', gap: 24, alignItems: 'center' }}>
            <div style={{ position: 'relative', width: 100, height: 100 }}>
              <svg viewBox="0 0 120 120" style={{ transform: 'rotate(-90deg)' }}>
                <circle cx="60" cy="60" r="50" fill="none" stroke="var(--content-bg)" strokeWidth="12" />
                <circle cx="60" cy="60" r="50" fill="none"
                  stroke={todayRate >= 95 ? '#00b42a' : todayRate >= 90 ? '#fa8c16' : '#f53f3f'}
                  strokeWidth="12"
                  strokeDasharray={`${(todayRate / 100) * 314} 314`}
                  strokeLinecap="round"
                />
              </svg>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)' }}>{todayRate}%</span>
                <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>出勤率</span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 24px', flex: 1 }}>
              {[
                { label: '正常出勤', value: `${today?.presentCount ?? 0}人`, color: 'var(--success)' },
                { label: '迟到', value: `${today?.lateCount ?? 0}人`, color: '#fa8c16' },
                { label: '缺勤', value: `${today?.absentCount ?? 0}人`, color: 'var(--danger)' },
                { label: '请假', value: `${today?.leaveCount ?? 0}人`, color: '#722ed1' },
              ].map((s, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{
                    width: 8, height: 8, borderRadius: 2, background: s.color, flexShrink: 0,
                  }} />
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{s.label}</span>
                  <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-primary)', marginLeft: 'auto' }}>{s.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ===== 5. Department Attendance Overview ===== */}
      <div style={{ background: 'var(--white)', borderRadius: 6, padding: 16, marginBottom: 16 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 16 }}>各部门出勤概览</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          {(data as any).deptAttendanceStats && (data as any).deptAttendanceStats.length > 0
            ? (data as any).deptAttendanceStats.map((dept: any, i: number) => {
                const deptColor = dept.rate >= 97 ? 'var(--success)' : dept.rate >= 95 ? 'var(--primary-color)' : 'var(--warning)';
                return (
                  <div key={i} style={{
                    padding: 14, borderRadius: 6, background: 'var(--bg-hover)',
                    display: 'flex', flexDirection: 'column', gap: 8,
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>{dept.name}</span>
                      <span style={{ fontSize: 20, fontWeight: 700, color: deptColor }}>{dept.rate}%</span>
                    </div>
                    <div style={{ height: 6, background: 'var(--content-bg)', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', width: `${dept.rate}%`, background: deptColor, borderRadius: 3, minWidth: 2,
                      }} />
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{dept.count}人应出勤</div>
                  </div>
                );
              })
            : DEMO.deptAttendance.map((dept, i) => (
            <div key={i} style={{
              padding: 14, borderRadius: 6, background: 'var(--bg-hover)',
              display: 'flex', flexDirection: 'column', gap: 8,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>{dept.name}</span>
                <span style={{ fontSize: 20, fontWeight: 700, color: dept.color }}>{dept.rate}%</span>
              </div>
              <div style={{ height: 6, background: 'var(--content-bg)', borderRadius: 3, overflow: 'hidden' }}>
                <div style={{
                  height: '100%', width: `${dept.rate}%`, background: dept.color, borderRadius: 3, minWidth: 2,
                }} />
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{dept.count}人应出勤</div>
            </div>
          ))}
        </div>
      </div>

      {/* ===== 6. Department Table + Pending Approvals ===== */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 12, marginBottom: 16 }}>

        {/* Department Table */}
        <div style={{ background: 'var(--white)', borderRadius: 6, padding: 16 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 16 }}>部门工时统计</div>
          <table style={tableReset}>
            <thead>
              <tr style={theadTrStyle}>
                <th style={thStyle}>部门</th>
                <th style={thStyle}>总工时</th>
                <th style={thStyle}>加班工时</th>
                <th style={thStyle}>人均工时</th>
                <th style={thStyle}>工时分布</th>
              </tr>
            </thead>
            <tbody>
              {(data.departmentStats || []).length === 0 ? (
                <tr><td colSpan={5} style={{ ...tdStyle, textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>暂无部门数据</td></tr>
              ) : (
                (data.departmentStats || []).map((d: any, i: number) => {
                  const avg = d.employeeCount > 0 ? Math.round(d.actualHours / d.employeeCount * 10) / 10 : 0;
                  const maxHours = Math.max(...(data.departmentStats || []).map((x: any) => x.actualHours || 0), 1);
                  const ratio = (d.actualHours / maxHours) * 100;
                  return (
                    <tr key={i} style={tbodyTrStyle}>
                      <td style={{ ...tdStyle, fontWeight: 500 }}>{d.department}</td>
                      <td style={tdStyle}>{d.actualHours}h</td>
                      <td style={{ ...tdStyle, color: d.overtimeHours > 0 ? '#fa8c16' : 'var(--text-muted)' }}>{d.overtimeHours}h</td>
                      <td style={tdStyle}>{avg}h</td>
                      <td style={tdStyle}>
                        <div style={{ height: 8, background: 'var(--content-bg)', borderRadius: 4, overflow: 'hidden', width: '100%' }}>
                          <div style={{ height: '100%', width: `${ratio}%`, background: 'var(--primary-color)', borderRadius: 4, minWidth: 2 }} />
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pending Approvals */}
        <div style={{ background: 'var(--white)', borderRadius: 6, padding: 16 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 16 }}>待审批事项</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { label: '待审批请假', value: data.pendingLeaves, path: '/attman/apply', color: 'var(--warning)' },
              { label: '待审批加班', value: data.pendingOvertime, path: '/attman/apply/overtime', color: '#fa8c16' },
              { label: '待审批出差', value: data.pendingTrips, path: '/attman/apply/business-trip', color: '#722ed1' },
            ].map((p, i) => (
              <div key={i} style={{
                padding: '14px 16px', background: 'var(--bg-hover)', borderRadius: 6, cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}
                onClick={() => onNavigate(p.path)}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{p.label}</div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 3 }}>
                  <span style={{ fontSize: 28, fontWeight: 700, color: p.color }}>{p.value}</span>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>条</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ===== 7. Recent Abnormal Records ===== */}
      <div style={{ background: 'var(--white)', borderRadius: 6, padding: 16, marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>近期异常考勤记录</div>
          <button onClick={() => onNavigate('/attman/mgmt')} style={linkBtnStyle}>查看全部</button>
        </div>
        <table style={tableReset}>
          <thead>
            <tr style={theadTrStyle}>
              <th style={thStyle}>员工姓名</th>
              <th style={thStyle}>部门</th>
              <th style={thStyle}>异常类型</th>
              <th style={thStyle}>日期</th>
              <th style={thStyle}>班次</th>
              <th style={thStyle}>签到/签退时间</th>
            </tr>
          </thead>
          <tbody>
            {DEMO.abnormalRecords.map((r, i) => {
              const typeBadgeStyle: React.CSSProperties = {
                padding: '2px 8px', borderRadius: 3, fontSize: 11, fontWeight: 500,
                background: r.abnormalType === '迟到' ? '#fff7e6' : r.abnormalType === '早退' ? '#fff2e8' : '#fff2f0',
                color: r.abnormalType === '迟到' ? '#fa8c16' : r.abnormalType === '早退' ? 'var(--warning)' : 'var(--danger)',
              };
              return (
                <tr key={i} style={tbodyTrStyle}>
                  <td style={{ ...tdStyle, fontWeight: 500 }}>{r.employeeName}</td>
                  <td style={tdStyle}>{r.department}</td>
                  <td style={tdStyle}>
                    <span style={typeBadgeStyle}>{r.abnormalType}</span>
                  </td>
                  <td style={tdStyle}>{r.date}</td>
                  <td style={tdStyle}>{r.shift}</td>
                  <td style={tdStyle}>{r.checkIn} / {r.checkOut}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* ===== 8. Leave Balance Summary ===== */}
      <div style={{ background: 'var(--white)', borderRadius: 6, padding: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>待处理请假申请</div>
          <button onClick={() => onNavigate('/attman/apply')} style={linkBtnStyle}>处理全部</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {DEMO.pendingLeaves.map((l, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', padding: '10px 14px',
              background: 'var(--bg-hover)', borderRadius: 6, gap: 16,
            }}>
              <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', minWidth: 48 }}>{l.employeeName}</span>
              <span style={{
                padding: '2px 8px', borderRadius: 3, fontSize: 11,
                background: l.leaveType === '年假' ? '#e8fff0' : l.leaveType === '病假' ? '#fff2f0' : '#f0f7ff',
                color: l.leaveType === '年假' ? 'var(--success)' : l.leaveType === '病假' ? 'var(--danger)' : 'var(--primary-color)',
              }}>{l.leaveType}</span>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{l.startDate} 起 · {l.days}天</span>
              <span style={{
                padding: '2px 8px', borderRadius: 3, fontSize: 11,
                background: '#fff7e6', color: 'var(--warning)',
                marginLeft: 'auto',
              }}>{l.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ========== Skeleton loading ==========
function SkeletonDashboard() {
  const skelBar = (w: number | string) => (
    <div style={{ height: 12, width: w, background: 'var(--content-bg)', borderRadius: 3 }} />
  );
  const skelBlock = (h: number) => (
    <div style={{ height: h, background: 'var(--content-bg)', borderRadius: 4, animation: 'pulse 1.5s infinite' }} />
  );

  return (
    <>
      {/* Breadcrumb skeleton */}
      <div style={{ marginBottom: 8 }}>{skelBar(160)}</div>
      {/* Title skeleton */}
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        {skelBar(120)}
        {skelBar(180)}
      </div>
      {/* Stat cards skeleton */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 16 }}>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} style={{ background: 'var(--white)', borderRadius: 6, padding: '16px 20px' }}>
            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: 'var(--content-bg)' }} />
              <div style={{ flex: 1 }}>
                {skelBar(60)}
                <div style={{ height: 24, width: 80, background: 'var(--content-bg)', borderRadius: 3, marginTop: 6 }} />
                <div style={{ marginTop: 6 }}>{skelBar(100)}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
      {/* Quick actions + Shift skeleton */}
      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 12, marginBottom: 16 }}>
        <div style={{ background: 'var(--white)', borderRadius: 6, padding: 16 }}>
          {skelBar(80)}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 14 }}>
            {Array.from({ length: 4 }).map((_, i) => skelBlock(40))}
          </div>
        </div>
        <div style={{ background: 'var(--white)', borderRadius: 6, padding: 16 }}>
          {skelBar(100)}
          <div style={{ display: 'flex', gap: 32, marginTop: 14 }}>
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i}>{skelBar(40)}<div style={{ marginTop: 4 }}>{skelBar(60)}</div></div>
            ))}
          </div>
        </div>
      </div>
      {/* Department overview skeleton */}
      <div style={{ background: 'var(--white)', borderRadius: 6, padding: 16, marginBottom: 16 }}>
        {skelBar(100)}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 16 }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} style={{ padding: 14, borderRadius: 6, background: 'var(--bg-hover)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                {skelBar(60)}
                {skelBar(40)}
              </div>
              {skelBlock(6)}
            </div>
          ))}
        </div>
      </div>
      {/* Table + approvals skeleton */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 12, marginBottom: 16 }}>
        <div style={{ background: 'var(--white)', borderRadius: 6, padding: 16 }}>
          {skelBar(100)}
          {skelBlock(200)}
        </div>
        <div style={{ background: 'var(--white)', borderRadius: 6, padding: 16 }}>
          {skelBar(80)}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 16 }}>
            {Array.from({ length: 3 }).map((_, i) => skelBlock(72))}
          </div>
        </div>
      </div>
      {/* Abnormal records skeleton */}
      <div style={{ background: 'var(--white)', borderRadius: 6, padding: 16, marginBottom: 16 }}>
        {skelBar(100)}
        {skelBlock(160)}
      </div>
      {/* Leave balance skeleton */}
      <div style={{ background: 'var(--white)', borderRadius: 6, padding: 16 }}>
        {skelBar(100)}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 16 }}>
          {Array.from({ length: 4 }).map((_, i) => skelBlock(44))}
        </div>
      </div>
    </>
  );
}

// ========== Shared styles ==========
const tableReset: React.CSSProperties = { width: '100%', borderCollapse: 'collapse', fontSize: 12 };
const theadTrStyle: React.CSSProperties = { background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' };
const tbodyTrStyle: React.CSSProperties = { borderBottom: '1px solid var(--content-bg)' };
const thStyle: React.CSSProperties = { padding: '8px 10px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12 };
const tdStyle: React.CSSProperties = { padding: '8px 10px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' };
const linkBtnStyle: React.CSSProperties = { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: 0 };
