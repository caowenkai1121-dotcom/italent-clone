const BASE = '/api';

function getToken(): string | null {
  try {
    return localStorage.getItem('italent_token') || sessionStorage.getItem('italent_token');
  } catch { return null; }
}

function clearTokens() {
  try {
    localStorage.removeItem('italent_token');
    localStorage.removeItem('italent_user');
    localStorage.removeItem('italent_remember');
    sessionStorage.removeItem('italent_token');
    sessionStorage.removeItem('italent_user');
  } catch {}
}

function redirectToLogin() {
  clearTokens();
  sessionStorage.setItem('italent_session_expired', '1');
  if (window.location.pathname !== '/') window.location.href = '/';
}

function isTokenExpired(): boolean {
  const token = getToken();
  if (!token) return false;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return false;
    const payload = JSON.parse(atob(parts[1]));
    if (payload.exp) {
      return Date.now() >= payload.exp * 1000;
    }
    return false;
  } catch {
    return false;
  }
}

function checkAndClearExpiredToken(): void {
  if (isTokenExpired()) {
    clearTokens();
  }
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${url}`, { ...options, headers: { ...headers, ...(options?.headers || {}) } });
  if (res.status === 401) {
    redirectToLogin();
  }
  if (res.status === 403 && token) {
    redirectToLogin();
    throw new Error('Session expired');
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: `API error: ${res.status}` }));
    throw new Error(err.error || `API error: ${res.status}`);
  }
  return res.json();
}

export { request, getToken, isTokenExpired, checkAndClearExpiredToken };

export interface RecruitDemand {
  id: number; employeeId: number; departmentName: string; positionName: string;
  count: number; status: string; urgency: string; deadline: string;
  createdAt: string; realName: string;
}

export interface RecruitResume {
  id: number; candidateName: string; gender: string; education: string;
  applyPosition: string; status: string; source: string; createdAt: string;
}

export interface RecruitInterview {
  id: number; candidateName: string; positionName: string; interviewDate: string;
  interviewTime: string; interviewer: string; status: string; feedback: string;
  createdAt: string;
}

export interface OperationLog {
  id: number; employeeId: number; category: string; module: string; action: string;
  detail: string; targetType: string; targetId: number; ip: string;
  createdAt: string; realName: string;
}

export interface IntegrationTask {
  id: number; employeeId: number; taskName: string; description: string;
  status: string; category: string; dueDate: string; createdAt: string;
  realName: string;
}

export const recruitApi = {
  demands: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<RecruitDemand[]>(`/recruit/demands${qs}`);
  },
  createDemand: (data: Partial<RecruitDemand>) => request<RecruitDemand>('/recruit/demands', { method: 'POST', body: JSON.stringify(data) }),
  updateDemand: (id: number, data: Partial<RecruitDemand>) => request<RecruitDemand>(`/recruit/demands/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteDemand: (id: number) => request<{ success: boolean }>(`/recruit/demands/${id}`, { method: 'DELETE' }),
  resumes: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<RecruitResume[]>(`/recruit/resumes${qs}`);
  },
  createResume: (data: Partial<RecruitResume>) => request<RecruitResume>('/recruit/resumes', { method: 'POST', body: JSON.stringify(data) }),
  updateResume: (id: number, data: Partial<RecruitResume>) => request<RecruitResume>(`/recruit/resumes/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteResume: (id: number) => request<{ success: boolean }>(`/recruit/resumes/${id}`, { method: 'DELETE' }),
  interviews: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<RecruitInterview[]>(`/recruit/interviews${qs}`);
  },
  createInterview: (data: Partial<RecruitInterview>) => request<RecruitInterview>('/recruit/interviews', { method: 'POST', body: JSON.stringify(data) }),
  updateInterview: (id: number, data: Partial<RecruitInterview>) => request<RecruitInterview>(`/recruit/interviews/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteInterview: (id: number) => request<{ success: boolean }>(`/recruit/interviews/${id}`, { method: 'DELETE' }),
};

export const logApi = {
  list: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<OperationLog[]>(`/logs${qs}`);
  },
};

export const integrationApi = {
  tasks: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<IntegrationTask[]>(`/integration/tasks${qs}`);
  },
  createTask: (data: Partial<IntegrationTask>) => request<IntegrationTask>('/integration/tasks', { method: 'POST', body: JSON.stringify(data) }),
  updateTask: (id: number, data: Partial<IntegrationTask>) => request<IntegrationTask>(`/integration/tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteTask: (id: number) => request<{ success: boolean }>(`/integration/tasks/${id}`, { method: 'DELETE' }),
};

export interface Announcement {
  id: number; title: string; content: string; category: string;
  publisher: string; publishDate: string; createdAt: string;
}

export const announcementApi = {
  list: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<Announcement[]>(`/announcements${qs}`);
  },
  latest: () => request<Announcement[]>('/announcements/latest'),
};

export const authApi = {
  login: (username: string, password: string) =>
    request<{ token: string; username: string; expiresIn: number }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  sendSms: (phone: string) =>
    request<{ success: boolean; message: string; expiresIn: number }>('/auth/send-sms', {
      method: 'POST',
      body: JSON.stringify({ phone }),
    }),
  me: () => request<Employee>('/auth/me'),
};

export interface Employee {
  id: number; nickname: string; realName: string; gender: string;
  email: string; phone: string; idType: string; idNumber: string; birthday: string | null;
  departmentId: number; positionId: number;
  employmentType: string; employeeStatus: string;
  hireDate: string; leaveDate: string | null;
  workLocation: string | null; education: string | null;
  department: string; position: string;
  jobCategory?: string; personnelType?: string; employeeNumber?: string;
  photo?: string;
}

export interface EmployeeSummary {
  totalActive: number; regular: number; intern: number; labor: number;
  external: number; transferredOut: number; resigned: number; retired: number;
  probation?: number; departmentCount?: number; totalEmployees?: number;
}

export interface AttendanceRecord {
  id: number; employeeId: number; date: string; checkIn: string;
  checkOut: string; status: string; type: string; realName: string;
  nickname: string; department: string;
  employeeNumber?: string; missedPunches?: number; workHours?: string;
  absenceHours?: string; supplementStatus?: string;
}

export interface AttendanceSummary {
  date: string; totalEmployees: number; presentCount: number;
  absentCount: number; normal: number; late: number; early: number; absent: number;
}

export interface DailyStat {
  date: string; total: number; normal: number; late: number;
  early: number; absent: number; leaveCount: number; overtime: number;
}

export interface MonthlySummary {
  month: string; dailyStats: DailyStat[]; totalEmployees: number;
}

export interface OrgUnit {
  id: number; name: string; code: string; parentId: number | null;
  type: string; description: string; managerName: string;
  employeeCount: number; sortOrder: number;
}

export interface Department {
  id: number; name: string; parentId: number | null;
}

export interface Position {
  id: number; name: string; department: string; departmentId: number; rank: string; category?: string;
  code?: string; status?: string;
}

// Employee API
export const employeeApi = {
  summary: () => request<EmployeeSummary>('/employees/summary'),
  list: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any>(`/employees${qs}`).then(res => ({
      data: res.content || res.data || [],
      total: res.totalElements || res.total || 0,
    }));
  },
  get: (id: number) => request<Employee>(`/employees/${id}`),
  create: (data: Partial<Employee>) => request<{ id: number }>('/employees', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<Employee>) => request<{ success: boolean }>(`/employees/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/employees/${id}`, { method: 'DELETE' }),
  batchDelete: (ids: number[]) => request<{ success: boolean; count: number }>('/employees/batch', { method: 'DELETE', body: JSON.stringify({ ids }) }),
  batchUpdateStatus: (ids: number[], status: string) => request<{ success: boolean; count: number }>('/employees/batch/status', { method: 'PUT', body: JSON.stringify({ ids, status }) }),
  initiateDataCollection: (ids: number[]) => request<{ success: boolean; message: string }>('/employees/data-collection', { method: 'POST', body: JSON.stringify({ employeeIds: ids }) }),
  batchUpdate: (ids: number[], data: Record<string, string>) => request<{ success: boolean; count: number }>('/employees/batch-update', { method: 'POST', body: JSON.stringify({ ids, data }) }),
  sendNotification: (ids: number[], message: string, type: string) => request<{ success: boolean; message: string }>('/employees/send-notification', { method: 'POST', body: JSON.stringify({ ids, message, type }) }),
  importRecords: (records: Record<string, string>[]) => request<{ count: number }>('/employees/import', { method: 'POST', body: JSON.stringify({ records }) }),
  downloadAttachments: async (ids: string) => {
    const headers: Record<string, string> = {};
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(`${BASE}/employees/attachments/download?ids=${ids}`, { headers });
    if (!res.ok) throw new Error('Download failed');
    return res.blob();
  },
  exportPdf: async () => {
    const headers: Record<string, string> = {};
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(`${BASE}/employees/export/csv`, { headers });
    if (!res.ok) throw new Error('Export failed');
    return res.blob();
  },
  exportCsv: async () => {
    const headers: Record<string, string> = {};
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(`${BASE}/employees/export/csv`, { headers });
    if (!res.ok) throw new Error('Export failed');
    return res.text();
  },
};

// Attendance API
export const attendanceApi = {
  summary: (date?: string) => request<AttendanceSummary>(`/attendance/summary${date ? `?date=${date}` : ''}`),
  monthly: (month?: string) => request<MonthlySummary>(`/attendance/monthly${month ? `?month=${month}` : ''}`),
  list: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any>(`/attendance${qs}`).then(res => ({
      data: res.content || res.data || [],
      total: res.totalElements || res.total || 0,
    }));
  },
  create: (data: Partial<AttendanceRecord>) => request<{ id: number }>('/attendance', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<AttendanceRecord>) => request<{ success: boolean }>(`/attendance/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/attendance/${id}`, { method: 'DELETE' }),
  batchCreate: (records: Partial<AttendanceRecord>[]) => request<{ success: boolean; count: number }>('/attendance/batch', { method: 'POST', body: JSON.stringify(records) }),
  batchDelete: (ids: number[]) => request<{ success: boolean; count: number }>('/attendance/batch', { method: 'DELETE', body: JSON.stringify({ ids }) }),
  batchUpdateStatus: (ids: number[], status: string) => request<{ success: boolean; count: number }>('/attendance/batch/status', { method: 'PUT', body: JSON.stringify({ ids, status }) }),
  departmentStats: (date?: string) => request<DeptAttendanceStat[]>(`/attendance/department-stats${date ? `?date=${date}` : ''}`),
  personal: (params?: { month?: string; date?: string }) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<PersonalAttendanceResponse>(`/attendance/personal${qs}`);
  },
  seed: () => request<{ success: boolean; count: number }>('/attendance/seed', { method: 'POST' }),
  listProfiles: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any>(`/attendance/profiles${qs}`).then(res => ({
      data: res.content || res.data || [],
      total: res.totalElements || res.total || 0,
    }));
  },
  validateProfiles: () => request<{ success: boolean; message: string }>('/attendance/profiles/validate', { method: 'POST' }),
  importProfiles: (csv: string, type?: string) => request<{ count: number }>('/attendance/profiles/import', { method: 'POST', body: JSON.stringify({ csv, type }) }),
  batchUpdateProfiles: (ids: number[], data: Record<string, string>) => request<{ success: boolean }>('/attendance/profiles/batch-update', { method: 'POST', body: JSON.stringify({ ids, data }) }),
  updateProfile: (id: number, data: Record<string, string>) => request<{ success: boolean }>('/attendance/profiles/' + id, { method: 'PUT', body: JSON.stringify({ data }) }),
  exportProfilesCsv: async () => {
    const headers: Record<string, string> = {};
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(`${BASE}/attendance/profiles/export/csv`, { headers });
    if (!res.ok) throw new Error('Export failed');
    return res.blob();
  },
  // New attman sub-page APIs
  stats: () => request<any>('/attendance/stats'),
  trends: () => request<any>('/attendance/trends'),
  overviews: () => request<any>('/attendance/overviews'),
  listLeaves: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any>(`/attendance/leaves${qs}`).then(res => ({
      data: Array.isArray(res) ? res : (res.content || res.data || []),
      total: res.totalElements || res.total || (Array.isArray(res) ? res.length : 0),
    }));
  },
  createLeave: (data: any) => request<any>('/attendance/leaves', { method: 'POST', body: JSON.stringify(data) }),
  updateLeave: (id: number, data: any) => request<any>(`/attendance/leaves/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteLeave: (id: number) => request<any>(`/attendance/leaves/${id}`, { method: 'DELETE' }),
  getLeaveBalance: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any>(`/attendance/leaves/balance${qs}`);
  },
  listOvertimes: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any>(`/attendance/overtime${qs}`).then(res => ({
      data: Array.isArray(res) ? res : (res.content || res.data || []),
      total: res.totalElements || res.total || (Array.isArray(res) ? res.length : 0),
    }));
  },
  createOvertime: (data: any) => request<any>('/attendance/overtime', { method: 'POST', body: JSON.stringify(data) }),
  listBusinessTrips: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any>(`/attendance/business-trips${qs}`).then(res => ({
      data: Array.isArray(res) ? res : (res.content || res.data || []),
      total: res.totalElements || res.total || (Array.isArray(res) ? res.length : 0),
    }));
  },
  createBusinessTrip: (data: any) => request<any>('/attendance/business-trips', { method: 'POST', body: JSON.stringify(data) }),
  listWorkHours: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any>(`/attendance/work-hours${qs}`).then(res => ({
      data: Array.isArray(res) ? res : (res.content || res.data || []),
      total: res.totalElements || res.total || (Array.isArray(res) ? res.length : 0),
    }));
  },
  createWorkHour: (data: any) => request<any>('/attendance/work-hours', { method: 'POST', body: JSON.stringify(data) }),
  listScheduleGroups: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any>(`/attendance/schedule-groups${qs}`).then(res => ({
      data: Array.isArray(res) ? res : (res.content || res.data || []),
      total: res.totalElements || res.total || (Array.isArray(res) ? res.length : 0),
    }));
  },
  createScheduleGroup: (data: any) => request<any>('/attendance/schedule-groups', { method: 'POST', body: JSON.stringify(data) }),
  listShiftSwaps: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any>(`/attendance/shift-swaps${qs}`).then(res => ({
      data: Array.isArray(res) ? res : (res.content || res.data || []),
      total: res.totalElements || res.total || (Array.isArray(res) ? res.length : 0),
    }));
  },
  createShiftSwap: (data: any) => request<any>('/attendance/shift-swaps', { method: 'POST', body: JSON.stringify(data) }),
};

