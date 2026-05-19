import React from 'react';

const PlaceholderAttPage: React.FC<{title: string}> = ({title}) => (
  <div className="page-container"><div className="page-header"><h2>{title}</h2></div><p>Loading...</p></div>
);

export default PlaceholderAttPage;

// Real page exports — import from actual implementations
export { default as AttmanEmployeeActivePage } from '../AttmanEmployeeActivePage';
export { default as AttmanScheduleGroupPage } from '../AttmanScheduleGroupPage';
export { default as AttmanScheduleSwapPage } from '../AttmanScheduleSwapPage';
export { default as AttmanMgmtRecordsPage } from '../AttmanMgmtRecordsPage';
export { default as AttmanWorkHourPage } from '../AttmanWorkHourPage';
export { default as AttmanOutgoingPage } from '../AttmanOutgoingPage';
export { default as AttmanAttendanceDailyPage } from '../AttmanAttendanceDailyPage';
export { default as AttmanAttendanceMonthlyPage } from '../AttmanAttendanceMonthlyPage';
export { default as AttmanRegionalDailyPage } from '../AttmanRegionalDailyPage';
export { default as AttmanMealSubsidyPage } from '../AttmanMealSubsidyPage';
export { default as AttmanLeaveApplyPage } from '../AttmanLeaveApplyPage';
export { default as AttmanOvertimePage } from '../AttmanOvertimePage';
export { default as AttmanBusinessTripPage } from '../AttmanBusinessTripPage';
export { default as AttmanOutingPage } from '../AttmanOutingPage';
export { default as AttmanSupportPage } from '../AttmanSupportPage';
export { default as AttmanHomeOfficePage } from '../AttmanHomeOfficePage';
export { default as AttmanLeaveBalancePage } from '../AttmanLeaveBalancePage';
export { default as AttmanCompLeaveDetailPage } from '../AttmanCompLeaveDetailPage';
export { default as AttmanDashboardPage } from '../AttmanDashboardPage';
export { default as AttmanAttendanceStatsPage } from '../AttmanAttendanceStatsPage';
export { default as AttmanLeaveStatsPage } from '../AttmanLeaveStatsPage';
export { default as AttmanMonthlyDetailPage } from '../AttmanMonthlyDetailPage';
export { default as AttmanReportDesignerPage } from '../AttmanReportDesignerPage';
export { default as AttmanSettingsPage } from '../AttmanSettingsPage';

export { default as AttmanCompLeaveMgmtPage } from '../AttmanCompLeaveMgmtPage';
export { default as AttmanCompSettlementPage } from '../AttmanCompSettlementPage';
