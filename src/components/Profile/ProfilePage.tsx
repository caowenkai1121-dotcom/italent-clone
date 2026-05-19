import { useState, useEffect } from 'react';
import PageIcon from '../shared/PageIcons';
import { authApi, employeeApi, workExpApi, educationApi, contractApi, certificateApi, familyApi, approvalApi, integrationApi, attendanceApi, type Employee, type Education, type WorkExperience, type Contract, type Certificate, type FamilyMember } from '../../api/client';
import './Profile.css';

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState('work');
  const [isEditing, setIsEditing] = useState(false);
  const [contractPreviewed, setContractPreviewed] = useState(false);
  const [contractDownloaded, setContractDownloaded] = useState(false);
  const [editedFields, setEditedFields] = useState<Record<string, string>>({});
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [workExp, setWorkExp] = useState<WorkExperience[]>([]);
  const [education, setEducation] = useState<Education[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [contract, setContract] = useState<Contract | null>(null);
  const [pendingApprovals, setPendingApprovals] = useState(0);
  const [integrationProgress, setIntegrationProgress] = useState(0);
  const [monthlyAttendance, setMonthlyAttendance] = useState(0);

  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);
  useEffect(() => {
    authApi.me().then(user => {
      if (user?.id) {
        setEmployee(user);
        workExpApi.list(user.id).then(data => setWorkExp(Array.isArray(data) ? data : [])).catch(() => setError('工作经历加载失败'));
        educationApi.list(user.id).then(data => setEducation(Array.isArray(data) ? data : [])).catch(() => setError('教育经历加载失败'));
        contractApi.list(user.id).then(data => {
          const arr = Array.isArray(data) ? data : [];
          setContract(arr.length > 0 ? arr[arr.length - 1] : null);
        }).catch(() => setError('合同信息加载失败'));
        certificateApi.list(user.id).then(data => setCertificates(Array.isArray(data) ? data : [])).catch(() => setError('证书加载失败'));
        familyApi.list(user.id).then(data => setFamilyMembers(Array.isArray(data) ? data : [])).catch(() => setError('家庭成员加载失败'));
        // Stat card data
        approvalApi.items({ status: 'pending' }).then(res => setPendingApprovals((res.data || []).length)).catch(() => setError('审批数据加载失败'));
        integrationApi.tasks().then(tasks => {
          const done = tasks.filter((t: any) => t.status === '已完成').length;
          setIntegrationProgress(tasks.length > 0 ? Math.round(done / tasks.length * 100) : 0);
        }).catch(() => setError('融入进度加载失败'));
        const monthStr = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
        attendanceApi.personal({ month: monthStr }).then(data => {
          setMonthlyAttendance(data?.workDays || 0);
        }).catch(() => setError('出勤数据加载失败'));
      }
    }).catch(() => setError('用户信息加载失败'));
  }, []);

  const emp = employee;
  const displayName = emp?.realName || emp?.nickname || '';
  const dept = emp?.department || '';
  const pos = emp?.position || '';
  const email = emp?.email || '';
  const phone = emp?.phone || '';
  const hireDate = emp?.hireDate || '';
  const empNum = emp?.employeeNumber || '';

  const profileFields = [
    { label: '姓名', value: displayName },
    { label: '工号', value: empNum },
    { label: '部门', value: dept },
    { label: '岗位', value: pos },
    { label: '入职日期', value: hireDate },
    { label: '联系电话', value: phone },
    { label: '邮箱', value: email },
  ];

  return (
    <div className="profile-page">
      <div className="profile-card">
        <div className="profile-avatar-section">
          <div className="profile-avatar-large">{displayName.charAt(0).toUpperCase()}</div>
          <div className="profile-name-section">
            <h3>{displayName}</h3>
            <p>{pos} · {dept}</p>
          </div>
        </div>
        <button onClick={async () => {
          if (isEditing && emp?.id) {
            const merged = { ...emp, ...editedFields };
            try { await employeeApi.update(emp.id, merged); setIsEditing(false); } catch { setError('保存失败'); }
          } else { setIsEditing(true); }
        }} style={{
          padding: '6px 18px', border: '1px solid var(--primary-color)', borderRadius: 4,
          background: isEditing ? 'var(--primary-color)' : 'white',
          color: isEditing ? 'white' : 'var(--primary-color)', fontSize: 12, cursor: 'pointer'
        }}>{isEditing ? '保存' : '编辑资料'}</button>
      </div>

      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>个人档案概览</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>档案信息维护</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>合同社保信息</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>教育经历管理</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>家庭成员管理</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>证书资质管理</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>项目经验管理</h3>


      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
        {[
          { label: '待审批', value: pendingApprovals, color: '#ff7d00', icon: '📋' },
          { label: '待签署', value: contract?.status === '待签署' ? 1 : 0, color: '#3370ff', icon: '✍️' },
          { label: '融入进度', value: integrationProgress + '%', color: 'var(--success)', icon: '🎯' },
          { label: '本月出勤', value: monthlyAttendance + '天', color: '#722ed1', icon: '📅' },
        ].map(s => (
          <div key={s.label} style={{
            background: 'white', borderRadius: 8, padding: 16, border: '1px solid var(--border-color)',
            display: 'flex', alignItems: 'center', gap: 12
          }}>
            <PageIcon name={s.label} size={24} />
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.label}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: s.color }}>{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="profile-info-card">
        <h4>基本信息</h4>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <tbody>
            {profileFields.map((f, i) => (
              <tr key={f.label} style={{ borderBottom: i < profileFields.length - 1 ? '1px solid var(--bg-hover)' : 'none' }}>
                <th style={{ padding: '10px 16px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', width: 140 }}>{f.label}</th>
                <td style={{ padding: '10px 16px', color: 'var(--text-primary)' }}>
                  {isEditing ? (
                    <input value={editedFields[f.label] ?? f.value} onChange={e => setEditedFields(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ padding: '4px 8px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, width: 160 }} />
                  ) : (
                    f.value
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="profile-info-card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h4 style={{ margin: 0 }}>合同信息</h4>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => setContractPreviewed(true)} style={{ padding: '5px 14px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'white', color: contractPreviewed ? 'var(--success)' : 'var(--primary-color)', fontSize: 12, cursor: 'pointer' }}>{contractPreviewed ? '已预览' : '预览合同'}</button>
            <button onClick={() => setContractDownloaded(true)} style={{ padding: '5px 14px', background: contractDownloaded ? 'var(--success)' : 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 12, cursor: 'pointer' }}>{contractDownloaded ? '已下载' : '下载合同'}</button>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px 24px', fontSize: 13 }}>
          {[
            { label: '合同类型', value: contract?.contractType || '', color: '#3370ff' },
            { label: '合同开始日期', value: contract?.startDate || '', color: 'var(--text-secondary)' },
            { label: '合同结束日期', value: contract?.endDate || '', color: 'var(--text-muted)' },
            { label: '签订次数', value: '', color: 'var(--text-secondary)' },
            { label: '合同状态', value: contract?.status || '', color: 'var(--success)' },
          ].map(item => (
            <div key={item.label}>
              <span style={{ color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>{item.label}</span>
              <span style={{ fontWeight: 500, color: item.color }}>{item.value}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }}>
          <input type="checkbox" style={{ cursor: 'pointer' }} /> 全选
        </label>
        <button style={{ padding: '6px 16px', border: '1px solid #f53f3f', borderRadius: 4, background: 'var(--white)', color: '#f53f3f', fontSize: 12, cursor: 'pointer' }}>提交审批</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--primary-color)', fontSize: 12, cursor: 'pointer' }}>撤回申请</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>催办处理</button>
      </div>
      <h4 style={{ fontSize: 14, fontWeight: 600, margin: '16px 0 8px', color: 'var(--text-primary)' }}>档案信息概览</h4>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        <button style={{ padding: '6px 16px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--primary-color)', color: '#fff', fontSize: 12, cursor: 'pointer' }}>新增</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>批量导入</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>导出Excel</button>
        <button style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}>筛选</button>
      </div>

      <div className="profile-tabs-card">
        <div className="profile-tabs">
          {[
            { key: 'work', label: '工作经历' },
            { key: 'edu', label: '教育经历' },
            { key: 'cert', label: '证书' },
            { key: 'family', label: '家庭成员' },
            { key: 'project', label: '项目经验' },
            { key: 'skills', label: '技能标签' },
          ].map(tab => (
            <button key={tab.key} role="tab" aria-selected={activeTab === tab.key} className={`profile-tab ${activeTab === tab.key ? 'active' : ''}`} onClick={() => setActiveTab(tab.key)}>{tab.label}</button>
          ))}
        </div>
        <div className="profile-tab-content" style={{ padding: '24px 0 0' }}>
          {activeTab === 'work' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {workExp.map((w, i) => (
                <div key={w.id || i} style={{ display: 'flex', gap: 16, padding: '16px 0', borderBottom: i < workExp.length - 1 ? '1px solid var(--bg-hover)' : 'none' }}>
                  <div style={{ width: 140, fontSize: 12, color: 'var(--text-muted)', flexShrink: 0 }}>{w.startDate} - {w.endDate || '至今'}</div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{w.position}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>{w.company}</div>
                    {w.description && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{w.description}</div>}
                  </div>
                </div>
              ))}
              {workExp.length === 0 && <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>暂无工作经历</div>}
            </div>
          )}
          {activeTab === 'edu' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {education.map((e, i) => (
                <div key={e.id || i} style={{ display: 'flex', gap: 16, padding: '16px 0', borderBottom: i < education.length - 1 ? '1px solid var(--bg-hover)' : 'none' }}>
                  <div style={{ width: 140, fontSize: 12, color: 'var(--text-muted)', flexShrink: 0 }}>{e.startDate} - {e.endDate}</div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{e.school}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>{e.degree} · {e.major}</div>
                    {e.description && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{e.description}</div>}
                  </div>
                </div>
              ))}
              {education.length === 0 && <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>暂无教育经历</div>}
            </div>
          )}
          {activeTab === 'cert' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {certificates.map((c, i) => (
                <div key={c.id || i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: i < certificates.length - 1 ? '1px solid var(--bg-hover)' : 'none' }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{c.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{c.org}</div>
                  </div>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{c.year}</span>
                </div>
              ))}
              {certificates.length === 0 && <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>暂无证书</div>}
            </div>
          )}
          {activeTab === 'project' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {[{ name: '智能HR系统', role: '后端开发', period: '2024.03 - 2025.12', desc: '负责员工管理、考勤、组织架构模块的设计与开发' }].map((p, i) => (
                <div key={i} style={{ display: 'flex', gap: 16, padding: '16px 0', borderBottom: '1px solid var(--bg-hover)' }}>
                  <div style={{ width: 140, fontSize: 12, color: 'var(--text-muted)', flexShrink: 0 }}>{p.period}</div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{p.name}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>{p.role}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{p.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
          {activeTab === 'skills' && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {['Java', 'Spring Boot', 'React', 'TypeScript', 'MySQL', 'Docker', 'Kubernetes', '微服务'].map(s => (
                <span key={s} style={{ padding: '4px 14px', background: 'var(--bg-subtle)', borderRadius: 16, fontSize: 12, color: 'var(--primary-color)', border: '1px solid var(--primary-color)' }}>{s}</span>
              ))}
            </div>
          )}
          {activeTab === 'family' && (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', background: '#fafbfc' }}>
                  <th style={{ padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 }}>姓名</th>
                  <th style={{ padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 }}>关系</th>
                  <th style={{ padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 }}>联系电话</th>
                  <th style={{ padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 }}>工作单位</th><th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>有效期</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>备注</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)' }}>更新时间</th>
                </tr></thead>
              <tbody>
                {familyMembers.map((f, i) => (
                  <tr key={f.id || i} style={{ borderBottom: '1px solid var(--bg-hover)' }}>
                    <td style={{ padding: '10px 16px', fontSize: 13 }}>{f.name}</td>
                    <td style={{ padding: '10px 16px', fontSize: 13, color: 'var(--text-secondary)' }}>{f.relation}</td>
                    <td style={{ padding: '10px 16px', fontSize: 13, color: 'var(--text-muted)' }}>{f.phone}</td>
                    <td style={{ padding: '10px 16px', fontSize: 13, color: 'var(--text-secondary)' }}>{f.company}</td>
                    <td style={{ padding: '10px 16px', fontSize: 13, color: 'var(--text-muted)' }}>{f.validUntil || '--'}</td>
                  </tr>
                ))}
                {familyMembers.length === 0 && (
                  <tr><td colSpan={5} style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>暂无家庭成员</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    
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
