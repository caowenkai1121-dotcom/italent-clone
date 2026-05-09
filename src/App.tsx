import { useState, useCallback } from 'react';
import LoginPage from './components/Login/LoginPage';
import MainLayout from './components/Layout/MainLayout';
import HomePage from './components/Home/HomePage';
import DynamicPage from './components/Dynamic/DynamicPage';
import SchedulePage from './components/Schedule/SchedulePage';
import ApprovalPage from './components/Approval/ApprovalPage';
import SalaryPage from './components/Salary/SalaryPage';
import ProfilePage from './components/Profile/ProfilePage';
import AttendancePage from './components/Attendance/AttendancePage';
import SelfServicePage from './pages/SelfServicePage';
import RecruitmentPage from './pages/RecruitmentPage';
import SignPage from './pages/SignPage';
import CommonPage from './pages/CommonPage';
import CulturePage from './pages/CulturePage';
import AdminPage from './pages/AdminPage';
import IntegrationPage from './pages/IntegrationPage';
import ReportsPage from './pages/ReportsPage';
import OpenAppPage from './pages/OpenAppPage';
import LogPage from './pages/LogPage';
import SettingsPage from './pages/SettingsPage';
import PlaceholderPage from './pages/PlaceholderPage';
import './styles/global.css';

const pageMap: Record<string, { title: string; icon: string }> = {
  '/dynamic': { title: '动态', icon: '📢' },
  '/schedule': { title: '日程', icon: '📅' },
  '/salary': { title: '我的工资', icon: '💰' },
  '/approval': { title: '我的审批', icon: '✅' },
  '/approval/todo': { title: '我的待办', icon: '✅' },
  '/approval/apply': { title: '我的申请', icon: '📋' },
  '/approval/delegate': { title: '我的委托', icon: '👤' },
  '/approval/common': { title: '常用审批意见', icon: '💬' },
  '/profile': { title: '我的档案', icon: '📁' },
  '/attendance': { title: '我的假勤', icon: '🕐' },
  '/attendance/monthly': { title: '我的月报', icon: '📊' },
  '/attendance/work': { title: '我的出勤', icon: '✅' },
  '/attendance/vacation': { title: '我的休假', icon: '🏖' },
  '/attendance/overtime': { title: '我的加班', icon: '⏰' },
  '/attendance/travel': { title: '我的出差', icon: '✈️' },
  '/attendance/out': { title: '我的公出', icon: '🚶' },
  '/self-service': { title: '自助申请', icon: '📝' },
  '/self-service/hr': { title: '人事申请', icon: '📝' },
  '/recruitment': { title: '我的招聘', icon: '💼' },
  '/recruitment/demand': { title: '我提报的需求', icon: '📋' },
  '/recruitment/resume': { title: '筛选简历', icon: '📄' },
  '/recruitment/interview': { title: '我的面试', icon: '💬' },
  '/sign': { title: '我的签署', icon: '✍️' },
  '/common': { title: '常用功能', icon: '⭐' },
  '/common/transfer': { title: '我要调动', icon: '🔄' },
  '/common/vacation': { title: '我要休假', icon: '🏖' },
  '/common/travel': { title: '我要出差', icon: '✈️' },
  '/common/out': { title: '我要公出', icon: '🚶' },
  '/integration': { title: '我的融入计划', icon: '🎯' },
  '/reports': { title: '报表', icon: '📊' },
  '/reports/subscription': { title: '订阅管理', icon: '📬' },
  '/culture/blessing': { title: '祝福管理', icon: '🎉' },
  '/culture/medal': { title: '企业勋章管理', icon: '🏅' },
  '/culture/tag': { title: '企业标签管理', icon: '🏷' },
  '/culture/reward': { title: '打赏管理', icon: '💝' },
  '/open/mapping': { title: '人员关系映射表', icon: '🔗' },
  '/open/account': { title: '开放应用帐号', icon: '🔑' },
  '/open/log': { title: '操作日志', icon: '📋' },
  '/italent/settings': { title: '应用设置', icon: '⚙️' },
  '/log/data': { title: '数据变更日志', icon: '📋' },
  '/log/checkin': { title: '签到日志', icon: '📍' },
  '/admin': { title: '管理后台首页', icon: '🏢' },
  '/admin/users': { title: '用户管理', icon: '👥' },
  '/admin/permissions': { title: '权限管理', icon: '🔐' },
  '/admin/org': { title: '组织架构', icon: '🏛' },
  '/admin/import': { title: '数据导入', icon: '📥' },
  '/admin/security': { title: '企业安全', icon: '🛡' },
  '/admin/audit': { title: '日志审计', icon: '📋' },
  '/admin/license': { title: '许可管理', icon: '📜' },
  '/admin/flow-new': { title: '流程矩阵（新）', icon: '📊' },
  '/admin/flow': { title: '流程矩阵', icon: '📊' },
  '/admin/locale': { title: '语言与时区', icon: '🌐' },
  '/admin/settings': { title: '设置', icon: '⚙️' },
};

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentPath, setCurrentPath] = useState('/');
  const [username, setUsername] = useState('');

  const handleLogin = useCallback((user: string) => {
    setUsername(user);
    setIsLoggedIn(true);
    setCurrentPath('/');
  }, []);

  const handleNavigate = useCallback((path: string) => {
    setCurrentPath(path);
  }, []);

  if (!isLoggedIn) {
    return <LoginPage onLogin={handleLogin} />;
  }

  const renderContent = () => {
    switch (currentPath) {
      case '/':
        return <HomePage onNavigate={handleNavigate} username={username} />;
      case '/dynamic':
        return <DynamicPage />;
      case '/schedule':
        return <SchedulePage />;
      case '/salary':
        return <SalaryPage />;
      case '/approval':
      case '/approval/todo':
      case '/approval/apply':
      case '/approval/delegate':
      case '/approval/common':
        return <ApprovalPage currentPath={currentPath} onNavigate={handleNavigate} />;
      case '/profile':
        return <ProfilePage />;
      case '/attendance':
      case '/attendance/monthly':
      case '/attendance/work':
      case '/attendance/vacation':
      case '/attendance/overtime':
      case '/attendance/travel':
      case '/attendance/out':
        return <AttendancePage currentPath={currentPath} onNavigate={handleNavigate} />;
      case '/self-service':
      case '/self-service/hr':
        return <SelfServicePage />;
      case '/recruitment':
      case '/recruitment/demand':
      case '/recruitment/resume':
      case '/recruitment/interview':
        return <RecruitmentPage currentPath={currentPath} onNavigate={handleNavigate} />;
      case '/sign':
        return <SignPage />;
      case '/common':
      case '/common/transfer':
      case '/common/vacation':
      case '/common/travel':
      case '/common/out':
        return <CommonPage currentPath={currentPath} onNavigate={handleNavigate} />;
      case '/culture/blessing':
      case '/culture/medal':
      case '/culture/tag':
      case '/culture/reward':
        return <CulturePage currentPath={currentPath} onNavigate={handleNavigate} />;
      case '/admin':
      case '/admin/users':
      case '/admin/permissions':
      case '/admin/org':
      case '/admin/import':
      case '/admin/security':
      case '/admin/audit':
      case '/admin/license':
      case '/admin/flow-new':
      case '/admin/flow':
      case '/admin/locale':
      case '/admin/settings':
        return <AdminPage currentPath={currentPath} onNavigate={handleNavigate} />;
      case '/integration':
        return <IntegrationPage />;
      case '/reports':
      case '/reports/subscription':
        return <ReportsPage currentPath={currentPath} onNavigate={handleNavigate} />;
      case '/open/mapping':
      case '/open/account':
      case '/open/log':
        return <OpenAppPage currentPath={currentPath} onNavigate={handleNavigate} />;
      case '/log/data':
      case '/log/checkin':
        return <LogPage />;
      case '/italent/settings':
        return <SettingsPage />;
      default: {
        const page = pageMap[currentPath];
        if (page) {
          return <PlaceholderPage title={page.title} icon={page.icon} onNavigate={handleNavigate} />;
        }
        return <PlaceholderPage title="页面未找到" icon="🔍" onNavigate={handleNavigate} />;
      }
    }
  };

  return (
    <MainLayout currentPath={currentPath} onNavigate={handleNavigate} username={username}>
      {renderContent()}
    </MainLayout>
  );
}