export interface CalendarDay {
  date: string;
  dayOfWeek: number;
  status: string;
  clockIn: string;
  clockOut: string;
}

export interface DailyStats {
  shouldClock: string;
  clockRange: string;
  actualClockIn: string;
  actualClockOut: string;
  documents: number;
  absent: boolean;
}

export interface PersonalAttendanceResponse {
  employeeName: string;
  departmentName: string;
  employeeNumber: string;
  month: string;
  calendar: CalendarDay[];
  dailyStats: DailyStats;
  workDays?: number;
  mismatchedSchedules: unknown[];
  overtimeRecords: unknown[];
}

export interface DeptAttendanceStat {
  id: number; name: string; totalEmployees: number; presentCount: number;
  normal: number; late: number; early: number; rate: number;
}

export interface LeaveRecord {
  id: number; employeeId: number; leaveType: string; startDate: string;
  endDate: string; days: number; reason: string; status: string;
  createdAt: string; realName: string; nickname: string;
}

// Leave API
export const leaveApi = {
  list: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any>(`/attendance/leaves${qs}`).then(res => ({
      data: Array.isArray(res) ? res : (res.content || res.data || []),
      total: res.totalElements || res.total || (Array.isArray(res) ? res.length : 0),
    }));
  },
  create: (data: Partial<LeaveRecord>) => request<{ id: number }>('/attendance/leaves', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<LeaveRecord>) => request<{ success: boolean }>(`/attendance/leaves/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/attendance/leaves/${id}`, { method: 'DELETE' }),
  seed: () => request<{ success: boolean; count: number }>('/attendance/leaves/seed', { method: 'POST' }),
};

export interface Contract {
  id: number; employeeId: number; contractType: string; contractNumber: string;
  startDate: string; endDate: string; term: string; status: string; signDate: string; remarks: string;
  signAttachment: string; signRecord: string; completedTasks: string;
}

export interface OnboardingChecklistItem {
  id: number; employeeId: number; taskName: string; category: string;
  status: string; dueDate: string; completedDate: string | null;
  assignee: string; remark: string;
}

export interface ContractTemplateItem {
  id: number; name: string; type: string; content: string; description: string;
}

export interface Education {
  id: number; employeeId: number; school: string; major: string; degree: string;
  startDate: string; endDate: string; description: string;
}

export interface WorkExperience {
  id: number; employeeId: number; company: string; position: string;
  startDate: string; endDate: string; description: string;
}

export interface ReorderItem {
  id: number; parentId: number | null; sortOrder: number;
}

// Organization API
export const orgApi = {
  tree: () => request<OrgUnit[]>('/organization/tree'),
  get: (id: number) => request<OrgUnit>(`/organization/${id}`),
  create: (data: Partial<OrgUnit>) => request<{ id: number }>('/organization', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<OrgUnit>) => request<{ success: boolean }>(`/organization/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/organization/${id}`, { method: 'DELETE' }),
  departments: () => request<Department[]>('/organization/departments'),
  positions: () => request<Position[]>('/organization/positions'),
  updatePosition: (id: number, data: Record<string, string>) => request<{success: boolean}>(`/organization/positions/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  reorder: (items: ReorderItem[]) => request<{success: boolean}>('/organization/reorder', { method: 'PUT', body: JSON.stringify(items) }),
};

export const positionApi = {
  list: () => request<Position[]>('/organization/positions'),
  create: (data: Record<string, unknown>) => request<Position>('/organization/positions', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Record<string, string>) => request<{success: boolean}>(`/organization/positions/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{success: boolean}>(`/organization/positions/${id}`, { method: 'DELETE' }),
};

export interface ContractWithEmployee extends Contract {
  employeeName: string; employeeNickname: string; department: string;
  employeeNumber?: string; email?: string; legalEntity?: string;
  termType?: string; eSignStatus?: string;
}

// Contract API
export const contractApi = {
  listAll: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any>(`/contracts${qs}`).then(res => ({
      data: Array.isArray(res) ? res : (res.content || res.data || []),
      total: res.totalElements || res.total || (Array.isArray(res) ? res.length : 0),
    }));
  },
  list: (employeeId: number) => request<Contract[]>(`/employees/${employeeId}/contracts`),
  create: (employeeId: number, data: Partial<Contract>) => request<{ id: number }>(`/employees/${employeeId}/contracts`, { method: 'POST', body: JSON.stringify(data) }),
  update: (employeeId: number, contractId: number, data: Partial<Contract>) => request<{ success: boolean }>(`/employees/${employeeId}/contracts/${contractId}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (employeeId: number, contractId: number) => request<{ success: boolean }>(`/employees/${employeeId}/contracts/${contractId}`, { method: 'DELETE' }),
  expiringSoon: () => request<ContractWithEmployee[]>('/contracts/expiring-soon'),
  batchRenew: (ids: number[]) => request<{ success: boolean; count: number }>('/contracts/batch-renew', { method: 'PUT', body: JSON.stringify({ ids }) }),
};

// Onboarding Checklist API
export const onboardingChecklistApi = {
  list: (employeeId?: number) => {
    const qs = employeeId != null ? `?employeeId=${employeeId}` : '';
    return request<OnboardingChecklistItem[]>(`/onboarding-checklist${qs}`);
  },
  create: (data: Partial<OnboardingChecklistItem>) => request<OnboardingChecklistItem>('/onboarding-checklist', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<OnboardingChecklistItem>) => request<OnboardingChecklistItem>(`/onboarding-checklist/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/onboarding-checklist/${id}`, { method: 'DELETE' }),
};

// Contract Template API
export const contractTemplateApi = {
  list: () => request<ContractTemplateItem[]>('/contract-templates'),
  create: (data: Partial<ContractTemplateItem>) => request<ContractTemplateItem>('/contract-templates', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<ContractTemplateItem>) => request<ContractTemplateItem>(`/contract-templates/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/contract-templates/${id}`, { method: 'DELETE' }),
};

// Education API
export const educationApi = {
  list: (employeeId: number) => request<Education[]>(`/employees/${employeeId}/educations`),
  create: (employeeId: number, data: Partial<Education>) => request<{ id: number }>(`/employees/${employeeId}/educations`, { method: 'POST', body: JSON.stringify(data) }),
  update: (employeeId: number, eduId: number, data: Partial<Education>) => request<{ success: boolean }>(`/employees/${employeeId}/educations/${eduId}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (employeeId: number, eduId: number) => request<{ success: boolean }>(`/employees/${employeeId}/educations/${eduId}`, { method: 'DELETE' }),
};

export interface Schedule {
  id: number; name: string; departmentId: number | null; departmentName: string;
  scheduleType: string; dailyHours: string; startDate: string;
  endDate: string; status: string;
}

// Schedule API
export const scheduleApi = {
  list: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any>(`/schedules${qs}`).then(res => ({
      data: Array.isArray(res) ? res : (res.content || res.data || []),
      total: res.totalElements || res.total || 0,
    }));
  },
  get: (id: number) => request<Schedule>(`/schedules/${id}`),
  create: (data: Partial<Schedule>) => request<{ id: number }>('/schedules', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<Schedule>) => request<{ success: boolean }>(`/schedules/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/schedules/${id}`, { method: 'DELETE' }),
  seed: () => request<{ count: number; message?: string }>('/schedules/seed', { method: 'POST' }),
};

export interface ScheduleGroup {
  id: number; name: string; scheduleCount: number; departmentName: string;
  leader: string; createdAt: string;
}

export const scheduleGroupApi = {
  list: () => request<{ data: ScheduleGroup[] }>('/schedules/groups').then(res => res.data || []),
  create: (data: Partial<ScheduleGroup>) => request<{ id: number }>('/schedules/groups', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<ScheduleGroup>) => request<{ success: boolean }>(`/schedules/groups/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/schedules/groups/${id}`, { method: 'DELETE' }),
};

export interface SwapRequest {
  id: number; applicantName: string; originalSchedule: string; targetSchedule: string;
  swapDate: string; reason: string; status: string; createdAt: string;
}

export const swapRequestApi = {
  list: () => request<{ data: SwapRequest[] }>('/schedules/swaps').then(res => res.data || []),
  create: (data: Partial<SwapRequest>) => request<{ id: number }>('/schedules/swaps', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<SwapRequest>) => request<{ success: boolean }>(`/schedules/swaps/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/schedules/swaps/${id}`, { method: 'DELETE' }),
};

export interface EnterpriseMedal {
  id: number; name: string; level: string; employeeCount: number;
  description: string; icon: string;
}

