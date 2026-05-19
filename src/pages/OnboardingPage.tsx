import React, { useState, useEffect, useCallback, useRef } from 'react';
import { offerApi, onboardingTaskApi, onboardingProgressApi, employeeApi, onboardingStepApi, onboardingApi, type Offer, type OnboardingTask, type OnboardingProgress, type Employee } from '../api/client';
import PageToolbar from '../components/PageToolbar';
import FormModal, { type FormField } from '../components/shared/FormModal';
import EmptyState from '../components/shared/EmptyState';

interface Props {
  onNavigate: (path: string) => void;
}

type ViewMode = 'table' | 'kanban';

const TABS = [
  { key: 'offers', label: 'Offer管理' },
  { key: 'onboarding', label: '入职管理' },
  { key: 'tasks', label: '入职任务' },
  { key: 'progress', label: '入职进度' },
  { key: 'integration', label: '新员工融入' },
  { key: 'reports', label: '入职报表' },
  { key: 'statistics', label: '入职统计' },
  { key: 'training', label: '入职培训' },
];

const offerFields: FormField[] = [
  { key: 'candidateName', label: '候选人', required: true },
  { key: 'gender', label: '性别', type: 'select', options: ['男', '女'] },
  { key: 'phone', label: '手机号' },
  { key: 'email', label: '邮箱' },
  { key: 'positionName', label: '职位', required: true },
  { key: 'department', label: '部门' },
  { key: 'salary', label: '薪资' },
  { key: 'offerDate', label: 'Offer日期', type: 'date' },
  { key: 'expectedStartDate', label: '预计入职', type: 'date' },
  { key: 'approver', label: '审批人' },
  { key: 'remark', label: '备注', type: 'textarea' },
];

const taskFields: FormField[] = [
  { key: 'employeeId', label: '员工ID', type: 'number', required: true },
  { key: 'taskName', label: '任务名称', required: true },
  { key: 'category', label: '类别', type: 'select', options: ['入职准备', '入职办理', '入职融入'] },
  { key: 'description', label: '描述', type: 'textarea' },
  { key: 'assignee', label: '负责人' },
  { key: 'dueDate', label: '截止日期', type: 'date' },
];

const employeeFields: FormField[] = [
  { key: 'realName', label: '真实姓名', required: true },
  { key: 'nickname', label: '花名' },
  { key: 'gender', label: '性别', type: 'select', options: ['男', '女'] },
  { key: 'department', label: '部门' },
  { key: 'position', label: '职位' },
  { key: 'hireDate', label: '入职日期', type: 'date' },
  { key: 'employmentType', label: '人员类别' },
  { key: 'employeeStatus', label: '员工状态', type: 'select', options: ['在职', '试用'] },
  { key: 'email', label: '邮箱' },
  { key: 'phone', label: '电话' },
];

const KANBAN_STAGES = [
  { key: '入职准备', label: '入职准备', color: '#3370ff' },
  { key: 'IT配置', label: 'IT配置', color: '#f7ba1e' },
  { key: '入职培训', label: '入职培训', color: '#00b42a' },
  { key: '试用期', label: '试用期', color: '#ff7d00' },
  { key: '转正评估', label: '转正评估', color: '#722ed1' },
];

