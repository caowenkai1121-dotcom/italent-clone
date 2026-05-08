import { useState } from 'react';
import './Profile.css';

const profileFields = [
  { label: '姓名', value: 'admin' },
  { label: '工号', value: 'IT20240001' },
  { label: '部门', value: '技术部' },
  { label: '岗位', value: '高级前端工程师' },
  { label: '入职日期', value: '2024-01-15' },
  { label: '联系电话', value: '138****8888' },
  { label: '邮箱', value: '12345678_433025@qq.com' },
];

const workExperience = [
  { company: '北京北森云计算股份有限公司', position: '高级前端工程师', period: '2024-01 - 至今', desc: '负责iTalent产品前端开发' },
  { company: '某互联网科技有限公司', position: '前端工程师', period: '2021-06 - 2023-12', desc: '负责企业级SaaS产品前端开发' },
  { company: '某软件技术有限公司', position: '初级前端工程师', period: '2019-07 - 2021-05', desc: '参与多个Web项目前端开发' },
];

const education = [
  { school: '北京大学', degree: '硕士', major: '计算机科学与技术', period: '2017-09 - 2019-07' },
  { school: '浙江大学', degree: '本科', major: '软件工程', period: '2013-09 - 2017-07' },
];

const certificates = [
  { name: 'PMP项目管理认证', org: 'PMI', year: '2025' },
  { name: 'AWS Solutions Architect', org: 'Amazon', year: '2024' },
  { name: '信息系统项目管理师', org: '人社部', year: '2023' },
];