export interface BlessingRecord {
  id: number; employeeId: number; employeeName: string; event: string;
  type: string; message: string; eventDate: string;
}

export interface EnterpriseTag {
  id: number; name: string; color: string; userCount: number; description: string;
}

export interface RewardRecord {
  id: number; fromEmployeeId: number; fromEmployeeName: string;
  toEmployeeId: number; toEmployeeName: string;
  amount: number; reason: string; rewardTime: string;
}

// Culture API
export const cultureApi = {
  medals: () => request<EnterpriseMedal[]>('/culture/medals'),
  blessings: () => request<BlessingRecord[]>('/culture/blessings'),
  tags: () => request<EnterpriseTag[]>('/culture/tags'),
  rewards: () => request<RewardRecord[]>('/culture/rewards'),
  stats: () => request<{ totalRewards: number; totalMedals: number; totalBlessings: number; totalTags: number }>('/culture/stats'),
  createBlessing: (data: Record<string, string>) => request<any>('/culture/blessings', { method: 'POST', body: JSON.stringify(data) }),
  createMedal: (data: Record<string, string>) => request<any>('/culture/medals', { method: 'POST', body: JSON.stringify(data) }),
  createTag: (data: Record<string, string>) => request<any>('/culture/tags', { method: 'POST', body: JSON.stringify(data) }),
  createReward: (data: Record<string, string>) => request<any>('/culture/rewards', { method: 'POST', body: JSON.stringify(data) }),
  updateTag: (id: number, data: Record<string, string>) => request<{success: boolean}>(`/culture/tags/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  updateMedal: (id: number, data: Record<string, string>) => request<{success: boolean}>(`/culture/medals/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  updateBlessing: (id: number, data: Record<string, string>) => request<{success: boolean}>(`/culture/blessings/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  updateReward: (id: number, data: Record<string, string>) => request<{success: boolean}>(`/culture/rewards/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteMedal: (id: number) => request<{success: boolean}>(`/culture/medals/${id}`, { method: 'DELETE' }),
  deleteBlessing: (id: number) => request<{success: boolean}>(`/culture/blessings/${id}`, { method: 'DELETE' }),
  deleteTag: (id: number) => request<{success: boolean}>(`/culture/tags/${id}`, { method: 'DELETE' }),
  deleteReward: (id: number) => request<{success: boolean}>(`/culture/rewards/${id}`, { method: 'DELETE' }),
};

// Work Experience API
export const workExpApi = {
  list: (employeeId: number) => request<WorkExperience[]>(`/employees/${employeeId}/work-experiences`),
  create: (employeeId: number, data: Partial<WorkExperience>) => request<{ id: number }>(`/employees/${employeeId}/work-experiences`, { method: 'POST', body: JSON.stringify(data) }),
  update: (employeeId: number, expId: number, data: Partial<WorkExperience>) => request<{ success: boolean }>(`/employees/${employeeId}/work-experiences/${expId}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (employeeId: number, expId: number) => request<{ success: boolean }>(`/employees/${employeeId}/work-experiences/${expId}`, { method: 'DELETE' }),
};

export interface ReportSubscription {
  id: number; reportName: string; frequency: string; recipients: string;
  format: string; status: string; nextRun: string; createdAt: string;
}

export const reportApi = {
  subscriptions: () => request<any>('/reports/subscriptions').then(res => ({
    data: res.content || res.data || [],
    total: res.totalElements || res.total || 0,
  })),
  createSubscription: (data: Partial<ReportSubscription>) => request<ReportSubscription>('/reports/subscriptions', { method: 'POST', body: JSON.stringify(data) }),
  updateSubscription: (id: number, data: Partial<ReportSubscription>) => request<ReportSubscription>(`/reports/subscriptions/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteSubscription: (id: number) => request<{ success: boolean }>(`/reports/subscriptions/${id}`, { method: 'DELETE' }),
};

export interface SystemRole {
  id: number; name: string; userCount: number; description: string; permissions: string;
}

export const roleApi = {
  list: () => request<any>('/admin/roles').then(res => ({
    data: res.content || res.data || [],
    total: res.totalElements || res.total || 0,
  })),
  create: (data: Partial<SystemRole>) => request<{ id: number }>('/admin/roles', { method: 'POST', body: JSON.stringify(data) }),
};

export interface NotificationSetting {
  id: number; label: string; description: string;
  emailEnabled: boolean; smsEnabled: boolean; appEnabled: boolean;
}

export const settingsApi = {
  notifications: () => request<any>('/settings/notifications').then(res => ({
    data: res.content || res.data || [],
    total: res.totalElements || res.total || 0,
  })),
  updateNotification: (id: number, data: Partial<NotificationSetting>) =>
    request<NotificationSetting>(`/settings/notifications/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
};

export interface IntegrationApp {
  id: number; name: string; description: string; icon: string; status: string;
}

export interface AppFieldMapping {
  id: number; fieldName: string; targetField: string; systemName: string; syncMode: string;
}

export interface AppSyncLog {
  id: number; action: string; detail: string; status: string; createdAt: string;
}

export interface OpenAccount {
  id: number; platform: string; account: string; bindTime: string; status: string;
}

export const openApi = {
  apps: () => request<any>('/open/apps').then(res => ({ data: res.data || [] })),
  createApp: (data: Partial<IntegrationApp>) => request<IntegrationApp>('/open/apps', { method: 'POST', body: JSON.stringify(data) }),
  updateApp: (id: number, data: Partial<IntegrationApp>) => request<IntegrationApp>(`/open/apps/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteApp: (id: number) => request<{ success: boolean }>(`/open/apps/${id}`, { method: 'DELETE' }),
  mappings: () => request<any>('/open/mappings').then(res => ({ data: res.data || [] })),
  createMapping: (data: Partial<AppFieldMapping>) => request<AppFieldMapping>('/open/mappings', { method: 'POST', body: JSON.stringify(data) }),
  updateMapping: (id: number, data: Partial<AppFieldMapping>) => request<AppFieldMapping>(`/open/mappings/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteMapping: (id: number) => request<{ success: boolean }>(`/open/mappings/${id}`, { method: 'DELETE' }),
  logs: () => request<any>('/open/logs').then(res => ({ data: res.data || [] })),
  accounts: () => request<any>('/open/accounts').then(res => ({ data: res.data || [], total: res.total || 0 })),
  testConnection: (appName: string) => request<{success: boolean, message: string, latency?: string}>('/open/test-connection', { method: 'POST', body: JSON.stringify({ appName }) }),
  bindAccount: (data: Record<string, string>) => request<{id: number}>('/open/bind', { method: 'POST', body: JSON.stringify(data) }),
  unbindAccount: (id: number) => request<{success: boolean}>('/open/unbind/' + id, { method: 'DELETE' }),
  updateAccount: (id: number, data: Partial<OpenAccount>) => request<OpenAccount>(`/open/accounts/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteAccount: (id: number) => request<{success: boolean}>(`/open/accounts/${id}`, { method: 'DELETE' }),
};

export interface ApprovalFlow {
  id: number; name: string; nodes: number; status: string; updatedAt: string;
}

export const flowApi = {
  list: () => request<any>('/admin/flows').then(res => ({ data: res.data || [] })),
  create: (data: Partial<ApprovalFlow>) => request<{ id: number }>('/admin/flows', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<ApprovalFlow>) => request<{ success: boolean }>(`/admin/flows/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/admin/flows/${id}`, { method: 'DELETE' }),
};

export interface FeedPost {
  id: number; author: string; dept: string; avatar: string;
  content: string; timeStr: string; likes: number; comments: number; type: string;
}

export interface ModuleMeta {
  title: string; description: string; icon: string;
}

export const moduleMetaApi = {
  list: () => request<{ data: ModuleMeta[] }>('/module-meta').then(res => res.data || []),
};

export const homeApi = {
  pendingApprovalCount: () => request<{ count: number }>('/approval/pending/count'),
  weather: () => request<{ city: string; temperature: number; condition: string; icon: string; humidity: number; windLevel: number }>('/weather/current'),
};

export const feedApi = {
  posts: () => request<{ data: FeedPost[]; total: number }>('/dynamic/posts'),
  createPost: (data: Partial<FeedPost>) => request<{ id: number }>('/dynamic/posts', { method: 'POST', body: JSON.stringify(data) }),
  updatePost: (id: number, data: Partial<FeedPost>) => request<{ success: boolean }>(`/dynamic/posts/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deletePost: (id: number) => request<{ success: boolean }>(`/dynamic/posts/${id}`, { method: 'DELETE' }),
  like: (id: number) => request<{ success: boolean; likes: number }>(`/dynamic/posts/${id}/like`, { method: 'POST' }),
  comment: (id: number) => request<{ success: boolean; comments: number }>(`/dynamic/posts/${id}/comment`, { method: 'POST' }),
  share: (id: number) => request<{ success: boolean }>(`/dynamic/posts/${id}/share`, { method: 'POST' }),
};

export const onlineApi = {
  list: () => request<{ name: string; dept: string; avatar: string }[]>('/dynamic/online'),
};

export interface ScheduleEvent {
  id: number; title: string; date: string; time?: string; location?: string; type: string; description: string; employeeId: number; color?: string;
}

export const scheduleEventApi = {
  list: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any>(`/schedule/events${qs}`).then(res => ({ data: res.data || [], total: res.total || 0 }));
  },
  create: (data: Partial<ScheduleEvent>) => request<{ id: number }>('/schedule/events', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<ScheduleEvent>) => request<{ success: boolean }>(`/schedule/events/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/schedule/events/${id}`, { method: 'DELETE' }),
};

export interface UserNotification {
  id: number; title: string; content: string; type: string; read: boolean; createdAt: string; employeeId: number;
}

export const notificationApi = {
  list: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any>(`/notifications${qs}`).then(res => ({ data: res.data || [], total: res.total || 0 }));
  },
  markRead: (id: number) => request<{ success: boolean }>(`/notifications/${id}/read`, { method: 'PUT' }),
};

export interface QuickApp {
  id: number; name: string; color: string; icon: string; url: string; category: string; sortOrder: number;
}

export const quickAppApi = {
  list: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any>(`/apps${qs}`).then(res => ({ data: res.data || [], total: res.total || 0 }));
  },
};

export interface SelfServiceItem {
  id: number; name: string; description: string; category: string; icon: string; url: string;
}

export const selfServiceApi = {
  list: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any>(`/self-service/items${qs}`).then(res => ({ data: res.data || [], total: res.total || 0 }));
  },
  seed: () => request<{ success: boolean; count: number }>('/self-service/items/seed', { method: 'POST' }),
};

export const applicationApi = {
  update: (id: number, data: Record<string, string>) => request<{ success: boolean }>(`/applications/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/applications/${id}`, { method: 'DELETE' }),
};

export interface SignItem {
  id: number; employeeId: number; documentName: string;
  documentType: string; status: string; signDate: string | null;
  expireDate: string | null; realName: string;
  initiator?: string; content?: string;
}

export const signApi = {
  list: () => request<any>('/signs').then(res => (res.data || []) as SignItem[]),
  create: (data: Partial<SignItem>) => request<{ id: number }>('/signs', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<SignItem>) => request<{ success: boolean }>(`/signs/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/signs/${id}`, { method: 'DELETE' }),
  updateStatus: (id: number, status: string) => request<{ success: boolean }>(`/signs/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
};

export const myRecruitApi = {
  jobPostings: (params?: { employeeId?: number }) => {
    const qs = params ? '?' + new URLSearchParams(Object.entries(params).filter(([_,v]) => v != null).map(([k,v]) => [k, String(v)])).toString() : '';
    return request<any>(`/my-recruit/job-postings${qs}`).then(res => ({
      data: Array.isArray(res) ? res : (res.data || []),
      total: Array.isArray(res) ? res.length : (res.total || 0),
    }));
  },
  referrals: (params?: { employeeId?: number }) => {
    const qs = params ? '?' + new URLSearchParams(Object.entries(params).filter(([_,v]) => v != null).map(([k,v]) => [k, String(v)])).toString() : '';
    return request<any>(`/my-recruit/referrals${qs}`).then(res => ({
      data: Array.isArray(res) ? res : (res.data || []),
      total: Array.isArray(res) ? res.length : (res.total || 0),
    }));
  },
  interviews: (params?: { employeeId?: number }) => {
    const qs = params ? '?' + new URLSearchParams(Object.entries(params).filter(([_,v]) => v != null).map(([k,v]) => [k, String(v)])).toString() : '';
    return request<any>(`/my-recruit/interviews${qs}`).then(res => ({
      data: Array.isArray(res) ? res : (res.data || []),
      total: Array.isArray(res) ? res.length : (res.total || 0),
    }));
  },
};

export interface AnalyticsDistributionItem {
  name: string; count: number; percentage: string | number;
}
export interface AnalyticsSummary {
  total: number; departmentCount: number; active: number; resigned: number; newThisMonth: number;
}

export const orgAnalyticsApi = {
  ageGroups: () => request<any>('/organization/analytics/age-groups'),
  summary: () => request<AnalyticsSummary>('/organization/analytics/summary'),
  departmentDistribution: () => request<AnalyticsDistributionItem[]>('/organization/analytics/distribution/department'),
  employmentTypeDistribution: () => request<AnalyticsDistributionItem[]>('/organization/analytics/distribution/employment-type'),
  statusDistribution: () => request<AnalyticsDistributionItem[]>('/organization/analytics/distribution/status'),
  genderDistribution: () => request<{maleCount: number; femaleCount: number; unknown: number}>('/organization/analytics/distribution/gender'),
  contractDistribution: () => request<any>('/organization/analytics/distribution/contract'),
  trends: () => request<any>('/organization-analytics/trends'),
  deptComposition: () => request<any>('/organization-analytics/dept-composition'),
};

export const attmanFilterApi = {
  get: () => request<any>('/attman/filters'),
};

export interface ApprovalItem {
  id: number; type: string; status: string; title: string; applicant: string; dept: string; time: string; urgency: string; employeeId: number; currentNode?: string;
}

export interface ApprovalDelegate {
  id: number; delegator: string; delegate: string; types: string; startDate: string; endDate: string; status: string; employeeId: number;
}

export interface ApprovalOpinion {
  id: number; text: string; category: string; usedCount: number;
}

export const approvalApi = {
  items: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any>(`/approval/items${qs}`).then(res => {
      if (Array.isArray(res)) return { data: res, total: res.length };
      return { data: res.content || res.data || [], total: res.totalElements || res.total || 0 };
    });
  },
  createItem: (data: Partial<ApprovalItem>) => request<ApprovalItem>('/approval/items', { method: 'POST', body: JSON.stringify(data) }),
  updateItem: (id: number, data: Partial<ApprovalItem>) => request<ApprovalItem>(`/approval/items/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteItem: (id: number) => request<{ success: boolean }>(`/approval/items/${id}`, { method: 'DELETE' }),
  batchApprove: (ids: number[], approved: boolean, comment?: string) =>
    request<{ success: boolean; count: number }>('/approval/items/batch', {
      method: 'PUT',
      body: JSON.stringify({ ids, approved, comment }),
    }),
  delegates: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any>(`/approval/delegates${qs}`).then(res => {
      if (Array.isArray(res)) return { data: res, total: res.length };
      return { data: res.content || res.data || [], total: res.totalElements || res.total || 0 };
    });
  },
  createDelegate: (data: Partial<ApprovalDelegate>) => request<ApprovalDelegate>('/approval/delegates', { method: 'POST', body: JSON.stringify(data) }),
  updateDelegate: (id: number, data: Partial<ApprovalDelegate>) => request<ApprovalDelegate>(`/approval/delegates/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteDelegate: (id: number) => request<{ success: boolean }>(`/approval/delegates/${id}`, { method: 'DELETE' }),
  opinions: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any>(`/approval/opinions${qs}`).then(res => {
      if (Array.isArray(res)) return { data: res, total: res.length };
      return { data: res.content || res.data || [], total: res.totalElements || res.total || 0 };
    });
  },
  createOpinion: (data: Partial<ApprovalOpinion>) => request<ApprovalOpinion>('/approval/opinions', { method: 'POST', body: JSON.stringify(data) }),
  updateOpinion: (id: number, data: Partial<ApprovalOpinion>) => request<ApprovalOpinion>(`/approval/opinions/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteOpinion: (id: number) => request<{ success: boolean }>(`/approval/opinions/${id}`, { method: 'DELETE' }),
};

export interface Certificate {
  id: number; name: string; org: string; year: string; employeeId: number;
}

export interface FamilyMember {
  id: number; name: string; relation: string; phone: string; company: string; employeeId: number;
}

export interface ProjectExperience {
  id: number; name: string; role: string; startDate: string; endDate: string; description: string; employeeId: number;
}

export interface LanguageSkill {
  id: number; language: string; level: string; certificate: string; score: string; employeeId: number;
}

export interface SalaryRecord {
  id: number; month: string; gross: number; net: number; base: number; bonus: number; allowance: number; insurance: number; tax: number; employeeId: number;
}

export const certificateApi = {
  list: (employeeId?: number) => {
    const qs = employeeId != null ? `?employeeId=${employeeId}` : '';
    return request<any>(`/certificates${qs}`).then(res => {
      const arr = Array.isArray(res) ? res : (res.data || []);
      return arr as Certificate[];
    });
  },
  create: (data: Partial<Certificate>) => request<{ id: number }>('/certificates', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<Certificate>) => request<{ success: boolean }>(`/certificates/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/certificates/${id}`, { method: 'DELETE' }),
};

export interface LearningResource { id: number; title: string; description: string; resourceType: string; url: string; duration: string; teacher: string; status: string; category: string; viewCount: number; createdAt: string; }
export interface TrainingPlan { id: number; name: string; description: string; startDate: string; endDate: string; targetAudience: string; status: string; owner: string; participantCount: number; createdAt: string; }
export interface TrainingImplementation { id: number; planId: number; planName: string; sessionName: string; trainer: string; location: string; startDate: string; endDate: string; status: string; attendeeCount: number; maxAttendees: number; feedback: string; createdAt: string; }
export interface Exam { id: number; title: string; description: string; examType: string; duration: number; totalScore: number; passScore: number; status: string; participantCount: number; passCount: number; createdAt: string; }

export const learningResourceApi = {
  list: () => request<any>('/learning-resources').then(res => {
    const arr = Array.isArray(res) ? res : (res.data || []);
    return { data: arr as LearningResource[], total: Array.isArray(res) ? res.length : (res.total || 0) };
  }),
  create: (data: Partial<LearningResource>) => request<{ id: number }>('/learning-resources', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<LearningResource>) => request<{ success: boolean }>(`/learning-resources/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/learning-resources/${id}`, { method: 'DELETE' }),
};
export const trainingPlanApi = {
  list: () => request<any>('/training-plans').then(res => {
    const arr = Array.isArray(res) ? res : (res.data || []);
    return { data: arr as TrainingPlan[], total: Array.isArray(res) ? res.length : (res.total || 0) };
  }),
  create: (data: Partial<TrainingPlan>) => request<{ id: number }>('/training-plans', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<TrainingPlan>) => request<{ success: boolean }>(`/training-plans/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/training-plans/${id}`, { method: 'DELETE' }),
};
export const trainingImplApi = {
  list: () => request<any>('/training-implementations').then(res => {
    const arr = Array.isArray(res) ? res : (res.data || []);
    return { data: arr as TrainingImplementation[], total: Array.isArray(res) ? res.length : (res.total || 0) };
  }),
  create: (data: Partial<TrainingImplementation>) => request<{ id: number }>('/training-implementations', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<TrainingImplementation>) => request<{ success: boolean }>(`/training-implementations/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/training-implementations/${id}`, { method: 'DELETE' }),
};
export const examApi = {
  list: () => request<any>('/exams').then(res => {
    const arr = Array.isArray(res) ? res : (res.data || []);
    return { data: arr as Exam[], total: Array.isArray(res) ? res.length : (res.total || 0) };
  }),
  create: (data: Partial<Exam>) => request<{ id: number }>('/exams', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<Exam>) => request<{ success: boolean }>(`/exams/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/exams/${id}`, { method: 'DELETE' }),
};

export const familyApi = {
  list: (employeeId: number) => request<FamilyMember[]>(`/family-members?employeeId=${employeeId}`),
  create: (data: Partial<FamilyMember>) => request<{ id: number }>('/family-members', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<FamilyMember>) => request<{ success: boolean }>(`/family-members/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/family-members/${id}`, { method: 'DELETE' }),
};

export const projectExpApi = {
  list: (employeeId: number) => request<ProjectExperience[]>(`/project-experiences?employeeId=${employeeId}`),
  create: (data: Partial<ProjectExperience>) => request<{ id: number }>('/project-experiences', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<ProjectExperience>) => request<{ success: boolean }>(`/project-experiences/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/project-experiences/${id}`, { method: 'DELETE' }),
};

export const languageSkillApi = {
  list: (employeeId: number) => request<LanguageSkill[]>(`/language-skills?employeeId=${employeeId}`),
  create: (data: Partial<LanguageSkill>) => request<{ id: number }>('/language-skills', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<LanguageSkill>) => request<{ success: boolean }>(`/language-skills/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/language-skills/${id}`, { method: 'DELETE' }),
};

export const salaryApi = {
  list: (params?: { employeeId?: number; year?: string }) => {
    const qs = params ? '?' + new URLSearchParams(Object.entries(params).filter(([_,v]) => v != null).map(([k,v]) => [k, String(v)])).toString() : '';
    return request<any>(`/salary/records${qs}`).then(res => ({ data: res.data || [], total: res.total || 0 }));
  },
  create: (data: Partial<SalaryRecord>) => request<{ id: number }>('/salary/records', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<SalaryRecord>) => request<{ success: boolean }>(`/salary/records/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/salary/records/${id}`, { method: 'DELETE' }),
};

export interface TransferRecord {
  id: number; employeeId: number; employeeName: string; nickname: string;
  fromDept: string; toDept: string; fromPosition: string; toPosition: string;
  transferDate: string; type: string; status: string; reason: string; createdAt: string;
}

export interface HeadcountPlan {
  id: number; orgName: string; approved: number; filled: number; vacant: number;
  budgeted: number; year: number; status: string; createdAt: string;
}

export interface AnalyticsTrendItem {
  month: string; hired: number; left: number; netGrowth: number; total: number;
}

export interface AnalyticsTurnoverType {
  name: string; count: number;
}

export interface AnalyticsTurnover {
  totalRate: number; types: AnalyticsTurnoverType[]; deptRates: { dept: string; rate: number }[];
}

export const transferApi = {
  list: (params?: { status?: string }) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<TransferRecord[]>(`/transfer-records${qs}`);
  },
  create: (data: { employeeId: number; employeeName?: string; nickname?: string; fromDept: string; toDept: string; fromPosition: string; toPosition: string; transferDate: string; type: string }) =>
    request<TransferRecord>('/transfer-records', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<TransferRecord>) =>
    request<{ success: boolean }>(`/transfer-records/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/transfer-records/${id}`, { method: 'DELETE' }),
  approve: (id: number) => request<{ success: boolean }>(`/transfer-records/${id}/approve`, { method: 'PUT' }),
  reject: (id: number) => request<{ success: boolean }>(`/transfer-records/${id}/reject`, { method: 'PUT' }),
};

export interface EmploymentRecord {
  id?: number; employeeId: number; employeeName: string; nickname?: string;
  type: string; fromDept?: string; toDept?: string;
  fromPosition?: string; toPosition?: string;
  effectiveDate?: string; status?: string; remark?: string;
}

export interface EmploymentSummary {
  total: number; probation: number; intern: number; labor: number;
  partTime: number; resigned: number; retired: number;
}

export const employmentApi = {
  summary: () => request<EmploymentSummary>('/employment/summary'),
  employees: (filter: string, page: number, size: number, search?: string) => {
    const params = new URLSearchParams({ filter, page: String(page), size: String(size) });
    if (search) params.set('search', search);
    return request<{ data: any[]; total: number }>(`/employment/employees?${params}`);
  },
  updateStatus: (id: number, status: string, remark?: string) =>
    request<{ success: boolean }>(`/employment/employees/${id}/status`, { method: 'PUT', body: JSON.stringify({ status, remark }) }),
  transfers: (page: number, size: number, type?: string, status?: string) => {
    const params = new URLSearchParams({ page: String(page), size: String(size) });
    if (type) params.set('type', type);
    if (status) params.set('status', status);
    return request<{ data: TransferRecord[]; total: number }>(`/employment/transfers?${params}`);
  },
  createTransfer: (data: Partial<TransferRecord>) =>
    request<TransferRecord>('/employment/transfers', { method: 'POST', body: JSON.stringify(data) }),
  updateTransferStatus: (id: number, status: string) =>
    request<TransferRecord>(`/employment/transfers/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
  records: (employeeId?: number) => {
    const qs = employeeId ? `?employeeId=${employeeId}` : '';
    return request<{ data: EmploymentRecord[]; total: number }>(`/employment/records${qs}`);
  },
  addRecord: (data: Partial<EmploymentRecord>) =>
    request<EmploymentRecord>('/employment/records', { method: 'POST', body: JSON.stringify(data) }),
  reportingLines: () => request<{ data: any[]; total: number }>('/employment/reporting-lines'),
};

export const headcountApi = {
  list: (params?: { orgName?: string }) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<HeadcountPlan[]>(`/headcount-plans${qs}`);
  },
  create: (data: Partial<HeadcountPlan>) => request<{ id: number }>('/headcount-plans', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<HeadcountPlan>) => request<{ success: boolean }>(`/headcount-plans/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/headcount-plans/${id}`, { method: 'DELETE' }),
};

export const analyticsApi = {
  trend: () => request<AnalyticsTrendItem[]>('/organization/analytics/trend'),
  turnover: () => request<AnalyticsTurnover>('/organization/analytics/turnover'),
};

export interface LeaveBalance {
  id: number; employeeId: number; annualLeave: number; personalLeave: number;
  sickLeave: number; compensatoryLeave: number; year: number; createdAt: string;
}

export interface AttmanSetting {
  id: number; name: string; value: string; description: string; createdAt: string;
}

export interface LeavePolicy {
  id: number; leaveType: string; quota: number; unit: string; description: string; createdAt: string;
}

export interface ApprovalChain {
  id: number; name: string; approvers: string; orderNum: number; description: string; createdAt: string;
}

export interface NotificationRule {
  id: number; name: string; event: string; channel: string; enabled: boolean; description: string; createdAt: string;
}

export interface LicenseInfo {
  id: number; edition: string; totalLicenses: number; usedLicenses: number;
  remainingLicenses: number; expireDate: string; status: string; createdAt: string;
}

export interface Mentor {
  id: number; employeeId: number; name: string; department: string; position: string; startDate: string; createdAt: string;
}

export interface Subset {
  id: number; name: string; type: string; count: number; description: string; createdAt: string;
}

export interface Template {
  id: number; name: string; type: string; content: string; description: string; inUse?: boolean; createdAt: string;
}

export interface BusinessRule {
  id: number; name: string; ruleType: string; content: string; priority: number; enabled: boolean; description: string; createdAt: string;
}

export interface ChangeRecord {
  id: number; headcountPlanId: number; department: string; changeType: string;
  beforeValue: number; afterValue: number; changeDate: string; reason: string;
  operator: string; createdAt: string;
}

export interface Report {
  id: number; name: string; description: string; icon: string; category: string; createdAt: string;
}

export const leaveBalanceApi = {
  list: (params?: { employeeId?: number }) => {
    const qs = params ? '?' + new URLSearchParams(Object.entries(params).filter(([_,v]) => v != null).map(([k,v]) => [k, String(v)])).toString() : '';
    return request<any>(`/leave-balances${qs}`).then(res => ({ data: res.data || [], total: res.total || 0 }));
  },
};

export const attmanSettingApi = {
  list: () => request<any>('/attman/settings').then(res => ({ data: res.data || [] })),
};

export const leavePolicyApi = {
  list: () => request<any>('/leave-policies').then(res => ({ data: res.data || [] })),
};

export const approvalChainApi = {
  list: () => request<any>('/approval-chains').then(res => ({ data: res.data || [] as ApprovalChain[] })),
};

export const notificationRuleApi = {
  list: () => request<any>('/notification-rules').then(res => ({ data: res.data || [] as NotificationRule[] })),
};

export const licenseInfoApi = {
  get: () => request<LicenseInfo>('/license-info').then(res => (res as any).data || res),
};

export const mentorApi = {
  list: (params?: { employeeId?: number }) => {
    const qs = params ? '?' + new URLSearchParams(Object.entries(params).filter(([_,v]) => v != null).map(([k,v]) => [k, String(v)])).toString() : '';
    return request<any>(`/mentors${qs}`).then(res => ({ data: res.data || [], total: res.total || 0 }));
  },
};

export const subsetApi = {
  list: () => request<any>('/subsets').then(res => ({ data: res.data || [] })),
  create: (data: Record<string, string>) => request<{id: number}>('/subsets', { method: 'POST', body: JSON.stringify(data) }),
  types: () => request<string[]>('/subsets/types'),
};

export interface SubsetRecord {
  id?: number; employeeId: number; subsetType: string;
  name: string; field1?: string; field2?: string; field3?: string;
  field4?: string; field5?: string; date1?: string; date2?: string;
  description?: string;
}

export const subsetRecordApi = {
  list: (employeeId: number, subsetType: string) =>
    request<{ data: SubsetRecord[]; total: number }>(`/subsets/records?employeeId=${employeeId}&subsetType=${encodeURIComponent(subsetType)}`),
  create: (data: Partial<SubsetRecord>) =>
    request<SubsetRecord>('/subsets/records', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<SubsetRecord>) =>
    request<SubsetRecord>(`/subsets/records/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/subsets/records/${id}`, { method: 'DELETE' }),
};

export const templateApi = {
  list: (params?: { type?: string }) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any>(`/templates${qs}`).then(res => ({ data: res.data || [] }));
  },
  create: (data: Partial<Template>) => request<{ id: number }>('/templates', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<Template>) => request<{ success: boolean }>(`/templates/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/templates/${id}`, { method: 'DELETE' }),
};

export const businessRuleApi = {
  list: () => request<any>('/business-rules').then(res => ({ data: res.data || [] as BusinessRule[] })),
};

export const changeRecordApi = {
  list: (params?: { headcountPlanId?: number }) => {
    const qs = params ? '?' + new URLSearchParams(Object.entries(params).filter(([_,v]) => v != null).map(([k,v]) => [k, String(v)])).toString() : '';
    return request<any>(`/change-records${qs}`).then(res => ({ data: res.data || [] as ChangeRecord[], total: res.total || 0 }));
  },
};

export const reportCatalogApi = {
  list: (params?: { category?: string }) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any>(`/report-catalogs${qs}`).then(res => ({ data: res.data || [] as Report[] }));
  },
  export: (id: number) => {
    const headers: Record<string, string> = {};
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
    return fetch(`${BASE}/report-catalogs/${id}/export`, { headers }).then(res => {
      if (!res.ok) throw new Error('Export failed');
      return res.blob();
    });
  },
};

export interface DashboardStats {
  employee: { total: number; active: number; resigned: number; newThisMonth: number };
  organization: { departments: number; positions: number };
  contract: { total: number; active: number; expiringSoon: number };
  attendance: { today: number; rate: number };
  subsets: { count: number };
  transfer: { pending: number };
}

export const dashboardApi = {
  moduleStats: () => request<DashboardStats>('/dashboard/module-stats'),
  summary: () => request<any>('/dashboard/summary'),
  stats: () => request<any>('/dashboard/stats'),
  announcements: () => request<any>('/dashboard/announcements'),
  deptDistribution: () => request<any>('/dashboard/dept-distribution'),
  quickActions: () => request<any>('/dashboard/quick-actions'),
};

export const attendanceAnalyticsApi = {
  overview: () => request<any>('/attendance-analytics/overview'),
  deptStats: () => request<any>('/attendance-analytics/department-stats'),
  monthlyTrend: () => request<any>('/attendance-analytics/monthly-trend'),
  deviceStats: () => request<any>('/attendance-analytics/device-stats'),
};

export const salaryAnalyticsApi = {
  summary: () => request<any>('/salary-analytics/summary'),
  deptAvg: () => request<any>('/salary-analytics/dept-avg'),
  monthlyTotal: () => request<any>('/salary-analytics/monthly-total'),
  composition: () => request<any>('/salary-analytics/composition'),
};

export const contractAnalyticsApi = {
  summary: () => request<any>('/contract-analytics/summary'),
  byType: () => request<any>('/contract-analytics/by-type'),
  expiringTimeline: () => request<any>('/contract-analytics/expiring-timeline'),
};

export interface RankLabel {
  id: number; rankLevel: number; label: string;
}

export const rankApi = {
  list: () => request<any>('/ranks').then(res => ({ data: (res.data || []) as RankLabel[] })),
};

export interface SubsetType {
  id: number; label: string; sortOrder: number;
}

export const subsetTypeApi = {
  list: () => request<any>('/subset-types').then(res => ({ data: (res.data || []) as SubsetType[] })),
};

export interface FeedChannel {
  id: number; name: string; sortOrder: number; createdAt?: string;
}

export const feedChannelApi = {
  list: () => request<any>('/feed-channels').then(res => ({ data: (res.data || []) as FeedChannel[] })),
  create: (data: Partial<FeedChannel>) => request<{ id: number }>('/feed-channels', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<FeedChannel>) => request<{ success: boolean }>(`/feed-channels/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/feed-channels/${id}`, { method: 'DELETE' }),
};

export interface ActionType {
  id: number; label: string; color: string;
}

export const actionTypeApi = {
  list: () => request<any>('/action-types').then(res => ({ data: (res.data || []) as ActionType[] })),
};

export interface EmployeeFilterOptions {
  employmentTypes: string[];
  employeeStatuses: string[];
  workLocations: string[];
}

export const employeeFilterApi = {
  options: () => request<EmployeeFilterOptions>('/employees/filter-options'),
};

export interface AttmanConfigItem {
  id: number; category: string; label: string; sortOrder: number;
}

export const attmanConfigApi = {
  list: (category?: string) => request<any>(`/attman-config${category ? '?category=' + category : ''}`).then(res => ({ data: (res.data || []) as AttmanConfigItem[] })),
  categories: () => request<{ data: Record<string, string[]> }>('/attman-config/categories'),
};

export interface HandoverChecklistItem {
  id: number; label: string; sortOrder: number;
}

export const handoverChecklistApi = {
  list: () => request<any>('/handover-checklist').then(res => ({ data: (res.data || []) as HandoverChecklistItem[] })),
};

export interface OnboardingStepItem {
  id: number; stepNumber: number; label: string; description: string;
  isActive: boolean; sortOrder: number;
}

export const onboardingStepApi = {
  list: () => request<any>('/onboarding-steps').then(res => ({ data: (res.data || []) as OnboardingStepItem[] })),
};

export const onboardingApi = {
  importCSV: (data: string) => request<{count: number}>('/onboarding/import', { method: 'POST', body: data }),
};

export interface ScheduleTypeItem {
  id: number; label: string; sortOrder: number;
}

export interface BlessingTypeItem {
  id: number; label: string; sortOrder: number;
}

export interface MedalGradeItem {
  id: number; label: string; sortOrder: number;
}

export interface SystemSettingItem {
  id: number; settingKey: string; settingValue: string; createdAt: string;
}

export const scheduleTypeApi = {
  list: () => request<any>('/schedule-types').then(res => ({ data: (res.data || []) as ScheduleTypeItem[] })),
};

export const blessingTypeApi = {
  list: () => request<any>('/blessing-types').then(res => ({ data: (res.data || []) as BlessingTypeItem[] })),
};

export const medalGradeApi = {
  list: () => request<any>('/medal-grades').then(res => ({ data: (res.data || []) as MedalGradeItem[] })),
};

export const systemSettingApi = {
  list: () => request<any>('/system-settings').then(res => ({ data: (res.data || []) as SystemSettingItem[] })),
  saveBatch: (settings: { settingKey: string; settingValue: string }[]) =>
    request<{ success: boolean; count: number }>('/system-settings/batch', { method: 'POST', body: JSON.stringify(settings) }),
};

export interface DictionaryItem {
  id: number; category: string; label: string; sortOrder: number;
}

export const dictionaryApi = {
  list: (category?: string) => {
    const qs = category ? '?category=' + encodeURIComponent(category) : '';
    return request<any>(`/dictionary${qs}`).then(res => ({ data: (res.data || []) as DictionaryItem[] }));
  },
  grouped: () => request<{ data: Record<string, string[]> }>('/dictionary/grouped'),
};

// Recruitment module
export interface JobPosting {
  id: number; title: string; departmentName: string; positionType: string;
  headcount: number; salary: string; location: string; status: string;
  urgency: string; description: string; requirements: string;
  publishDate: string; deadline: string; owner: string; createdAt: string;
}

export interface RecruitmentProject {
  id: number; name: string; description: string; projectType: string;
  startDate: string; endDate: string; status: string; owner: string;
  targetCount: number; currentCount: number; createdAt: string;
}

export interface TalentPoolEntry {
  id: number; candidateName: string; phone: string; email: string;
  skills: string; education: string; yearsOfExp: number;
  currentCompany: string; currentPosition: string; source: string;
  status: string; tags: string; notes: string; addedDate: string; createdAt: string;
}

export interface HeadhunterRecommend {
  id: number; candidateName: string; positionName: string;
  headhunterFirm: string; headhunterName: string; recommendDate: string;
  status: string; expectedSalary: string; currentCompany: string;
  education: string; experience: string; evaluation: string; createdAt: string;
}

export interface RPORecommend {
  id: number; candidateName: string; positionName: string;
  rpoFirm: string; contactPerson: string; recommendDate: string;
  status: string; batchName: string; expectedSalary: string;
  education: string; phone: string; evaluation: string; createdAt: string;
}

export const jobPostingApi = {
  list: (params?: { status?: string }) => {
    const qs = params ? '?' + new URLSearchParams(Object.entries(params).filter(([_,v]) => v != null).map(([k,v]) => [k, String(v)])).toString() : '';
    return request<any>(`/job-postings${qs}`).then(res => {
      const arr = Array.isArray(res) ? res : (res.data || []);
      return { data: arr as JobPosting[], total: Array.isArray(res) ? res.length : (res.total || 0) };
    });
  },
  create: (data: Partial<JobPosting>) => request<{ id: number }>('/job-postings', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<JobPosting>) => request<{ success: boolean }>(`/job-postings/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/job-postings/${id}`, { method: 'DELETE' }),
};

export const recruitmentProjectApi = {
  list: () => request<any>('/recruitment-projects').then(res => {
    const arr = Array.isArray(res) ? res : (res.data || []);
    return { data: arr as RecruitmentProject[], total: Array.isArray(res) ? res.length : (res.total || 0) };
  }),
  create: (data: Partial<RecruitmentProject>) => request<{ id: number }>('/recruitment-projects', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<RecruitmentProject>) => request<{ success: boolean }>(`/recruitment-projects/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/recruitment-projects/${id}`, { method: 'DELETE' }),
};

export const talentPoolApi = {
  list: (params?: { status?: string }) => {
    const qs = params ? '?' + new URLSearchParams(Object.entries(params).filter(([_,v]) => v != null).map(([k,v]) => [k, String(v)])).toString() : '';
    return request<any>(`/talent-pool${qs}`).then(res => {
      const arr = Array.isArray(res) ? res : (res.data || []);
      return { data: arr as TalentPoolEntry[], total: Array.isArray(res) ? res.length : (res.total || 0) };
    });
  },
  create: (data: Partial<TalentPoolEntry>) => request<{ id: number }>('/talent-pool', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<TalentPoolEntry>) => request<{ success: boolean }>(`/talent-pool/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/talent-pool/${id}`, { method: 'DELETE' }),
};

export const headhunterRecommendApi = {
  list: (params?: { status?: string }) => {
    const qs = params ? '?' + new URLSearchParams(Object.entries(params).filter(([_,v]) => v != null).map(([k,v]) => [k, String(v)])).toString() : '';
    return request<any>(`/headhunter-recommends${qs}`).then(res => {
      const arr = Array.isArray(res) ? res : (res.data || []);
      return { data: arr as HeadhunterRecommend[], total: Array.isArray(res) ? res.length : (res.total || 0) };
    });
  },
  create: (data: Partial<HeadhunterRecommend>) => request<{ id: number }>('/headhunter-recommends', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<HeadhunterRecommend>) => request<{ success: boolean }>(`/headhunter-recommends/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/headhunter-recommends/${id}`, { method: 'DELETE' }),
};

export const rpoRecommendApi = {
  list: (params?: { status?: string }) => {
    const qs = params ? '?' + new URLSearchParams(Object.entries(params).filter(([_,v]) => v != null).map(([k,v]) => [k, String(v)])).toString() : '';
    return request<any>(`/rpo-recommends${qs}`).then(res => {
      const arr = Array.isArray(res) ? res : (res.data || []);
      return { data: arr as RPORecommend[], total: Array.isArray(res) ? res.length : (res.total || 0) };
    });
  },
  create: (data: Partial<RPORecommend>) => request<{ id: number }>('/rpo-recommends', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<RPORecommend>) => request<{ success: boolean }>(`/rpo-recommends/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/rpo-recommends/${id}`, { method: 'DELETE' }),
};

// Budget
export interface BudgetItem { id: number; department: string; year: number; month: number; category: string; budgetAmount: number; actualAmount: number; status: string; createdAt: string; }
export const budgetApi = {
  list: () => request<any>('/budgets').then(res => {
    const arr = Array.isArray(res) ? res : (res.data || []);
    return { data: arr as BudgetItem[], total: Array.isArray(res) ? res.length : (res.total || 0) };
  }),
  create: (data: Partial<BudgetItem>) => request<{ id: number }>('/budgets', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<BudgetItem>) => request<{ success: boolean }>(`/budgets/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/budgets/${id}`, { method: 'DELETE' }),
};

// Knowledge Base
export interface KnowledgeArticle { id: number; title: string; content: string; category: string; tags: string; author: string; viewCount: number; status: string; createdAt: string; }
export const knowledgeArticleApi = {
  list: () => request<any>('/knowledge-articles').then(res => {
    const arr = Array.isArray(res) ? res : (res.data || []);
    return { data: arr as KnowledgeArticle[], total: Array.isArray(res) ? res.length : (res.total || 0) };
  }),
  create: (data: Partial<KnowledgeArticle>) => request<{ id: number }>('/knowledge-articles', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<KnowledgeArticle>) => request<{ success: boolean }>(`/knowledge-articles/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/knowledge-articles/${id}`, { method: 'DELETE' }),
};

// Interview Operations (IVO)
export interface InterviewStandard { id: number; name: string; description: string; position: string; criteria: string; status: string; createdAt: string; }
export const interviewStandardApi = {
  list: () => request<any>('/interview-standards').then(res => {
    const arr = Array.isArray(res) ? res : (res.data || []);
    return { data: arr as InterviewStandard[], total: Array.isArray(res) ? res.length : (res.total || 0) };
  }),
  create: (data: Partial<InterviewStandard>) => request<{ id: number }>('/interview-standards', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<InterviewStandard>) => request<{ success: boolean }>(`/interview-standards/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/interview-standards/${id}`, { method: 'DELETE' }),
};

export interface InterviewerEmpowerment { id: number; title: string; description: string; targetAudience: string; content: string; status: string; createdAt: string; }
export const interviewerEmpowermentApi = {
  list: () => request<any>('/interviewer-empowerments').then(res => {
    const arr = Array.isArray(res) ? res : (res.data || []);
    return { data: arr as InterviewerEmpowerment[], total: Array.isArray(res) ? res.length : (res.total || 0) };
  }),
  create: (data: Partial<InterviewerEmpowerment>) => request<{ id: number }>('/interviewer-empowerments', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<InterviewerEmpowerment>) => request<{ success: boolean }>(`/interviewer-empowerments/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/interviewer-empowerments/${id}`, { method: 'DELETE' }),
};

// Cadre Management
export interface CadreProfile { id: number; name: string; department: string; position: string; cadreLevel: string; appointmentDate: string; termEndDate: string; performanceRating: string; status: string; createdAt: string; }
export const cadreProfileApi = {
  list: () => request<any>('/cadre-profiles').then(res => {
    const arr = Array.isArray(res) ? res : (res.data || []);
    return { data: arr as CadreProfile[], total: Array.isArray(res) ? res.length : (res.total || 0) };
  }),
  create: (data: Partial<CadreProfile>) => request<{ id: number }>('/cadre-profiles', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<CadreProfile>) => request<{ success: boolean }>(`/cadre-profiles/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/cadre-profiles/${id}`, { method: 'DELETE' }),
};

// Referral
export interface ReferralRecord { id: number; referrerName: string; candidateName: string; position: string; department: string; referralDate: string; interviewStatus: string; offerStatus: string; bonusAmount: number; bonusStatus: string; points: number; status: string; createdAt: string; }
export const referralRecordApi = {
  list: () => request<any>('/referral-records').then(res => {
    const arr = Array.isArray(res) ? res : (res.data || []);
    return { data: arr as ReferralRecord[], total: Array.isArray(res) ? res.length : (res.total || 0) };
  }),
  create: (data: Partial<ReferralRecord>) => request<{ id: number }>('/referral-records', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<ReferralRecord>) => request<{ success: boolean }>(`/referral-records/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/referral-records/${id}`, { method: 'DELETE' }),
};

// Ambassador
export interface Ambassador { id: number; name: string; school: string; grade: string; major: string; phone: string; status: string; referralCount: number; points: number; totalBonus: number; joinDate: string; createdAt: string; }
export const ambassadorApi = {
  list: () => request<any>('/ambassadors').then(res => {
    const arr = Array.isArray(res) ? res : (res.data || []);
    return { data: arr as Ambassador[], total: Array.isArray(res) ? res.length : (res.total || 0) };
  }),
  create: (data: Partial<Ambassador>) => request<{ id: number }>('/ambassadors', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<Ambassador>) => request<{ success: boolean }>(`/ambassadors/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/ambassadors/${id}`, { method: 'DELETE' }),
};

// OceanTheme
export interface OceanTheme { id: number; name: string; description: string; themeType: string; primaryColor: string; layout: string; isDefault: boolean; status: string; creator: string; createdAt: string; }
export const oceanThemeApi = {
  list: () => request<any>('/ocean-themes').then(res => ({ data: Array.isArray(res) ? res as OceanTheme[] : (res.data || []) })),
  create: (data: Partial<OceanTheme>) => request<{ id: number }>('/ocean-themes', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<OceanTheme>) => request<{ success: boolean }>(`/ocean-themes/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/ocean-themes/${id}`, { method: 'DELETE' }),
};

// DomainMapping
export interface DomainMapping { id: number; domain: string; targetUrl: string; protocol: string; port: number; environment: string; description: string; status: string; createdAt: string; }
export const domainMappingApi = {
  list: () => request<any>('/domain-mappings').then(res => ({ data: Array.isArray(res) ? res as DomainMapping[] : (res.data || []) })),
  create: (data: Partial<DomainMapping>) => request<{ id: number }>('/domain-mappings', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<DomainMapping>) => request<{ success: boolean }>(`/domain-mappings/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/domain-mappings/${id}`, { method: 'DELETE' }),
};

// ApiEndpoint
export interface ApiEndpoint { id: number; name: string; path: string; method: string; module: string; description: string; version: string; status: string; createdAt: string; }
export const apiEndpointApi = {
  list: () => request<any>('/api-endpoints').then(res => ({ data: Array.isArray(res) ? res as ApiEndpoint[] : (res.data || []) })),
  create: (data: Partial<ApiEndpoint>) => request<{ id: number }>('/api-endpoints', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<ApiEndpoint>) => request<{ success: boolean }>(`/api-endpoints/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/api-endpoints/${id}`, { method: 'DELETE' }),
};

// Questionnaire
export interface Questionnaire { id: number; name: string; description: string; questionnaireType: string; questionCount: number; targetAudience: string; deadline: string; status: string; createdAt: string; }
export const questionnaireApi = {
  list: () => request<any>('/questionnaires').then(res => ({ data: Array.isArray(res) ? res as Questionnaire[] : (res.data || []) })),
  create: (data: Partial<Questionnaire>) => request<{ id: number }>('/questionnaires', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<Questionnaire>) => request<{ success: boolean }>(`/questionnaires/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/questionnaires/${id}`, { method: 'DELETE' }),
};

// ArchiveRecord
export interface ArchiveRecord { id: number; archiveName: string; sourceModule: string; dataType: string; recordCount: number; archiveDate: string; retentionPeriod: string; storageLocation: string; status: string; operator: string; createdAt: string; }
export const archiveRecordApi = {
  list: () => request<any>('/archive-records').then(res => ({ data: Array.isArray(res) ? res as ArchiveRecord[] : (res.data || []) })),
  create: (data: Partial<ArchiveRecord>) => request<{ id: number }>('/archive-records', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<ArchiveRecord>) => request<{ success: boolean }>(`/archive-records/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/archive-records/${id}`, { method: 'DELETE' }),
};

// AICoachSession - AI陪练 AI coaching sessions
export interface AICoachSession { id: number; title: string; scenario: string; description: string; difficulty: string; duration: number; tags: string; status: string; createdAt: string; }
export const aiCoachSessionApi = {
  list: () => request<any>('/ai-coach-sessions').then(res => {
    const arr = Array.isArray(res) ? res : (res.data || []);
    return { data: arr as AICoachSession[], total: Array.isArray(res) ? res.length : (res.total || 0) };
  }),
  create: (data: Partial<AICoachSession>) => request<{ id: number }>('/ai-coach-sessions', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<AICoachSession>) => request<{ success: boolean }>(`/ai-coach-sessions/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/ai-coach-sessions/${id}`, { method: 'DELETE' }),
};

// MrsenQA - Mr. Sen Q&A knowledge base
export interface MrsenQA { id: number; question: string; answer: string; category: string; tags: string; author: string; viewCount: number; status: string; createdAt: string; }
export const mrsenQAApi = {
  list: () => request<any>('/mrsen-qas').then(res => {
    const arr = Array.isArray(res) ? res : (res.data || []);
    return { data: arr as MrsenQA[], total: Array.isArray(res) ? res.length : (res.total || 0) };
  }),
  create: (data: Partial<MrsenQA>) => request<{ id: number }>('/mrsen-qas', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<MrsenQA>) => request<{ success: boolean }>(`/mrsen-qas/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/mrsen-qas/${id}`, { method: 'DELETE' }),
};

// CampusJob - 校招岗位
export interface CampusJob { id: number; title: string; department: string; location: string; quota: number; applicants: number; status: string; createdAt: string; }
export const campusJobApi = {
  list: () => request<any>('/campus-jobs').then(res => ({ data: (res.data || res) as CampusJob[] })),
  create: (data: Partial<CampusJob>) => request<{ id: number }>('/campus-jobs', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<CampusJob>) => request<{ success: boolean }>(`/campus-jobs/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/campus-jobs/${id}`, { method: 'DELETE' }),
};

// Survey - 员工调查 surveys
export interface Survey { id: number; title: string; description: string; surveyType: string; startDate: string; endDate: string; targetAudience: string; questionCount: number; responseCount: number; status: string; createdAt: string; }
export const surveyApi = {
  list: () => request<any>('/surveys').then(res => {
    const arr = Array.isArray(res) ? res : (res.data || []);
    return { data: arr as Survey[], total: Array.isArray(res) ? res.length : (res.total || 0) };
  }),
  create: (data: Partial<Survey>) => request<{ id: number }>('/surveys', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<Survey>) => request<{ success: boolean }>(`/surveys/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/surveys/${id}`, { method: 'DELETE' }),
};

// SurveyTemplate - 问卷模板
export interface SurveyTemplate { id: number; name: string; description: string; category: string; questionCount: number; useCount: number; status: string; createdAt: string; }
export const surveyTemplateApi = {
  list: () => request<any>('/survey-templates').then(res => {
    const arr = Array.isArray(res) ? res : (res.data || []);
    return { data: arr as SurveyTemplate[], total: Array.isArray(res) ? res.length : (res.total || 0) };
  }),
  create: (data: Partial<SurveyTemplate>) => request<{ id: number }>('/survey-templates', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<SurveyTemplate>) => request<{ success: boolean }>(`/survey-templates/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/survey-templates/${id}`, { method: 'DELETE' }),
};

export const moduleSettingsApi = {
  get: (module: string) => request<{ settings: Record<string, string>; options: Record<string, string[]> }>(`/module-settings/${module}`),
  update: (module: string, settings: Record<string, string>) => request<{ message: string }>(`/module-settings/${module}`, { method: 'PUT', body: JSON.stringify({ settings }) }),
};

export interface PunchRecord {
  id: number; employeeId: number; employeeName: string; departmentName: string;
  punchDate: string; timeIn: string; timeOut: string; status: string;
  source: string; location: string; remark: string;
}

export const punchApi = {
  list: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<PunchRecord[]>(`/punch${qs}`);
  },
  create: (data: Partial<PunchRecord>) => request<PunchRecord>('/punch', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<PunchRecord>) => request<PunchRecord>(`/punch/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/punch/${id}`, { method: 'DELETE' }),
};

export const attendanceStatsApi = {
  summary: () => request<Record<string, number>>('/punch/stats/summary'),
  trends: () => request<{data: Record<string, Record<string, number>>}>('/punch/stats/trends'),
  departmentComparison: () => request<{data: Record<string, Record<string, number>>}>('/punch/stats/department-comparison'),
  distribution: () => request<{data: Record<string, number>}>('/punch/stats/distribution'),
};

export interface Shift {
  id: number; name: string; timeStart: string; timeEnd: string;
  breakStart: string; breakEnd: string; workHours: number;
  type: string; description: string;
}

export const shiftApi = {
  list: () => request<Shift[]>('/shifts'),
  get: (id: number) => request<Shift>(`/shifts/${id}`),
  create: (data: Partial<Shift>) => request<Shift>('/shifts', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<Shift>) => request<Shift>(`/shifts/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/shifts/${id}`, { method: 'DELETE' }),
};

// Overtime
export interface OvertimeRecord {
  id: number; employeeId: number; overtimeDate: string; startTime: string;
  endTime: string; hours: number; overtimeType: string; reason: string;
  status: string; applicantName: string; departmentName: string; createdAt: string;
}
export const overtimeApi = {
  list: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any>(`/attendance/overtime${qs}`).then(res => ({
      data: Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : []),
      total: res.total || 0,
    }));
  },
  create: (data: Partial<OvertimeRecord>) => request<{ id: number }>('/attendance/overtime', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<OvertimeRecord>) => request<{ success: boolean }>(`/attendance/overtime/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/attendance/overtime/${id}`, { method: 'DELETE' }),
};

