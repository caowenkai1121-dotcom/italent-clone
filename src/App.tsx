import { useState, useCallback, useEffect } from 'react';
import LoginPage from './components/Login/LoginPage';
import { checkAndClearExpiredToken } from './api/client';
import MainLayout from './components/Layout/MainLayout';
import HomePage from './components/Home/HomePage';
import DynamicPage from './components/Dynamic/DynamicPage';
import ApprovalPage from './components/Approval/ApprovalPage';
import SalaryPage from './components/Salary/SalaryPage';
import ProfilePage from './components/Profile/ProfilePage';
import AttendancePage from './components/Attendance/AttendancePage';
import SelfServicePage from './pages/SelfServicePage';
import RecruitmentPage from './pages/RecruitmentPage';
import SignPage from './pages/SignPage';
import CalendarPage from './pages/CalendarPage';
import MyRecruitmentPage from './pages/MyRecruitmentPage';
import CommonPage from './pages/CommonPage';
import CulturePage from './pages/CulturePage';
import AdminPage from './pages/AdminPage';
import IntegrationPage from './pages/IntegrationPage';
import ReportsPage from './pages/ReportsPage';
import OpenAppPage from './pages/OpenAppPage';
import LogPage from './pages/LogPage';
import SettingsPage from './pages/SettingsPage';

import RecruitModulePage from './pages/RecruitModulePage';
import CampusModulePage from './pages/CampusModulePage';
import FeedModulePage from './pages/FeedModulePage';
import ServiceModulePage from './pages/ServiceModulePage';
import LearningModulePage from './pages/LearningModulePage';
import PayrollModulePage from './pages/PayrollModulePage';
import BudgetModulePage from './pages/BudgetModulePage';
import KBModulePage from './pages/KBModulePage';
import IVOModulePage from './pages/IVOModulePage';
import CadreModulePage from './pages/CadreModulePage';
import ReferralModulePage from './pages/ReferralModulePage';
import AmbassadorModulePage from './pages/AmbassadorModulePage';
import ExtRefModulePage from './pages/ExtRefModulePage';
import ApprovalCenterModulePage from './pages/ApprovalCenterModulePage';
import AICoachModulePage from './pages/AICoachModulePage';
import MrSenModulePage from './pages/MrSenModulePage';
import SurveyModulePage from './pages/SurveyModulePage';
import QuestionnaireModulePage from './pages/QuestionnaireModulePage';
import Survey2ModulePage from './pages/Survey2ModulePage';
import OceanModulePage from './pages/OceanModulePage';
import OpenLinkModulePage from './pages/OpenLinkModulePage';
import ArchiveModulePage from './pages/ArchiveModulePage';
import OrgEmployeePage from './pages/OrgEmployeePage';
import OrgManagementPage from './pages/OrgManagementPage';
import AttmanPage from './pages/AttmanPage';
import EmployeeDetailPage, { type DetailTab } from './pages/EmployeeDetailPage';

import LeaveMgrPage from './pages/LeaveMgrPage';
import AttmanSchedulePage from './pages/AttmanSchedulePage';
import AttmanProfilePage from './pages/AttmanProfilePage';
import OnboardingPage from './pages/OnboardingPage';
import PositionPage from './pages/PositionPage';
import EmploymentPage from './pages/EmploymentPage';
import ContractPage from './pages/ContractPage';
import SubsetPage from './pages/SubsetPage';
import JobSystemPage from './pages/JobSystemPage';
import HeadcountPage from './pages/HeadcountPage';
import TransferPage from './pages/TransferPage';
import OrgAnalyticsPage from './pages/OrgAnalyticsPage';
import OrgSettingsPage from './pages/OrgSettingsPage';
import OrgChartPage from './pages/OrgChartPage';
import AttmanAnalyticsPage from './pages/AttmanAnalyticsPage';
import PunchDataPage from './pages/PunchDataPage';
import {
  AttmanEmployeeActivePage,
  AttmanMgmtRecordsPage, AttmanOutgoingPage,
  AttmanRegionalDailyPage, AttmanMealSubsidyPage,
  AttmanLeaveApplyPage,
  AttmanOutingPage, AttmanSupportPage, AttmanHomeOfficePage,
  AttmanAttendanceStatsPage,
  AttmanCompLeaveDetailPage, AttmanCompLeaveMgmtPage,
  AttmanCompSettlementPage,
  AttmanLeaveStatsPage,
  AttmanMonthlyDetailPage, AttmanReportDesignerPage,
  AttmanScheduleGroupPage, AttmanScheduleSwapPage,
  AttmanWorkHourPage, AttmanAttendanceDailyPage,
  AttmanAttendanceMonthlyPage, AttmanOvertimePage,
  AttmanBusinessTripPage, AttmanLeaveBalancePage,
  AttmanDashboardPage, AttmanSettingsPage,
} from './pages/attman/PlaceholderAttPage';
import ErrorBoundary from './components/shared/ErrorBoundary';
import './styles/global.css';