const familyMembers = [
  { name: '张父', relation: '父亲', phone: '139****9999', company: '退休' },
  { name: '李母', relation: '母亲', phone: '136****8888', company: '退休' },
  { name: '张小明', relation: '配偶', phone: '137****7777', company: '某金融公司' },
];

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState('work');
  const [isEditing, setIsEditing] = useState(false);
  const [contractPreviewed, setContractPreviewed] = useState(false);
  const [contractDownloaded, setContractDownloaded] = useState(false);
  const [editedFields, setEditedFields] = useState<Record<string, string>>({});
  return (
    <div className="profile-page">
      <div className="profile-card">
        <div className="profile-avatar-section">
          <div className="profile-avatar-large">A</div>
          <div className="profile-name-section">
            <h3>admin</h3>
            <p>高级前端工程师 · 技术部</p>
          </div>
        </div>
        <button onClick={() => setIsEditing(!isEditing)} style={{
          padding: '6px 18px', border: '1px solid var(--primary-color)', borderRadius: 4,
          background: isEditing ? 'var(--primary-color)' : 'white',
          color: isEditing ? 'white' : 'var(--primary-color)', fontSize: 12, cursor: 'pointer'
        }}>{isEditing ? '保存' : '编辑资料'}</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
        {[
          { label: '待审批', value: 5, color: '#ff7d00', icon: '📋' },
          { label: '待签署', value: 2, color: '#3370ff', icon: '✍️' },
          { label: '融入进度', value: '33%', color: '#00b42a', icon: '🎯' },
          { label: '本月出勤', value: '5天', color: '#722ed1', icon: '📅' },
        ].map(s => (
          <div key={s.label} style={{
            background: 'white', borderRadius: 8, padding: 16, border: '1px solid var(--border-color)',
            display: 'flex', alignItems: 'center', gap: 12
          }}>
            <span style={{ fontSize: 24 }}>{s.icon}</span>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.label}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: s.color }}>{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="profile-info-card">
        <h4>基本信息</h4>
        <div className="info-grid">
          {profileFields.map(f => (
            <div key={f.label} className="info-item">
              <span className="info-label">{f.label}</span>
              {isEditing ? (
                <input value={editedFields[f.label] ?? f.value} onChange={e => setEditedFields(prev => ({ ...prev, [f.label]: e.target.value }))} style={{ padding: '4px 8px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 12, width: 160 }} />
              ) : (
                <span className="info-value">{f.value}</span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="profile-info-card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h4 style={{ margin: 0 }}>合同信息</h4>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => setContractPreviewed(true)} style={{ padding: '5px 14px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'white', color: contractPreviewed ? '#00b42a' : 'var(--primary-color)', fontSize: 12, cursor: 'pointer' }}>{contractPreviewed ? '已预览' : '预览合同'}</button>
            <button onClick={() => setContractDownloaded(true)} style={{ padding: '5px 14px', background: contractDownloaded ? '#00b42a' : 'var(--primary-color)', color: 'white', border: 'none', borderRadius: 4, fontSize: 12, cursor: 'pointer' }}>{contractDownloaded ? '已下载' : '下载合同'}</button>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px 24px', fontSize: 13 }}>
          {[
            { label: '合同类型', value: '无固定期限劳动合同', color: '#3370ff' },
            { label: '合同开始日期', value: '2024-01-15', color: 'var(--text-secondary)' },
            { label: '合同结束日期', value: '——', color: 'var(--text-muted)' },
            { label: '试用期结束', value: '2024-04-15', color: 'var(--text-secondary)' },
            { label: '签订次数', value: '第1次', color: 'var(--text-secondary)' },
            { label: '合同状态', value: '生效中', color: '#00b42a' },
          ].map(item => (
            <div key={item.label}>
              <span style={{ color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>{item.label}</span>
              <span style={{ fontWeight: 500, color: item.color }}>{item.value}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="profile-tabs-card">
        <div className="profile-tabs">
          {[
            { key: 'work', label: '工作经历' },
            { key: 'edu', label: '教育经历' },
            { key: 'cert', label: '证书' },
            { key: 'family', label: '家庭成员' },
          ].map(tab => (
            <button key={tab.key} className={`profile-tab ${activeTab === tab.key ? 'active' : ''}`} onClick={() => setActiveTab(tab.key)}>{tab.label}</button>
          ))}
        </div>
        <div className="profile-tab-content" style={{ padding: '24px 0 0' }}>
          {activeTab === 'work' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {workExperience.map((w, i) => (
                <div key={i} style={{ display: 'flex', gap: 16, padding: '16px 0', borderBottom: i < workExperience.length - 1 ? '1px solid #f5f6f7' : 'none' }}>
                  <div style={{ width: 140, fontSize: 12, color: 'var(--text-muted)', flexShrink: 0 }}>{w.period}</div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{w.position}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>{w.company}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{w.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
          {activeTab === 'edu' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {education.map((e, i) => (
                <div key={i} style={{ display: 'flex', gap: 16, padding: '16px 0', borderBottom: i < education.length - 1 ? '1px solid #f5f6f7' : 'none' }}>
                  <div style={{ width: 140, fontSize: 12, color: 'var(--text-muted)', flexShrink: 0 }}>{e.period}</div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{e.school}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>{e.degree} · {e.major}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
          {activeTab === 'cert' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {certificates.map((c, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: i < certificates.length - 1 ? '1px solid #f5f6f7' : 'none' }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{c.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{c.org}</div>
                  </div>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{c.year}</span>
                </div>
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
                  <th style={{ padding: '10px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'left', fontWeight: 400 }}>工作单位</th>
                </tr>
              </thead>
              <tbody>
                {familyMembers.map((f, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #f5f6f7' }}>
                    <td style={{ padding: '10px 16px', fontSize: 13 }}>{f.name}</td>
                    <td style={{ padding: '10px 16px', fontSize: 13, color: 'var(--text-secondary)' }}>{f.relation}</td>
                    <td style={{ padding: '10px 16px', fontSize: 13, color: 'var(--text-muted)' }}>{f.phone}</td>
                    <td style={{ padding: '10px 16px', fontSize: 13, color: 'var(--text-secondary)' }}>{f.company}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