// Business Trip
export interface BusinessTrip {
  id: number; employeeId: number; destination: string; startDate: string;
  endDate: string; days: number; purpose: string; status: string;
  applicantName: string; departmentName: string; createdAt: string;
}
export const businessTripApi = {
  list: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any>(`/attendance/business-trips${qs}`).then(res => ({
      data: Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : []),
      total: res.total || 0,
    }));
  },
  create: (data: Partial<BusinessTrip>) => request<{ id: number }>('/attendance/business-trips', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<BusinessTrip>) => request<{ success: boolean }>(`/attendance/business-trips/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/attendance/business-trips/${id}`, { method: 'DELETE' }),
};

// Work Hour
export interface WorkHourRecord {
  id: number; employeeId: number; date: string; expectedHours: number;
  actualHours: number; overtimeHours: number; difference: number;
  employeeName: string; departmentName: string; createdAt: string;
}
export const workHourApi = {
  list: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<any>(`/attendance/work-hours${qs}`);
  },
};

// Leave Balance (extended)
export interface LeaveBalanceRecord {
  id: number; employeeId: number; annualLeave: number; personalLeave: number;
  sickLeave: number; compensatoryLeave: number; year: number;
  employeeName: string; departmentName: string; realName: string; department: string;
  createdAt: string;
}
export interface LeaveBalanceSummary {
  annualLeaveTotal: number; compensatoryTotal: number;
  sickLeaveTotal: number; personalLeaveTotal: number;
}
export const leaveBalanceExtApi = {
  list: () => request<{ data: LeaveBalanceRecord[]; summary: LeaveBalanceSummary }>('/attendance/leaves/balance'),
  update: (id: number, data: Record<string, unknown>) =>
    request<{ success: boolean }>(`/attendance/leaves/balance/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
};

// Attendance Daily Stats
export interface AttendanceDailyStat {
  id?: number; date: string; totalHeadcount: number; presentCount: number;
  lateCount: number; earlyCount: number; absentCount: number; leaveCount: number;
  attendanceRate: number; overtimeTotal: number;
}
export const attmanDailyStatsApi = {
  list: (dateFrom: string, dateTo: string, department?: string) => {
    const params = new URLSearchParams({ dateFrom, dateTo });
    if (department) params.set('department', department);
    return request<{ data: AttendanceDailyStat[] }>(`/attendance/daily-stats?${params}`);
  },
};

// Attendance Monthly Report
export interface MonthlyReportStat {
  stats: { month: string; shouldAttend: number; actualAttend: number; lateCount: number; earlyCount: number; absentCount: number; leaveCount: number; totalEmployees: number; attendanceRate: number } | null;
  deptBreakdown: any[];
  dailyBreakdown: any[];
}
export const attmanMonthlyReportApi = {
  get: (month: string, department?: string) => {
    const params = new URLSearchParams({ month });
    if (department) params.set('department', department);
    return request<MonthlyReportStat>(`/attendance/monthly-report?${params}`);
  },
};

// Attendance Dashboard
export interface AttmanDashboardData {
  today: { attendanceRate: number; presentCount: number; lateCount: number; absentCount: number; leaveCount: number; totalHeadcount: number };
  month: { lateCount: number; absentCount: number; leaveCount: number; overtimeTotal: number };
  pendingLeaves: number; pendingOvertime: number; pendingTrips: number;
  totalEmployees: number; departmentStats: any[];
}
export const attmanDashboardApi = {
  get: () => request<AttmanDashboardData>('/attendance/dashboard'),
};

// ========== Target iTalent API Facade ==========
// Matches: /api/v2/UI/IndexPage, /api/v2/UI/TableList, /TenantBaseMRest/*/GetIndexPageCountInfo

export interface TargetNavViewItem {
  name: string;
  title: string;
  metaObjName: string;
}
export interface TargetIndexPage {
  cmp_type: string;
  cmp_name: string;
  sub_cmps: {
    nav_view: { sub_cmps: Array<{ cmp_data: TargetNavViewItem }> };
    active_view: { cmp_data: { viewName: string; metaObjName: string } };
  };
}

export interface TargetCountItem {
  isSuccess: boolean;
  viewName: string;
  count: number;
  isDefaultView: boolean;
  metaObjectName: string;
}

export interface TargetCountResponse {
  Count: number;
  Code: number;
  Data: TargetCountItem[];
}

export interface TargetTableRow {
  PObjectDataID: string;
  parent_Name: string;
  parent_extzhenshixingming_433025_1506550712: string;
  JobNumber: string;
  '0c07b8e1-4e0f-4e44-9a26-f953fd193006~Name': string;
  OIdDepartment: string;
  parent_MobilePhone: string;
  parent_Email: string;
  EntryDate: string;
  EmployeeStatus: string;
  EmployType: string;
  Gender?: string;
  PersonnelType?: string;
  JobCategory?: string;
  IDType?: string;
  IDNumber?: string;
  Birthday?: string;
  WorkLocation?: string;
  Education?: string;
}

export interface TargetTableListResponse {
  Code: number;
  Data: TargetTableRow[];
  Total: number;
  Page: number;
  Size: number;
}

export const italentApi = {
  /** GET /api/v2/UI/IndexPage — page configuration */
  indexPage: (viewName?: string) =>
    request<TargetIndexPage>(`/v2/UI/IndexPage?metaObjName=TenantBase.EmploymentRecord&app=TenantBase${viewName ? '&viewName=' + viewName : ''}`),

  /** POST /api/v2/UI/TableList — employee table data, mapped to internal format */
  tableList: async (params: Record<string, any> = {}): Promise<{ data: Employee[]; total: number }> => {
    const res = await request<TargetTableListResponse>('/v2/UI/TableList?viewName=TenantBase.SingleObjectListView.AllInserviceListView&metaObjName=TenantBase.EmploymentRecord', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    const data = (res.Data || []).map((row: TargetTableRow) => ({
      id: Number(row.PObjectDataID),
      nickname: row.parent_Name,
      realName: row.parent_extzhenshixingming_433025_1506550712,
      employeeNumber: row.JobNumber,
      position: row['0c07b8e1-4e0f-4e44-9a26-f953fd193006~Name'],
      department: row.OIdDepartment,
      phone: row.parent_MobilePhone,
      email: row.parent_Email,
      hireDate: row.EntryDate,
      employeeStatus: row.EmployeeStatus,
      employmentType: row.EmployType,
      gender: row.Gender,
      personnelType: row.PersonnelType,
      jobCategory: row.JobCategory,
      idType: row.IDType,
      idNumber: row.IDNumber,
      birthday: row.Birthday,
      workLocation: row.WorkLocation,
      education: row.Education,
    } as Employee));
    return { data, total: res.Total || data.length };
  },

  /** POST /TenantBaseMRest/100000/FrontExt/GetIndexPageCountInfo — category counts */
  countInfo: () =>
    request<TargetCountResponse>('/TenantBaseMRest/100000/FrontExt/GetIndexPageCountInfo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'user_id': '409054331', 'tenant_id': '433025', 'fapp': 'TenantBase' },
    }),

  /** POST /api/v2/data/datasource/datasourceOnSearch — dynamic filter dropdown options */
  datasourceOnSearch: (fieldNames?: string[]) =>
    request<DataSourceResult[]>('/v2/data/datasource/datasourceOnSearch?queryMode=exact&metaObjName=TenantBase.EmploymentRecord&app=TenantBase&scence=search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fieldNames }),
    }),
};

export interface DataSourceResult {
  key: string;
  fieldName: string;
  dataSourceType: number;
  dataSourceResults: { text: string; value: string; isActive: string; isSystem: boolean }[];
}

// ========== Position Hierarchy API (职务体系) ==========

export interface JobSequence {
  id?: number; name: string; description?: string; sortOrder?: number;
}

export interface RankCategory {
  id?: number; name: string; description?: string; sortOrder?: number;
}

export interface JobGrade {
  id?: number; name: string; sequenceId?: number; level?: number;
  description?: string; sortOrder?: number;
}

export interface JobRank {
  id?: number; name: string; gradeId?: number; categoryId?: number;
  description?: string; sortOrder?: number;
}

export interface PositionJob {
  id?: number; name: string; sequenceId?: number; description?: string; sortOrder?: number;
}

export const positionHierarchyApi = {
  sequences: {
    list: () => request<{ data: JobSequence[]; total: number }>('/position-hierarchy/sequences'),
    create: (data: Partial<JobSequence>) => request<JobSequence>('/position-hierarchy/sequences', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: Partial<JobSequence>) => request<JobSequence>(`/position-hierarchy/sequences/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => request<{ success: boolean }>(`/position-hierarchy/sequences/${id}`, { method: 'DELETE' }),
  },
  categories: {
    list: () => request<{ data: RankCategory[]; total: number }>('/position-hierarchy/categories'),
    create: (data: Partial<RankCategory>) => request<RankCategory>('/position-hierarchy/categories', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: Partial<RankCategory>) => request<RankCategory>(`/position-hierarchy/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => request<{ success: boolean }>(`/position-hierarchy/categories/${id}`, { method: 'DELETE' }),
  },
  grades: {
    list: (sequenceId?: number) => {
      const qs = sequenceId ? `?sequenceId=${sequenceId}` : '';
      return request<{ data: JobGrade[]; total: number }>(`/position-hierarchy/grades${qs}`);
    },
    create: (data: Partial<JobGrade>) => request<JobGrade>('/position-hierarchy/grades', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: Partial<JobGrade>) => request<JobGrade>(`/position-hierarchy/grades/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => request<{ success: boolean }>(`/position-hierarchy/grades/${id}`, { method: 'DELETE' }),
  },
  ranks: {
    list: (params?: { gradeId?: number; categoryId?: number }) => {
      const qs = params ? '?' + new URLSearchParams(Object.entries(params).filter(([_,v]) => v != null).map(([k,v]) => [k, String(v)])).toString() : '';
      return request<{ data: JobRank[]; total: number }>(`/position-hierarchy/ranks${qs}`);
    },
    create: (data: Partial<JobRank>) => request<JobRank>('/position-hierarchy/ranks', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: Partial<JobRank>) => request<JobRank>(`/position-hierarchy/ranks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => request<{ success: boolean }>(`/position-hierarchy/ranks/${id}`, { method: 'DELETE' }),
  },
  jobs: {
    list: (sequenceId?: number) => {
      const qs = sequenceId ? `?sequenceId=${sequenceId}` : '';
      return request<{ data: PositionJob[]; total: number }>(`/position-hierarchy/jobs${qs}`);
    },
    create: (data: Partial<PositionJob>) => request<PositionJob>('/position-hierarchy/jobs', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: Partial<PositionJob>) => request<PositionJob>(`/position-hierarchy/jobs/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => request<{ success: boolean }>(`/position-hierarchy/jobs/${id}`, { method: 'DELETE' }),
  },
  seed: () => request<{ success: boolean; count: number }>('/position-hierarchy/seed', { method: 'POST' }),
};

// ========== Offer API (录用管理) ==========

export interface Offer {
  id?: number; candidateName: string; gender?: string; phone?: string;
  email?: string; positionName: string; department?: string; salary?: string;
  offerDate?: string; expectedStartDate?: string; actualStartDate?: string;
  status?: string; approver?: string; remark?: string; employeeId?: number;
}

export const offerApi = {
  list: (status?: string) => {
    const qs = status ? `?status=${encodeURIComponent(status)}` : '';
    return request<{ data: Offer[]; total: number }>(`/offers${qs}`);
  },
  get: (id: number) => request<Offer>(`/offers/${id}`),
  create: (data: Partial<Offer>) => request<Offer>('/offers', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<Offer>) => request<Offer>(`/offers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/offers/${id}`, { method: 'DELETE' }),
  updateStatus: (id: number, status: string) => request<Offer>(`/offers/${id}/status?status=${encodeURIComponent(status)}`, { method: 'PUT' }),
};

// ========== Onboarding Task API (入职任务) ==========

export interface OnboardingTask {
  id?: number; employeeId: number; taskName: string; category?: string;
  description?: string; dueDate?: string; status?: string;
  assignee?: string; completedDate?: string;
}

export const onboardingTaskApi = {
  list: (params?: { employeeId?: number; status?: string }) => {
    const qs = params ? '?' + new URLSearchParams(Object.entries(params).filter(([_,v]) => v != null).map(([k,v]) => [k, String(v)])).toString() : '';
    return request<{ data: OnboardingTask[]; total: number }>(`/onboarding-tasks${qs}`);
  },
  create: (data: Partial<OnboardingTask>) => request<OnboardingTask>('/onboarding-tasks', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<OnboardingTask>) => request<OnboardingTask>(`/onboarding-tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) => request<{ success: boolean }>(`/onboarding-tasks/${id}`, { method: 'DELETE' }),
  complete: (id: number) => request<OnboardingTask>(`/onboarding-tasks/${id}/complete`, { method: 'POST' }),
};

// ========== Onboarding Progress API (入职进度) ==========

export interface OnboardingProgress {
  id?: number; employeeId: number; stepNumber: number; stepLabel: string;
  completed?: boolean; completedDate?: string;
}

export const onboardingProgressApi = {
  list: (employeeId: number) => request<{ data: OnboardingProgress[]; total: number }>(`/onboarding-progress?employeeId=${employeeId}`),
  save: (data: Partial<OnboardingProgress>) => request<OnboardingProgress>('/onboarding-progress', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<OnboardingProgress>) => request<OnboardingProgress>(`/onboarding-progress/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
};
