import { useState, useEffect, useRef } from 'react';
import { employeeApi, attendanceApi, orgApi, contractApi, educationApi, workExpApi, familyApi, dictionaryApi, type Employee, type AttendanceRecord, type Department, type Contract, type Education, type WorkExperience, type FamilyMember } from '../api/client';
import PageToolbar from '../components/PageToolbar';

interface Props {
  employeeId: string;
  initialTab?: DetailTab;
  onNavigate: (path: string) => void;
}

export type DetailTab = 'basic' | 'employment' | 'attendance' | 'contract' | 'education' | 'workExp' | 'family';

export default function EmployeeDetailPage({ employeeId, initialTab, onNavigate }: Props) {
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [educations, setEducations] = useState<Education[]>([]);
  const [workExps, setWorkExps] = useState<WorkExperience[]>([]);
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [tabLoading, setTabLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<DetailTab>(initialTab || 'basic');
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Employee>>({});
  const [attPage, setAttPage] = useState(1);
  const [attTotal, setAttTotal] = useState(0);
  const [attTypeFilter, setAttTypeFilter] = useState('');
  const [depts, setDepts] = useState<Department[]>([]);
  const moreRef = useRef<HTMLDivElement>(null);
  const tabContentRef = useRef<HTMLDivElement>(null);
  const [showMoreActions, setShowMoreActions] = useState(false);
  const [dict, setDict] = useState<Record<string, string[]>>({});

  // Sub-record modals
  const [showContractForm, setShowContractForm] = useState(false);
  const [contractForm, setContractForm] = useState<Partial<Contract>>({});
  const [editingContractId, setEditingContractId] = useState<number | null>(null);
  const [showEduForm, setShowEduForm] = useState(false);
  const [eduForm, setEduForm] = useState<Partial<Education>>({});
  const [editingEduId, setEditingEduId] = useState<number | null>(null);
  const [showWorkExpForm, setShowWorkExpForm] = useState(false);
  const [workExpForm, setWorkExpForm] = useState<Partial<WorkExperience>>({});
  const [editingWorkExpId, setEditingWorkExpId] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      try {
        const [emp, departmentList] = await Promise.all([
          employeeApi.get(Number(employeeId)),
          orgApi.departments(),
        ]);
        if (!cancelled) {
          setEmployee(emp);
          setEditForm(emp);
          setDepts(departmentList);
          setLoading(false);
        }
      } catch { if (!cancelled) setLoading(false); }
    };
    fetchData();
    return () => { cancelled = true; };
  }, [employeeId]);

  useEffect(() => {
    dictionaryApi.grouped().then(res => setDict(res.data || {})).catch(() => { setError('加载字典数据失败'); });
  }, []);

  useEffect(() => {
    let cancelled = false;
    const fetchAtt = async () => {
      setTabLoading(true);
      try {
        const params: Record<string, string> = { employeeId, page: String(attPage), pageSize: '10' };
        if (attTypeFilter) params.type = attTypeFilter;
        const att = await attendanceApi.list(params);
        if (!cancelled) {
          setAttendance(att.data);
          setAttTotal(att.total);
          setTabLoading(false);
        }
      } catch { if (!cancelled) setTabLoading(false); }
    };
    fetchAtt();
    return () => { cancelled = true; };
  }, [employeeId, attPage, attTypeFilter]);

  // Fetch sub-records when tab changes
  const fetchContracts = async () => {
    try { setContracts(await contractApi.list(Number(employeeId))); } catch { setError('加载合同数据失败'); }
  };
  const fetchEducations = async () => {
    try { setEducations(await educationApi.list(Number(employeeId))); } catch { setError('加载教育经历数据失败'); }
  };
  const fetchWorkExps = async () => {
    try { setWorkExps(await workExpApi.list(Number(employeeId))); } catch { setError('加载工作经历数据失败'); }
  };
  const fetchFamilyMembers = async () => {
    try { setFamilyMembers(await familyApi.list(Number(employeeId))); } catch { setError('加载家庭成员数据失败'); }
  };

  useEffect(() => {
    if (activeTab === 'contract') fetchContracts();
    else if (activeTab === 'education') fetchEducations();
    else if (activeTab === 'workExp') fetchWorkExps();
    else if (activeTab === 'family') fetchFamilyMembers();
  }, [activeTab, employeeId]);

  // Scroll tab content into view when tab changes (for EditDropdown anchoring)
  useEffect(() => {
    tabContentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [activeTab]);

  const handleSave = async () => {
    if (!employee) return;
    try {
      const payload = { ...editForm };
      // Map department name to departmentId
      if (editForm.department && typeof editForm.department === 'string') {
        const dept = depts.find(d => d.name === editForm.department);
        if (dept) {
          payload.departmentId = dept.id;
          delete (payload as Record<string, unknown>).department;
        }
      }
      await employeeApi.update(employee.id, payload);
      setEmployee({ ...employee, ...editForm });
      setEditMode(false);
    } catch { setError('保存失败，请重试'); }
  };

  // Contract CRUD handlers
  const handleContractSave = async () => {
    if (!contractForm.contractType) return;
    const eid = Number(employeeId);
    if (editingContractId) {
      await contractApi.update(eid, editingContractId, contractForm);
    } else {
      await contractApi.create(eid, contractForm);
    }
    setShowContractForm(false);
    setEditingContractId(null);
    setContractForm({});
    fetchContracts();
  };
  const handleContractDelete = async (contractId: number) => {
    if (!confirm('确认删除此合同记录？')) return;
    await contractApi.delete(Number(employeeId), contractId);
    fetchContracts();
  };

  // Education CRUD handlers
  const handleEduSave = async () => {
    if (!eduForm.school) return;
    const eid = Number(employeeId);
    if (editingEduId) {
      await educationApi.update(eid, editingEduId, eduForm);
    } else {
      await educationApi.create(eid, eduForm);
    }
    setShowEduForm(false);
    setEditingEduId(null);
    setEduForm({});
    fetchEducations();
  };
  const handleEduDelete = async (eduId: number) => {
    if (!confirm('确认删除此教育经历？')) return;
    await educationApi.delete(Number(employeeId), eduId);
    fetchEducations();
  };

  // Work Experience CRUD handlers
  const handleWorkExpSave = async () => {
    if (!workExpForm.company) return;
    const eid = Number(employeeId);
    if (editingWorkExpId) {
      await workExpApi.update(eid, editingWorkExpId, workExpForm);
    } else {
      await workExpApi.create(eid, workExpForm);
    }
    setShowWorkExpForm(false);
    setEditingWorkExpId(null);
    setWorkExpForm({});
    fetchWorkExps();
  };
  const handleWorkExpDelete = async (expId: number) => {
    if (!confirm('确认删除此工作经历？')) return;
    await workExpApi.delete(Number(employeeId), expId);
    fetchWorkExps();
  };

  const [showNotifForm, setShowNotifForm] = useState(false);
  const [notifMessage, setNotifMessage] = useState('');
  const [notifSending, setNotifSending] = useState(false);
  const [notifResult, setNotifResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => { setToastMsg(msg); setTimeout(() => setToastMsg(null), 2000); };

  const handleSendNotificationToEmployee = () => {
    setNotifMessage('');
    setNotifResult(null);
    setShowNotifForm(true);
  };

  const handleNotifConfirm = async () => {
    if (!notifMessage.trim()) return;
    setNotifSending(true);
    try {
      await employeeApi.sendNotification([Number(employeeId)], notifMessage, '系统通知');
      setNotifResult({ ok: true, text: '通知已发送' });
    } catch {
      setNotifResult({ ok: false, text: '发送失败，请重试' });
    } finally {
      setNotifSending(false);
    }
  };

  if (loading && !employee) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>加载中...</div>;
  if (!employee) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>员工不存在</div>;

  const tabs: { key: DetailTab; label: string }[] = [
    { key: 'basic', label: '基本信息' },
    { key: 'employment', label: '任职信息' },
    { key: 'attendance', label: '考勤记录' },
    { key: 'contract', label: '合同信息' },
    { key: 'education', label: '教育经历' },
    { key: 'workExp', label: '工作经历' },
    { key: 'family', label: '家庭成员' },
  ];

  const handleExportCsv = () => {
    const csv = '工号,姓名,部门,职位,状态,入职日期\n';
    const b = new Blob(['﻿' + csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = 'employee.csv';
    a.click();
  };

  return (
    <div style={{ padding: 16, backgroundColor: 'var(--bg-hover)', minHeight: '100%' }}>
      {toastMsg && <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 10001, padding: '10px 20px', borderRadius: 4, color: '#fff', background: 'var(--primary-color)', boxShadow: '0 2px 8px rgba(0,0,0,.15)', fontSize: 13 }}>{toastMsg}</div>}
      {error && <div className="error-banner">{error}</div>}
      {/* Breadcrumb */}
      <div style={{ marginBottom: 12, fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
        <span onClick={() => onNavigate('/org/employee')} style={{ cursor: 'pointer', color: 'var(--primary-color)' }}>组织员工</span>
        <span>/</span>
        <span onClick={() => onNavigate('/org/employee')} style={{ cursor: 'pointer', color: 'var(--primary-color)' }}>人员信息</span>
        <span>/</span>
        <span style={{ color: 'var(--text-primary)' }}>{employee.realName}</span>
      </div>
      {/* Employee Header Card */}
      <div style={{ background: 'var(--white)', borderRadius: 6, padding: '20px 24px', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{
            width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary-color), #5e9aff)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--white)', fontSize: 24, fontWeight: 600, overflow: 'hidden',
          }}>
            {employee.photo ? (
              <img src={employee.photo} alt={employee.realName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              employee.realName?.charAt(0) || '?'
            )}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
              {employee.realName}
              {employee.nickname && <span style={{ fontSize: 14, fontWeight: 400, color: 'var(--text-muted)' }}>({employee.nickname})</span>}
              <span style={{
                padding: '2px 10px', borderRadius: 3, fontSize: 11,
                background: employee.employeeStatus === '在职' ? '#e8ffea' : employee.employeeStatus === '离职' ? '#fff2f0' : employee.employeeStatus === '试用' || employee.employeeStatus === '试用期' ? '#fff7e6' : employee.employeeStatus === '退休' ? '#f4f4f5' : employee.employeeStatus === '停薪留职' ? '#fff7e6' : employee.employeeStatus === '调出' ? '#f4f4f5' : 'var(--content-bg)',
                color: employee.employeeStatus === '在职' ? '#00b365' : employee.employeeStatus === '离职' ? '#f56c6c' : employee.employeeStatus === '试用' || employee.employeeStatus === '试用期' ? '#e6a23c' : employee.employeeStatus === '退休' ? '#909399' : employee.employeeStatus === '停薪留职' ? '#e6a23c' : employee.employeeStatus === '调出' ? '#909399' : 'var(--text-muted)',
              }}>
                {employee.employeeStatus}
              </span>
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
              {employee.department || '-'} · {employee.position || '-'} · {employee.employeeNumber || '-'}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, position: 'relative' }} ref={moreRef}>
            {!editMode ? (
              <button onClick={() => setEditMode(true)} style={actionBtnStyle}>编辑</button>
            ) : (
              <>
                <button onClick={() => setEditMode(false)} style={{ ...actionBtnStyle, color: 'var(--danger)', borderColor: 'var(--danger)' }}>取消</button>
                <button onClick={handleSave} style={btnPrimaryStyle}>保存</button>
              </>
            )}
            <button onClick={() => setShowMoreActions(!showMoreActions)} style={actionBtnStyle}>更多 ▼</button>
            {showMoreActions && (
              <div style={{
                position: 'absolute', right: 0, top: '100%', zIndex: 100,
                background: 'var(--white)', borderRadius: 6, boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
                minWidth: 140, padding: '4px 0', marginTop: 4,
              }}>
                {[
                  { label: '调动', action: () => onNavigate('/org/transfer?employeeId=' + employeeId) },
                  { label: '离职', action: async () => { if (!confirm('确认将该员工标记为离职？')) return; await employeeApi.update(Number(employeeId), { employeeStatus: '离职' } as any); onNavigate('/org/employee'); } },
                  { label: '合同管理', action: () => setActiveTab('contract') },
                  { label: '发送通知', action: () => handleSendNotificationToEmployee() },
                ].map(item => (
                  <div key={item.label} onClick={() => { setShowMoreActions(false); item.action(); }}
                    style={{ padding: '8px 16px', cursor: 'pointer', fontSize: 12, color: 'var(--text-secondary)' }}>{item.label}</div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Page Toolbar */}
      <div style={{ marginBottom: 12 }}>
        <PageToolbar showFilter={false} onExport={handleExportCsv} />
      </div>

      {/* Tab Navigation */}
      <div style={{ background: 'var(--white)', borderRadius: 6, overflow: 'hidden', marginBottom: 12 }}>
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)' }}>
          {tabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                padding: '12px 20px', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 13,
                color: activeTab === tab.key ? 'var(--primary-color)' : 'var(--text-secondary)',
                borderBottom: activeTab === tab.key ? '2px solid var(--primary-color)' : '2px solid transparent',
                fontWeight: activeTab === tab.key ? 500 : 400,
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div ref={tabContentRef} style={{ padding: 20 }}>
          {activeTab === 'basic' && (
            <div>
              {/* 身份信息 section */}
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#1d2129', marginBottom: 12, paddingLeft: 8, borderLeft: '3px solid var(--primary-color)' }}>身份信息</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px 32px', fontSize: 13 }}>
                  <FieldRow label="真实姓名" value={employee.realName} editMode={editMode} onChange={v => setEditForm(p => ({ ...p, realName: v }))} />
                  <FieldRow label="花名" value={employee.nickname || '-'} editMode={editMode} onChange={v => setEditForm(p => ({ ...p, nickname: v }))} />
                  <FieldRow label="性别" value={employee.gender || '-'} editMode={editMode} onChange={v => setEditForm(p => ({ ...p, gender: v }))} type="select" options={['男', '女']} />
                  <FieldRow label="出生日期" value={employee.birthday || '-'} editMode={editMode} onChange={v => setEditForm(p => ({ ...p, birthday: v }))} type="date" />
                  <FieldRow label="证件类型" value={employee.idType || '-'} editMode={editMode} onChange={v => setEditForm(p => ({ ...p, idType: v }))} type="select" options={dict.idType || ['身份证', '护照', '港澳通行证', '台胞证']} />
                  <FieldRow label="证件号码" value={employee.idNumber || '-'} editMode={editMode} onChange={v => setEditForm(p => ({ ...p, idNumber: v }))} />
                </div>
              </div>
              {/* 联系信息 section */}
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#1d2129', marginBottom: 12, paddingLeft: 8, borderLeft: '3px solid var(--primary-color)' }}>联系信息</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px 32px', fontSize: 13 }}>
                  <FieldRow label="手机号码" value={employee.phone || '-'} editMode={editMode} onChange={v => setEditForm(p => ({ ...p, phone: v }))} />
                  <FieldRow label="电子邮件" value={employee.email || '-'} editMode={editMode} onChange={v => setEditForm(p => ({ ...p, email: v }))} />
                  <FieldRow label="工作地点" value={employee.workLocation || '-'} editMode={editMode} onChange={v => setEditForm(p => ({ ...p, workLocation: v }))} type="select" options={dict.workLocation || ['北京', '上海', '广州', '深圳', '杭州', '成都', '武汉']} />
                </div>
              </div>
              {/* 工作信息 section */}
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#1d2129', marginBottom: 12, paddingLeft: 8, borderLeft: '3px solid var(--primary-color)' }}>工作信息</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px 32px', fontSize: 13 }}>
                  <FieldRow label="工号" value={employee.employeeNumber || '-'} editMode={editMode} onChange={v => setEditForm(p => ({ ...p, employeeNumber: v }))} />
                  <FieldRow label="教育程度" value={employee.education || '-'} editMode={editMode} onChange={v => setEditForm(p => ({ ...p, education: v }))} type="select" options={dict.educationLevel || ['博士', '硕士', '本科', '大专', '高中', '其他']} />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'employment' && (
            <div>
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#1d2129', marginBottom: 12, paddingLeft: 8, borderLeft: '3px solid var(--primary-color)' }}>任职信息</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px 32px', fontSize: 13 }}>
                  <FieldRow label="部门" value={employee.department || '-'} editMode={editMode}
                    onChange={v => {
                      const dept = depts.find(d => d.name === v);
                      setEditForm(p => ({ ...p, departmentId: dept ? dept.id : undefined, department: v }));
                    }}
                    type="select" options={depts.map(d => d.name)} />
                  <FieldRow label="职位" value={employee.position || '-'} editMode={editMode}
                    onChange={v => setEditForm(p => ({ ...p, position: v }))} />
                  <FieldRow label="雇佣类型" value={employee.employmentType || '-'} editMode={editMode} onChange={v => setEditForm(p => ({ ...p, employmentType: v }))} type="select" options={dict.employmentType || ['内部员工', '实习生', '劳务人员', '外部人员']} />
                  <FieldRow label="人员类别" value={employee.personnelType || '-'} editMode={editMode} onChange={v => setEditForm(p => ({ ...p, personnelType: v }))} type="select" options={dict.personnelType || ['正式员工', '外包']} />
                  <FieldRow label="岗位类别" value={employee.jobCategory || '-'} editMode={editMode} onChange={v => setEditForm(p => ({ ...p, jobCategory: v }))} type="select" options={dict.jobCategory || ['技术', '产品', '设计', '运营', '市场', '销售', '人事', '财务', '行政']} />
                  <FieldRow label="员工状态" value={employee.employeeStatus || '-'} editMode={editMode} onChange={v => setEditForm(p => ({ ...p, employeeStatus: v }))} type="select" options={dict.employeeStatus || ['在职', '离职', '退休', '试用', '停薪留职']} />
                </div>
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#1d2129', marginBottom: 12, paddingLeft: 8, borderLeft: '3px solid var(--primary-color)' }}>日期信息</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px 32px', fontSize: 13 }}>
                  <FieldRow label="入职日期" value={employee.hireDate || '-'} editMode={editMode} onChange={v => setEditForm(p => ({ ...p, hireDate: v }))} type="date" />
                  <FieldRow label="离职日期" value={employee.leaveDate || '-'} editMode={editMode} onChange={v => setEditForm(p => ({ ...p, leaveDate: v }))} type="date" />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'attendance' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>考勤记录</span>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>类型：</span>
                  <select value={attTypeFilter} onChange={e => { setAttTypeFilter(e.target.value); setAttPage(1); }}
                    style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '3px 8px', fontSize: 12 }}>
                    <option value="">全部</option>
                    <option value="正常">正常</option>
                    <option value="加班">加班</option>
                    <option value="出差">出差</option>
                    <option value="请假">请假</option>
                  </select>
                </div>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead>
                  <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                    <th style={thStyle}>日期</th>
                    <th style={thStyle}>签到</th>
                    <th style={thStyle}>签退</th>
                    <th style={thStyle}>状态</th>
                    <th style={thStyle}>类型</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.length === 0 ? (
                    <tr><td colSpan={5} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>暂无考勤记录</td></tr>
                  ) : (
                    attendance.map(r => (
                      <tr key={r.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                        <td style={tdStyle}>{r.date}</td>
                        <td style={tdStyle}>{r.checkIn || '-'}</td>
                        <td style={tdStyle}>{r.checkOut || '-'}</td>
                        <td style={tdStyle}>
                          <span style={{
                            padding: '2px 8px', borderRadius: 3, fontSize: 11,
                            background: r.status === '正常' ? '#e8ffea' : r.status === '迟到' ? '#fff2f0' : r.status === '早退' ? '#fff2f0' : 'var(--content-bg)',
                            color: r.status === '正常' ? 'var(--success)' : r.status === '迟到' ? 'var(--danger)' : r.status === '早退' ? 'var(--danger)' : '#c9cdd4',
                          }}>
                            {r.status}
                          </span>
                        </td>
                        <td style={tdStyle}>{r.type}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
              <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '12px 0', gap: 8, alignItems: 'center' }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>共 {attTotal} 条</span>
                <button style={pageBtnStyle} disabled={attPage <= 1} onClick={() => setAttPage(p => p - 1)}>上一页</button>
                <span style={{ fontSize: 12 }}>{attPage} / {Math.ceil(attTotal / 10) || 1}</span>
                <button style={pageBtnStyle} disabled={attPage >= Math.ceil(attTotal / 10)} onClick={() => setAttPage(p => p + 1)}>下一页</button>
              </div>
            </div>
          )}

          {activeTab === 'contract' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>合同信息</span>
                <button style={actionBtnStyle} onClick={() => { setContractForm({}); setEditingContractId(null); setShowContractForm(true); }}>+ 新增合同</button>
              </div>
              {contracts.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 13 }}>暂无合同记录</div>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                      <th style={thStyle}>合同编号</th>
                      <th style={thStyle}>合同类型</th>
                      <th style={thStyle}>签订日期</th>
                      <th style={thStyle}>开始日期</th>
                      <th style={thStyle}>结束日期</th>
                      <th style={thStyle}>期限</th>
                      <th style={thStyle}>状态</th>
                      <th style={thStyle}>备注</th>
                      <th style={thStyle}>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {contracts.map(c => (
                      <tr key={c.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                        <td style={tdStyle}>{c.contractNumber || '-'}</td>
                        <td style={tdStyle}>{c.contractType}</td>
                        <td style={tdStyle}>{c.signDate || '-'}</td>
                        <td style={tdStyle}>{c.startDate || '-'}</td>
                        <td style={tdStyle}>{c.endDate || '-'}</td>
                        <td style={tdStyle}>{c.term || '-'}</td>
                        <td style={tdStyle}>
                          <span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 11, background: c.status === '生效中' ? '#e8ffea' : 'var(--content-bg)', color: c.status === '生效中' ? 'var(--success)' : '#c9cdd4' }}>{c.status}</span>
                        </td>
                        <td style={tdStyle}>{c.remarks || '-'}</td>
                        <td style={tdStyle}>
                          <button style={linkBtnStyle} onClick={() => { setContractForm(c); setEditingContractId(c.id); setShowContractForm(true); }}>编辑</button>
                          <button style={{ ...linkBtnStyle, color: 'var(--danger)' }} onClick={() => handleContractDelete(c.id)}>删除</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {activeTab === 'education' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>教育经历</span>
                <button style={actionBtnStyle} onClick={() => { setEduForm({}); setEditingEduId(null); setShowEduForm(true); }}>+ 新增经历</button>
              </div>
              {educations.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 13 }}>暂无教育经历</div>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                      <th style={thStyle}>学校</th>
                      <th style={thStyle}>专业</th>
                      <th style={thStyle}>学历</th>
                      <th style={thStyle}>开始日期</th>
                      <th style={thStyle}>结束日期</th>
                      <th style={thStyle}>描述</th>
                      <th style={thStyle}>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {educations.map(e => (
                      <tr key={e.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                        <td style={tdStyle}>{e.school}</td>
                        <td style={tdStyle}>{e.major || '-'}</td>
                        <td style={tdStyle}>{e.degree || '-'}</td>
                        <td style={tdStyle}>{e.startDate || '-'}</td>
                        <td style={tdStyle}>{e.endDate || '-'}</td>
                        <td style={tdStyle}>{e.description || '-'}</td>
                        <td style={tdStyle}>
                          <button style={linkBtnStyle} onClick={() => { setEduForm(e); setEditingEduId(e.id); setShowEduForm(true); }}>编辑</button>
                          <button style={{ ...linkBtnStyle, color: 'var(--danger)' }} onClick={() => handleEduDelete(e.id)}>删除</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {activeTab === 'workExp' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>工作经历</span>
                <button style={actionBtnStyle} onClick={() => { setWorkExpForm({}); setEditingWorkExpId(null); setShowWorkExpForm(true); }}>+ 新增经历</button>
              </div>
              {workExps.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 13 }}>暂无工作经历</div>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                      <th style={thStyle}>公司</th>
                      <th style={thStyle}>职位</th>
                      <th style={thStyle}>开始日期</th>
                      <th style={thStyle}>结束日期</th>
                      <th style={thStyle}>描述</th>
                      <th style={thStyle}>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {workExps.map(w => (
                      <tr key={w.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                        <td style={tdStyle}>{w.company}</td>
                        <td style={tdStyle}>{w.position || '-'}</td>
                        <td style={tdStyle}>{w.startDate || '-'}</td>
                        <td style={tdStyle}>{w.endDate || '-'}</td>
                        <td style={tdStyle}>{w.description || '-'}</td>
                        <td style={tdStyle}>
                          <button style={linkBtnStyle} onClick={() => { setWorkExpForm(w); setEditingWorkExpId(w.id); setShowWorkExpForm(true); }}>编辑</button>
                          <button style={{ ...linkBtnStyle, color: 'var(--danger)' }} onClick={() => handleWorkExpDelete(w.id)}>删除</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {activeTab === 'family' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>家庭成员</span>
              </div>
              {familyMembers.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: 13 }}>暂无家庭成员 / 紧急联系人信息</div>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-color)' }}>
                      <th style={thStyle}>姓名</th>
                      <th style={thStyle}>关系</th>
                      <th style={thStyle}>电话</th>
                      <th style={thStyle}>工作单位</th>
                    </tr>
                  </thead>
                  <tbody>
                    {familyMembers.map(f => (
                      <tr key={f.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
                        <td style={tdStyle}>{f.name}</td>
                        <td style={tdStyle}>{f.relation || '-'}</td>
                        <td style={tdStyle}>{f.phone || '-'}</td>
                        <td style={tdStyle}>{f.company || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Contract Form Modal */}
      {showContractForm && (
        <SubRecordModal title={editingContractId ? '编辑合同' : '新增合同'} onClose={() => setShowContractForm(false)} onSave={handleContractSave}>
          <FormField label="合同类型" required>
            <select value={contractForm.contractType || '劳动合同'} onChange={e => setContractForm(p => ({ ...p, contractType: e.target.value }))} style={inputStyle}>
              {(dict.contractType || ['劳动合同', '劳务合同', '实习协议', '保密协议', '竞业协议']).map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </FormField>
          <FormField label="合同编号">
            <input value={contractForm.contractNumber || ''} onChange={e => setContractForm(p => ({ ...p, contractNumber: e.target.value }))} style={inputStyle} />
          </FormField>
          <FormField label="签订日期">
            <input type="date" value={contractForm.signDate || ''} onChange={e => setContractForm(p => ({ ...p, signDate: e.target.value }))} style={inputStyle} />
          </FormField>
          <FormField label="开始日期">
            <input type="date" value={contractForm.startDate || ''} onChange={e => setContractForm(p => ({ ...p, startDate: e.target.value }))} style={inputStyle} />
          </FormField>
          <FormField label="结束日期">
            <input type="date" value={contractForm.endDate || ''} onChange={e => setContractForm(p => ({ ...p, endDate: e.target.value }))} style={inputStyle} />
          </FormField>
          <FormField label="期限">
            <input value={contractForm.term || ''} onChange={e => setContractForm(p => ({ ...p, term: e.target.value }))} style={inputStyle} placeholder="如：3年" />
          </FormField>
          <FormField label="状态">
            <select value={contractForm.status || '生效中'} onChange={e => setContractForm(p => ({ ...p, status: e.target.value }))} style={inputStyle}>
              {(dict.contractStatus || ['生效中', '已到期', '已终止', '待签订']).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </FormField>
          <FormField label="备注">
            <input value={contractForm.remarks || ''} onChange={e => setContractForm(p => ({ ...p, remarks: e.target.value }))} style={inputStyle} />
          </FormField>
        </SubRecordModal>
      )}

      {/* Education Form Modal */}
      {showEduForm && (
        <SubRecordModal title={editingEduId ? '编辑教育经历' : '新增教育经历'} onClose={() => setShowEduForm(false)} onSave={handleEduSave}>
          <FormField label="学校" required>
            <input value={eduForm.school || ''} onChange={e => setEduForm(p => ({ ...p, school: e.target.value }))} style={inputStyle} />
          </FormField>
          <FormField label="专业">
            <input value={eduForm.major || ''} onChange={e => setEduForm(p => ({ ...p, major: e.target.value }))} style={inputStyle} />
          </FormField>
          <FormField label="学历">
            <select value={eduForm.degree || ''} onChange={e => setEduForm(p => ({ ...p, degree: e.target.value }))} style={inputStyle}>
              <option value="">请选择</option>
              {(dict.educationLevel || ['博士', '硕士', '本科', '大专', '高中', '其他']).map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </FormField>
          <FormField label="开始日期">
            <input type="date" value={eduForm.startDate || ''} onChange={e => setEduForm(p => ({ ...p, startDate: e.target.value }))} style={inputStyle} />
          </FormField>
          <FormField label="结束日期">
            <input type="date" value={eduForm.endDate || ''} onChange={e => setEduForm(p => ({ ...p, endDate: e.target.value }))} style={inputStyle} />
          </FormField>
          <FormField label="描述">
            <input value={eduForm.description || ''} onChange={e => setEduForm(p => ({ ...p, description: e.target.value }))} style={inputStyle} />
          </FormField>
        </SubRecordModal>
      )}

      {/* Work Experience Form Modal */}
      {showWorkExpForm && (
        <SubRecordModal title={editingWorkExpId ? '编辑工作经历' : '新增工作经历'} onClose={() => setShowWorkExpForm(false)} onSave={handleWorkExpSave}>
          <FormField label="公司" required>
            <input value={workExpForm.company || ''} onChange={e => setWorkExpForm(p => ({ ...p, company: e.target.value }))} style={inputStyle} />
          </FormField>
          <FormField label="职位">
            <input value={workExpForm.position || ''} onChange={e => setWorkExpForm(p => ({ ...p, position: e.target.value }))} style={inputStyle} />
          </FormField>
          <FormField label="开始日期">
            <input type="date" value={workExpForm.startDate || ''} onChange={e => setWorkExpForm(p => ({ ...p, startDate: e.target.value }))} style={inputStyle} />
          </FormField>
          <FormField label="结束日期">
            <input type="date" value={workExpForm.endDate || ''} onChange={e => setWorkExpForm(p => ({ ...p, endDate: e.target.value }))} style={inputStyle} />
          </FormField>
          <FormField label="描述">
            <input value={workExpForm.description || ''} onChange={e => setWorkExpForm(p => ({ ...p, description: e.target.value }))} style={inputStyle} />
          </FormField>
        </SubRecordModal>
      )}

      {/* Send Notification Modal */}
      {showNotifForm && (
        <div style={modalOverlayStyle} onClick={() => { if (!notifSending) setShowNotifForm(false); }}>
          <div style={{ ...modalContentStyle, width: 420 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid var(--border-color)' }}>
              <h3 style={{ margin: 0, fontSize: 15 }}>发送通知</h3>
              <button onClick={() => setShowNotifForm(false)} disabled={notifSending} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: 'var(--text-muted)' }}>×</button>
            </div>
            <div style={{ padding: 20 }}>
              {notifResult ? (
                <div style={{ textAlign: 'center', padding: '20px 0' }}>
                  <div style={{ fontSize: 48, marginBottom: 12 }}>{notifResult.ok ? '✓' : '✗'}</div>
                  <div style={{ fontSize: 14, color: notifResult.ok ? 'var(--success)' : 'var(--danger)', marginBottom: 16 }}>{notifResult.text}</div>
                  <button onClick={() => setShowNotifForm(false)} style={btnPrimaryStyle}>确定</button>
                </div>
              ) : (
                <>
                  <div style={{ marginBottom: 16 }}>
                    <label style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6 }}>发送给</label>
                    <div style={{ fontSize: 13, color: 'var(--text-primary)', background: 'var(--bg-hover)', padding: '6px 12px', borderRadius: 4 }}>
                      {employee.realName}{employee.nickname ? ` (${employee.nickname})` : ''}
                    </div>
                  </div>
                  <div style={{ marginBottom: 4 }}>
                    <label style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6 }}>通知内容</label>
                    <textarea
                      rows={4}
                      placeholder="请输入通知内容"
                      value={notifMessage}
                      onChange={e => setNotifMessage(e.target.value)}
                      style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 4, fontSize: 13, resize: 'vertical', boxSizing: 'border-box' }}
                    />
                  </div>
                </>
              )}
            </div>
            {!notifResult && (
              <div style={{ padding: '12px 20px', borderTop: '1px solid var(--border-color)', display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button onClick={() => setShowNotifForm(false)} disabled={notifSending} style={btnDefaultStyle}>取消</button>
                <button onClick={handleNotifConfirm} disabled={notifSending || !notifMessage.trim()} style={{
                  ...btnPrimaryStyle,
                  opacity: notifSending || !notifMessage.trim() ? 0.5 : 1,
                  cursor: notifSending || !notifMessage.trim() ? 'not-allowed' : 'pointer',
                }}>{notifSending ? '发送中...' : '发送'}</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function FieldRow({ label, value, editMode, onChange, type, options }: {
  label: string; value: string; editMode: boolean; onChange: (v: string) => void;
  type?: string; options?: string[];
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center' }}>
      <span style={{ color: 'var(--text-muted)', minWidth: 80, fontSize: 12 }}>{label}</span>
      {editMode && type !== undefined ? (
        type === 'select' && options ? (
          <select value={value} onChange={e => onChange(e.target.value)}
            style={{ flex: 1, border: '1px solid var(--border-color)', borderRadius: 4, padding: '4px 8px', fontSize: 12 }}>
            {options.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
        ) : (
          <input type={type || 'text'} value={value}
            onChange={e => onChange(e.target.value)}
            style={{ flex: 1, border: '1px solid var(--border-color)', borderRadius: 4, padding: '4px 8px', fontSize: 12 }} />
        )
      ) : (
        <span style={{ color: 'var(--text-primary)', fontSize: 12 }}>{value}</span>
      )}
    </div>
  );
}

function SubRecordModal({ title, onClose, onSave, children }: { title: string; onClose: () => void; onSave: () => void; children: React.ReactNode }) {
  return (
    <div style={modalOverlayStyle} onClick={onClose}>
      <div style={{ ...modalContentStyle, width: 480 }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid var(--border-color)' }}>
          <h3 style={{ margin: 0, fontSize: 15 }}>{title}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: 'var(--text-muted)' }}>×</button>
        </div>
        <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {children}
        </div>
        <div style={{ padding: '12px 20px', borderTop: '1px solid var(--border-color)', display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={btnDefaultStyle}>取消</button>
          <button onClick={onSave} style={btnPrimaryStyle}>保存</button>
        </div>
      </div>
    </div>
  );
}

function FormField({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center' }}>
      <label style={{ minWidth: 70, fontSize: 12, color: 'var(--text-secondary)' }}>{required ? '* ' : ''}{label}</label>
      <div style={{ flex: 1 }}>{children}</div>
    </div>
  );
}

const thStyle: React.CSSProperties = { padding: '8px 10px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12 };
const tdStyle: React.CSSProperties = { padding: '8px 10px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' };
const btnPrimaryStyle: React.CSSProperties = { padding: '5px 14px', background: 'var(--primary-color)', color: 'var(--white)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 };
const btnDefaultStyle: React.CSSProperties = { padding: '5px 14px', background: 'var(--white)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 4, cursor: 'pointer', fontSize: 12 };
const actionBtnStyle: React.CSSProperties = { padding: '5px 12px', background: 'var(--white)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)', borderRadius: 4, cursor: 'pointer', fontSize: 12 };
const linkBtnStyle: React.CSSProperties = { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: '2px 4px' };
const pageBtnStyle: React.CSSProperties = { padding: '3px 10px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 12 };
const inputStyle: React.CSSProperties = { width: '100%', border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 10px', fontSize: 12, boxSizing: 'border-box' };
const modalOverlayStyle: React.CSSProperties = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 };
const modalContentStyle: React.CSSProperties = { background: 'var(--white)', borderRadius: 8, boxShadow: '0 8px 40px rgba(0,0,0,0.12)' };