const pageMap: Record<string, { title: string }> = {
  '/': { title: '首页' },
  '/dynamic': { title: '动态' },
  '/schedule': { title: '日程' },
  '/salary': { title: '我的工资' },
  '/approval': { title: '我的审批' },
  '/approval/todo': { title: '我的待办' },
  '/approval/apply': { title: '我的申请' },
  '/approval/delegate': { title: '我的委托' },
  '/approval/common': { title: '常用审批意见' },
  '/profile': { title: '我的档案' },
  '/attendance': { title: '我的假勤' },
  '/attendance/monthly': { title: '我的月报' },
  '/attendance/work': { title: '我的出勤' },
  '/attendance/vacation': { title: '我的休假' },
  '/attendance/overtime': { title: '我的加班' },
  '/attendance/travel': { title: '我的出差' },
  '/attendance/out': { title: '我的公出' },
  '/attendance/leave-apply': { title: '请假申请' },
  '/self-service': { title: '自助申请' },
  '/self-service/apply': { title: '自助申请' },
  '/self-service/profile': { title: '我的档案' },
  '/self-service/attendance': { title: '我的假勤' },
  '/self-service/hr': { title: '人事申请' },
  '/recruitment': { title: '我的招聘' },
  '/recruitment/demand': { title: '我提报的需求' },
  '/recruitment/resume': { title: '筛选简历' },
  '/recruitment/interview': { title: '我的面试' },
  '/sign': { title: '我的签署' },
  '/my-recruitment': { title: '我的招聘' },
  '/common': { title: '常用功能' },
  '/common/transfer': { title: '我要调动' },
  '/common/vacation': { title: '我要休假' },
  '/common/travel': { title: '我要出差' },
  '/common/out': { title: '我要公出' },
  '/integration': { title: '我的融入计划' },
  '/reports': { title: '报表' },
  '/reports/subscription': { title: '订阅管理' },
  // 组织员工
  '/org': { title: '组织员工' },
  '/org/employee': { title: '人员' },
  '/org/employees': { title: '人员' },
  '/org/onboarding': { title: '录用入职' },
  '/org/employment': { title: '任职管理' },
  '/org/contract': { title: '合同协议' },
  '/org/contracts': { title: '合同协议' },
  '/org/subset': { title: '人员子集' },
  '/org/org-mgmt': { title: '组织管理' },
  '/org/org-management': { title: '组织管理' },
  '/org/job-system': { title: '职务体系' },
  '/org/position': { title: '职务体系' },
  '/org/org-chart': { title: '组织架构图' },
  '/org/chart': { title: '组织架构图' },
  '/org/headcount': { title: '编制管理' },
  '/org/transfer': { title: '职责转交' },
  '/org/responsibility-transfer': { title: '职责转交' },
  '/org/analytics': { title: '数据分析' },
  '/org/settings': { title: '设置' },
  // 干部管理2.0
  '/cadre/mgmt': { title: '干部管理' },
  '/cadre/profile': { title: '干部档案' },
  // 薪酬社保
  '/payroll/profile': { title: '薪资档案' },
  '/payroll/calc': { title: '薪酬核算' },
  '/payroll/data': { title: '核算相关数据' },
  '/payroll/social': { title: '社保管理' },
  '/payroll/payment': { title: '薪酬支付' },
  '/payroll/incentive': { title: '薪酬激励' },
  '/payroll/analytics': { title: '数据分析' },
  '/payroll/settings': { title: '设置' },
  // 预算成本
  '/budget/mgmt': { title: '预算管理' },
  '/budget/stats': { title: '统计分析' },
  '/budget/settings': { title: '设置' },
  // 假勤管理
  '/attman/query': { title: '考勤综合查询' },
  '/attman/profile': { title: '考勤档案' },
  '/attman/employee': { title: '员工' },
  '/attman/schedule': { title: '排班管理' },
  '/attman/mgmt': { title: '考勤管理' },
  '/attman/apply': { title: '考勤申请' },
  '/attman/leave': { title: '假期管理' },
  '/attman/analytics': { title: '数据分析' },
  '/attman/clock': { title: '打卡数据' },
  '/attman/settings': { title: '设置' },
  // 假勤管理 - Sub pages
  '/attman/employee/active': { title: '活跃员工' },
  '/attman/schedule/group': { title: '排班组管理' },
  '/attman/schedule/swap': { title: '换班申请' },
  '/attman/mgmt/records': { title: '考勤记录' },
  '/attman/mgmt/work-hours': { title: '工时管理' },
  '/attman/mgmt/out': { title: '外出管理' },
  '/attman/mgmt/daily': { title: '考勤日报' },
  '/attman/mgmt/monthly': { title: '考勤月报' },
  '/attman/mgmt/regional-daily': { title: '区域日报' },
  '/attman/mgmt/meal-subsidy': { title: '餐补管理' },
  '/attman/apply/vacation': { title: '休假申请' },
  '/attman/apply/overtime': { title: '加班申请' },
  '/attman/apply/business-trip': { title: '出差申请' },
  '/attman/apply/outing': { title: '公出申请' },
  '/attman/apply/support': { title: '支援申请' },
  '/attman/apply/home-office': { title: '居家办公' },
  '/attman/leave/balance': { title: '假期余额' },
  '/attman/leave/comp-detail': { title: '调休明细' },
  '/attman/leave/comp-mgmt': { title: '调休管理' },
  '/attman/leave/comp-settlement': { title: '调休结算' },
  '/attman/analytics/dashboard': { title: '考勤仪表盘' },
  '/attman/analytics/attendance-stats': { title: '考勤统计' },
  '/attman/analytics/leave-stats': { title: '假期统计' },
  '/attman/analytics/monthly-detail': { title: '月度明细' },
  '/attman/analytics/report-designer': { title: '报表设计器' },
  // 知识库
  '/kb/mgmt': { title: '知识库管理' },
  '/kb/dict': { title: '词库管理' },
  // 招聘管理系统
  '/recruit/home': { title: '首页' },
  '/recruit/dashboard': { title: '仪表盘' },
  '/recruit/demand': { title: '招聘需求' },
  '/recruit/demands': { title: '招聘需求' },
  '/recruit/resumes': { title: '应聘者' },
  '/recruit/interviews': { title: '面试' },
  '/recruit/job': { title: '职位' },
  '/recruit/project': { title: '项目' },
  '/recruit/candidate': { title: '应聘者' },
  '/recruit/interview': { title: '面试' },
  '/recruit/schedule': { title: '预约面试' },
  '/recruit/headhunter': { title: '猎头推荐' },
  '/recruit/rpo': { title: 'RPO推荐' },
  '/recruit/talent-pool': { title: '人才库' },
  '/recruit/analytics': { title: '数据分析' },
  '/recruit/reports': { title: '报表' },
  '/recruit/settings': { title: '设置' },
  '/recruit/export-pro': { title: '导出PRO信息' },
  '/recruit/export-headhunter': { title: '导出猎头推荐信息' },
  // 校招管理系统
  '/campus/home': { title: '首页' },
  '/campus/dashboard': { title: '数据看板' },
  '/campus/job': { title: '职位' },
  '/campus/candidate': { title: '应聘者管理' },
  '/campus/interview': { title: '面试管理' },
  '/campus/settings': { title: '设置' },
  // 面试运营系统
  '/ivo/mgmt': { title: '面试管理' },
  '/ivo/standard': { title: '面试标准' },
  '/ivo/standards': { title: '面试标准' },
  '/ivo/empower': { title: '面试官赋能' },
  // 审批中心
  '/approval-center/monitor': { title: '流程监控' },
  '/approval-admin/flow': { title: '流程管理' },
  '/approval-admin/delegate': { title: '管理员委托' },
  // 文化激励
  '/culture/blessing': { title: '祝福管理' },
  '/culture/blessings': { title: '祝福管理' },
  '/culture/medal': { title: '企业勋章管理' },
  '/culture/medals': { title: '企业勋章管理' },
  '/culture/tag': { title: '企业标签管理' },
  '/culture/tags': { title: '企业标签管理' },
  '/culture/reward': { title: '打赏管理' },
  '/culture/rewards': { title: '打赏管理' },
  '/culture': { title: '文化激励' },
  '/culture/stats': { title: '文化激励统计' },
  // 动态管理
  '/feed/channel': { title: '频道管理' },
  '/feed/content': { title: '内容管理' },
  '/feed/settings': { title: '动态设置' },
  // 服务中心
  '/service/cert': { title: '开具证明' },
  '/service/settings': { title: '设置' },
  // 推荐运营中心
  '/referral/mgmt': { title: '推荐运营中心' },
  '/referral/workbench': { title: '工作台' },
  '/referral/bonus': { title: '奖金管理' },
  '/referral/points': { title: '积分管理' },
  '/referral/records': { title: '推荐记录' },
  '/referral/rules': { title: '推荐规则配置' },
  '/referral/settings': { title: '设置' },
  // 校园大使管理
  '/ambassador/mgmt': { title: '校园大使管理' },
  '/ambassador/workbench': { title: '校园大使工作台' },
  '/ambassador/members': { title: '人员管理' },
  '/ambassador/referral': { title: '推荐管理' },
  '/ambassador/bonus': { title: '奖金管理' },
  '/ambassador/points': { title: '积分管理' },
  '/ambassador/rules': { title: '奖励规则管理' },
  '/ambassador/settings': { title: '设置' },
  // 外部推荐管理
  '/ext-ref/members': { title: '人员管理' },
  '/ext-ref/referral': { title: '推荐管理' },
  '/ext-ref/bonus': { title: '奖金管理' },
  '/ext-ref/points': { title: '积分管理' },
  '/ext-ref/rules': { title: '奖励规则' },
  '/ext-ref/settings': { title: '设置' },
  // 学习管理
  '/learning/mgmt': { title: '学习管理' },
  '/learning/workbench': { title: '工作台' },
  '/learning/resource': { title: '资源管理' },
  '/learning/plan': { title: '培训计划' },
  '/learning/impl': { title: '培训实施' },
  '/learning/exam': { title: '考试管理' },
  '/learning/teacher': { title: '师资管理' },
  '/learning/reports': { title: '数据报表' },
  '/learning/dashboard': { title: '数据看板' },
  '/learning/ops': { title: '运营中心' },
  '/learning/settings': { title: '设置' },
  // AI陪练
  '/ai-coach/settings': { title: 'AI陪练设置' },
  // Mr. Sen管理
  '/mrsen/settings': { title: 'Mr. Sen设置' },
  // 员工调查
  '/survey/list': { title: '调查列表' },
  '/survey/templates': { title: '问卷模板' },
  '/survey/settings': { title: '设置' },
  // 北森问卷
  '/questionnaire/mgmt': { title: '问卷管理' },
  // 问卷调查
  '/survey2/form': { title: '问卷' },
  '/survey2/template': { title: '问卷模板' },
  '/survey2/category': { title: '问卷分类' },
  // Ocean
  '/ocean/my-themes': { title: '我的主题' },
  '/ocean/system-themes': { title: '系统主题' },
  '/ocean/settings': { title: '我的设置' },
  // 开放应用连接
  '/open/mapping': { title: '人员关系映射表' },
  '/open/account': { title: '开放应用帐号' },
  '/open/log': { title: '操作日志' },
  // 开放应用链接
  '/open-link/domain': { title: '接口域名映射' },
  '/open-link/api': { title: '接口管理' },
  // 北森iTalent
  '/italent/settings': { title: '应用设置' },
  // 操作日志
  '/log/data': { title: '数据变更日志' },
  '/log/checkin': { title: '签到日志' },
  // 数据归档
  '/archive/query': { title: '归档查询' },
  // 企业设置
  '/admin': { title: '管理后台首页' },
  '/admin/users': { title: '用户管理' },
  '/admin/permissions': { title: '权限管理' },
  '/admin/org': { title: '组织架构' },
  '/admin/import': { title: '数据导入' },
  '/admin/security': { title: '企业安全' },
  '/admin/audit': { title: '日志审计' },
  '/admin/license': { title: '许可管理' },
  '/admin/flow-new': { title: '流程矩阵（新）' },
  '/admin/flow': { title: '流程矩阵' },
  '/admin/locale': { title: '语言与时区' },
  '/admin/settings': { title: '设置' },
  '/settings': { title: '系统设置' },
};