export default function OnboardingPage({ onNavigate }: Props) {
  const [activeTab, setActiveTab] = useState('offers');
  const [offers, setOffers] = useState<Offer[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [steps, setSteps] = useState<any[]>([]);
  const [tasks, setTasks] = useState<OnboardingTask[]>([]);
  const [progress, setProgress] = useState<OnboardingProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [offerStatusFilter, setOfferStatusFilter] = useState('');
  const [taskEmpFilter, setTaskEmpFilter] = useState('');
  const [taskStatusFilter, setTaskStatusFilter] = useState('');
  const [selectedEmpId, setSelectedEmpId] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [formType, setFormType] = useState<'offer' | 'employee' | 'task'>('offer');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pageSize = 15;

  const showToast = (msg: string) => { setToastMsg(msg); setTimeout(() => setToastMsg(null), 2000); };

  useEffect(() => { if (error) { const t = setTimeout(() => setError(null), 5000); return () => clearTimeout(t); } }, [error]);

  const loadOffers = useCallback(async () => {
    setLoading(true); setError(null);
    try { const res = await offerApi.list(offerStatusFilter || undefined); setOffers(res.data || []); } catch { setError('加载Offer失败'); } finally { setLoading(false); }
  }, [offerStatusFilter]);

  const loadEmployees = useCallback(async () => {
    setLoading(true); setError(null);
    try { const res = await employeeApi.list({ page: '0', size: '200' }); setEmployees(res.data || []); } catch { setError('加载员工失败'); } finally { setLoading(false); }
  }, []);

  const loadTasks = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const params: any = {};
      if (taskEmpFilter) params.employeeId = Number(taskEmpFilter);
      if (taskStatusFilter) params.status = taskStatusFilter;
      const res = await onboardingTaskApi.list(params);
      setTasks(res.data || []);
    } catch { setError('加载任务失败'); } finally { setLoading(false); }
  }, [taskEmpFilter, taskStatusFilter]);

  const loadProgress = useCallback(async () => {
    if (!selectedEmpId) { setProgress([]); return; }
    setLoading(true); setError(null);
    try { const res = await onboardingProgressApi.list(selectedEmpId); setProgress(res.data || []); } catch { setError('加载进度失败'); } finally { setLoading(false); }
  }, [selectedEmpId]);

  const loadSteps = useCallback(async () => {
    try { const res = await onboardingStepApi.list(); setSteps(res.data || []); } catch { /* ignore */ }
  }, []);

  useEffect(() => { loadSteps(); }, [loadSteps]);

  // Load tasks for stat cards on mount
  useEffect(() => {
    onboardingTaskApi.list({}).then(res => setTasks(res.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setPage(0); setSearch('');
    if (activeTab === 'offers') loadOffers();
    else if (activeTab === 'onboarding') loadEmployees();
    else if (activeTab === 'tasks') loadTasks();
    else if (activeTab === 'progress') loadProgress();
    else setLoading(false);
  }, [activeTab, loadOffers, loadEmployees, loadTasks, loadProgress]);

  const openCreate = (type: 'offer' | 'employee' | 'task') => {
    setEditingId(null); setForm({}); setFormType(type); setShowForm(true);
  };

  const openEdit = (type: 'offer' | 'employee' | 'task', item: any) => {
    setEditingId(item.id);
    if (type === 'offer') {
      setForm({ candidateName: item.candidateName || '', gender: item.gender || '', phone: item.phone || '', email: item.email || '', positionName: item.positionName || '', department: item.department || '', salary: item.salary || '', offerDate: item.offerDate || '', expectedStartDate: item.expectedStartDate || '', approver: item.approver || '', remark: item.remark || '' });
    } else if (type === 'employee') {
      setForm({ realName: item.realName || '', nickname: item.nickname || '', gender: item.gender || '', department: item.department || '', position: item.position || '', hireDate: item.hireDate || '', employmentType: item.employmentType || '', employeeStatus: item.employeeStatus || '', email: item.email || '', phone: item.phone || '' });
    } else {
      setForm({ employeeId: String(item.employeeId || ''), taskName: item.taskName || '', category: item.category || '', description: item.description || '', assignee: item.assignee || '', dueDate: item.dueDate || '' });
    }
    setFormType(type); setShowForm(true);
  };

  const handleSubmit = async () => {
    try {
      if (formType === 'offer') {
        if (!form.candidateName) return;
        const data: Partial<Offer> = {
          candidateName: form.candidateName, gender: form.gender, phone: form.phone, email: form.email,
          positionName: form.positionName, department: form.department, salary: form.salary,
          offerDate: form.offerDate, expectedStartDate: form.expectedStartDate, approver: form.approver, remark: form.remark,
        };
        if (editingId) { await offerApi.update(editingId, data); } else { await offerApi.create(data); }
        showToast(editingId ? 'Offer已更新' : 'Offer已创建');
        loadOffers();
      } else if (formType === 'employee') {
        if (!form.realName) return;
        const data: Partial<Employee> = {
          nickname: form.nickname, realName: form.realName, gender: form.gender, department: form.department,
          position: form.position, hireDate: form.hireDate, employmentType: form.employmentType,
          employeeStatus: form.employeeStatus || '试用', email: form.email, phone: form.phone,
        };
        if (editingId) { await employeeApi.update(editingId, data); } else { await employeeApi.create(data); }
        showToast(editingId ? '员工已更新' : '员工已创建');
        loadEmployees();
      } else {
        if (!form.employeeId || !form.taskName) return;
        const data: Partial<OnboardingTask> = {
          employeeId: Number(form.employeeId), taskName: form.taskName, category: form.category,
          description: form.description, assignee: form.assignee, dueDate: form.dueDate,
        };
        if (editingId) { await onboardingTaskApi.update(editingId, data); } else { await onboardingTaskApi.create(data); }
        showToast(editingId ? '任务已更新' : '任务已创建');
        loadTasks();
      }
      setShowForm(false); setEditingId(null); setForm({});
    } catch { showToast('操作失败'); }
  };

  const handleDelete = async (type: 'offer' | 'employee' | 'task', id: number, name: string) => {
    if (!window.confirm(`确定删除「${name}」？`)) return;
    try {
      if (type === 'offer') await offerApi.delete(id);
      else if (type === 'employee') await employeeApi.delete(id);
      else await onboardingTaskApi.delete(id);
      showToast('删除成功');
      if (type === 'offer') loadOffers();
      else if (type === 'employee') loadEmployees();
      else loadTasks();
    } catch { showToast('删除失败'); }
  };

  const handleOfferStatus = async (id: number, status: string) => {
    if (!window.confirm(`确定将Offer状态更改为「${status}」？`)) return;
    try { await offerApi.updateStatus(id, status); showToast('状态已更新'); loadOffers(); } catch { showToast('操作失败'); }
  };

  const handleTaskComplete = async (id: number) => {
    if (!window.confirm('确定标记此任务为已完成？')) return;
    try { await onboardingTaskApi.complete(id); showToast('任务已完成'); loadTasks(); } catch { showToast('操作失败'); }
  };

  const handleProgressMark = async (stepId: number, stepLabel: string, completed: boolean) => {
    if (!selectedEmpId) return;
    try {
      if (completed) {
        await onboardingProgressApi.save({ employeeId: selectedEmpId, stepNumber: stepId, stepLabel, completed: true, completedDate: new Date().toISOString().slice(0, 10) });
      } else {
        const existing = progress.find(p => p.stepNumber === stepId);
        if (existing?.id) await onboardingProgressApi.update(existing.id, { completed: false });
      }
      showToast(completed ? '步骤已完成' : '已取消完成');
      loadProgress();
    } catch { showToast('操作失败'); }
  };

  const handleCSVImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    try {
      const text = await file.text();
      const lines = text.trim().split('\n');
      const headers = lines[0].split(',').map(h => h.trim());
      const records = lines.slice(1).map(line => {
        const vals = line.split(',').map(v => v.trim());
        const rec: Record<string, string> = {};
        headers.forEach((h, i) => { rec[h] = vals[i] || ''; });
        return rec;
      });
      const res = await onboardingApi.importCSV(JSON.stringify({ records }));
      showToast(`成功导入 ${res.count} 条`);
      loadEmployees();
    } catch { showToast('导入失败'); }
  };

  const handleExportCSV = () => {
    const BOM = '\uFEFF';
    let csvContent = BOM;
    let headers: string[] = [];
    let rows: string[][] = [];
    let filename = '';

    if (activeTab === 'offers') {
      headers = offerColumns;
      rows = offers.map(o => [o.candidateName || '', o.gender || '', o.phone || '', o.email || '', o.positionName || '', o.department || '', o.salary || '', o.offerDate || '', o.expectedStartDate || '', o.actualStartDate || '', o.status || '', o.approver || '', o.remark || '']);
      filename = 'onboarding_offers';
    } else if (activeTab === 'onboarding') {
      headers = empColumns;
      rows = filteredEmps.map(e => [e.nickname || '', e.realName || '', e.department || '', e.position || '', e.hireDate || '', e.employmentType || '', e.employeeStatus || '']);
      filename = 'onboarding_employees';
    } else if (activeTab === 'tasks') {
      headers = taskColumns;
      rows = tasks.map(t => [String(t.employeeId || ''), t.taskName || '', t.category || '', t.description || '', t.assignee || '', t.dueDate || '', t.status || '', t.completedDate || '']);
      filename = 'onboarding_tasks';
    } else {
      filename = 'onboarding_' + activeTab;
      headers = ['数据'];
      rows = [];
    }

    csvContent += headers.join(',') + '\n';
    rows.forEach(row => { csvContent += row.map(v => `"${v.replace(/"/g, '""')}"`).join(',') + '\n'; });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename + '_' + new Date().toISOString().slice(0, 10) + '.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('导出成功');
  };

  const pendingOffers = offers.filter(o => o.status === '待审批').length;
  const approvedOffers = offers.filter(o => o.status === '已通过').length;
  const onboardedOffers = offers.filter(o => o.status === '已入职').length;
  const activeTasks = tasks.filter(t => t.status === '待完成').length;

  const filteredEmps = employees.filter(e => {
    if (search && !e.realName.includes(search) && !(e.nickname || '').includes(search) && !(e.department || '').includes(search)) return false;
    return true;
  });
  const totalEmps = filteredEmps.length;
  const _totalPages = Math.ceil(totalEmps / pageSize);
  const pagedEmps = filteredEmps.slice(page * pageSize, (page + 1) * pageSize);

  const getFields = () => formType === 'offer' ? offerFields : formType === 'employee' ? employeeFields : taskFields;

  const getFormTitle = () => {
    const prefix = editingId ? '编辑' : '新增';
    return formType === 'offer' ? `${prefix}Offer` : formType === 'employee' ? `${prefix}员工` : `${prefix}入职任务`;
  };

  const offerColumns = ['候选人', '性别', '手机号', '邮箱', '职位', '部门', '薪资', 'Offer日期', '预计入职', '实际入职', '状态', '审批人', '备注', '操作'];
  const empColumns = ['花名', '真实姓名', '部门', '职位', '入职日期', '人员类别', '员工状态', '操作'];
  const taskColumns = ['员工ID', '任务名称', '类别', '描述', '负责人', '截止日期', '状态', '完成日期', '操作'];

  const renderOfferRows = () => offers.map(o => (
    <tr key={o.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
      <td style={td}>{o.candidateName || '-'}</td>
      <td style={td}>{o.gender || '-'}</td>
      <td style={td}>{o.phone || '-'}</td>
      <td style={td}>{o.email || '-'}</td>
      <td style={td}>{o.positionName || '-'}</td>
      <td style={td}>{o.department || '-'}</td>
      <td style={td}>{o.salary || '-'}</td>
      <td style={td}>{o.offerDate || '-'}</td>
      <td style={td}>{o.expectedStartDate || '-'}</td>
      <td style={td}>{o.actualStartDate || '-'}</td>
      <td style={td}>
        <span style={{ fontSize: 11, fontWeight: 500, padding: '2px 8px', borderRadius: 3,
          background: o.status === '已入职' ? '#e8f8ef' : o.status === '已通过' ? '#e8f3ff' : o.status === '已拒绝' ? '#fff2f0' : '#fff7e6',
          color: o.status === '已入职' ? 'var(--success)' : o.status === '已通过' ? 'var(--primary-color)' : o.status === '已拒绝' ? '#ff4d4f' : '#f7ba1e',
        }}>{o.status || '待审批'}</span>
      </td>
      <td style={td}>{o.approver || '-'}</td>
      <td style={{ ...td, maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis' }} title={o.remark}>{o.remark || '-'}</td>
      <td style={td}>
        <button style={linkBtn} onClick={() => openEdit('offer', o)}>编辑</button>
        <button style={{ ...linkBtn, color: 'var(--danger)' }} onClick={() => handleDelete('offer', o.id!, o.candidateName)}>删除</button>
        {o.status === '待审批' && (
          <>
            <button style={{ ...linkBtn, color: 'var(--success)' }} onClick={() => handleOfferStatus(o.id!, '已通过')}>通过</button>
            <button style={{ ...linkBtn, color: '#ff4d4f' }} onClick={() => handleOfferStatus(o.id!, '已拒绝')}>拒绝</button>
          </>
        )}
        {o.status === '已通过' && (
          <button style={{ ...linkBtn, color: '#1890ff' }} onClick={() => handleOfferStatus(o.id!, '已入职')}>入职</button>
        )}
      </td>
    </tr>
  ));

  const renderEmpRows = () => pagedEmps.map(emp => (
    <tr key={emp.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
      <td style={{ ...td, color: 'var(--primary-color)', cursor: 'pointer' }} onClick={() => onNavigate(`/org/employee/${emp.id}`)}>{emp.nickname || '-'}</td>
      <td style={td}>{emp.realName}</td>
      <td style={td}>{emp.department}</td>
      <td style={td}>{emp.position || '-'}</td>
      <td style={td}>{emp.hireDate || '-'}</td>
      <td style={td}>{emp.employmentType || '-'}</td>
      <td style={td}>
        <span style={{ padding: '2px 8px', borderRadius: 3, fontSize: 11, background: emp.employeeStatus === '在职' ? '#e8f8ef' : '#fff7e6', color: emp.employeeStatus === '在职' ? 'var(--success)' : '#f7ba1e' }}>{emp.employeeStatus}</span>
      </td>
      <td style={td}>
        <button style={linkBtn} onClick={() => onNavigate(`/org/employee/${emp.id}`)}>查看</button>
        <button style={linkBtn} onClick={() => openEdit('employee', emp)}>编辑</button>
        <button style={{ ...linkBtn, color: 'var(--danger)' }} onClick={() => handleDelete('employee', emp.id, emp.realName)}>删除</button>
      </td>
    </tr>
  ));

  const renderTaskRows = () => tasks.map(t => (
    <tr key={t.id} style={{ borderBottom: '1px solid var(--content-bg)' }}>
      <td style={td}>{t.employeeId}</td>
      <td style={td}>{t.taskName}</td>
      <td style={td}><span style={{ padding: '2px 6px', borderRadius: 3, fontSize: 11, background: '#f0f5ff', color: 'var(--primary-color)' }}>{t.category || '-'}</span></td>
      <td style={{ ...td, maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.description || '-'}</td>
      <td style={td}>{t.assignee || '-'}</td>
      <td style={td}>{t.dueDate || '-'}</td>
      <td style={td}>
        <span style={{ fontSize: 11, fontWeight: 500, padding: '2px 8px', borderRadius: 3,
          background: t.status === '已完成' ? '#e8f8ef' : t.status === '已逾期' ? '#fff2f0' : '#fff7e6',
          color: t.status === '已完成' ? 'var(--success)' : t.status === '已逾期' ? '#ff4d4f' : '#f7ba1e',
        }}>{t.status || '待完成'}</span>
      </td>
      <td style={td}>{t.completedDate || '-'}</td>
      <td style={td}>
        <button style={linkBtn} onClick={() => openEdit('task', t)}>编辑</button>
        <button style={{ ...linkBtn, color: 'var(--danger)' }} onClick={() => handleDelete('task', t.id!, t.taskName)}>删除</button>
        {t.status !== '已完成' && (
          <button style={{ ...linkBtn, color: 'var(--success)' }} onClick={() => handleTaskComplete(t.id!)}>完成</button>
        )}
      </td>
    </tr>
  ));

  const renderKanban = () => (
    <div style={{ display: 'flex', gap: 12, overflow: 'auto', minHeight: 400 }}>
      {KANBAN_STAGES.map((stage, idx) => {
        const stageEmployees = employees.filter(emp => {
          const completed = progress.filter(p => p.employeeId === emp.id && p.completed).length;
          const stepCount = steps.length || 5;
          const pct = stepCount > 0 ? completed / stepCount : 0;
          if (idx === 0 && pct < 0.2) return true;
          if (idx === 1 && pct >= 0.2 && pct < 0.4) return true;
          if (idx === 2 && pct >= 0.4 && pct < 0.6) return true;
          if (idx === 3 && pct >= 0.6 && pct < 0.9) return true;
          if (idx === 4 && pct >= 0.9) return true;
          return false;
        });
        return (
          <div key={stage.key} style={{ minWidth: 240, flex: 1, background: 'var(--white)', borderRadius: 6, borderTop: `3px solid ${stage.color}`, display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--content-bg)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 13, fontWeight: 500 }}>{stage.label}</span>
              <span style={{ padding: '1px 8px', borderRadius: 10, fontSize: 11, background: stage.color + '18', color: stage.color }}>{stageEmployees.length}</span>
            </div>
            <div style={{ padding: 8, flex: 1, overflow: 'auto' }}>
              {stageEmployees.length === 0 ? (
                <div style={{ padding: 20, textAlign: 'center', color: 'var(--text-muted)', fontSize: 11 }}>暂无员工</div>
              ) : stageEmployees.map(emp => {
                const completed = progress.filter(p => p.employeeId === emp.id && p.completed).length;
                const pct = steps.length > 0 ? Math.round((completed / steps.length) * 100) : 0;
                return (
                  <div key={emp.id} style={{ padding: '10px 12px', marginBottom: 8, background: 'var(--bg-hover)', borderRadius: 4, cursor: 'pointer', border: '1px solid var(--content-bg)' }}
                    onClick={() => onNavigate(`/org/employee/${emp.id}`)}>
                    <div style={{ fontSize: 12, fontWeight: 500 }}>{emp.realName}{emp.nickname ? <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 4 }}>({emp.nickname})</span> : ''}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{emp.department || '-'} / {emp.position || '-'}</div>
                    <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div style={{ flex: 1, height: 4, background: 'var(--content-bg)', borderRadius: 2, overflow: 'hidden' }}>
                        <div style={{ width: `${pct}%`, height: '100%', background: 'var(--success)', borderRadius: 2 }} />
                      </div>
                      <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{pct}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div style={{ padding: 20, backgroundColor: 'var(--bg-hover)', minHeight: '100%' }}>
      {toastMsg && <div style={{position:'fixed', top:20, left:'50%', transform:'translateX(-50%)', background:'var(--primary-color)', color:'white', padding:'8px 20px', borderRadius:4, fontSize:13, zIndex:9999, boxShadow:'0 4px 12px rgba(0,0,0,0.15)'}}>{toastMsg}</div>}

      <div style={{ marginBottom: 16 }}>
        <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 600 }}>录用入职</h2>
        <h4 style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400, margin: 0 }}>
          <span style={{ color: 'var(--primary-color)', cursor: 'pointer' }} onClick={() => onNavigate('/org/employee')}>组织员工</span> / 录用入职
        </h4>
      </div>

      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>入职概览</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>到岗进度跟踪</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>入职流程监控</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>入职满意度评估</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>新员工培训计划</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>入职数据分析</h3>
      <h3 className="section-title" style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary)' }}>入职欢迎页面</h3>


      <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
        {[
          { label: '待审批Offer', value: pendingOffers, color: '#f7ba1e' },
          { label: '已通过Offer', value: approvedOffers, color: 'var(--primary-color)' },
          { label: '已入职', value: onboardedOffers, color: 'var(--success)' },
          { label: '待完成任务', value: activeTasks, color: '#fa8c16' },
        ].map(card => (
          <div key={card.label} style={{ flex: 1, background: 'var(--white)', borderRadius: 6, padding: '16px 20px', borderLeft: `3px solid ${card.color}` }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{card.label}</div>
            <div style={{ fontSize: 24, fontWeight: 600, color: 'var(--text-primary)' }}>{card.value}</div>
          </div>
        ))}
      </div>

      <div style={{ background: 'var(--white)', borderRadius: 6, marginBottom: 12 }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' }}>
          <input type="checkbox" style={{ cursor: 'pointer' }} /> 全选
        </label>
        <PageToolbar
          showApproval={true}
          showImport={true}
          showExport={true}
          showFilter={true}
          onSubmitApproval={() => showToast('请选择要提交审批的记录')}
          onWithdraw={() => showToast('请选择要撤回的申请')}
          onUrge={() => showToast('请选择要催办的审批')}
          onImport={(file) => showToast('已选择文件: ' + file.name)}
          onExport={handleExportCSV}
          onFilter={() => showToast('筛选功能')}
        />
      </div>
      <h4 style={{ fontSize: 14, fontWeight: 600, margin: '16px 0 8px', color: 'var(--text-primary)' }}>录用入职流程</h4>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        <button style={{ padding: '6px 16px', border: '1px solid var(--primary-color)', borderRadius: 4, background: 'var(--primary-color)', color: '#fff', fontSize: 12, cursor: 'pointer' }}>新增</button>
      </div>
      <div role="tablist" style={{ display: 'flex', gap: 0, overflow: 'auto', padding: '0 16px' }}>
          {TABS.map(tab => (
            <div key={tab.key} role="tab" aria-selected={activeTab === tab.key} onClick={() => { setActiveTab(tab.key); setPage(0); setSearch(''); setSelectedEmpId(null); }}
              style={{ padding: '12px 14px', cursor: 'pointer', borderBottom: activeTab === tab.key ? '2px solid var(--primary-color)' : '2px solid transparent', color: activeTab === tab.key ? 'var(--primary-color)' : 'var(--text-secondary)', fontWeight: activeTab === tab.key ? 600 : 400, fontSize: 13, whiteSpace: 'nowrap', transition: 'all .2s' }}>
              {tab.label}
            </div>
          ))}
        </div>
      </div>

      <div>
        {error && <div style={{ padding: '8px 16px', marginBottom: 12, background: '#fff2f0', border: '1px solid #ffccc7', borderRadius: 4, color: '#ff4d4f' }}>{error}</div>}
        {loading && <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>加载中...</div>}

        {!loading && !error && (
          <>
            {/* Tab 1: Offer Management */}
            {activeTab === 'offers' && (
              <div>
                <div style={{ marginBottom: 12, display: 'flex', gap: 8, alignItems: 'center' }}>
                  <select value={offerStatusFilter} onChange={e => setOfferStatusFilter(e.target.value)}
                    style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 12px', fontSize: 13 }}>
                    <option value="">全部状态</option>
                    <option value="待审批">待审批</option>
                    <option value="已通过">已通过</option>
                    <option value="已拒绝">已拒绝</option>
                    <option value="已入职">已入职</option>
                  </select>
                  <button onClick={() => openCreate('offer')} style={{ marginLeft: 'auto', padding: '6px 16px', background: 'var(--primary-color)', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>+ 新增Offer</button>
                </div>
                <div style={{ background: 'var(--white)', borderRadius: 6, overflow: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                    <thead><tr style={{ background: '#fafafa', borderBottom: '1px solid var(--border-color)' }}>{offerColumns.map((c, i) => <th key={i} style={th}>{c}</th>)}</tr></thead>
                    <tbody>
                      {renderOfferRows()}
                      {offers.length === 0 && <tr><td colSpan={offerColumns.length}><EmptyState title="暂无Offer" description="点击上方按钮新增Offer" actionLabel="新增Offer" onAction={() => openCreate('offer')} /></td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Tab 2: Onboarding Management */}
            {activeTab === 'onboarding' && (
              <div>
                <div style={{ marginBottom: 12, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <input placeholder="搜索姓名/花名/部门" value={search} onChange={e => { setSearch(e.target.value); setPage(0); }}
                    style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 12px', fontSize: 13, width: 220 }} />
                  <div style={{ display: 'flex', border: '1px solid var(--border-color)', borderRadius: 4, overflow: 'hidden' }}>
                    <button onClick={() => setViewMode('table')} style={{ padding: '6px 12px', fontSize: 12, border: 'none', cursor: 'pointer', background: viewMode === 'table' ? 'var(--primary-color)' : 'var(--white)', color: viewMode === 'table' ? '#fff' : 'var(--text-secondary)' }}>列表</button>
                    <button onClick={() => setViewMode('kanban')} style={{ padding: '6px 12px', fontSize: 12, border: 'none', cursor: 'pointer', background: viewMode === 'kanban' ? 'var(--primary-color)' : 'var(--white)', color: viewMode === 'kanban' ? '#fff' : 'var(--text-secondary)' }}>看板</button>
                  </div>
                  <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
                    <button onClick={() => openCreate('employee')} style={{ padding: '6px 16px', background: 'var(--primary-color)', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>+ 新增入职</button>
                    <input ref={fileInputRef} type="file" accept=".csv" style={{ display: 'none' }} onChange={handleCSVImport} />
                    <button onClick={() => fileInputRef.current?.click()} style={{ padding: '6px 16px', border: '1px solid var(--border-color)', borderRadius: 4, background: 'var(--white)', cursor: 'pointer', fontSize: 13, color: 'var(--text-secondary)' }}>CSV导入</button>
                  </div>
                </div>
                {viewMode === 'table' ? (
                  <div style={{ background: 'var(--white)', borderRadius: 6, overflow: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                      <thead><tr style={{ background: '#fafafa', borderBottom: '1px solid var(--border-color)' }}>{empColumns.map((c, i) => <th key={i} style={th}>{c}</th>)}</tr></thead>
                      <tbody>
                        {renderEmpRows()}
                        {totalEmps === 0 && <tr><td colSpan={empColumns.length}><EmptyState title="暂无员工" description="点击上方按钮新增入职员工" actionLabel="新增入职" onAction={() => openCreate('employee')} /></td></tr>}
                      </tbody>
                    </table>
                    {totalEmps > 0 && (
                      <div style={{ padding: '10px 16px', borderTop: '1px solid var(--content-bg)', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--text-muted)' }}>
                        <span>共{totalEmps}条</span>
                        <button disabled={page === 0} onClick={() => setPage(p => p - 1)} style={{ ...pageBtn, opacity: page === 0 ? 0.5 : 1, cursor: page === 0 ? 'not-allowed' : 'pointer' }}>上一页</button>
                        <span>第{page + 1}页</span>
                        <button disabled={(page + 1) * pageSize >= totalEmps} onClick={() => setPage(p => p + 1)} style={{ ...pageBtn, opacity: (page + 1) * pageSize >= totalEmps ? 0.5 : 1, cursor: (page + 1) * pageSize >= totalEmps ? 'not-allowed' : 'pointer' }}>下一页</button>
                      </div>
                    )}
                  </div>
                ) : renderKanban()}
              </div>
            )}

            {/* Tab 3: Onboarding Tasks */}
            {activeTab === 'tasks' && (
              <div>
                <div style={{ marginBottom: 12, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <input placeholder="员工ID" value={taskEmpFilter} onChange={e => setTaskEmpFilter(e.target.value)}
                    style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 12px', fontSize: 13, width: 120 }} />
                  <select value={taskStatusFilter} onChange={e => setTaskStatusFilter(e.target.value)}
                    style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 12px', fontSize: 13 }}>
                    <option value="">全部状态</option>
                    <option value="待完成">待完成</option>
                    <option value="已完成">已完成</option>
                    <option value="已逾期">已逾期</option>
                  </select>
                  <button onClick={() => openCreate('task')} style={{ marginLeft: 'auto', padding: '6px 16px', background: 'var(--primary-color)', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 }}>+ 新增任务</button>
                </div>
                <div style={{ background: 'var(--white)', borderRadius: 6, overflow: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                    <thead><tr style={{ background: '#fafafa', borderBottom: '1px solid var(--border-color)' }}>{taskColumns.map((c, i) => <th key={i} style={th}>{c}</th>)}</tr></thead>
                    <tbody>
                      {renderTaskRows()}
                      {tasks.length === 0 && <tr><td colSpan={taskColumns.length}><EmptyState title="暂无任务" description="点击上方按钮新增入职任务" actionLabel="新增任务" onAction={() => openCreate('task')} /></td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Tab 4: Onboarding Progress */}
            {activeTab === 'progress' && (
              <div>
                <div style={{ marginBottom: 12, display: 'flex', gap: 8, alignItems: 'center' }}>
                  <select value={selectedEmpId || ''} onChange={e => { setSelectedEmpId(e.target.value ? Number(e.target.value) : null); }}
                    style={{ border: '1px solid var(--border-color)', borderRadius: 4, padding: '6px 12px', fontSize: 13, minWidth: 250 }}>
                    <option value="">-- 选择员工 --</option>
                    {employees.map(e => <option key={e.id} value={e.id}>{e.realName}{e.nickname ? ` (${e.nickname})` : ''} - {e.department || '-'}</option>)}
                  </select>
                </div>
                {selectedEmpId ? (
                  <div>
                    <div style={{ marginBottom: 16, background: 'var(--white)', borderRadius: 6, padding: 16 }}>
                      <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>整体进度</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ flex: 1, height: 10, background: 'var(--content-bg)', borderRadius: 5, overflow: 'hidden' }}>
                          <div style={{ width: `${steps.length > 0 ? Math.round((progress.filter(p => p.completed).length / steps.length) * 100) : 0}%`, height: '100%', background: 'var(--success)', borderRadius: 5, transition: 'width .3s' }} />
                        </div>
                        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--primary-color)', whiteSpace: 'nowrap' }}>
                          {progress.filter(p => p.completed).length}/{steps.length} 步
                        </span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {steps.map((step, idx) => {
                        const completed = progress.some(p => p.stepNumber === step.stepNumber && p.completed);
                        return (
                          <div key={step.id} style={{ background: 'var(--white)', borderRadius: 6, padding: 14, display: 'flex', alignItems: 'center', gap: 14, borderLeft: `3px solid ${completed ? 'var(--success)' : 'var(--border-color)'}` }}>
                            <div style={{ width: 32, height: 32, borderRadius: '50%', background: completed ? 'var(--success)' : 'var(--content-bg)', color: completed ? '#fff' : 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 600, flexShrink: 0 }}>
                              {completed ? '✓' : idx + 1}
                            </div>
                            <div style={{ flex: 1 }}>
                              <div style={{ fontSize: 13, fontWeight: 500, color: completed ? 'var(--success)' : 'var(--text-primary)' }}>{step.label}</div>
                              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{step.description}</div>
                            </div>
                            <button onClick={() => handleProgressMark(step.stepNumber, step.label, !completed)}
                              style={{ padding: '4px 14px', border: `1px solid ${completed ? 'var(--border-color)' : 'var(--success)'}`, borderRadius: 4, background: completed ? 'var(--white)' : 'var(--success)', color: completed ? 'var(--text-secondary)' : '#fff', cursor: 'pointer', fontSize: 12, whiteSpace: 'nowrap' }}>
                              {completed ? '取消完成' : '标记完成'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div style={{ background: 'var(--white)', borderRadius: 6, padding: 60, textAlign: 'center' }}>
                    <div style={{ fontSize: 48, marginBottom: 12, opacity: 0.3 }}>📊</div>
                    <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>请选择员工查看入职进度</div>
                  </div>
                )}
              </div>
            )}

            {/* Tab 5: New Employee Integration */}
            {activeTab === 'integration' && (
              <div style={{ background: 'var(--white)', borderRadius: 6, padding: 24 }}>
                <h3 style={{ fontSize: 16, fontWeight: 600, margin: '0 0 16px' }}>新员工融入计划</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  {[
                    { title: '入职欢迎', desc: '发送欢迎邮件，准备工位、电脑、办公用品，安排导师一对一指导', icon: '🎉' },
                    { title: 'IT系统配置', desc: '开通企业邮箱、OA账号、VPN权限，安装必要开发工具和办公软件', icon: '💻' },
                    { title: '公司文化融入', desc: '参加公司文化培训，了解组织架构、团队分工、核心业务流程', icon: '🏢' },
                    { title: '岗位培训', desc: '制定30-60-90天培训计划，安排产品知识培训、技能培训和项目实战', icon: '📚' },
                    { title: '团队融入', desc: '组织团队午餐、周会自我介绍，安排1v1面谈了解团队成员', icon: '🤝' },
                    { title: '试用期管理', desc: '明确试用期目标与考核标准，每月1次回顾面谈，及时反馈与调整', icon: '🎯' },
                  ].map(item => (
                    <div key={item.title} style={{ padding: 16, border: '1px solid var(--content-bg)', borderRadius: 6, display: 'flex', gap: 12 }}>
                      <span style={{ fontSize: 28, flexShrink: 0 }}>{item.icon}</span>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)', marginBottom: 4 }}>{item.title}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>{item.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 20, padding: 16, background: '#f0f5ff', borderRadius: 6 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--primary-color)', marginBottom: 8 }}>入职流程概览</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
                    {steps.length > 0 ? steps.map((step, idx) => (
                      <React.Fragment key={step.id}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                          <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--primary-color)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 600 }}>{idx + 1}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 4, textAlign: 'center' }}>{step.label}</div>
                        </div>
                        {idx < steps.length - 1 && <div style={{ flex: 1, height: 2, background: 'var(--primary-color)', marginBottom: 16, opacity: 0.3 }} />}
                      </React.Fragment>
                    )) : <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>加载中...</div>}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <FormModal
        visible={showForm}
        title={getFormTitle()}
        fields={getFields()}
        form={form}
        setForm={setForm}
        onClose={() => { setShowForm(false); setEditingId(null); setForm({}); }}
        onConfirm={handleSubmit}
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

const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', fontSize: 12 };
const td: React.CSSProperties = { padding: '9px 12px', color: 'var(--text-primary)', fontSize: 12, whiteSpace: 'nowrap' };
const linkBtn: React.CSSProperties = { background: 'none', border: 'none', color: 'var(--primary-color)', cursor: 'pointer', fontSize: 12, padding: '0 4px' };
const pageBtn: React.CSSProperties = { padding: '4px 10px', border: '1px solid var(--border-color)', borderRadius: 3, background: 'var(--white)', cursor: 'pointer', fontSize: 12, color: 'var(--text-secondary)' };