// Title fallback for dynamic paths not in pageMap
const modulePrefixes: Record<string, string> = {};

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentPath, setCurrentPath] = useState(() => window.location.pathname || '/');
  const [username, setUsername] = useState('');

  // Sync browser back/forward with state
  useEffect(() => {
    const onPop = () => setCurrentPath(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Check for existing token on mount; proactively clear expired JWTs
  useEffect(() => {
    checkAndClearExpiredToken();
    const token = localStorage.getItem('italent_token') || sessionStorage.getItem('italent_token');
    const user = localStorage.getItem('italent_user') || sessionStorage.getItem('italent_user');
    if (token && user) {
      try {
        const parsed = JSON.parse(user);
        setUsername(parsed.username || parsed.name || user);
      } catch {
        setUsername(user);
      }
      setIsLoggedIn(true);
    }
  }, []);

  const handleLogin = useCallback((user: string) => {
    setUsername(user);
    setIsLoggedIn(true);
    setCurrentPath('/');
  }, []);

  const handleNavigate = useCallback((path: string) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
  }, []);

  useEffect(() => {
    let title = '首页';
    if (pageMap[currentPath]?.title) {
      title = pageMap[currentPath]?.title;
    } else if (currentPath.startsWith('/org/employees/') || currentPath.startsWith('/org/employee/')) {
      title = '人员详情';
    } else {
      for (const [prefix, moduleName] of Object.entries(modulePrefixes)) {
        if (currentPath.startsWith(prefix)) { title = moduleName; break; }
      }
    }
    document.title = isLoggedIn ? title : 'iTalent 一体化人才管理云平台';
  }, [currentPath, isLoggedIn]);

  if (!isLoggedIn) {
    const staleSession = sessionStorage.getItem('italent_session_expired') === '1';
    if (staleSession) sessionStorage.removeItem('italent_session_expired');
    return <LoginPage onLogin={handleLogin} sessionExpired={staleSession} />;
  }

  const renderContent = () => {
    // Exact-match routes first
    if (currentPath === '/') return <HomePage onNavigate={handleNavigate} username={username} />;
    if (currentPath === '/dynamic') return <DynamicPage />;
    if (currentPath === '/schedule') return <CalendarPage />;
    if (currentPath === '/my-recruitment') return <MyRecruitmentPage />;
    if (currentPath === '/salary') return <SalaryPage />;
    if (currentPath === '/profile') return <ProfilePage />;
    if (currentPath === '/sign') return <SignPage />;
    if (currentPath === '/integration') return <IntegrationPage />;
    if (currentPath === '/italent/settings') return <SettingsPage />;

    // Sub-path groups with dedicated pages
    if (currentPath.startsWith('/approval-center/') || currentPath.startsWith('/approval-admin/')) return <ApprovalCenterModulePage currentPath={currentPath} onNavigate={handleNavigate} />;
    if (currentPath.startsWith('/approval')) return <ApprovalPage currentPath={currentPath} onNavigate={handleNavigate} />;
    if (currentPath === '/attendance/leave-apply') return <AttmanLeaveApplyPage onNavigate={handleNavigate} />;
    if (currentPath.startsWith('/attendance')) return <AttendancePage currentPath={currentPath} onNavigate={handleNavigate} />;
    if (currentPath === '/self-service/profile') { window.history.replaceState({}, '', '/profile'); return <ProfilePage />; }
    if (currentPath === '/self-service/feed') { window.history.replaceState({}, '', '/dynamic'); return <DynamicPage />; }
    if (currentPath.startsWith('/self-service')) return <SelfServicePage />;
    if (currentPath.startsWith('/recruitment')) return <RecruitmentPage currentPath={currentPath} onNavigate={handleNavigate} />;
    if (currentPath.startsWith('/common')) return <CommonPage currentPath={currentPath} onNavigate={handleNavigate} />;
    if (currentPath.startsWith('/culture')) return <CulturePage onNavigate={handleNavigate} />;
    if (currentPath.startsWith('/admin')) return <AdminPage currentPath={currentPath} onNavigate={handleNavigate} />;
    if (currentPath.startsWith('/reports')) return <ReportsPage currentPath={currentPath} onNavigate={handleNavigate} />;
    if (currentPath.startsWith('/open/')) return <OpenAppPage currentPath={currentPath} onNavigate={handleNavigate} />;
    if (currentPath.startsWith('/log/')) return <LogPage />;

    // Redirect /org to /org/org-chart (default org view)
    if (currentPath === '/org') {
      window.history.replaceState({}, '', '/org/org-chart');
      return <OrgChartPage onNavigate={handleNavigate} />;
    }

    // Priority modules — dedicated pages with API data
    if (currentPath.startsWith('/org/employee/')) {
      const rest = currentPath.replace('/org/employee/', '');
      const parts = rest.split('/');
      let id = parts[0];
      let tab: DetailTab | undefined;
      if (id === 'detail' && parts[1]) {
        id = parts[1];
        tab = (parts[2] as DetailTab) || undefined;
      } else {
        tab = (parts[1] as DetailTab) || undefined;
      }
      if (id && /^\d+$/.test(id)) return <EmployeeDetailPage employeeId={id} initialTab={tab} onNavigate={handleNavigate} />;
    }
    if (currentPath.startsWith('/org/employee')) return <OrgEmployeePage currentPath={currentPath} onNavigate={handleNavigate} />;
    if (currentPath.startsWith('/org/org-mgmt') || currentPath.startsWith('/org/org-management') || currentPath === '/org/management') return <OrgManagementPage onNavigate={handleNavigate} />;
    if (currentPath.startsWith('/org/onboarding')) return <OnboardingPage onNavigate={handleNavigate} />;
    if (currentPath.startsWith('/org/employment')) return <EmploymentPage onNavigate={handleNavigate} />;
    if (currentPath.startsWith('/org/position')) return <PositionPage onNavigate={handleNavigate} />;
    if (currentPath.startsWith('/org/contract')) return <ContractPage onNavigate={handleNavigate} />;
    if (currentPath.startsWith('/org/subset')) return <SubsetPage onNavigate={handleNavigate} />;
    if (currentPath.startsWith('/org/job-system')) return <JobSystemPage onNavigate={handleNavigate} />;
    if (currentPath.startsWith('/org/org-chart') || currentPath === '/org/chart') return <OrgChartPage onNavigate={handleNavigate} />;
    if (currentPath.startsWith('/org/headcount')) return <HeadcountPage onNavigate={handleNavigate} />;
    if (currentPath.startsWith('/org/responsibility-transfer') || currentPath.startsWith('/org/transfer')) return <TransferPage onNavigate={handleNavigate} />;
    if (currentPath.startsWith('/org/analytics')) return <OrgAnalyticsPage onNavigate={handleNavigate} />;
    if (currentPath.startsWith('/org/settings')) return <OrgSettingsPage onNavigate={handleNavigate} />;
    if (currentPath.startsWith('/attman/employee')) return <AttmanEmployeeActivePage onNavigate={handleNavigate} />;
    if (currentPath === '/attman/leave/balance') return <AttmanLeaveBalancePage onNavigate={handleNavigate} />;
    if (currentPath === '/attman/leave/comp-detail') return <AttmanCompLeaveDetailPage onNavigate={handleNavigate} />;
    if (currentPath === '/attman/leave/comp-mgmt') return <AttmanCompLeaveMgmtPage onNavigate={handleNavigate} />;
    if (currentPath === '/attman/leave/comp-settlement') return <AttmanCompSettlementPage onNavigate={handleNavigate} />;
    if (currentPath.startsWith('/attman/leave')) return <LeaveMgrPage onNavigate={handleNavigate} />;
    if (currentPath === '/attman/schedule/group') return <AttmanScheduleGroupPage onNavigate={handleNavigate} />;
    if (currentPath === '/attman/schedule/swap') return <AttmanScheduleSwapPage onNavigate={handleNavigate} />;
    if (currentPath.startsWith('/attman/schedule')) return <AttmanSchedulePage onNavigate={handleNavigate} />;
    if (currentPath.startsWith('/attman/profile')) return <AttmanProfilePage currentPath={currentPath} onNavigate={handleNavigate} />;
    if (currentPath === '/attman') {
      window.history.replaceState({}, '', '/attman/mgmt');
      return <AttmanPage currentPath="/attman/mgmt" onNavigate={handleNavigate} />;
    }
    if (currentPath === '/attman/analytics/dashboard') return <AttmanDashboardPage onNavigate={handleNavigate} />;
    if (currentPath === '/attman/analytics/attendance-stats') return <AttmanAttendanceStatsPage onNavigate={handleNavigate} />;
    if (currentPath === '/attman/analytics/leave-stats') return <AttmanLeaveStatsPage onNavigate={handleNavigate} />;
    if (currentPath === '/attman/analytics/monthly-detail') return <AttmanMonthlyDetailPage onNavigate={handleNavigate} />;
    if (currentPath === '/attman/analytics/report-designer') return <AttmanReportDesignerPage onNavigate={handleNavigate} />;
    if (currentPath.startsWith('/attman/analytics')) return <AttmanAnalyticsPage onNavigate={handleNavigate} />;
    if (currentPath.startsWith('/attman/clock')) return <PunchDataPage onNavigate={handleNavigate} />;
    if (currentPath === '/attman/mgmt/records') return <AttmanMgmtRecordsPage onNavigate={handleNavigate} />;
    if (currentPath === '/attman/mgmt/work-hours') return <AttmanWorkHourPage onNavigate={handleNavigate} />;
    if (currentPath === '/attman/mgmt/out') return <AttmanOutgoingPage onNavigate={handleNavigate} />;
    if (currentPath === '/attman/mgmt/daily') return <AttmanAttendanceDailyPage onNavigate={handleNavigate} />;
    if (currentPath === '/attman/mgmt/monthly') return <AttmanAttendanceMonthlyPage onNavigate={handleNavigate} />;
    if (currentPath === '/attman/mgmt/regional-daily') return <AttmanRegionalDailyPage onNavigate={handleNavigate} />;
    if (currentPath === '/attman/mgmt/meal-subsidy') return <AttmanMealSubsidyPage onNavigate={handleNavigate} />;
    if (currentPath === '/attman/apply/vacation') return <AttmanLeaveApplyPage onNavigate={handleNavigate} />;
    if (currentPath === '/attman/apply/overtime') return <AttmanOvertimePage onNavigate={handleNavigate} />;
    if (currentPath === '/attman/apply/business-trip') return <AttmanBusinessTripPage onNavigate={handleNavigate} />;
    if (currentPath === '/attman/apply/outing') return <AttmanOutingPage onNavigate={handleNavigate} />;
    if (currentPath === '/attman/apply/support') return <AttmanSupportPage onNavigate={handleNavigate} />;
    if (currentPath === '/attman/apply/home-office') return <AttmanHomeOfficePage onNavigate={handleNavigate} />;
    if (currentPath === '/attman/settings') return <AttmanSettingsPage onNavigate={handleNavigate} />;
    if (currentPath.startsWith('/attman/')) return <AttmanPage currentPath={currentPath} onNavigate={handleNavigate} />;

    // Recruitment module — dedicated page with API data
    if (currentPath.startsWith('/recruit/')) return <RecruitModulePage currentPath={currentPath} onNavigate={handleNavigate} />;

    // Campus recruitment module
    if (currentPath.startsWith('/campus/')) return <CampusModulePage currentPath={currentPath} onNavigate={handleNavigate} />;

    // Feed/Dynamic management module
    if (currentPath.startsWith('/feed/')) return <FeedModulePage currentPath={currentPath} onNavigate={handleNavigate} />;

    // Service Center module
    if (currentPath.startsWith('/service/')) return <ServiceModulePage currentPath={currentPath} onNavigate={handleNavigate} />;

    // Learning Management module
    if (currentPath.startsWith('/learning/')) return <LearningModulePage currentPath={currentPath} onNavigate={handleNavigate} />;

    // Payroll module
    if (currentPath.startsWith('/payroll/')) return <PayrollModulePage currentPath={currentPath} onNavigate={handleNavigate} />;

    // Budget module
    if (currentPath.startsWith('/budget/')) return <BudgetModulePage onNavigate={handleNavigate} />;

    // Knowledge Base module
    if (currentPath.startsWith('/kb/')) return <KBModulePage currentPath={currentPath} onNavigate={handleNavigate} />;

    // Interview Operations (IVO) module
    if (currentPath.startsWith('/ivo/')) return <IVOModulePage currentPath={currentPath} onNavigate={handleNavigate} />;

    // Cadre Management module
    if (currentPath.startsWith('/cadre/')) return <CadreModulePage onNavigate={handleNavigate} />;

    // Referral Operations Center module
    if (currentPath.startsWith('/referral/')) return <ReferralModulePage currentPath={currentPath} onNavigate={handleNavigate} />;

    // Campus Ambassador module
    if (currentPath.startsWith('/ambassador/')) return <AmbassadorModulePage currentPath={currentPath} onNavigate={handleNavigate} />;

    // External Referral module
    if (currentPath.startsWith('/ext-ref/')) return <ExtRefModulePage currentPath={currentPath} onNavigate={handleNavigate} />;

    // Approval Center + Admin module

    // AI Coach module
    if (currentPath.startsWith('/ai-coach/')) return <AICoachModulePage currentPath={currentPath} onNavigate={handleNavigate} />;

    // Mr. Sen module
    if (currentPath.startsWith('/mrsen/')) return <MrSenModulePage currentPath={currentPath} onNavigate={handleNavigate} />;

    // Survey module
    if (currentPath.startsWith('/survey/')) return <SurveyModulePage currentPath={currentPath} onNavigate={handleNavigate} />;

    // Questionnaire module
    if (currentPath.startsWith('/questionnaire/')) return <QuestionnaireModulePage currentPath={currentPath} onNavigate={handleNavigate} />;

    // Survey 2.0 module
    if (currentPath.startsWith('/survey2/')) return <Survey2ModulePage currentPath={currentPath} onNavigate={handleNavigate} />;

    // Ocean module
    if (currentPath.startsWith('/ocean/')) return <OceanModulePage currentPath={currentPath} onNavigate={handleNavigate} />;

    // Open Link module
    if (currentPath.startsWith('/open-link/')) return <OpenLinkModulePage currentPath={currentPath} onNavigate={handleNavigate} />;

    // Archive module
    if (currentPath.startsWith('/archive/')) return <ArchiveModulePage currentPath={currentPath} onNavigate={handleNavigate} />;

    // Catch-all /settings route
    if (currentPath.startsWith('/settings')) return <SettingsPage />;

    // Dead-link redirects from HomePage
    if (currentPath === '/announcements') return <FeedModulePage currentPath="/feed/channel" onNavigate={handleNavigate} />;
    if (currentPath.startsWith('/reward/')) return <CulturePage onNavigate={handleNavigate} />;

    // Styled 404 page
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', padding: 40 }}>
        <div style={{ fontSize: 80, fontWeight: 700, color: '#c9cdd4', lineHeight: 1, marginBottom: 16, fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif' }}>404</div>
        <h2 style={{ fontSize: 20, fontWeight: 600, color: '#1d2129', margin: '0 0 8px' }}>页面未找到</h2>
        <p style={{ fontSize: 14, color: '#86909c', margin: '0 0 32px', textAlign: 'center', maxWidth: 400 }}>
          你访问的页面不存在或已被移除，请检查链接是否正确
        </p>
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={() => handleNavigate('/')} style={{
            padding: '10px 28px', background: '#3370ff', color: '#fff',
            border: 'none', borderRadius: 6, fontSize: 14, cursor: 'pointer', fontWeight: 500
          }}>返回首页</button>
          <button onClick={() => window.history.back()} style={{
            padding: '10px 28px', background: '#fff', color: '#4e5969',
            border: '1px solid #e5e6eb', borderRadius: 6, fontSize: 14, cursor: 'pointer'
          }}>返回上页</button>
        </div>
        <div style={{ marginTop: 32, padding: '16px 24px', background: '#fff', borderRadius: 8, border: '1px solid #e5e6eb' }}>
          <p style={{ fontSize: 13, color: '#86909c', margin: '0 0 12px', textAlign: 'center' }}>你可能想前往：</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
            {[
              { label: '我的审批', path: '/approval' },
              { label: '我的考勤', path: '/attendance' },
              { label: '我的档案', path: '/profile' },
              { label: '自助申请', path: '/self-service' },
            ].map(link => (
              <span key={link.path} onClick={() => handleNavigate(link.path)} style={{
                display: 'inline-flex', alignItems: 'center', padding: '6px 14px',
                background: '#f5f6f7', borderRadius: 16, fontSize: 12,
                color: '#3370ff', cursor: 'pointer', border: '1px solid transparent',
              }} onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = '#3370ff'; }}
                 onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'transparent'; }}>
                {link.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <MainLayout currentPath={currentPath} onNavigate={handleNavigate} username={username} pageTitle={pageMap[currentPath]?.title}>
      <ErrorBoundary>
        {renderContent()}
      </ErrorBoundary>
    </MainLayout>
  );
}
