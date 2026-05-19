import { Router } from 'express';
import db from '../db.js';
import { validate } from '../middleware/validate.js';

const router = Router();

// ========== DATABASE INIT ==========
function initAllTables() {
  // Apps / Quick Apps
  db.exec(`CREATE TABLE IF NOT EXISTS quick_apps (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, color TEXT DEFAULT '#3370ff',
    icon TEXT DEFAULT '', url TEXT DEFAULT '', category TEXT DEFAULT 'my', sortOrder INTEGER DEFAULT 0,
    createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Notifications
  db.exec(`CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, content TEXT DEFAULT '',
    type TEXT DEFAULT 'system', "read" INTEGER DEFAULT 0, employeeId INTEGER,
    createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Announcements
  db.exec(`CREATE TABLE IF NOT EXISTS announcements (
    id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, content TEXT DEFAULT '',
    category TEXT DEFAULT '系统', publisher TEXT DEFAULT '', publishDate TEXT,
    createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Feed / Dynamic posts
  db.exec(`CREATE TABLE IF NOT EXISTS feed_posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT, author TEXT NOT NULL, dept TEXT DEFAULT '',
    avatar TEXT DEFAULT '', content TEXT NOT NULL, timeStr TEXT DEFAULT '',
    likes INTEGER DEFAULT 0, comments INTEGER DEFAULT 0, shares INTEGER DEFAULT 0, type TEXT DEFAULT 'post',
    createdAt TEXT DEFAULT (datetime('now'))
  )`);
  try { db.exec('ALTER TABLE feed_posts ADD COLUMN shares INTEGER DEFAULT 0'); } catch { /* column exists */ }

  // Approval items
  db.exec(`CREATE TABLE IF NOT EXISTS approval_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, type TEXT DEFAULT '请假',
    status TEXT DEFAULT '待处理', applicant TEXT DEFAULT '', dept TEXT DEFAULT '',
    time TEXT DEFAULT '', urgency TEXT DEFAULT '普通', employeeId INTEGER,
    createdAt TEXT DEFAULT (datetime('now'))
  )`);
  db.exec(`CREATE TABLE IF NOT EXISTS approval_delegates (
    id INTEGER PRIMARY KEY AUTOINCREMENT, delegator TEXT NOT NULL, delegate TEXT NOT NULL,
    types TEXT DEFAULT '', startDate TEXT, endDate TEXT, status TEXT DEFAULT '生效中',
    employeeId INTEGER, createdAt TEXT DEFAULT (datetime('now'))
  )`);
  db.exec(`CREATE TABLE IF NOT EXISTS approval_opinions (
    id INTEGER PRIMARY KEY AUTOINCREMENT, text TEXT NOT NULL, category TEXT DEFAULT '常用',
    usedCount INTEGER DEFAULT 0, createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Culture
  db.exec(`CREATE TABLE IF NOT EXISTS enterprise_medals (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, level TEXT DEFAULT '铜',
    employeeCount INTEGER DEFAULT 0, description TEXT DEFAULT '', icon TEXT DEFAULT '',
    createdAt TEXT DEFAULT (datetime('now'))
  )`);
  db.exec(`CREATE TABLE IF NOT EXISTS blessing_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT, employeeId INTEGER, employeeName TEXT NOT NULL,
    event TEXT DEFAULT '', type TEXT DEFAULT 'birthday', message TEXT DEFAULT '',
    eventDate TEXT, createdAt TEXT DEFAULT (datetime('now'))
  )`);
  db.exec(`CREATE TABLE IF NOT EXISTS enterprise_tags (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, color TEXT DEFAULT '#3370ff',
    userCount INTEGER DEFAULT 0, description TEXT DEFAULT '',
    createdAt TEXT DEFAULT (datetime('now'))
  )`);
  db.exec(`CREATE TABLE IF NOT EXISTS reward_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT, fromEmployeeId INTEGER, fromEmployeeName TEXT DEFAULT '',
    toEmployeeId INTEGER, toEmployeeName TEXT NOT NULL, amount REAL DEFAULT 0,
    reason TEXT DEFAULT '', rewardTime TEXT,
    createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Recruit
  db.exec(`CREATE TABLE IF NOT EXISTS recruit_demands (
    id INTEGER PRIMARY KEY AUTOINCREMENT, employeeId INTEGER, departmentName TEXT, positionName TEXT,
    count INTEGER DEFAULT 1, status TEXT DEFAULT '进行中', urgency TEXT DEFAULT '普通',
    deadline TEXT, createdAt TEXT DEFAULT (datetime('now')), realName TEXT
  )`);
  db.exec(`CREATE TABLE IF NOT EXISTS recruit_resumes (
    id INTEGER PRIMARY KEY AUTOINCREMENT, candidateName TEXT NOT NULL, gender TEXT DEFAULT '',
    education TEXT DEFAULT '', applyPosition TEXT DEFAULT '', status TEXT DEFAULT '待筛选',
    source TEXT DEFAULT '主动投递', createdAt TEXT DEFAULT (datetime('now'))
  )`);
  db.exec(`CREATE TABLE IF NOT EXISTS recruit_interviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT, candidateName TEXT NOT NULL, positionName TEXT DEFAULT '',
    interviewDate TEXT, interviewTime TEXT, interviewer TEXT DEFAULT '',
    status TEXT DEFAULT '待面试', feedback TEXT DEFAULT '', createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Operation logs
  db.exec(`CREATE TABLE IF NOT EXISTS operation_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT, employeeId INTEGER, category TEXT DEFAULT '',
    module TEXT DEFAULT '', action TEXT DEFAULT '', detail TEXT DEFAULT '',
    targetType TEXT DEFAULT '', targetId INTEGER, ip TEXT DEFAULT '',
    createdAt TEXT DEFAULT (datetime('now')), realName TEXT
  )`);

  // Integration tasks
  db.exec(`CREATE TABLE IF NOT EXISTS integration_tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT, employeeId INTEGER, taskName TEXT NOT NULL,
    description TEXT DEFAULT '', status TEXT DEFAULT '进行中', category TEXT DEFAULT '',
    dueDate TEXT, createdAt TEXT DEFAULT (datetime('now')), realName TEXT
  )`);

  // Report subscriptions
  db.exec(`CREATE TABLE IF NOT EXISTS report_subscriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT, reportName TEXT NOT NULL, frequency TEXT DEFAULT '每月',
    recipients TEXT DEFAULT '', format TEXT DEFAULT 'PDF', status TEXT DEFAULT '启用',
    nextRun TEXT, createdAt TEXT DEFAULT (datetime('now'))
  )`);
  db.exec(`CREATE TABLE IF NOT EXISTS report_catalog (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, description TEXT DEFAULT '',
    icon TEXT DEFAULT '', category TEXT DEFAULT '人事', createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // System roles
  db.exec(`CREATE TABLE IF NOT EXISTS system_roles (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, userCount INTEGER DEFAULT 0,
    description TEXT DEFAULT '', permissions TEXT DEFAULT '',
    createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Notification settings
  db.exec(`CREATE TABLE IF NOT EXISTS notification_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT, label TEXT NOT NULL, description TEXT DEFAULT '',
    emailEnabled INTEGER DEFAULT 1, smsEnabled INTEGER DEFAULT 0, appEnabled INTEGER DEFAULT 1,
    createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Open platform
  db.exec(`CREATE TABLE IF NOT EXISTS integration_apps (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, description TEXT DEFAULT '',
    icon TEXT DEFAULT '', status TEXT DEFAULT '已连接', createdAt TEXT DEFAULT (datetime('now'))
  )`);
  db.exec(`CREATE TABLE IF NOT EXISTS app_field_mappings (
    id INTEGER PRIMARY KEY AUTOINCREMENT, fieldName TEXT NOT NULL, targetField TEXT NOT NULL,
    systemName TEXT DEFAULT '', syncMode TEXT DEFAULT '手动',
    createdAt TEXT DEFAULT (datetime('now'))
  )`);
  db.exec(`CREATE TABLE IF NOT EXISTS app_sync_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT, action TEXT NOT NULL, detail TEXT DEFAULT '',
    status TEXT DEFAULT '成功', createdAt TEXT DEFAULT (datetime('now'))
  )`);
  db.exec(`CREATE TABLE IF NOT EXISTS open_accounts (
    id INTEGER PRIMARY KEY AUTOINCREMENT, platform TEXT NOT NULL, account TEXT NOT NULL,
    bindTime TEXT, status TEXT DEFAULT '已绑定', createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Approval flows
  db.exec(`CREATE TABLE IF NOT EXISTS approval_flows (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, nodes INTEGER DEFAULT 3,
    status TEXT DEFAULT '启用', updatedAt TEXT DEFAULT (datetime('now'))
  )`);

  // Salary records
  db.exec(`CREATE TABLE IF NOT EXISTS salary_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT, employeeId INTEGER NOT NULL, month TEXT NOT NULL,
    gross REAL DEFAULT 0, net REAL DEFAULT 0, base REAL DEFAULT 0, bonus REAL DEFAULT 0,
    allowance REAL DEFAULT 0, insurance REAL DEFAULT 0, tax REAL DEFAULT 0,
    createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Transfer records
  db.exec(`CREATE TABLE IF NOT EXISTS transfer_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT, employeeId INTEGER, employeeName TEXT,
    nickname TEXT, fromDept TEXT, toDept TEXT, fromPosition TEXT, toPosition TEXT,
    transferDate TEXT, type TEXT DEFAULT '平调', status TEXT DEFAULT '已生效',
    createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Headcount plans
  db.exec(`CREATE TABLE IF NOT EXISTS headcount_plans (
    id INTEGER PRIMARY KEY AUTOINCREMENT, orgName TEXT NOT NULL, approved INTEGER DEFAULT 0,
    filled INTEGER DEFAULT 0, vacant INTEGER DEFAULT 0, budgeted INTEGER DEFAULT 0,
    year INTEGER, status TEXT DEFAULT '已批准', createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Leave balances (extended)
  db.exec(`CREATE TABLE IF NOT EXISTS leave_balances (
    id INTEGER PRIMARY KEY AUTOINCREMENT, employeeId INTEGER NOT NULL,
    annualLeave REAL DEFAULT 0, personalLeave REAL DEFAULT 0, sickLeave REAL DEFAULT 0,
    compensatoryLeave REAL DEFAULT 0, year INTEGER, employeeName TEXT DEFAULT '', departmentName TEXT DEFAULT '',
    createdAt TEXT DEFAULT (datetime('now'))
  )`);
  try { db.exec('ALTER TABLE leave_balances ADD COLUMN employeeName TEXT DEFAULT \'\''); } catch {}
  try { db.exec('ALTER TABLE leave_balances ADD COLUMN departmentName TEXT DEFAULT \'\''); } catch {}

  // Overtime records
  db.exec(`CREATE TABLE IF NOT EXISTS overtime_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT, employeeId INTEGER NOT NULL,
    overtimeDate TEXT NOT NULL, startTime TEXT, endTime TEXT, hours REAL DEFAULT 0,
    overtimeType TEXT DEFAULT '工作日加班', reason TEXT DEFAULT '',
    status TEXT DEFAULT '待审批', applicantName TEXT DEFAULT '', departmentName TEXT DEFAULT '',
    createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Business trip records
  db.exec(`CREATE TABLE IF NOT EXISTS business_trips (
    id INTEGER PRIMARY KEY AUTOINCREMENT, employeeId INTEGER NOT NULL,
    destination TEXT NOT NULL, startDate TEXT NOT NULL, endDate TEXT NOT NULL,
    days REAL DEFAULT 1, purpose TEXT DEFAULT '',
    status TEXT DEFAULT '待审批', applicantName TEXT DEFAULT '', departmentName TEXT DEFAULT '',
    createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Work hour records
  db.exec(`CREATE TABLE IF NOT EXISTS work_hour_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT, employeeId INTEGER NOT NULL,
    date TEXT NOT NULL, expectedHours REAL DEFAULT 8,
    actualHours REAL DEFAULT 0, overtimeHours REAL DEFAULT 0,
    difference REAL DEFAULT 0, employeeName TEXT DEFAULT '', departmentName TEXT DEFAULT '',
    createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Attendance daily stats
  db.exec(`CREATE TABLE IF NOT EXISTS attendance_daily_stats (
    id INTEGER PRIMARY KEY AUTOINCREMENT, date TEXT NOT NULL UNIQUE,
    totalHeadcount INTEGER DEFAULT 0, presentCount INTEGER DEFAULT 0,
    lateCount INTEGER DEFAULT 0, earlyCount INTEGER DEFAULT 0,
    absentCount INTEGER DEFAULT 0, leaveCount INTEGER DEFAULT 0,
    attendanceRate REAL DEFAULT 0, overtimeTotal REAL DEFAULT 0,
    createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Attendance monthly stats
  db.exec(`CREATE TABLE IF NOT EXISTS attendance_monthly_stats (
    id INTEGER PRIMARY KEY AUTOINCREMENT, month TEXT NOT NULL UNIQUE,
    shouldAttend REAL DEFAULT 0, actualAttend REAL DEFAULT 0,
    lateCount INTEGER DEFAULT 0, earlyCount INTEGER DEFAULT 0,
    absentCount INTEGER DEFAULT 0, leaveCount INTEGER DEFAULT 0,
    totalEmployees INTEGER DEFAULT 0, attendanceRate REAL DEFAULT 0,
    createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Punch records table
  db.exec(`CREATE TABLE IF NOT EXISTS punch_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT, employeeId INTEGER NOT NULL,
    employeeName TEXT DEFAULT '', departmentName TEXT DEFAULT '',
    punchDate TEXT NOT NULL, timeIn TEXT, timeOut TEXT,
    status TEXT DEFAULT '正常', source TEXT DEFAULT '考勤机',
    location TEXT DEFAULT '', remark TEXT DEFAULT '',
    createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Shifts table
  db.exec(`CREATE TABLE IF NOT EXISTS shifts (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL,
    timeStart TEXT DEFAULT '09:00', timeEnd TEXT DEFAULT '18:00',
    breakStart TEXT DEFAULT '12:00', breakEnd TEXT DEFAULT '13:00',
    workHours REAL DEFAULT 8, type TEXT DEFAULT '固定班', description TEXT DEFAULT '',
    createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Attman settings
  db.exec(`CREATE TABLE IF NOT EXISTS attman_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, value TEXT DEFAULT '',
    description TEXT DEFAULT '', createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Leave policies
  db.exec(`CREATE TABLE IF NOT EXISTS leave_policies (
    id INTEGER PRIMARY KEY AUTOINCREMENT, leaveType TEXT NOT NULL, quota REAL DEFAULT 0,
    unit TEXT DEFAULT '天', description TEXT DEFAULT '', createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Approval chains
  db.exec(`CREATE TABLE IF NOT EXISTS approval_chains (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, approvers TEXT DEFAULT '',
    orderNum INTEGER DEFAULT 1, description TEXT DEFAULT '', createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Notification rules
  db.exec(`CREATE TABLE IF NOT EXISTS notification_rules (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, event TEXT DEFAULT '',
    channel TEXT DEFAULT '站内信', enabled INTEGER DEFAULT 1, description TEXT DEFAULT '',
    createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // License info
  db.exec(`CREATE TABLE IF NOT EXISTS license_info (
    id INTEGER PRIMARY KEY AUTOINCREMENT, edition TEXT DEFAULT '企业版',
    totalLicenses INTEGER DEFAULT 500, usedLicenses INTEGER DEFAULT 246,
    remainingLicenses INTEGER DEFAULT 254, expireDate TEXT, status TEXT DEFAULT '有效',
    createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Mentors
  db.exec(`CREATE TABLE IF NOT EXISTS mentors (
    id INTEGER PRIMARY KEY AUTOINCREMENT, employeeId INTEGER, name TEXT NOT NULL,
    department TEXT DEFAULT '', position TEXT DEFAULT '', startDate TEXT,
    createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Subsets & subset types
  db.exec(`CREATE TABLE IF NOT EXISTS subsets (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, type TEXT DEFAULT '',
    count INTEGER DEFAULT 0, description TEXT DEFAULT '', createdAt TEXT DEFAULT (datetime('now'))
  )`);
  db.exec(`CREATE TABLE IF NOT EXISTS subset_types (
    id INTEGER PRIMARY KEY AUTOINCREMENT, label TEXT NOT NULL, sortOrder INTEGER DEFAULT 0
  )`);

  // Templates
  db.exec(`CREATE TABLE IF NOT EXISTS templates (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, type TEXT DEFAULT '',
    content TEXT DEFAULT '', description TEXT DEFAULT '', createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Org fields
  db.exec(`CREATE TABLE IF NOT EXISTS org_fields (
    id INTEGER PRIMARY KEY AUTOINCREMENT, fieldName TEXT NOT NULL, fieldType TEXT DEFAULT 'text',
    fieldGroup TEXT DEFAULT '基本信息', required INTEGER DEFAULT 0, enabled INTEGER DEFAULT 1,
    sortOrder INTEGER DEFAULT 0, createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Business rules
  db.exec(`CREATE TABLE IF NOT EXISTS business_rules (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, ruleType TEXT DEFAULT '',
    content TEXT DEFAULT '', priority INTEGER DEFAULT 0, enabled INTEGER DEFAULT 1,
    description TEXT DEFAULT '', createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Change records
  db.exec(`CREATE TABLE IF NOT EXISTS change_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT, headcountPlanId INTEGER, department TEXT DEFAULT '',
    changeType TEXT DEFAULT '', beforeValue REAL DEFAULT 0, afterValue REAL DEFAULT 0,
    changeDate TEXT, reason TEXT DEFAULT '', operator TEXT DEFAULT '',
    createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Ranks
  db.exec(`CREATE TABLE IF NOT EXISTS rank_labels (
    id INTEGER PRIMARY KEY AUTOINCREMENT, rankLevel INTEGER NOT NULL, label TEXT NOT NULL
  )`);

  // Feed channels
  db.exec(`CREATE TABLE IF NOT EXISTS feed_channels (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, sortOrder INTEGER DEFAULT 0,
    createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Action types
  db.exec(`CREATE TABLE IF NOT EXISTS action_types (
    id INTEGER PRIMARY KEY AUTOINCREMENT, label TEXT NOT NULL, color TEXT DEFAULT '#3370ff'
  )`);

  // Attman config
  db.exec(`CREATE TABLE IF NOT EXISTS attman_config (
    id INTEGER PRIMARY KEY AUTOINCREMENT, category TEXT NOT NULL, label TEXT NOT NULL,
    sortOrder INTEGER DEFAULT 0
  )`);

  // Handover checklist
  db.exec(`CREATE TABLE IF NOT EXISTS handover_checklist (
    id INTEGER PRIMARY KEY AUTOINCREMENT, label TEXT NOT NULL, sortOrder INTEGER DEFAULT 0
  )`);

  // Onboarding steps
  db.exec(`CREATE TABLE IF NOT EXISTS onboarding_steps (
    id INTEGER PRIMARY KEY AUTOINCREMENT, stepNumber INTEGER NOT NULL, label TEXT NOT NULL,
    description TEXT DEFAULT '', isActive INTEGER DEFAULT 1, sortOrder INTEGER DEFAULT 0
  )`);

  // Schedule types, blessing types, medal grades
  db.exec(`CREATE TABLE IF NOT EXISTS schedule_types (
    id INTEGER PRIMARY KEY AUTOINCREMENT, label TEXT NOT NULL, sortOrder INTEGER DEFAULT 0
  )`);
  db.exec(`CREATE TABLE IF NOT EXISTS blessing_types (
    id INTEGER PRIMARY KEY AUTOINCREMENT, label TEXT NOT NULL, sortOrder INTEGER DEFAULT 0
  )`);
  db.exec(`CREATE TABLE IF NOT EXISTS medal_grades (
    id INTEGER PRIMARY KEY AUTOINCREMENT, label TEXT NOT NULL, sortOrder INTEGER DEFAULT 0
  )`);

  // System settings
  db.exec(`CREATE TABLE IF NOT EXISTS system_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT, settingKey TEXT NOT NULL UNIQUE,
    settingValue TEXT DEFAULT '', createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Dictionary
  db.exec(`CREATE TABLE IF NOT EXISTS dictionary (
    id INTEGER PRIMARY KEY AUTOINCREMENT, category TEXT NOT NULL, label TEXT NOT NULL,
    sortOrder INTEGER DEFAULT 0
  )`);

  // Recruitment module tables
  db.exec(`CREATE TABLE IF NOT EXISTS job_postings (
    id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, departmentName TEXT DEFAULT '',
    positionType TEXT DEFAULT '', headcount INTEGER DEFAULT 1, salary TEXT DEFAULT '',
    location TEXT DEFAULT '', status TEXT DEFAULT '招聘中', urgency TEXT DEFAULT '普通',
    description TEXT DEFAULT '', requirements TEXT DEFAULT '', publishDate TEXT,
    deadline TEXT, owner TEXT DEFAULT '', createdAt TEXT DEFAULT (datetime('now'))
  )`);
  db.exec(`CREATE TABLE IF NOT EXISTS recruitment_projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, description TEXT DEFAULT '',
    projectType TEXT DEFAULT '校招', startDate TEXT, endDate TEXT, status TEXT DEFAULT '进行中',
    owner TEXT DEFAULT '', targetCount INTEGER DEFAULT 0, currentCount INTEGER DEFAULT 0,
    createdAt TEXT DEFAULT (datetime('now'))
  )`);
  db.exec(`CREATE TABLE IF NOT EXISTS talent_pool_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT, candidateName TEXT NOT NULL, phone TEXT DEFAULT '',
    email TEXT DEFAULT '', skills TEXT DEFAULT '', education TEXT DEFAULT '',
    yearsOfExp INTEGER DEFAULT 0, currentCompany TEXT DEFAULT '', currentPosition TEXT DEFAULT '',
    source TEXT DEFAULT '', status TEXT DEFAULT '活跃', tags TEXT DEFAULT '', notes TEXT DEFAULT '',
    addedDate TEXT, createdAt TEXT DEFAULT (datetime('now'))
  )`);
  db.exec(`CREATE TABLE IF NOT EXISTS headhunter_recommends (
    id INTEGER PRIMARY KEY AUTOINCREMENT, candidateName TEXT NOT NULL, positionName TEXT DEFAULT '',
    headhunterFirm TEXT DEFAULT '', headhunterName TEXT DEFAULT '', recommendDate TEXT,
    status TEXT DEFAULT '待评估', expectedSalary TEXT DEFAULT '', currentCompany TEXT DEFAULT '',
    education TEXT DEFAULT '', experience TEXT DEFAULT '', evaluation TEXT DEFAULT '',
    createdAt TEXT DEFAULT (datetime('now'))
  )`);
  db.exec(`CREATE TABLE IF NOT EXISTS rpo_recommends (
    id INTEGER PRIMARY KEY AUTOINCREMENT, candidateName TEXT NOT NULL, positionName TEXT DEFAULT '',
    rpoFirm TEXT DEFAULT '', contactPerson TEXT DEFAULT '', recommendDate TEXT,
    status TEXT DEFAULT '待评估', batchName TEXT DEFAULT '', expectedSalary TEXT DEFAULT '',
    education TEXT DEFAULT '', phone TEXT DEFAULT '', evaluation TEXT DEFAULT '',
    createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Budget
  db.exec(`CREATE TABLE IF NOT EXISTS budget_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT, department TEXT NOT NULL, year INTEGER, month INTEGER,
    category TEXT NOT NULL, budgetAmount REAL DEFAULT 0, actualAmount REAL DEFAULT 0,
    status TEXT DEFAULT '已批准', createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Knowledge articles
  db.exec(`CREATE TABLE IF NOT EXISTS knowledge_articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, content TEXT DEFAULT '',
    category TEXT DEFAULT '', tags TEXT DEFAULT '', author TEXT DEFAULT '',
    viewCount INTEGER DEFAULT 0, status TEXT DEFAULT '已发布', createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Interview standards & empowerment
  db.exec(`CREATE TABLE IF NOT EXISTS interview_standards (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, description TEXT DEFAULT '',
    position TEXT DEFAULT '', criteria TEXT DEFAULT '', status TEXT DEFAULT '启用',
    createdAt TEXT DEFAULT (datetime('now'))
  )`);
  db.exec(`CREATE TABLE IF NOT EXISTS interviewer_empowerments (
    id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, description TEXT DEFAULT '',
    targetAudience TEXT DEFAULT '', content TEXT DEFAULT '', status TEXT DEFAULT '已发布',
    createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Cadre profiles
  db.exec(`CREATE TABLE IF NOT EXISTS cadre_profiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, department TEXT DEFAULT '',
    position TEXT DEFAULT '', cadreLevel TEXT DEFAULT '', appointmentDate TEXT,
    termEndDate TEXT, performanceRating TEXT DEFAULT '', status TEXT DEFAULT '在任',
    createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Referral records
  db.exec(`CREATE TABLE IF NOT EXISTS referral_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT, referrerName TEXT NOT NULL, candidateName TEXT NOT NULL,
    position TEXT DEFAULT '', department TEXT DEFAULT '', referralDate TEXT, interviewStatus TEXT DEFAULT '',
    offerStatus TEXT DEFAULT '', bonusAmount REAL DEFAULT 0, bonusStatus TEXT DEFAULT '', status TEXT DEFAULT '',
    points INTEGER DEFAULT 0, createdAt TEXT DEFAULT (datetime('now'))
  )`);
  // Safe migration: add columns that may be missing from older table
  try { db.exec('ALTER TABLE referral_records ADD COLUMN department TEXT DEFAULT \'\''); } catch {}
  try { db.exec('ALTER TABLE referral_records ADD COLUMN status TEXT DEFAULT \'\''); } catch {}

  // Ambassadors
  db.exec(`CREATE TABLE IF NOT EXISTS ambassadors (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, school TEXT DEFAULT '',
    grade TEXT DEFAULT '', major TEXT DEFAULT '', phone TEXT DEFAULT '',
    status TEXT DEFAULT '活跃', referralCount INTEGER DEFAULT 0, points INTEGER DEFAULT 0,
    totalBonus REAL DEFAULT 0, joinDate TEXT, createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Ocean themes
  db.exec(`CREATE TABLE IF NOT EXISTS ocean_themes (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, description TEXT DEFAULT '',
    themeType TEXT DEFAULT '自定义', primaryColor TEXT DEFAULT '#3370ff', layout TEXT DEFAULT '默认',
    isDefault INTEGER DEFAULT 0, status TEXT DEFAULT '已发布', creator TEXT DEFAULT '',
    createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Domain mappings
  db.exec(`CREATE TABLE IF NOT EXISTS domain_mappings (
    id INTEGER PRIMARY KEY AUTOINCREMENT, domain TEXT NOT NULL, targetUrl TEXT DEFAULT '',
    protocol TEXT DEFAULT 'https', port INTEGER DEFAULT 443, environment TEXT DEFAULT '生产',
    description TEXT DEFAULT '', status TEXT DEFAULT '已生效', createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // API endpoints
  db.exec(`CREATE TABLE IF NOT EXISTS api_endpoints (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, path TEXT DEFAULT '',
    method TEXT DEFAULT 'GET', module TEXT DEFAULT '', description TEXT DEFAULT '',
    version TEXT DEFAULT 'v1', status TEXT DEFAULT '已发布', createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Questionnaires
  db.exec(`CREATE TABLE IF NOT EXISTS questionnaires (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, description TEXT DEFAULT '',
    questionnaireType TEXT DEFAULT '调查', questionCount INTEGER DEFAULT 0,
    targetAudience TEXT DEFAULT '', deadline TEXT, status TEXT DEFAULT '进行中',
    createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Archive records
  db.exec(`CREATE TABLE IF NOT EXISTS archive_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT, archiveName TEXT NOT NULL, sourceModule TEXT DEFAULT '',
    dataType TEXT DEFAULT '', recordCount INTEGER DEFAULT 0, archiveDate TEXT,
    retentionPeriod TEXT DEFAULT '', storageLocation TEXT DEFAULT '', status TEXT DEFAULT '已归档',
    operator TEXT DEFAULT '', createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // AI Coach sessions
  db.exec(`CREATE TABLE IF NOT EXISTS ai_coach_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, scenario TEXT DEFAULT '',
    description TEXT DEFAULT '', difficulty TEXT DEFAULT '中等', duration INTEGER DEFAULT 30,
    tags TEXT DEFAULT '', status TEXT DEFAULT '已发布', createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Mr Sen QA
  db.exec(`CREATE TABLE IF NOT EXISTS mrsen_qas (
    id INTEGER PRIMARY KEY AUTOINCREMENT, question TEXT NOT NULL, answer TEXT DEFAULT '',
    category TEXT DEFAULT '', tags TEXT DEFAULT '', author TEXT DEFAULT '',
    viewCount INTEGER DEFAULT 0, status TEXT DEFAULT '已发布', createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Campus jobs
  db.exec(`CREATE TABLE IF NOT EXISTS campus_jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, department TEXT DEFAULT '',
    location TEXT DEFAULT '', quota INTEGER DEFAULT 0, applicants INTEGER DEFAULT 0,
    status TEXT DEFAULT '招聘中', createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Surveys
  db.exec(`CREATE TABLE IF NOT EXISTS surveys (
    id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, description TEXT DEFAULT '',
    surveyType TEXT DEFAULT '问卷调查', startDate TEXT, endDate TEXT, targetAudience TEXT DEFAULT '',
    questionCount INTEGER DEFAULT 0, responseCount INTEGER DEFAULT 0, status TEXT DEFAULT '进行中',
    createdAt TEXT DEFAULT (datetime('now'))
  )`);
  db.exec(`CREATE TABLE IF NOT EXISTS survey_templates (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, description TEXT DEFAULT '',
    category TEXT DEFAULT '', questionCount INTEGER DEFAULT 0, useCount INTEGER DEFAULT 0,
    status TEXT DEFAULT '已发布', createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Learning
  db.exec(`CREATE TABLE IF NOT EXISTS learning_resources (
    id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, description TEXT DEFAULT '',
    resourceType TEXT DEFAULT '视频', url TEXT DEFAULT '', duration TEXT DEFAULT '',
    teacher TEXT DEFAULT '', status TEXT DEFAULT '已发布', category TEXT DEFAULT '',
    viewCount INTEGER DEFAULT 0, createdAt TEXT DEFAULT (datetime('now'))
  )`);
  db.exec(`CREATE TABLE IF NOT EXISTS training_plans (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, description TEXT DEFAULT '',
    startDate TEXT, endDate TEXT, targetAudience TEXT DEFAULT '', status TEXT DEFAULT '进行中',
    owner TEXT DEFAULT '', participantCount INTEGER DEFAULT 0, createdAt TEXT DEFAULT (datetime('now'))
  )`);
  db.exec(`CREATE TABLE IF NOT EXISTS training_implementations (
    id INTEGER PRIMARY KEY AUTOINCREMENT, planId INTEGER, planName TEXT DEFAULT '',
    sessionName TEXT DEFAULT '', trainer TEXT DEFAULT '', location TEXT DEFAULT '',
    startDate TEXT, endDate TEXT, status TEXT DEFAULT '待开始', attendeeCount INTEGER DEFAULT 0,
    maxAttendees INTEGER DEFAULT 50, feedback TEXT DEFAULT '', createdAt TEXT DEFAULT (datetime('now'))
  )`);
  db.exec(`CREATE TABLE IF NOT EXISTS exams (
    id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, description TEXT DEFAULT '',
    examType TEXT DEFAULT '线上', duration INTEGER DEFAULT 60, totalScore REAL DEFAULT 100,
    passScore REAL DEFAULT 60, status TEXT DEFAULT '已发布', participantCount INTEGER DEFAULT 0,
    passCount INTEGER DEFAULT 0, createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Certificates
  db.exec(`CREATE TABLE IF NOT EXISTS certificates (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, org TEXT DEFAULT '',
    year TEXT DEFAULT '', employeeId INTEGER,
    createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Family members
  db.exec(`CREATE TABLE IF NOT EXISTS family_members (
    id INTEGER PRIMARY KEY AUTOINCREMENT, employeeId INTEGER NOT NULL, name TEXT NOT NULL,
    relation TEXT DEFAULT '', phone TEXT DEFAULT '', company TEXT DEFAULT '',
    createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Project experiences
  db.exec(`CREATE TABLE IF NOT EXISTS project_experiences (
    id INTEGER PRIMARY KEY AUTOINCREMENT, employeeId INTEGER NOT NULL, name TEXT NOT NULL,
    role TEXT DEFAULT '', startDate TEXT DEFAULT '', endDate TEXT DEFAULT '',
    description TEXT DEFAULT '', createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Language skills
  db.exec(`CREATE TABLE IF NOT EXISTS language_skills (
    id INTEGER PRIMARY KEY AUTOINCREMENT, employeeId INTEGER NOT NULL, language TEXT NOT NULL,
    level TEXT DEFAULT '', certificate TEXT DEFAULT '', score TEXT DEFAULT '',
    createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Online users (virtual - from employees table)
  // Schedule events
  db.exec(`CREATE TABLE IF NOT EXISTS schedule_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, date TEXT NOT NULL,
    type TEXT DEFAULT '会议', description TEXT DEFAULT '', employeeId INTEGER,
    createdAt TEXT DEFAULT (datetime('now'))
  )`);
  try { db.exec('ALTER TABLE schedule_events ADD COLUMN employeeId INTEGER'); } catch (_) { /* column already exists */ }
  try { db.exec('ALTER TABLE schedule_events ADD COLUMN color TEXT DEFAULT \'#3370ff\''); } catch (_) { /* column already exists */ }
  try { db.exec('ALTER TABLE positions ADD COLUMN category TEXT DEFAULT \'\''); } catch (_) { /* column already exists */ }

  // User notifications (messages)
  db.exec(`CREATE TABLE IF NOT EXISTS user_notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, content TEXT DEFAULT '',
    type TEXT DEFAULT 'system', "read" INTEGER DEFAULT 0, employeeId INTEGER,
    createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Self-service items
  db.exec(`CREATE TABLE IF NOT EXISTS self_service_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, description TEXT DEFAULT '',
    category TEXT DEFAULT '', icon TEXT DEFAULT '', url TEXT DEFAULT '',
    createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Signs
  db.exec(`CREATE TABLE IF NOT EXISTS signs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employeeId INTEGER NOT NULL,
    documentName TEXT NOT NULL,
    documentType TEXT DEFAULT '合同',
    status TEXT DEFAULT '待签署',
    signDate TEXT,
    expireDate TEXT,
    realName TEXT DEFAULT '',
    createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Applications
  db.exec(`CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employeeId INTEGER NOT NULL,
    applicationType TEXT NOT NULL,
    subType TEXT DEFAULT '',
    startDate TEXT,
    endDate TEXT,
    reason TEXT DEFAULT '',
    status TEXT DEFAULT '待审批',
    approverId INTEGER,
    realName TEXT DEFAULT '',
    createdAt TEXT DEFAULT (datetime('now'))
  )`);

  // Weather cache
  db.exec(`CREATE TABLE IF NOT EXISTS weather_cache (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL UNIQUE,
    city TEXT DEFAULT '北京市',
    temperature INTEGER NOT NULL,
    condition TEXT NOT NULL,
    icon TEXT DEFAULT '',
    humidity INTEGER DEFAULT 50,
    windLevel TEXT DEFAULT '1-2级',
    createdAt TEXT DEFAULT (datetime('now'))
  )`);
}

// ========== SEED DATA ==========
function seedAllData() {
  const txn = db.transaction(() => {
    // Quick Apps
    if ((db.prepare('SELECT COUNT(*) as cnt FROM quick_apps').get() as {cnt:number}).cnt === 0) {
      const apps = [
        ['组织员工', '#667eea', 'org', '/org/employee', 'employee', 1],
        ['干部管理2.0', '#764ba2', 'cadre', '/cadre/mgmt', 'employee', 2],
        ['薪酬社保', '#f093fb', 'payroll', '/payroll/profile', 'employee', 3],
        ['预算成本', '#4facfe', 'budget', '/budget/mgmt', 'employee', 4],
        ['假勤管理', '#43e97b', 'attman', '/attman/query', 'employee', 5],
        ['知识库', '#fa709a', 'kb', '/kb/mgmt', 'employee', 6],
        ['招聘管理系统', '#f5576c', 'recruit', '/recruit/home', 'employee', 7],
        ['校招管理系统', '#667eea', 'campus', '/campus/home', 'employee', 8],
        ['面试运营系统', '#00d2ff', 'ivo', '/ivo/mgmt', 'employee', 9],
        ['动态', '#f5a623', 'dynamic', '/dynamic', 'my', 1],
        ['日程', '#50e3c2', 'schedule', '/schedule', 'my', 2],
        ['我的工资', '#b8e986', 'salary', '/salary', 'my', 3],
        ['我的审批', '#bd10e0', 'approval', '/approval', 'my', 4],
        ['我的档案', '#4a90d9', 'profile', '/profile', 'my', 5],
        ['我的假勤', '#f8e71c', 'attendance', '/attendance', 'my', 6],
        ['自助申请', '#7ed321', 'self', '/self-service', 'my', 7],
        ['我的招聘', '#f5a623', 'recruit', '/recruitment', 'my', 8],
        ['我的签署', '#d0021b', 'sign', '/sign', 'my', 9],
        ['常用功能', '#9b9b9b', 'common', '/common', 'my', 10],
        ['我的融入计划', '#417505', 'integration', '/integration', 'my', 11],
        ['报表', '#8b572a', 'report', '/reports', 'my', 12],
        ['日程', '#50e3c2', 'schedule', '/schedule', 'shortcut', 0],
        ['我要休假', '#f8e71c', 'leave', '/common/vacation', 'shortcut', 1],
        ['我要公出', '#7ed321', 'out', '/common/out', 'shortcut', 2],
        ['我要出差', '#4a90d9', 'travel', '/common/travel', 'shortcut', 3],
        ['我要调动', '#f5a623', 'transfer', '/common/transfer', 'shortcut', 4],
        ['我的工资', '#b8e986', 'salary', '/salary', 'shortcut', 5],
        ['请假', '#f8e71c', 'leave', '/common/vacation', 'home-action', 0],
        ['出差', '#4a90d9', 'travel', '/common/travel', 'home-action', 1],
        ['报销', '#7ed321', 'reimburse', '/common/reimburse', 'home-action', 2],
        ['签到', '#00b42a', 'checkin', '/attman/checkin', 'home-action', 3],
        ['加班', '#f77234', 'overtime', '/common/overtime', 'home-action', 4],
        ['补卡', '#722ed1', 'patchcard', '/attman/patch', 'home-action', 5],
        ['审批', '#3370ff', 'approval', '/approval', 'home-action', 6],
        ['工资', '#14c9c9', 'salary', '/salary', 'home-action', 7],
      ];
      const ins = db.prepare('INSERT INTO quick_apps (name, color, icon, url, category, sortOrder) VALUES (?,?,?,?,?,?)');
      for (const a of apps) ins.run(...a);
    }

    // Notifications
    if ((db.prepare('SELECT COUNT(*) as cnt FROM notifications').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare("INSERT INTO notifications (title, content, type, \"read\", employeeId) VALUES (?,?,?,?,?)");
      ins.run('系统更新通知', 'iTalent平台将于今晚24:00进行系统升级维护，预计持续2小时。', 'system', 0, null);
      ins.run('审批提醒', '您有一份请假申请待审批 - 申请人：刘芳', 'approval', 0, null);
      ins.run('考勤提醒', '您的部门有3位员工今日未打卡', 'attendance', 0, null);
    }

    // Announcements
    if ((db.prepare('SELECT COUNT(*) as cnt FROM announcements').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO announcements (title, content, category, publisher, publishDate) VALUES (?,?,?,?,?)');
      ins.run('关于加强考勤管理的通知', '为规范公司考勤管理，即日起严格执行考勤制度。', '人事', 'HR部门', '2026-05-01');
      ins.run('五一劳动节放假安排', '根据国家法定节假日安排，5月1日至5月5日放假调休。', '行政', '行政部', '2026-04-25');
      ins.run('新员工入职培训通知', '本月新员工入职培训将于5月15日在3楼培训室举行。', '培训', '培训部', '2026-05-08');
      ins.run('内部推荐奖励政策更新', '内部推荐奖金调整为：P6 5000元，P7 10000元，P8 20000元。', '招聘', '招聘组', '2026-05-10');
    }

    // Feed posts
    if ((db.prepare('SELECT COUNT(*) as cnt FROM feed_posts').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO feed_posts (author, dept, avatar, content, timeStr, likes, comments, type) VALUES (?,?,?,?,?,?,?,?)');
      ins.run('王建国', '技术研发中心', '王', '今天完成了HR系统的新版架构设计，性能提升显著。', '2小时前', 15, 3, 'post');
      ins.run('赵强', '产品设计部', '赵', '新版本的人事管理模块原型已出炉，欢迎大家体验反馈！', '3小时前', 8, 2, 'post');
      ins.run('吴婷', '人力资源部', '吴', '2026年Q1的绩效考核结果已出，请大家查看个人绩效报告。', '5小时前', 22, 5, 'post');
      ins.run('马超', '前端开发部', '马', 'Bento design system 2.0发布，组件库已同步升级。', '6小时前', 12, 0, 'post');
      ins.run('郑浩', '招聘组', '郑', '本周安排面试12场，已发offer 3份，持续招人中！', '8小时前', 6, 1, 'post');
    }

    // Approval items
    if ((db.prepare('SELECT COUNT(*) as cnt FROM approval_items').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO approval_items (title, type, status, applicant, dept, time, urgency, employeeId) VALUES (?,?,?,?,?,?,?,?)');
      ins.run('请假申请 - 刘芳', '请假', '待处理', '刘芳', '后端开发部', '2026-05-11 09:30', '普通', 5);
      ins.run('出差申请 - 何勇', '出差', '待处理', '何勇', '市场营销部', '2026-05-11 10:00', '紧急', 13);
      ins.run('加班申请 - 陈伟', '加班', '待处理', '陈伟', '后端开发部', '2026-05-10 18:00', '普通', 4);
      ins.run('转正申请 - 朱敏', '转正', '待处理', '朱敏', '前端开发部', '2026-05-09 14:00', '紧急', 16);
      ins.run('报销申请 - 蒋雪梅', '报销', '已处理', '蒋雪梅', '财务管理部', '2026-05-08 11:00', '普通', 14);
      ins.run('调岗申请 - 宋磊', '调岗', '已处理', '宋磊', '销售部', '2026-05-07 15:00', '普通', 15);
    }

    // Approval delegates
    if ((db.prepare('SELECT COUNT(*) as cnt FROM approval_delegates').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO approval_delegates (delegator, delegate, types, startDate, endDate, status, employeeId) VALUES (?,?,?,?,?,?,?)');
      ins.run('王建国', '黄丽华', '请假,加班,报销', '2026-05-01', '2026-05-15', '生效中', 1);
      ins.run('赵强', '孙丽', '请假,加班', '2026-05-20', '2026-05-30', '待生效', 6);
    }

    // Approval opinions
    if ((db.prepare('SELECT COUNT(*) as cnt FROM approval_opinions').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO approval_opinions (text, category, usedCount) VALUES (?,?,?)');
      ins.run('同意，请按流程执行。', '常用', 156);
      ins.run('已审核，无异议。', '常用', 89);
      ins.run('请补充相关材料后重新提交。', '常用', 45);
      ins.run('情况属实，同意申请。', '常用', 234);
      ins.run('建议进一步完善方案后再审批。', '常用', 23);
    }

    // Culture: medals
    if ((db.prepare('SELECT COUNT(*) as cnt FROM enterprise_medals').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO enterprise_medals (name, level, employeeCount, description, icon) VALUES (?,?,?,?,?)');
      ins.run('代码之星', '金', 5, '代码质量与贡献度最高的工程师', 'star');
      ins.run('最佳新人', '银', 12, '入职一年内表现优异的新员工', 'new');
      ins.run('团队协作奖', '铜', 28, '跨部门协作表现突出', 'team');
      ins.run('长期服务奖', '金', 8, '服务5年以上的员工', 'time');
    }

    // Blessings
    if ((db.prepare('SELECT COUNT(*) as cnt FROM blessing_records').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO blessing_records (employeeId, employeeName, event, type, message, eventDate) VALUES (?,?,?,?,?,?)');
      ins.run(2, '李明', '生日快乐', 'birthday', '祝李明生日快乐，工作顺利！', '2026-05-15');
      ins.run(3, '张小红', '入职纪念', 'anniversary', '入职5周年快乐！感谢你的付出。', '2026-05-10');
      ins.run(6, '赵强', '晋升', 'promotion', '恭喜晋升为P8高级产品经理！', '2026-05-01');
    }

    // Tags
    if ((db.prepare('SELECT COUNT(*) as cnt FROM enterprise_tags').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO enterprise_tags (name, color, userCount, description) VALUES (?,?,?,?)');
      ins.run('技术大牛', '#f50', 15, '技术能力突出');
      ins.run('最佳讲师', '#2db7f5', 8, '内训课程讲师');
      ins.run('创新先锋', '#87d068', 10, '创新提案获得者');
      ins.run('效率标兵', '#108ee9', 22, '高效完成工作');
    }

    // Rewards
    if ((db.prepare('SELECT COUNT(*) as cnt FROM reward_records').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO reward_records (fromEmployeeId, fromEmployeeName, toEmployeeId, toEmployeeName, amount, reason, rewardTime) VALUES (?,?,?,?,?,?,?)');
      ins.run(1, '王建国', 4, '陈伟', 200, 'Q1项目上线加班辛苦了！', '2026-05-10 15:30');
      ins.run(6, '赵强', 3, '张小红', 100, 'UI设计稿交付快速且高质量', '2026-05-09 10:00');
      ins.run(2, '李明', 7, '孙丽', 50, '帮忙review代码，非常感谢', '2026-05-08 14:20');
    }

    // Recruit demands
    if ((db.prepare('SELECT COUNT(*) as cnt FROM recruit_demands').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO recruit_demands (employeeId, departmentName, positionName, count, status, urgency, deadline, realName) VALUES (?,?,?,?,?,?,?,?)');
      ins.run(1, '前端开发部', '高级前端工程师', 2, '进行中', '紧急', '2026-06-15', '王建国');
      ins.run(1, '后端开发部', 'Java高级工程师', 3, '进行中', '紧急', '2026-06-30', '王建国');
      ins.run(6, '产品设计部', '产品经理', 1, '已完成', '普通', '2026-05-01', '赵强');
    }

    // Recruit resumes
    if ((db.prepare('SELECT COUNT(*) as cnt FROM recruit_resumes').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO recruit_resumes (candidateName, gender, education, applyPosition, status, source) VALUES (?,?,?,?,?,?)');
      ins.run('张三', '男', '硕士', '高级前端工程师', '待筛选', 'Boss直聘');
      ins.run('李四', '男', '本科', 'Java高级工程师', '面试中', '猎头推荐');
      ins.run('王五', '女', '硕士', '产品经理', '已发Offer', '内推');
      ins.run('赵六', '男', '本科', '测试工程师', '待筛选', '前程无忧');
      ins.run('钱七', '女', '硕士', 'UI设计师', '已拒绝', '主动投递');
    }

    // Recruit interviews
    if ((db.prepare('SELECT COUNT(*) as cnt FROM recruit_interviews').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO recruit_interviews (candidateName, positionName, interviewDate, interviewTime, interviewer, status, feedback) VALUES (?,?,?,?,?,?,?)');
      ins.run('张三', '高级前端工程师', '2026-05-12', '14:00', '马超', '待面试', '');
      ins.run('李四', 'Java高级工程师', '2026-05-12', '15:00', '黄丽华', '待面试', '');
      ins.run('王五', '产品经理', '2026-05-10', '10:00', '赵强', '已面试', '综合素质较好，推荐录用');
    }

    // Operation logs
    if ((db.prepare('SELECT COUNT(*) as cnt FROM operation_logs').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO operation_logs (employeeId, category, module, action, detail, targetType, targetId, ip, realName) VALUES (?,?,?,?,?,?,?,?,?)');
      ins.run(1, '人事', '员工管理', '编辑', '修改员工信息 - 李明', 'employee', 2, '192.168.1.100', '王建国');
      ins.run(6, '审批', '请假审批', '审批通过', '批准刘芳的请假申请', 'approval', 1, '192.168.1.101', '赵强');
      ins.run(9, '招聘', '简历筛选', '标记', '标记张三简历为面试', 'resume', 1, '192.168.1.102', '郑浩');
      ins.run(2, '考勤', '打卡', '签到', '签到打卡', 'attendance', null, '192.168.1.103', '李明');
      ins.run(8, '组织', '部门管理', '新建', '新增前端开发一组', 'department', null, '192.168.1.104', '吴婷');
    }

    // Integration tasks
    if ((db.prepare('SELECT COUNT(*) as cnt FROM integration_tasks').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO integration_tasks (employeeId, taskName, description, status, category, dueDate, realName) VALUES (?,?,?,?,?,?,?)');
      ins.run(1, '熟悉公司文化和制度', '阅读员工手册及相关规章制度', '已完成', '文化融入', '2026-04-15', '王建国');
      ins.run(1, '了解产品路线图', '与产品经理沟通产品规划和方向', '已完成', '业务融入', '2026-04-20', '王建国');
      ins.run(16, '参加新员工培训', '完成入职培训课程', '进行中', '培训', '2026-06-01', '朱敏');
      ins.run(17, '代码规范学习', '学习团队代码规范及开发流程', '进行中', '技术融入', '2026-05-20', '徐鹏');
    }

    // Report subscriptions
    if ((db.prepare('SELECT COUNT(*) as cnt FROM report_subscriptions').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO report_subscriptions (reportName, frequency, recipients, format, status, nextRun) VALUES (?,?,?,?,?,?)');
      ins.run('月度考勤统计报表', '每月', 'wangjg@italent.cn', 'PDF', '启用', '2026-06-01');
      ins.run('招聘进度周报', '每周', 'zhenghao@italent.cn', 'Excel', '启用', '2026-05-18');
      ins.run('薪酬成本分析报表', '每月', 'jiangxm@italent.cn', 'PDF', '启用', '2026-06-01');
    }

    // Report catalog
    if ((db.prepare('SELECT COUNT(*) as cnt FROM report_catalog').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO report_catalog (name, description, icon, category) VALUES (?,?,?,?)');
      ins.run('月度考勤统计报表', '统计各部门月度出勤、迟到、早退、缺勤情况', 'file', '考勤');
      ins.run('招聘进度周报', '展示各职位招聘进度、面试转化率', 'file', '招聘');
      ins.run('薪酬成本分析报表', '分析各部门薪酬成本构成和变化趋势', 'file', '薪酬');
      ins.run('人员流动分析报表', '统计入职、离职、调动等人员流动数据', 'file', '人事');
    }

    // System roles
    if ((db.prepare('SELECT COUNT(*) as cnt FROM system_roles').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO system_roles (name, userCount, description, permissions) VALUES (?,?,?,?)');
      ins.run('超级管理员', 2, '拥有系统全部权限', 'all');
      ins.run('部门管理员', 8, '管理本部门员工信息及考勤', 'dept');
      ins.run('普通员工', 236, '查看个人信息及发起申请', 'self');
    }

    // Notification settings
    if ((db.prepare('SELECT COUNT(*) as cnt FROM notification_settings').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO notification_settings (label, description, emailEnabled, smsEnabled, appEnabled) VALUES (?,?,?,?,?)');
      ins.run('审批通知', '审批申请相关的通知提醒', 1, 1, 1);
      ins.run('考勤提醒', '打卡、迟到、缺席等相关提醒', 1, 0, 1);
      ins.run('公告通知', '公司公告和通知推送', 1, 0, 1);
      ins.run('薪资通知', '工资条发放通知', 1, 0, 0);
    }

    // Integration apps
    if ((db.prepare('SELECT COUNT(*) as cnt FROM integration_apps').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO integration_apps (name, description, icon, status) VALUES (?,?,?,?)');
      ins.run('企业微信', '与企业微信通讯录和数据同步', 'wechat', '已连接');
      ins.run('钉钉', '与钉钉OA审批和考勤数据同步', 'dingtalk', '已连接');
      ins.run('飞书', '与飞书即时通讯和日历同步', 'feishu', '已连接');
    }

    // App field mappings
    if ((db.prepare('SELECT COUNT(*) as cnt FROM app_field_mappings').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO app_field_mappings (fieldName, targetField, systemName, syncMode) VALUES (?,?,?,?)');
      ins.run('姓名', 'realName', '企业微信', '自动');
      ins.run('部门', 'department', '钉钉', '自动');
      ins.run('手机号', 'phone', '飞书', '手动');
    }

    // App sync logs
    if ((db.prepare('SELECT COUNT(*) as cnt FROM app_sync_logs').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO app_sync_logs (action, detail, status) VALUES (?,?,?)');
      ins.run('同步员工数据', '从企业微信同步126名员工信息', '成功');
      ins.run('同步组织架构', '从钉钉同步部门结构', '成功');
      ins.run('同步考勤数据', '从企业微信同步今日考勤记录', '成功');
    }

    // Open accounts
    if ((db.prepare('SELECT COUNT(*) as cnt FROM open_accounts').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO open_accounts (platform, account, bindTime, status) VALUES (?,?,?,?)');
      ins.run('企业微信', 'corp_italent@wechat', '2025-01-15', '已绑定');
      ins.run('钉钉', 'dingtalk_italent', '2025-02-20', '已绑定');
      ins.run('飞书', 'feishu_italent', '2025-03-10', '已绑定');
    }

    // Approval flows
    if ((db.prepare('SELECT COUNT(*) as cnt FROM approval_flows').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO approval_flows (name, nodes, status) VALUES (?,?,?)');
      ins.run('请假审批流程', 3, '启用');
      ins.run('报销审批流程', 4, '启用');
      ins.run('出差审批流程', 3, '启用');
      ins.run('加班审批流程', 2, '启用');
      ins.run('转正审批流程', 4, '启用');
    }

    // Salary records
    if ((db.prepare('SELECT COUNT(*) as cnt FROM salary_records').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO salary_records (employeeId, month, gross, net, base, bonus, allowance, insurance, tax) VALUES (?,?,?,?,?,?,?,?,?)');
      const emps = db.prepare("SELECT id FROM employees WHERE employeeStatus = '在职' LIMIT 10").all() as {id:number}[];
      for (const emp of emps) {
        const seed = (emp.id * 2654435761) >>> 0;
        const r = (n: number) => { let x = Math.sin(seed + n * 71143) * 233280; return x - Math.floor(x); };
        const base = 8000 + Math.floor(r(1) * 20000);
        const bonus = Math.floor(r(2) * 5000);
        const allowance = 1000 + Math.floor(r(3) * 2000);
        const insurance = Math.floor(base * 0.105);
        const gross = base + bonus + allowance;
        const tax = Math.floor((gross - 5000 - insurance) * 0.1);
        const net = gross - insurance - tax;
        ins.run(emp.id, '2026-05', gross, net, base, bonus, allowance, insurance, tax);
      }
    }

    // Transfer records
    if ((db.prepare('SELECT COUNT(*) as cnt FROM transfer_records').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO transfer_records (employeeId, employeeName, nickname, fromDept, toDept, fromPosition, toPosition, transferDate, type, status) VALUES (?,?,?,?,?,?,?,?,?,?)');
      ins.run(3, '张小红', 'cathy', '前端开发部', '产品设计部', '前端工程师', 'UI设计师', '2026-04-01', '平调', '已生效');
      ins.run(15, '宋磊', 'peter', '销售部', '市场营销部', '招聘专员', '市场主管', '2026-03-15', '晋升', '已生效');
    }

    // Headcount plans
    if ((db.prepare('SELECT COUNT(*) as cnt FROM headcount_plans').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO headcount_plans (orgName, approved, filled, vacant, budgeted, year, status) VALUES (?,?,?,?,?,?,?)');
      ins.run('技术研发中心', 85, 82, 3, 90, 2026, '已批准');
      ins.run('人力资源部', 15, 14, 1, 15, 2026, '已批准');
      ins.run('市场营销部', 30, 28, 2, 32, 2026, '已批准');
      ins.run('财务管理部', 12, 12, 0, 12, 2026, '已批准');
      ins.run('销售部', 40, 38, 2, 42, 2026, '已批准');
    }

    // Leave balances
    if ((db.prepare('SELECT COUNT(*) as cnt FROM leave_balances').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO leave_balances (employeeId, annualLeave, personalLeave, sickLeave, compensatoryLeave, year) VALUES (?,?,?,?,?,?)');
      const emps = db.prepare("SELECT id FROM employees LIMIT 10").all() as {id:number}[];
      for (const emp of emps) {
        ins.run(emp.id, 15, 5, 12, 3, 2026);
      }
    }

    // Attman settings
    if ((db.prepare('SELECT COUNT(*) as cnt FROM attman_settings').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO attman_settings (name, value, description) VALUES (?,?,?)');
      ins.run('上班时间', '09:00', '规定上班打卡时间');
      ins.run('下班时间', '18:00', '规定下班打卡时间');
      ins.run('迟到宽限', '15', '迟到宽限分钟数');
      ins.run('午休时长', '60', '午休分钟数');
    }

    // Leave policies
    if ((db.prepare('SELECT COUNT(*) as cnt FROM leave_policies').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO leave_policies (leaveType, quota, unit, description) VALUES (?,?,?,?)');
      ins.run('年假', 15, '天', '每年15天带薪年假');
      ins.run('事假', 5, '天', '每年5天事假');
      ins.run('病假', 12, '天', '每年12天带薪病假');
      ins.run('婚假', 10, '天', '婚假10天');
      ins.run('产假', 128, '天', '产假128天');
    }

    // Approval chains
    if ((db.prepare('SELECT COUNT(*) as cnt FROM approval_chains').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO approval_chains (name, approvers, orderNum, description) VALUES (?,?,?,?)');
      ins.run('一级审批', '直接上级', 1, '由直属上级审批');
      ins.run('二级审批', '部门负责人', 2, '由部门负责人审批');
      ins.run('三级审批', 'HRBP', 3, '由人力资源业务伙伴审批');
    }

    // Notification rules
    if ((db.prepare('SELECT COUNT(*) as cnt FROM notification_rules').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO notification_rules (name, event, channel, enabled, description) VALUES (?,?,?,?,?)');
      ins.run('审批提醒', 'approval', '站内信', 1, '有新的审批申请时通知');
      ins.run('打卡提醒', 'attendance', 'APP', 1, '上班前15分钟提醒打卡');
      ins.run('公告推送', 'announcement', '邮件', 1, '发布新公告时推送');
    }

    // License info
    if ((db.prepare('SELECT COUNT(*) as cnt FROM license_info').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO license_info (edition, totalLicenses, usedLicenses, remainingLicenses, expireDate, status) VALUES (?,?,?,?,?,?)');
      ins.run('企业版', 500, 246, 254, '2027-06-30', '有效');
    }

    // Mentors
    if ((db.prepare('SELECT COUNT(*) as cnt FROM mentors').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO mentors (employeeId, name, department, position, startDate) VALUES (?,?,?,?,?)');
      ins.run(16, '马超', '前端开发部', '前端架构师', '2024-01-05');
      ins.run(17, '黄丽华', '后端开发部', '后端架构师', '2024-01-05');
    }

    // Subset types
    if ((db.prepare('SELECT COUNT(*) as cnt FROM subset_types').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO subset_types (label, sortOrder) VALUES (?,?)');
      ins.run('家庭成员', 1); ins.run('工作经历', 2); ins.run('教育经历', 3);
      ins.run('证书资质', 4); ins.run('项目经验', 5); ins.run('语言能力', 6);
    }

    // Subsets
    if ((db.prepare('SELECT COUNT(*) as cnt FROM subsets').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO subsets (name, type, count, description) VALUES (?,?,?,?)');
      ins.run('家庭成员信息', '家庭成员', 48, '员工家庭成员信息');
      ins.run('工作经历信息', '工作经历', 65, '员工过往工作经历');
      ins.run('教育经历信息', '教育经历', 35, '员工教育背景');
    }

    // Templates
    if ((db.prepare('SELECT COUNT(*) as cnt FROM templates').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare("INSERT INTO templates (name, type, content, description) VALUES (?,?,?,?)");
      ins.run('入职欢迎邮件', '邮件', '<h1>欢迎加入{iTalent}!</h1><p>亲爱的{姓名}，欢迎加入北森大家庭。</p>', '新员工入职欢迎邮件模板');
      ins.run('请假申请模板', '审批', '本人{姓名}因{原因}申请{天数}天假期，望批准。', '标准请假申请模板');
      ins.run('员工证明模板', '证明', '兹证明{姓名}（身份证号：{身份证号}）为我司正式员工。', '员工在职证明模板');
    }

    // Org fields
    if ((db.prepare('SELECT COUNT(*) as cnt FROM org_fields').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO org_fields (fieldName, fieldType, fieldGroup, required, enabled, sortOrder) VALUES (?,?,?,?,?,?)');
      ins.run('微信', 'text', '联系方式', 0, 1, 10);
      ins.run('QQ', 'text', '联系方式', 0, 1, 11);
      ins.run('最高学历', 'select', '教育信息', 1, 1, 20);
      ins.run('毕业院校', 'text', '教育信息', 1, 1, 21);
      ins.run('专业', 'text', '教育信息', 1, 1, 22);
      ins.run('紧急联系人', 'text', '紧急信息', 1, 1, 30);
      ins.run('紧急联系人电话', 'text', '紧急信息', 1, 1, 31);
    }

    // Business rules
    if ((db.prepare('SELECT COUNT(*) as cnt FROM business_rules').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO business_rules (name, ruleType, content, priority, enabled, description) VALUES (?,?,?,?,?,?)');
      ins.run('年假计算规则', '假期', '工龄>=10年: 15天; 工龄>=5年: 10天; 工龄<5年: 5天', 1, 1, '根据工龄计算年假天数');
      ins.run('调休过期规则', '考勤', '调休有效期为加班后90天，过期自动清零', 2, 1, '调休过期自动处理');
      ins.run('审批超时规则', '审批', '超时72小时未审批自动升级到上一级', 3, 1, '审批超时自动升级');
    }

    // Change records
    if ((db.prepare('SELECT COUNT(*) as cnt FROM change_records').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO change_records (headcountPlanId, department, changeType, beforeValue, afterValue, changeDate, reason, operator) VALUES (?,?,?,?,?,?,?,?)');
      ins.run(1, '前端开发部', '增编', 20, 22, '2026-04-15', '业务扩展需要', '王建国');
      ins.run(1, '测试质量部', '减编', 20, 18, '2026-03-10', '组织优化', '王建国');
    }

    // Rank labels
    if ((db.prepare('SELECT COUNT(*) as cnt FROM rank_labels').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO rank_labels (rankLevel, label) VALUES (?,?)');
      ins.run(5, 'P5'); ins.run(6, 'P6'); ins.run(7, 'P7'); ins.run(8, 'P8'); ins.run(9, 'P9');
    }

    // Feed channels
    if ((db.prepare('SELECT COUNT(*) as cnt FROM feed_channels').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO feed_channels (name, sortOrder) VALUES (?,?)');
      ins.run('全员动态', 0); ins.run('技术圈', 1); ins.run('产品圈', 2); ins.run('HR圈', 3);
    }

    // Action types
    if ((db.prepare('SELECT COUNT(*) as cnt FROM action_types').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare("INSERT INTO action_types (label, color) VALUES (?,?)");
      ins.run('点赞', '#ff6b6b'); ins.run('评论', '#4ecdc4'); ins.run('分享', '#45b7d1'); ins.run('收藏', '#f9ca24');
    }

    // Attman config
    if ((db.prepare('SELECT COUNT(*) as cnt FROM attman_config').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO attman_config (category, label, sortOrder) VALUES (?,?,?)');
      ins.run('考勤状态', '正常', 0); ins.run('考勤状态', '迟到', 1); ins.run('考勤状态', '早退', 2);
      ins.run('考勤状态', '缺勤', 3); ins.run('考勤状态', '请假', 4);
      ins.run('考勤来源', '考勤', 0); ins.run('考勤来源', '外勤', 1);
    }

    // Handover checklist
    if ((db.prepare('SELECT COUNT(*) as cnt FROM handover_checklist').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO handover_checklist (label, sortOrder) VALUES (?,?)');
      ins.run('工作文档交接', 1); ins.run('账号密码交接', 2); ins.run('项目进度说明', 3);
      ins.run('客户关系交接', 4); ins.run('设备归还确认', 5);
    }

    // Onboarding steps
    if ((db.prepare('SELECT COUNT(*) as cnt FROM onboarding_steps').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO onboarding_steps (stepNumber, label, description, isActive, sortOrder) VALUES (?,?,?,?,?)');
      ins.run(1, '签订合同', '签署劳动合同及相关协议', 1, 1);
      ins.run(2, '信息录入', '录入员工基本信息', 1, 2);
      ins.run(3, '设备发放', '发放电脑、工牌等相关设备', 1, 3);
      ins.run(4, '入职培训', '完成新员工入职培训', 1, 4);
      ins.run(5, '导师分配', '分配入职导师', 1, 5);
    }

    // Schedule types
    if ((db.prepare('SELECT COUNT(*) as cnt FROM schedule_types').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO schedule_types (label, sortOrder) VALUES (?,?)');
      ins.run('固定班次', 1); ins.run('弹性班次', 2); ins.run('轮班制', 3); ins.run('不定时', 4);
    }

    // Blessing types
    if ((db.prepare('SELECT COUNT(*) as cnt FROM blessing_types').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO blessing_types (label, sortOrder) VALUES (?,?)');
      ins.run('生日', 1); ins.run('入职纪念', 2); ins.run('晋升', 3); ins.run('新婚', 4); ins.run('生子', 5);
    }

    // Medal grades
    if ((db.prepare('SELECT COUNT(*) as cnt FROM medal_grades').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO medal_grades (label, sortOrder) VALUES (?,?)');
      ins.run('铜', 1); ins.run('银', 2); ins.run('金', 3); ins.run('钻石', 4);
    }

    // System settings
    if ((db.prepare('SELECT COUNT(*) as cnt FROM system_settings').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT OR IGNORE INTO system_settings (settingKey, settingValue) VALUES (?,?)');
      ins.run('companyName', '北森云计算有限公司');
      ins.run('timezone', 'Asia/Shanghai');
      ins.run('language', 'zh-CN');
      ins.run('dateFormat', 'YYYY-MM-DD');
      ins.run('loginAttempts', '5');
    }
    // Always upsert module-level settings into system_settings
    const modSysIns = db.prepare('INSERT OR IGNORE INTO system_settings (settingKey, settingValue) VALUES (?,?)');
    const modSettings: [string, string][] = [
      ['payroll-social.pensionBase', '12000'], ['payroll-social.medicalBase', '12000'],
      ['payroll-social.unemploymentRate', '0.5%'], ['payroll-social.housingFundRate', '12%'],
      ['payroll-payment.paymentDay', '10'], ['payroll-payment.paymentMethod', '银行代发'],
      ['payroll-payment.autoGeneratePayslip', 'true'], ['payroll-payment.payslipTemplate', '标准模板'],
      ['payroll-incentive.performanceBonusEnabled', 'true'], ['payroll-incentive.projectBonusEnabled', 'true'],
      ['payroll-incentive.yearEndBonusEnabled', 'true'], ['payroll-incentive.bonusPoolPercent', '10'],
      ['payroll-incentive.minPerformanceScore', '70'],
      ['payroll.salaryStructure', '底薪+绩效'], ['payroll.probationSalaryPercent', '80'],
      ['payroll.overtimeEnabled', 'true'], ['payroll.salaryConfidential', 'true'],
      ['learning-settings.minTeachingHours', '20'], ['learning-settings.reportFrequency', '每月'],
      ['learning-settings.digestFrequency', '每周'], ['learning-settings.maxCoursesPerEmployee', '10'],
      ['learning-settings.defaultTrainingHours', '40'],
      ['budget-settings.fiscalYearStart', '1月'], ['budget-settings.defaultCurrency', 'CNY'],
      ['budget-settings.budgetCategories', '人力成本,办公费用,差旅费用,培训费用,IT设备'],
      ['ocean-settings.defaultTheme', '经典蓝'], ['ocean-settings.navLayout', 'sidebar'],
      ['ocean-settings.fontScale', '标准'],
      ['service-settings.templateEngine', '标准引擎'],
      ['campus-settings.interviewRounds', '3轮'], ['campus-settings.targetSchools', '清华大学,北京大学,复旦大学,上海交通大学,浙江大学'],
      ['campus-settings.evaluationTemplate', '技术岗位模板'], ['campus-settings.batchName', '2026秋季校招'],
      ['ambassador-settings.campaignRegions', '华北,华东,华南,华中,西南,西北'],
      ['kb-settings.searchMode', '模糊匹配'], ['kb-settings.dictionaryCategories', '人力资源管理,财务管理,技术开发,市场营销,法律法规'],
      ['survey-settings.showResults', '调查结束后可见'],
    ];
    for (const [k, v] of modSettings) modSysIns.run(k, v);

    // Dictionary
    // Dictionary: insert English-keyed categories (migration-safe: checks per category)
    const dictCatCheck = db.prepare('SELECT COUNT(*) as cnt FROM dictionary WHERE category = ?');
    const dictIns = db.prepare('INSERT INTO dictionary (category, label, sortOrder) VALUES (?,?,?)');
    const ensureDictCat = (cat: string, labels: string[]) => {
      if ((dictCatCheck.get(cat) as {cnt:number}).cnt === 0) labels.forEach((l, i) => dictIns.run(cat, l, i + 1));
    };
    ensureDictCat('educationLevel', ['博士', '硕士', '本科', '大专', '高中', '其他']);
    ensureDictCat('gender', ['男', '女']);
    ensureDictCat('employmentType', ['内部员工', '实习生', '劳务人员', '外部人员']);
    ensureDictCat('employeeStatus', ['在职', '离职', '停薪留职', '退休', '试用']);
    ensureDictCat('jobCategory', ['技术', '产品', '设计', '运营', '市场', '销售', '人事', '财务', '行政']);
    ensureDictCat('personnelType', ['正式员工', '外包']);
    ensureDictCat('idType', ['身份证', '护照', '港澳通行证', '台胞证']);
    ensureDictCat('workLocation', ['北京', '上海', '广州', '深圳', '杭州', '成都', '武汉']);
    ensureDictCat('contractType', ['固定期限', '无固定期限', '实习协议', '保密协议', '竞业协议', '劳动合同', '劳务合同']);
    ensureDictCat('contractStatus', ['生效中', '已到期', '已终止', '待签订']);
    ensureDictCat('flowApplicableType', ['请假', '报销', '出差', '合同', '入职', '离职']);
    ensureDictCat('scheduleStatus', ['启用中', '已停用', '已归档']);
    ensureDictCat('leaveType', ['年假', '事假', '病假', '调休', '婚假', '产假', '陪产假', '丧假']);
    ensureDictCat('overtimeType', ['工作日加班', '休息日加班', '节假日加班']);
    ensureDictCat('serviceCategory', ['人事', '考勤', '行政']);
    // Clean invalid dictionary entries
    db.prepare("DELETE FROM dictionary WHERE category = 'contractStatus' AND (label = 'expired' OR label = '有效')").run();

    // Module settings seed
    const modSetCheck = db.prepare('SELECT COUNT(*) as cnt FROM module_settings').get() as {cnt:number};
    if (modSetCheck.cnt === 0) {
      const ms = db.prepare('INSERT INTO module_settings (module, key, value, options) VALUES (?,?,?,?)');
      const settings: [string, string, string, string][] = [
        ['payroll', 'pensionBase', '12000', ''],
        ['payroll', 'medicalBase', '12000', ''],
        ['payroll', 'unemploymentRate', '0.5%', '["0.5%","1.0%","1.5%"]'],
        ['payroll', 'housingFundRate', '12%', '["5%","7%","10%","12%"]'],
        ['payroll', 'paymentDay', '10', ''],
        ['payroll', 'paymentMethod', '银行代发', '["银行代发","现金","支票"]'],
        ['payroll', 'autoGeneratePayslip', 'true', ''],
        ['payroll', 'payslipTemplate', '标准模板', '["标准模板","详细模板","简约模板"]'],
        ['payroll', 'performanceBonusEnabled', 'true', ''],
        ['payroll', 'projectBonusEnabled', 'true', ''],
        ['payroll', 'yearEndBonusEnabled', 'true', ''],
        ['payroll', 'bonusPoolPercent', '10', ''],
        ['payroll', 'minPerformanceScore', '70', ''],
        ['payroll', 'salaryStructure', '底薪+绩效', '["固定薪资","底薪+绩效","底薪+提成+绩效"]'],
        ['payroll', 'probationSalaryPercent', '80', ''],
        ['payroll', 'overtimeEnabled', 'true', ''],
        ['payroll', 'salaryConfidential', 'true', ''],
        ['learning', 'minTeachingHours', '20', ''],
        ['learning', 'teacherLevels', '初级,中级,高级,资深,专家', ''],
        ['learning', 'reportFrequency', '每月', '["每日","每周","每月","每季度"]'],
        ['learning', 'digestFrequency', '每周', '["每日","每周","每月"]'],
        ['learning', 'maxCoursesPerEmployee', '10', ''],
        ['learning', 'defaultTrainingHours', '40', ''],
        ['budget', 'fiscalYearStart', '1月', '["1月","4月","7月","10月"]'],
        ['budget', 'defaultCurrency', 'CNY', '["CNY","USD","EUR"]'],
        ['budget', 'budgetCategories', '人力成本,办公费用,差旅费用,培训费用,IT设备', ''],
        ['ocean', 'defaultTheme', '经典蓝', '["经典蓝","暗夜模式","清新绿","中国红","科技紫"]'],
        ['ocean', 'navLayout', 'sidebar', '["sidebar","top"]'],
        ['ocean', 'fontScale', '标准', '["小","标准","大","特大"]'],
        ['service', 'templateEngine', '标准引擎', '["标准引擎","高级引擎","自定义"]'],
        ['campus', 'interviewRounds', '3轮', '["1轮","2轮","3轮","4轮"]'],
        ['campus', 'targetSchools', '清华大学,北京大学,复旦大学,上海交通大学,浙江大学', ''],
        ['campus', 'evaluationTemplate', '技术岗位模板', '["技术岗位模板","产品岗位模板","综合岗位模板"]'],
        ['campus', 'batchName', '2026秋季校招', ''],
        ['ambassador', 'campaignRegions', '华北,华东,华南,华中,西南,西北', ''],
        ['kb', 'searchMode', '模糊匹配', '["精确匹配","模糊匹配","语义搜索"]'],
        ['kb', 'dictionaryCategories', '人力资源管理,财务管理,技术开发,市场营销,法律法规', ''],
        ['survey', 'showResults', '调查结束后可见', '["提交后可见","调查结束后可见","仅管理员可见"]'],
      ];
      for (const s of settings) ms.run(...s);
    }

    // Attendance profiles seed
    if ((db.prepare('SELECT COUNT(*) as cnt FROM attendance_profiles').get() as {cnt:number}).cnt === 0) {
      const methods = ['GPS打卡', 'WiFi打卡', '蓝牙打卡', '固定考勤机'];
      const hourSystems = ['标准工时制', '综合工时制', '不定时工时制'];
      const workSystems = ['双休', '单休', '轮班制'];
      const shifts = ['早班 09:00-18:00', '晚班 14:00-22:00', '正常班 09:00-17:30'];
      const plans = ['标准考勤', '弹性考勤', '免考勤'];
      const ins = db.prepare(`INSERT INTO attendance_profiles (employeeId, attendanceRule, attendanceOrg, orgFullName, parentOrg, attendanceMethod, cardNumber, attendanceGroup, workHourSystem, attendancePlan, workSystem, shift, cycleTemplate, workCalendarGroup, effectiveDate, endDate, workHourRule) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
      const emps = db.prepare("SELECT id, departmentId FROM employees WHERE employeeStatus = '在职'").all() as { id: number; departmentId: number }[];
      const depts = db.prepare('SELECT id, name FROM departments').all() as { id: number; name: string }[];
      const deptMap = new Map(depts.map(d => [d.id, d.name]));
      emps.forEach((e, i) => {
        const deptName = deptMap.get(e.departmentId) || '总部';
        ins.run(
          e.id,
          i % 3 === 0 ? '考勤规则A' : '考勤规则B',
          deptName,
          `iTalent / ${deptName}`,
          'iTalent',
          methods[i % methods.length],
          `CARD${String(1000 + i).padStart(4, '0')}`,
          i % 4 === 0 ? '总部考勤组' : '分部考勤组',
          hourSystems[i % hourSystems.length],
          plans[i % plans.length],
          workSystems[i % workSystems.length],
          shifts[i % shifts.length],
          i % 2 === 0 ? '月度循环' : '周循环',
          i % 3 === 0 ? '日历组A' : '日历组B',
          '2026-01-01',
          i % 5 === 0 ? '2027-01-01' : null,
          '标准工时规则'
        );
      });
    }

    // Job postings
    if ((db.prepare('SELECT COUNT(*) as cnt FROM job_postings').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO job_postings (title, departmentName, positionType, headcount, salary, location, status, urgency, description, requirements, publishDate, deadline, owner) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)');
      ins.run('高级前端工程师', '前端开发部', '技术', 2, '20K-35K', '北京', '招聘中', '紧急', '负责前端架构设计和核心模块开发', '5年以上前端经验，精通React/TypeScript', '2026-05-01', '2026-06-30', '马超');
      ins.run('Java高级工程师', '后端开发部', '技术', 3, '25K-40K', '北京', '招聘中', '紧急', '负责后端微服务开发和性能优化', '5年以上Java经验，熟悉Spring Cloud', '2026-05-01', '2026-07-31', '黄丽华');
      ins.run('产品经理', '产品设计部', '产品', 1, '18K-30K', '北京', '招聘中', '普通', '负责HR SaaS产品规划和设计', '3年以上B端产品经验', '2026-05-05', '2026-07-15', '赵强');
    }

    // Recruitment projects
    if ((db.prepare('SELECT COUNT(*) as cnt FROM recruitment_projects').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO recruitment_projects (name, description, projectType, startDate, endDate, status, owner, targetCount, currentCount) VALUES (?,?,?,?,?,?,?,?,?)');
      ins.run('2026春季社招', '补充各部门技术岗位空缺', '社招', '2026-03-01', '2026-06-30', '进行中', '郑浩', 20, 8);
      ins.run('2026春季校招', '面向2026届毕业生的校园招聘', '校招', '2026-03-15', '2026-07-15', '进行中', '郑浩', 30, 12);
    }

    // Talent pool
    if ((db.prepare('SELECT COUNT(*) as cnt FROM talent_pool_entries').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO talent_pool_entries (candidateName, phone, email, skills, education, yearsOfExp, currentCompany, currentPosition, source, status, tags, addedDate) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)');
      ins.run('备用1', '13800000001', 'a@test.com', 'React, Vue, TypeScript', '硕士', 6, '腾讯', '高级前端', '面试', '活跃', '前端,高级', '2026-04-01');
      ins.run('备用2', '13800000002', 'b@test.com', 'Java, Spring, Kafka', '本科', 4, '阿里', '后端开发', '内推', '活跃', '后端,中级', '2026-04-15');
    }

    // Headhunter recommends
    if ((db.prepare('SELECT COUNT(*) as cnt FROM headhunter_recommends').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO headhunter_recommends (candidateName, positionName, headhunterFirm, headhunterName, recommendDate, status, expectedSalary, currentCompany, education, experience, evaluation) VALUES (?,?,?,?,?,?,?,?,?,?,?)');
      ins.run('高端1', '技术总监', '猎聘', '顾问A', '2026-05-01', '待评估', '50K-70K', '字节', '博士', '10年', '综合能力强');
    }

    // RPO recommends
    if ((db.prepare('SELECT COUNT(*) as cnt FROM rpo_recommends').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO rpo_recommends (candidateName, positionName, rpoFirm, contactPerson, recommendDate, status, batchName, expectedSalary, education, phone, evaluation) VALUES (?,?,?,?,?,?,?,?,?,?,?)');
      ins.run('RPO1', '前端工程师', '智联RPO', '顾问B', '2026-05-02', '待评估', '5月批次', '15K', '本科', '13900000001', '实践经验丰富');
    }

    // Budget items
    if ((db.prepare('SELECT COUNT(*) as cnt FROM budget_items').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO budget_items (department, year, month, category, budgetAmount, actualAmount, status) VALUES (?,?,?,?,?,?,?)');
      ins.run('技术研发中心', 2026, 5, '人力成本', 5000000, 4200000, '已批准');
      ins.run('人力资源部', 2026, 5, '人力成本', 800000, 750000, '已批准');
      ins.run('市场营销部', 2026, 5, '营销费用', 300000, 220000, '已批准');
      ins.run('技术研发中心', 2026, 5, 'IT设备', 200000, 180000, '已批准');
    }

    // Knowledge articles
    if ((db.prepare('SELECT COUNT(*) as cnt FROM knowledge_articles').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO knowledge_articles (title, content, category, tags, author, viewCount, status) VALUES (?,?,?,?,?,?,?)');
      ins.run('React最佳实践指南', 'React开发中的最佳实践和常见陷阱', '技术', 'React,前端', '马超', 256, '已发布');
      ins.run('Spring Boot微服务架构', '基于Spring Boot的微服务架构设计', '技术', 'Java,微服务', '黄丽华', 189, '已发布');
      ins.run('OKR设置与执行指南', 'OKR目标管理的设置和执行方法', '管理', 'OKR,绩效', '王建国', 312, '已发布');
    }

    // Interview standards
    if ((db.prepare('SELECT COUNT(*) as cnt FROM interview_standards').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO interview_standards (name, description, position, criteria, status) VALUES (?,?,?,?,?)');
      ins.run('技术面试标准', '技术岗位面试评估标准', '技术', '编码能力:30%, 系统设计:30%, 沟通能力:20%, 学习能力:20%', '启用');
      ins.run('产品面试标准', '产品经理面试评估标准', '产品', '产品思维:35%, 数据分析:25%, 用户洞察:20%, 沟通协作:20%', '启用');
    }

    // Interviewer empowerment
    if ((db.prepare('SELECT COUNT(*) as cnt FROM interviewer_empowerments').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO interviewer_empowerments (title, description, targetAudience, content, status) VALUES (?,?,?,?,?)');
      ins.run('面试官培训手册', '新晋面试官培训材料', '面试官', '面试流程、评估标准、提问技巧、避免偏见', '已发布');
    }

    // Cadre profiles
    if ((db.prepare('SELECT COUNT(*) as cnt FROM cadre_profiles').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO cadre_profiles (name, department, position, cadreLevel, appointmentDate, termEndDate, performanceRating, status) VALUES (?,?,?,?,?,?,?,?)');
      ins.run('王建国', '技术研发中心', '技术总监', 'M4', '2025-01-01', '2027-12-31', 'A', '在任');
      ins.run('吴婷', '人力资源部', 'HRBP', 'M2', '2025-03-01', '2027-02-28', 'B+', '在任');
    }

    // Referral records
    if ((db.prepare('SELECT COUNT(*) as cnt FROM referral_records').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO referral_records (referrerName, candidateName, position, referralDate, interviewStatus, offerStatus, bonusAmount, bonusStatus, points) VALUES (?,?,?,?,?,?,?,?,?)');
      ins.run('马超', '张三', '高级前端工程师', '2026-05-01', '通过', '已发Offer', 5000, '待发放', 100);
      ins.run('黄丽华', '李四', 'Java高级工程师', '2026-05-03', '面试中', '待定', 0, '-', 50);
    }

    // Ambassadors
    if ((db.prepare('SELECT COUNT(*) as cnt FROM ambassadors').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO ambassadors (name, school, grade, major, phone, status, referralCount, points, totalBonus, joinDate) VALUES (?,?,?,?,?,?,?,?,?,?)');
      ins.run('校园大使1', '清华大学', '大三', '计算机科学', '13900001001', '活跃', 5, 250, 1000, '2025-09-01');
      ins.run('校园大使2', '北京大学', '研一', '软件工程', '13900001002', '活跃', 3, 150, 600, '2025-09-15');
    }

    // Ocean themes
    if ((db.prepare('SELECT COUNT(*) as cnt FROM ocean_themes').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO ocean_themes (name, description, themeType, primaryColor, layout, isDefault, status, creator) VALUES (?,?,?,?,?,?,?,?)');
      ins.run('经典蓝', '默认系统主题', '系统', '#3370ff', '默认', 1, '已发布', '系统');
      ins.run('暗夜模式', '深色护眼主题', '系统', '#1a1a2e', '暗色', 0, '已发布', '系统');
      ins.run('清新绿', '清爽绿色主题', '自定义', '#52c41a', '清新', 0, '已发布', 'admin');
    }

    // Domain mappings
    if ((db.prepare('SELECT COUNT(*) as cnt FROM domain_mappings').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO domain_mappings (domain, targetUrl, protocol, port, environment, description, status) VALUES (?,?,?,?,?,?,?)');
      ins.run('hr.italent.cn', 'internal-hr.italent.cn', 'https', 443, '生产', 'HR系统主域名', '已生效');
      ins.run('api.italent.cn', 'internal-api.italent.cn', 'https', 443, '生产', 'API网关域名', '已生效');
    }

    // API endpoints
    if ((db.prepare('SELECT COUNT(*) as cnt FROM api_endpoints').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO api_endpoints (name, path, method, module, description, version) VALUES (?,?,?,?,?,?)');
      ins.run('获取员工列表', '/api/employees', 'GET', '人事', '分页获取员工列表', 'v1');
      ins.run('员工详情', '/api/employees/:id', 'GET', '人事', '获取单个员工详细信息', 'v1');
      ins.run('考勤汇总', '/api/attendance/summary', 'GET', '考勤', '获取当日考勤汇总统计', 'v1');
      ins.run('组织架构', '/api/organization/tree', 'GET', '组织', '获取组织架构树', 'v1');
    }

    // Questionnaires
    if ((db.prepare('SELECT COUNT(*) as cnt FROM questionnaires').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO questionnaires (name, description, questionnaireType, questionCount, targetAudience, deadline, status) VALUES (?,?,?,?,?,?,?)');
      ins.run('员工满意度调查', '2026年Q2员工满意度调查', '调查', 20, '全体员工', '2026-06-15', '进行中');
      ins.run('培训需求调研', '收集各部门培训需求', '调研', 10, '各部门负责人', '2026-05-30', '进行中');
    }

    // Archive records
    if ((db.prepare('SELECT COUNT(*) as cnt FROM archive_records').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO archive_records (archiveName, sourceModule, dataType, recordCount, archiveDate, retentionPeriod, storageLocation, status, operator) VALUES (?,?,?,?,?,?,?,?,?)');
      ins.run('2025年度考勤数据', '考勤', '考勤记录', 12000, '2026-01-15', '永久', '云端存储', '已归档', '系统');
      ins.run('2025年度薪资数据', '薪酬', '薪资记录', 3000, '2026-01-20', '10年', '云端存储', '已归档', '系统');
    }

    // AI Coach sessions
    if ((db.prepare('SELECT COUNT(*) as cnt FROM ai_coach_sessions').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO ai_coach_sessions (title, scenario, description, difficulty, duration, tags, status) VALUES (?,?,?,?,?,?,?)');
      ins.run('面试技巧训练', '技术面试', '模拟技术岗位面试场景', '中等', 30, '面试,技术', '已发布');
      ins.run('绩效面谈模拟', '绩效沟通', '模拟管理者与员工的绩效面谈', '困难', 45, '绩效,管理', '已发布');
    }

    // Mr. Sen QAs
    if ((db.prepare('SELECT COUNT(*) as cnt FROM mrsen_qas').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO mrsen_qas (question, answer, category, tags, author, viewCount, status) VALUES (?,?,?,?,?,?,?)');
      ins.run('如何申请年假？', '登录系统后，进入"自助申请" -> "我要休假"，选择请假类型为"年假"，填写起止日期和原因后提交即可。', '考勤', '请假,年假', '系统', 350, '已发布');
      ins.run('公司五险一金缴纳比例？', '养老保险：8%(个人)+16%(公司)，医疗保险：2%+3，失业保险：0.2%，住房公积金：12%+12%', '薪酬', '社保,公积金', '系统', 420, '已发布');
    }

    // Campus jobs
    if ((db.prepare('SELECT COUNT(*) as cnt FROM campus_jobs').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO campus_jobs (title, department, location, quota, applicants, status) VALUES (?,?,?,?,?,?)');
      ins.run('前端开发工程师（校招）', '前端开发部', '北京', 5, 45, '招聘中');
      ins.run('后端开发工程师（校招）', '后端开发部', '北京', 8, 60, '招聘中');
      ins.run('产品经理（校招）', '产品设计部', '北京', 3, 30, '招聘中');
    }

    // Surveys
    if ((db.prepare('SELECT COUNT(*) as cnt FROM surveys').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO surveys (title, description, surveyType, startDate, endDate, targetAudience, questionCount, responseCount, status) VALUES (?,?,?,?,?,?,?,?,?)');
      ins.run('员工敬业度调查', '2026年度员工敬业度调查', '问卷调查', '2026-05-01', '2026-05-31', '全体员工', 25, 180, '进行中');
      ins.run('食堂满意度调查', '2026年5月食堂满意度', '问卷调查', '2026-05-10', '2026-05-20', '全体员工', 8, 56, '进行中');
    }

    // Survey templates
    if ((db.prepare('SELECT COUNT(*) as cnt FROM survey_templates').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO survey_templates (name, description, category, questionCount, useCount, status) VALUES (?,?,?,?,?,?)');
      ins.run('员工满意度标准问卷', '标准化的员工满意度调查模板', '员工满意度', 20, 15, '已发布');
      ins.run('360度评估模板', '360度绩效评估问卷模板', '绩效评估', 30, 8, '已发布');
    }

    // Learning resources
    if ((db.prepare('SELECT COUNT(*) as cnt FROM learning_resources').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO learning_resources (title, description, resourceType, url, duration, teacher, status, category, viewCount) VALUES (?,?,?,?,?,?,?,?,?)');
      ins.run('React高级进阶课程', '深入学习React Hooks、Suspense等高级特性', '视频', '/courses/react-advanced', '3h', '马超', '已发布', '前端', 450);
      ins.run('Spring Boot实战', '从入门到精通Spring Boot微服务开发', '视频', '/courses/spring-boot', '5h', '黄丽华', '已发布', '后端', 380);
      ins.run('产品经理入门', '产品经理方法论和实战技巧', '文档', '/docs/pm-intro', '2h', '赵强', '已发布', '产品', 520);
    }

    // Training plans
    if ((db.prepare('SELECT COUNT(*) as cnt FROM training_plans').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO training_plans (name, description, startDate, endDate, targetAudience, status, owner, participantCount) VALUES (?,?,?,?,?,?,?,?)');
      ins.run('2026新员工培训计划', '针对2026年入职新员工的系统培训', '2026-05-15', '2026-06-15', '新员工', '进行中', '吴婷', 25);
      ins.run('管理层领导力培训', '提升中层管理者的领导力', '2026-06-01', '2026-06-30', 'M3及以上', '待开始', '王建国', 15);
    }

    // Training implementations
    if ((db.prepare('SELECT COUNT(*) as cnt FROM training_implementations').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO training_implementations (planId, planName, sessionName, trainer, location, startDate, endDate, status, attendeeCount, maxAttendees) VALUES (?,?,?,?,?,?,?,?,?,?)');
      ins.run(1, '2026新员工培训计划', '企业文化与制度培训', '吴婷', '3楼培训室', '2026-05-15', '2026-05-15', '待开始', 20, 30);
      ins.run(1, '2026新员工培训计划', '技术栈与开发流程', '马超', '线上', '2026-05-20', '2026-05-20', '待开始', 25, 50);
    }

    // Exams
    if ((db.prepare('SELECT COUNT(*) as cnt FROM exams').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO exams (title, description, examType, duration, totalScore, passScore, status, participantCount, passCount) VALUES (?,?,?,?,?,?,?,?,?)');
      ins.run('新员工入职考核', '新员工培训后的综合考核', '线上', 60, 100, 60, '已发布', 25, 22);
      ins.run('Java开发技能测试', 'Java开发工程师技能水平测试', '线上', 90, 100, 70, '已发布', 45, 38);
    }

    // Certificates
    if ((db.prepare('SELECT COUNT(*) as cnt FROM certificates').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO certificates (name, org, year, employeeId) VALUES (?,?,?,?)');
      ins.run('PMP项目管理认证', 'PMI', '2024', 1);
      ins.run('AWS Solutions Architect', 'Amazon', '2023', 4);
      ins.run('Google UX Design', 'Google', '2024', 7);
    }

    // Family members
    if ((db.prepare('SELECT COUNT(*) as cnt FROM family_members').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO family_members (employeeId, name, relation, phone, company) VALUES (?,?,?,?,?)');
      ins.run(1, '王静', '配偶', '13800002001', '北京某科技公司');
      ins.run(2, '李芳', '配偶', '13800002002', '自由职业');
      ins.run(3, '张伟', '配偶', '13800002003', '腾讯');
    }

    // Project experiences
    if ((db.prepare('SELECT COUNT(*) as cnt FROM project_experiences').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO project_experiences (employeeId, name, role, startDate, endDate, description) VALUES (?,?,?,?,?,?)');
      ins.run(1, 'iTalent人才管理平台', '技术负责人', '2020-03', '2022-06', '负责整体技术架构设计和团队管理');
      ins.run(1, '智能招聘系统', '全栈开发', '2022-07', '2023-12', '参与核心模块开发，使用React+Node.js');
      ins.run(4, '企业OA系统升级', '前端开发', '2021-01', '2022-03', '负责前端架构重构');
      ins.run(6, '移动端HR应用', '产品经理', '2022-06', '2023-09', '负责需求分析和产品设计');
    }

    // Language skills
    if ((db.prepare('SELECT COUNT(*) as cnt FROM language_skills').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO language_skills (employeeId, language, level, certificate, score) VALUES (?,?,?,?,?)');
      ins.run(1, '英语', 'CET-6', '大学英语六级', '560');
      ins.run(2, '英语', 'CET-4', '大学英语四级', '520');
      ins.run(4, '英语', '雅思 7.0', 'IELTS', '7.0');
      ins.run(4, '日语', 'N2', 'JLPT N2', '135');
      ins.run(7, '英语', '专业八级', 'TEM-8', '合格');
    }

    // Schedule events
    if ((db.prepare('SELECT COUNT(*) as cnt FROM schedule_events').get() as {cnt:number}).cnt === 0) {
      const today = new Date().toISOString().slice(0, 10);
      const ins = db.prepare('INSERT INTO schedule_events (title, date, type, description, employeeId) VALUES (?,?,?,?,?)');
      ins.run('项目周会', today, '会议', '每周例行项目进度同步', 1);
      ins.run('技术方案评审', today, '评审', '前端微服务架构方案评审', 2);
      ins.run('季度规划会', today, '会议', 'Q2产品路线图规划', 6);
    }

    // User notifications (for /api/notifications)
    if ((db.prepare('SELECT COUNT(*) as cnt FROM user_notifications').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare("INSERT INTO user_notifications (title, content, type, \"read\", employeeId) VALUES (?,?,?,?,?)");
      ins.run('系统通知', '欢迎使用iTalent一体化人才管理云平台', 'system', 0, null);
      ins.run('安全提示', '请定期修改密码以保护账户安全', 'security', 0, null);
    }

    // Self-service items
    if ((db.prepare('SELECT COUNT(*) as cnt FROM self_service_items').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO self_service_items (name, description, category, icon, url) VALUES (?,?,?,?,?)');
      ins.run('入职申请', '提交入职材料并办理入职手续', '人事申请', '📋', '/self-service/onboarding');
      ins.run('转正申请', '试用期结束后申请转为正式员工', '人事申请', '✅', '/self-service/regularization');
      ins.run('调岗申请', '申请调整工作岗位或部门', '人事申请', '🔄', '/self-service/transfer');
      ins.run('离职申请', '申请离职并办理离职手续', '人事申请', '🚪', '/self-service/resignation');
      ins.run('请假申请', '申请年假、事假、病假等各类假期', '考勤申请', '🏖️', '/self-service/leave');
	      ins.run('加班申请', '申请工作日或节假日加班', '考勤申请', '⏰', '/self-service/overtime');
	      ins.run('补签申请', '申请补签漏打的考勤记录', '考勤申请', '📝', '/self-service/resign');
	      ins.run('出差申请', '申请因公出差审批', '考勤申请', '✈️', '/self-service/travel');
	      ins.run('用章申请', '申请使用公司公章或合同章', '行政申请', '🔖', '/self-service/seal');
	      ins.run('用车申请', '申请使用公司车辆', '行政申请', '🚗', '/self-service/vehicle');
	      ins.run('办公用品申请', '申请采购办公用品及设备', '行政申请', '🖊️', '/self-service/office-supplies');
	      ins.run('访客申请', '申请访客进入公司并登记', '行政申请', '👤', '/self-service/visitor');
	      	      ins.run('加班申请', '申请工作日或节假日加班', '考勤申请', '⏰', '/self-service/overtime');
	      	      ins.run('补签申请', '申请补签漏打的考勤记录', '考勤申请', '📝', '/self-service/resign');
	      	      ins.run('出差申请', '申请因公出差审批', '考勤申请', '✈️', '/self-service/travel');
	      	      ins.run('用章申请', '申请使用公司公章或合同章', '行政申请', '🔖', '/self-service/seal');
	      	      ins.run('用车申请', '申请使用公司车辆', '行政申请', '🚗', '/self-service/vehicle');
	      	      ins.run('办公用品申请', '申请采购办公用品及设备', '行政申请', '🖊️', '/self-service/office-supplies');
	      	      ins.run('访客申请', '申请访客进入公司并登记', '行政申请', '👤', '/self-service/visitor');
    }

    // Signs
    if ((db.prepare('SELECT COUNT(*) as cnt FROM signs').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO signs (employeeId, documentName, documentType, status, signDate, expireDate, realName) VALUES (?,?,?,?,?,?,?)');
      ins.run(1, '劳动合同-王建国', '合同', '已签署', '2024-01-15', '2027-01-14', '王建国');
      ins.run(1, '保密协议-王建国', '协议', '待签署', null, null, '王建国');
    }

    // Applications
    if ((db.prepare('SELECT COUNT(*) as cnt FROM applications').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO applications (employeeId, applicationType, subType, startDate, endDate, reason, status, realName) VALUES (?,?,?,?,?,?,?,?)');
      ins.run(1, '请假', '年假', '2026-05-15', '2026-05-16', '个人事务', '待审批', '王建国');
      ins.run(1, '出差', '客户拜访', '2026-05-20', '2026-05-22', '拜访上海客户', '已通过', '王建国');
    }

    // Module Meta
    if ((db.prepare('SELECT COUNT(*) as cnt FROM module_meta').get() as {cnt:number}).cnt === 0) {
      const ins = db.prepare('INSERT INTO module_meta (title, description, icon) VALUES (?,?,?)');
      const metas: [string, string, string][] = [
        ['人员信息','员工档案管理与信息维护','👥'],['录用入职','录用审批与入职流程管理','📋'],
        ['任职管理','员工转正、调动、晋升管理','📈'],['合同协议','劳动合同与协议管理','📝'],
        ['人员子集','自定义人员信息集合管理','📊'],['组织管理','组织架构与部门管理','🏢'],
        ['职务体系','职务、职级、职位族管理','🏷️'],['编制管理','人员编制规划与管控','📐'],
        ['职责转交','员工离职/调动职责交接管理','🔄'],['数据分析','人力资源数据统计与分析','📈'],
        ['设置','模块参数配置与管理','⚙️'],['干部档案','干部人员档案信息管理','📁'],
        ['薪资档案','员工薪资档案信息管理','💰'],['薪酬核算','月度薪酬核算与发放','🧮'],
        ['核算相关数据','薪酬核算相关辅助数据','📊'],['社保管理','社会保险缴纳与管理','🏥'],
        ['薪酬支付','薪酬发放与银行对接','💳'],['薪酬激励','奖金、股权等激励管理','🎯'],
        ['预算管理','人力成本预算编制与管理','📊'],['统计分析','薪酬与成本数据统计分析','📈'],
        ['考勤综合查询','员工考勤数据综合查询','🔍'],['考勤档案','员工考勤档案管理','📋'],
        ['员工','员工考勤信息维护','👤'],['排班管理','员工排班计划管理','📅'],
        ['考勤管理','考勤规则与异常处理','⏰'],['考勤申请','考勤相关申请审批','📝'],
        ['假期管理','员工假期额度与规则管理','🏖️'],['打卡数据','员工打卡原始数据管理','📱'],
        ['知识库管理','企业知识库内容管理','📚'],['词库管理','企业词库与术语管理','🔤'],
        ['首页','招聘管理系统首页','🏠'],['仪表盘','招聘数据可视化仪表盘','📊'],
        ['招聘需求','招聘需求提报与管理','📋'],['职位','招聘职位管理','💼'],
        ['项目','招聘项目管理','📁'],['应聘者','应聘者信息管理','👥'],
        ['面试','面试安排与管理','🎯'],['预约面试','面试时间预约管理','📅'],
        ['猎头推荐','猎头推荐候选人管理','🔍'],['RPO推荐','RPO服务商推荐管理','🤝'],
        ['人才库','企业人才库管理','🗄️'],['导出PRO信息','PRO信息数据导出','📥'],
        ['导出猎头推荐信息','猎头推荐数据导出','📤'],['数据看板','校招数据可视化看板','📊'],
        ['应聘者管理','校招应聘者信息管理','👥'],['面试管理','校招面试流程管理','🎯'],
        ['面试标准','面试评价标准管理','📏'],['面试官赋能','面试官培训与认证','🎓'],
        ['流程监控','审批流程实时监控','📡'],['流程管理','审批流程设计与配置','⚙️'],
        ['管理员委托','审批权限委托管理','👤'],['祝福管理','员工生日/入职周年祝福','🎂'],
        ['企业勋章管理','企业勋章发放与管理','🏅'],['企业标签管理','企业文化标签管理','🏷️'],
        ['打赏管理','员工打赏与积分管理','💝'],['频道管理','动态频道分类管理','📺'],
        ['内容管理','动态内容审核与管理','📝'],['动态设置','企业动态功能配置','⚙️'],
        ['开具证明','员工证明开具管理','📄'],['工作台','推荐运营工作台','🖥️'],
        ['奖金管理','推荐奖金发放管理','💰'],['积分管理','推荐积分规则与管理','⭐'],
        ['推荐记录','员工推荐记录查询','📋'],['校园大使工作台','校园大使运营工作台','🎓'],
        ['人员管理','参与人员信息管理','👥'],['推荐管理','推荐信息管理','📋'],
        ['奖励规则管理','奖励规则配置','⚙️'],['奖励规则','推荐奖励规则配置','📏'],
        ['资源管理','培训资源与素材管理','📚'],['培训计划','年度培训计划管理','📅'],
        ['培训实施','培训执行与跟踪','🎯'],['考试管理','培训考试与测评','📝'],
        ['师资管理','讲师资源管理','🎓'],['数据报表','学习数据统计报表','📊'],
        ['运营中心','学习平台运营管理','🏢'],['问卷','问卷调查管理','📋'],
        ['问卷模板','问卷模板管理','📄'],['问卷分类','问卷分类管理','📂'],
        ['问卷管理','北森问卷系统管理','📋'],['我的主题','个人主题定制','🎨'],
        ['系统主题','系统主题管理','🎨'],['我的设置','个人偏好设置','⚙️'],
        ['人员关系映射表','开放应用人员关系映射','🔗'],['开放应用帐号','开放应用帐号管理','👤'],
        ['操作日志','系统操作日志查询','📋'],['接口域名映射','开放接口域名配置','🌐'],
        ['接口管理','开放API接口管理','🔌'],['应用设置','北森iTalent应用配置','⚙️'],
        ['数据变更日志','数据变更记录查询','📝'],['签到日志','员工签到记录查询','📍'],
        ['归档查询','历史数据归档查询','🗄️'],['管理后台首页','企业管理后台首页','🏠'],
        ['用户管理','系统用户帐号管理','👥'],['权限管理','系统权限与角色管理','🔐'],
        ['组织架构','企业组织架构管理','🏢'],['数据导入','数据批量导入管理','📥'],
        ['企业安全','企业安全策略管理','🛡️'],['日志审计','系统安全审计日志','📋'],
        ['许可管理','系统许可证管理','📜'],['流程矩阵（新）','新版流程矩阵配置','🔀'],
        ['流程矩阵','流程矩阵配置管理','🔀'],['语言与时区','系统语言与时区设置','🌍'],
      ];
      for (const m of metas) ins.run(...m);
    }
  });
  txn();
}

// Initialize and seed (deferred — call from index.ts after initDB)
export function initAllRoutes() {
  initAllTables();
  seedAllData();
}

// ========== API ROUTES ==========

// --- Quick Apps ---
router.get('/apps', (req, res) => {
  const category = req.query.category as string | undefined;
  if (category) {
    const rows = db.prepare('SELECT * FROM quick_apps WHERE category = ? ORDER BY sortOrder').all(category);
    res.json({ data: rows });
  } else {
    const rows = db.prepare('SELECT * FROM quick_apps ORDER BY category, sortOrder').all();
    res.json({ data: rows });
  }
});

// --- Notifications ---
router.get('/notifications', (req, res) => {
  const page = Number(req.query.page) || 1;
  const pageSize = Number(req.query.pageSize) || 20;
  const rows = db.prepare('SELECT * FROM notifications ORDER BY createdAt DESC LIMIT ? OFFSET ?').all(pageSize, (page - 1) * pageSize);
  const total = (db.prepare('SELECT COUNT(*) as cnt FROM notifications').get() as {cnt:number}).cnt;
  res.json({ data: rows, total });
});
router.put('/notifications/:id/read', (req, res) => {
  db.prepare('UPDATE notifications SET "read" = 1 WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Announcements ---
router.get('/announcements', (req, res) => {
  const category = req.query.category as string;
  let rows;
  if (category) rows = db.prepare('SELECT * FROM announcements WHERE category = ? ORDER BY createdAt DESC').all(category);
  else rows = db.prepare('SELECT * FROM announcements ORDER BY createdAt DESC').all();
  res.json({ data: rows });
});
router.get('/announcements/latest', (_req, res) => {
  const rows = db.prepare('SELECT * FROM announcements ORDER BY createdAt DESC LIMIT 5').all();
  res.json(rows);
});

// --- Dynamic / Feed ---
router.get('/dynamic/posts', (_req, res) => {
  const rows = db.prepare('SELECT * FROM feed_posts ORDER BY createdAt DESC').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/dynamic/posts', validate([
    { field: 'author', required: true, minLength: 1 },
    { field: 'content', required: true, minLength: 1 },
    { field: 'dept' },
    { field: 'type' },
  ]), (req, res) => {
  const { author, dept, content, type } = req.body;
  if (!author || !content) return res.status(400).json({ error: 'author and content required' });
  const result = db.prepare('INSERT INTO feed_posts (author, dept, content, type) VALUES (?,?,?,?)').run(author, dept || '', content, type || 'post');
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/dynamic/posts/:id', validate([
    { field: 'author' },
    { field: 'dept' },
    { field: 'content' },
    { field: 'type' },
  ]), (req, res) => {
  const { author, dept, content, type } = req.body;
  db.prepare('UPDATE feed_posts SET author=COALESCE(?,author), dept=COALESCE(?,dept), content=COALESCE(?,content), type=COALESCE(?,type) WHERE id=?').run(author, dept, content, type, req.params.id);
  res.json({ success: true });
});
router.delete('/dynamic/posts/:id', (req, res) => {
  db.prepare('DELETE FROM feed_posts WHERE id=?').run(req.params.id);
  res.json({ success: true });
});
router.post('/dynamic/posts/:id/like', (req, res) => {
  const post = db.prepare('SELECT * FROM feed_posts WHERE id=?').get(req.params.id) as any;
  if (!post) return res.status(404).json({ error: 'Post not found' });
  db.prepare('UPDATE feed_posts SET likes = likes + 1 WHERE id=?').run(req.params.id);
  res.json({ success: true, likes: post.likes + 1 });
});
router.post('/dynamic/posts/:id/comment', (req, res) => {
  const post = db.prepare('SELECT * FROM feed_posts WHERE id=?').get(req.params.id) as any;
  if (!post) return res.status(404).json({ error: 'Post not found' });
  db.prepare('UPDATE feed_posts SET comments = comments + 1 WHERE id=?').run(req.params.id);
  res.json({ success: true, comments: post.comments + 1 });
});
router.post('/dynamic/posts/:id/share', (req, res) => {
  const post = db.prepare('SELECT * FROM feed_posts WHERE id=?').get(req.params.id) as any;
  if (!post) return res.status(404).json({ error: 'Post not found' });
  db.prepare('UPDATE feed_posts SET shares = shares + 1 WHERE id=?').run(req.params.id);
  res.json({ success: true, shares: post.shares + 1 });
});
router.get('/dynamic/online', (_req, res) => {
  const rows = db.prepare("SELECT e.realName as name, d.name as dept, SUBSTR(e.realName, 1, 1) as avatar FROM employees e LEFT JOIN departments d ON e.departmentId = d.id WHERE e.employeeStatus = '在职' LIMIT 20").all();
  res.json(rows);
});

// --- Approval ---
router.get('/approval/items', (req, res) => {
  const status = req.query.status as string;
  const page = Number(req.query.page) || 1;
  const pageSize = Number(req.query.pageSize) || 20;
  let rows; let total;
  if (status) {
    rows = db.prepare('SELECT * FROM approval_items WHERE status = ? ORDER BY createdAt DESC LIMIT ? OFFSET ?').all(status, pageSize, (page - 1) * pageSize);
    total = (db.prepare('SELECT COUNT(*) as cnt FROM approval_items WHERE status = ?').get(status) as {cnt:number}).cnt;
  } else {
    rows = db.prepare('SELECT * FROM approval_items ORDER BY createdAt DESC LIMIT ? OFFSET ?').all(pageSize, (page - 1) * pageSize);
    total = (db.prepare('SELECT COUNT(*) as cnt FROM approval_items').get() as {cnt:number}).cnt;
  }
  res.json({ data: rows, total });
});
router.get('/approval/pending/count', (_req, res) => {
  const cnt = (db.prepare("SELECT COUNT(*) as cnt FROM approval_items WHERE status = '待处理'").get() as {cnt:number}).cnt;
  res.json({ count: cnt });
});
router.post('/approval/items', validate([
    { field: 'title', required: true, minLength: 1 },
    { field: 'type' },
    { field: 'status' },
    { field: 'applicant' },
    { field: 'dept' },
    { field: 'time' },
    { field: 'urgency' },
    { field: 'employeeId', type: 'number' },
  ]), (req, res) => {
  const { title, type, status, applicant, dept, time, urgency, employeeId } = req.body;
  const r = db.prepare('INSERT INTO approval_items (title, type, status, applicant, dept, time, urgency, employeeId) VALUES (?,?,?,?,?,?,?,?)').run(title, type || '请假', status || '待处理', applicant, dept, time, urgency, employeeId);
  res.status(201).json({ id: r.lastInsertRowid });
});
router.put('/approval/items/:id', validate([
    { field: 'title' },
    { field: 'type' },
    { field: 'status' },
    { field: 'applicant' },
    { field: 'dept' },
    { field: 'time' },
    { field: 'urgency' },
  ]), (req, res) => {
  const { title, type, status, applicant, dept, time, urgency } = req.body;
  db.prepare('UPDATE approval_items SET title=COALESCE(?,title), type=COALESCE(?,type), status=COALESCE(?,status), applicant=COALESCE(?,applicant), dept=COALESCE(?,dept), time=COALESCE(?,time), urgency=COALESCE(?,urgency) WHERE id=?').run(title, type, status, applicant, dept, time, urgency, req.params.id);
  res.json({ success: true });
});
router.delete('/approval/items/:id', (req, res) => {
  db.prepare('DELETE FROM approval_items WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// Approval delegates
router.get('/approval/delegates', (_req, res) => {
  const rows = db.prepare('SELECT * FROM approval_delegates ORDER BY createdAt DESC').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/approval/delegates', validate([
    { field: 'delegator', required: true },
    { field: 'delegate', required: true },
    { field: 'types' },
    { field: 'startDate' },
    { field: 'endDate' },
    { field: 'status' },
    { field: 'employeeId', type: 'number' },
  ]), (req, res) => {
  const { delegator, delegate, types, startDate, endDate, status, employeeId } = req.body;
  const r = db.prepare('INSERT INTO approval_delegates (delegator, delegate, types, startDate, endDate, status, employeeId) VALUES (?,?,?,?,?,?,?)').run(delegator, delegate, types, startDate, endDate, status, employeeId);
  res.status(201).json({ id: r.lastInsertRowid });
});
router.put('/approval/delegates/:id', validate([
    { field: 'delegator' },
    { field: 'delegate' },
    { field: 'types' },
    { field: 'startDate' },
    { field: 'endDate' },
    { field: 'status' },
  ]), (req, res) => {
  const { delegator, delegate, types, startDate, endDate, status } = req.body;
  db.prepare('UPDATE approval_delegates SET delegator=COALESCE(?,delegator), delegate=COALESCE(?,delegate), types=COALESCE(?,types), startDate=COALESCE(?,startDate), endDate=COALESCE(?,endDate), status=COALESCE(?,status) WHERE id=?').run(delegator, delegate, types, startDate, endDate, status, req.params.id);
  res.json({ success: true });
});
router.delete('/approval/delegates/:id', (req, res) => {
  db.prepare('DELETE FROM approval_delegates WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// Approval opinions
router.get('/approval/opinions', (_req, res) => {
  const rows = db.prepare('SELECT * FROM approval_opinions ORDER BY usedCount DESC').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/approval/opinions', validate([
    { field: 'text', required: true, minLength: 1 },
    { field: 'category' },
  ]), (req, res) => {
  const { text, category } = req.body;
  const r = db.prepare('INSERT INTO approval_opinions (text, category) VALUES (?,?)').run(text, category || '常用');
  res.status(201).json({ id: r.lastInsertRowid });
});
router.put('/approval/opinions/:id', validate([
    { field: 'text' },
    { field: 'category' },
  ]), (req, res) => {
  const { text, category } = req.body;
  db.prepare('UPDATE approval_opinions SET text=COALESCE(?,text), category=COALESCE(?,category) WHERE id=?').run(text, category, req.params.id);
  res.json({ success: true });
});
router.delete('/approval/opinions/:id', (req, res) => {
  db.prepare('DELETE FROM approval_opinions WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Culture ---
router.get('/culture/medals', (_req, res) => {
  const rows = db.prepare('SELECT * FROM enterprise_medals ORDER BY createdAt DESC').all();
  res.json({ data: rows });
});
router.get('/culture/blessings', (_req, res) => {
  const rows = db.prepare('SELECT * FROM blessing_records ORDER BY createdAt DESC').all();
  res.json({ data: rows });
});
router.get('/culture/tags', (_req, res) => {
  const rows = db.prepare('SELECT * FROM enterprise_tags ORDER BY createdAt DESC').all();
  res.json({ data: rows });
});
router.get('/culture/rewards', (_req, res) => {
  const rows = db.prepare('SELECT * FROM reward_records ORDER BY createdAt DESC').all();
  res.json({ data: rows });
});
router.get('/culture/stats', (_req, res) => {
  const totalRewards = (db.prepare('SELECT COUNT(*) as cnt FROM reward_records').get() as {cnt:number}).cnt;
  const totalMedals = (db.prepare('SELECT COUNT(*) as cnt FROM enterprise_medals').get() as {cnt:number}).cnt;
  const totalBlessings = (db.prepare('SELECT COUNT(*) as cnt FROM blessing_records').get() as {cnt:number}).cnt;
  const totalTags = (db.prepare('SELECT COUNT(*) as cnt FROM enterprise_tags').get() as {cnt:number}).cnt;
  res.json({ totalRewards, totalMedals, totalBlessings, totalTags });
});
router.post('/culture/blessings', validate([
    { field: 'employeeName', required: true },
    { field: 'event' },
    { field: 'type' },
    { field: 'message' },
  ]), (req, res) => {
  const { employeeName, event, type, message } = req.body;
  const r = db.prepare('INSERT INTO blessing_records (employeeName, event, type, message, eventDate) VALUES (?,?,?,?,?)').run(employeeName, event || '', type || 'birthday', message || '', new Date().toISOString().slice(0, 10));
  res.status(201).json({ id: r.lastInsertRowid });
});
router.post('/culture/medals', validate([
    { field: 'name', required: true },
    { field: 'level' },
    { field: 'description' },
  ]), (req, res) => {
  const { name, level, description } = req.body;
  const r = db.prepare('INSERT INTO enterprise_medals (name, level, description) VALUES (?,?,?)').run(name, level || '铜', description || '');
  res.status(201).json({ id: r.lastInsertRowid });
});
router.post('/culture/tags', validate([
    { field: 'name', required: true },
    { field: 'color' },
    { field: 'description' },
  ]), (req, res) => {
  const { name, color, description } = req.body;
  const r = db.prepare('INSERT INTO enterprise_tags (name, color, description) VALUES (?,?,?)').run(name, color || '#3370ff', description || '');
  res.status(201).json({ id: r.lastInsertRowid });
});
router.post('/culture/rewards', validate([
    { field: 'toEmployeeName', required: true },
    { field: 'amount', type: 'number' },
    { field: 'reason' },
  ]), (req, res) => {
  const { toEmployeeName, amount, reason } = req.body;
  const r = db.prepare('INSERT INTO reward_records (toEmployeeName, amount, reason, rewardTime) VALUES (?,?,?,?)').run(toEmployeeName, Number(amount) || 0, reason || '', new Date().toISOString().slice(0, 16));
  res.status(201).json({ id: r.lastInsertRowid });
});
router.put('/culture/tags/:id', validate([
    { field: 'name' },
    { field: 'color' },
    { field: 'description' },
  ]), (req, res) => {
  const { name, color, description } = req.body;
  db.prepare('UPDATE enterprise_tags SET name=COALESCE(?,name), color=COALESCE(?,color), description=COALESCE(?,description) WHERE id=?').run(name, color, description, req.params.id);
  res.json({ success: true });
});
router.put('/culture/medals/:id', validate([
    { field: 'name' },
    { field: 'level' },
    { field: 'description' },
  ]), (req, res) => {
  const { name, level, description } = req.body;
  db.prepare('UPDATE enterprise_medals SET name=COALESCE(?,name), level=COALESCE(?,level), description=COALESCE(?,description) WHERE id=?').run(name, level, description, req.params.id);
  res.json({ success: true });
});
router.put('/culture/blessings/:id', validate([
    { field: 'employeeName' },
    { field: 'event' },
    { field: 'type' },
    { field: 'message' },
  ]), (req, res) => {
  const { employeeName, event, type, message } = req.body;
  db.prepare('UPDATE blessing_records SET employeeName=COALESCE(?,employeeName), event=COALESCE(?,event), type=COALESCE(?,type), message=COALESCE(?,message) WHERE id=?').run(employeeName, event, type, message, req.params.id);
  res.json({ success: true });
});
router.put('/culture/rewards/:id', validate([
    { field: 'toEmployeeName' },
    { field: 'amount', type: 'number' },
    { field: 'reason' },
  ]), (req, res) => {
  const { toEmployeeName, amount, reason } = req.body;
  db.prepare('UPDATE reward_records SET toEmployeeName=COALESCE(?,toEmployeeName), amount=COALESCE(?,amount), reason=COALESCE(?,reason) WHERE id=?').run(toEmployeeName, amount != null ? Number(amount) : null, reason, req.params.id);
  res.json({ success: true });
});
router.delete('/culture/medals/:id', (req, res) => {
  db.prepare('DELETE FROM enterprise_medals WHERE id=?').run(req.params.id);
  res.json({ success: true });
});
router.delete('/culture/blessings/:id', (req, res) => {
  db.prepare('DELETE FROM blessing_records WHERE id=?').run(req.params.id);
  res.json({ success: true });
});
router.delete('/culture/tags/:id', (req, res) => {
  db.prepare('DELETE FROM enterprise_tags WHERE id=?').run(req.params.id);
  res.json({ success: true });
});
router.delete('/culture/rewards/:id', (req, res) => {
  db.prepare('DELETE FROM reward_records WHERE id=?').run(req.params.id);
  res.json({ success: true });
});

// --- Positions ---
router.get('/positions', (_req, res) => {
  const positions = db.prepare('SELECT p.*, d.name as department FROM positions p LEFT JOIN departments d ON p.departmentId = d.id ORDER BY p.id').all();
  res.json(positions);
});
router.post('/positions/batch-update', (req, res) => {
  const { ids, data } = req.body;
  if (!ids || !Array.isArray(ids) || ids.length === 0) return res.status(400).json({ error: 'ids required' });
  const ALLOWED_COLUMNS = new Set(['name', 'departmentId', 'rank']);
  const sets: string[] = [];
  const values: any[] = [];
  for (const [k, v] of Object.entries(data)) {
    if (!ALLOWED_COLUMNS.has(k)) return res.status(400).json({ error: `Invalid field: ${k}` });
    sets.push(`${k} = ?`); values.push(v);
  }
  if (sets.length === 0) return res.status(400).json({ error: 'no fields to update' });
  values.push(...ids);
  const placeholders = ids.map(() => '?').join(',');
  db.prepare(`UPDATE positions SET ${sets.join(', ')} WHERE id IN (${placeholders})`).run(...values);
  res.json({ success: true });
});
router.put('/positions/:id', validate([
    { field: 'name' },
    { field: 'departmentId', type: 'number' },
    { field: 'rank' },
    { field: 'category' },
  ]), (req, res) => {
  const { name, departmentId, rank, category } = req.body;
  db.prepare('UPDATE positions SET name=COALESCE(?,name), departmentId=COALESCE(?,departmentId), rank=COALESCE(?,rank), category=COALESCE(?,category) WHERE id=?').run(name, departmentId != null ? Number(departmentId) : null, rank, category, req.params.id);
  res.json({ success: true });
});

// --- Recruit ---
router.get('/recruit/demands', (_req, res) => {
  const rows = db.prepare('SELECT * FROM recruit_demands ORDER BY createdAt DESC').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/recruit/demands', validate([
    { field: 'employeeId', type: 'number' },
    { field: 'departmentName' },
    { field: 'positionName' },
    { field: 'count', type: 'number' },
    { field: 'status' },
    { field: 'urgency' },
    { field: 'deadline' },
    { field: 'realName' },
  ]), (req, res) => {
  const { employeeId, departmentName, positionName, count, status, urgency, deadline, realName } = req.body;
  const r = db.prepare('INSERT INTO recruit_demands (employeeId, departmentName, positionName, count, status, urgency, deadline, realName) VALUES (?,?,?,?,?,?,?,?)').run(employeeId, departmentName, positionName, count || 1, status || '进行中', urgency, deadline, realName);
  res.status(201).json({ id: r.lastInsertRowid });
});
router.put('/recruit/demands/:id', validate([
    { field: 'departmentName' },
    { field: 'positionName' },
    { field: 'count', type: 'number' },
    { field: 'status' },
    { field: 'urgency' },
    { field: 'deadline' },
  ]), (req, res) => {
  const { departmentName, positionName, count, status, urgency, deadline } = req.body;
  db.prepare('UPDATE recruit_demands SET departmentName=COALESCE(?,departmentName), positionName=COALESCE(?,positionName), count=COALESCE(?,count), status=COALESCE(?,status), urgency=COALESCE(?,urgency), deadline=COALESCE(?,deadline) WHERE id=?').run(departmentName, positionName, count, status, urgency, deadline, req.params.id);
  res.json({ success: true });
});
router.delete('/recruit/demands/:id', (req, res) => {
  db.prepare('DELETE FROM recruit_demands WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

router.get('/recruit/resumes', (_req, res) => {
  const rows = db.prepare('SELECT * FROM recruit_resumes ORDER BY createdAt DESC').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/recruit/resumes', validate([
    { field: 'candidateName', required: true },
    { field: 'gender' },
    { field: 'education' },
    { field: 'applyPosition' },
    { field: 'status' },
    { field: 'source' },
  ]), (req, res) => {
  const { candidateName, gender, education, applyPosition, status, source } = req.body;
  const r = db.prepare('INSERT INTO recruit_resumes (candidateName, gender, education, applyPosition, status, source) VALUES (?,?,?,?,?,?)').run(candidateName, gender, education, applyPosition, status, source);
  res.status(201).json({ id: r.lastInsertRowid });
});
router.put('/recruit/resumes/:id', validate([
    { field: 'candidateName' },
    { field: 'gender' },
    { field: 'education' },
    { field: 'applyPosition' },
    { field: 'status' },
    { field: 'source' },
  ]), (req, res) => {
  const { candidateName, gender, education, applyPosition, status, source } = req.body;
  db.prepare('UPDATE recruit_resumes SET candidateName=COALESCE(?,candidateName), gender=COALESCE(?,gender), education=COALESCE(?,education), applyPosition=COALESCE(?,applyPosition), status=COALESCE(?,status), source=COALESCE(?,source) WHERE id=?').run(candidateName, gender, education, applyPosition, status, source, req.params.id);
  res.json({ success: true });
});
router.delete('/recruit/resumes/:id', (req, res) => {
  db.prepare('DELETE FROM recruit_resumes WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

router.get('/recruit/interviews', (_req, res) => {
  const rows = db.prepare('SELECT * FROM recruit_interviews ORDER BY createdAt DESC').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/recruit/interviews', validate([
    { field: 'candidateName', required: true },
    { field: 'positionName' },
    { field: 'interviewDate' },
    { field: 'interviewTime' },
    { field: 'interviewer' },
    { field: 'status' },
    { field: 'feedback' },
  ]), (req, res) => {
  const { candidateName, positionName, interviewDate, interviewTime, interviewer, status, feedback } = req.body;
  const r = db.prepare('INSERT INTO recruit_interviews (candidateName, positionName, interviewDate, interviewTime, interviewer, status, feedback) VALUES (?,?,?,?,?,?,?)').run(candidateName, positionName, interviewDate, interviewTime, interviewer, status, feedback);
  res.status(201).json({ id: r.lastInsertRowid });
});
router.put('/recruit/interviews/:id', validate([
    { field: 'candidateName' },
    { field: 'positionName' },
    { field: 'interviewDate' },
    { field: 'interviewTime' },
    { field: 'interviewer' },
    { field: 'status' },
    { field: 'feedback' },
  ]), (req, res) => {
  const { candidateName, positionName, interviewDate, interviewTime, interviewer, status, feedback } = req.body;
  db.prepare('UPDATE recruit_interviews SET candidateName=COALESCE(?,candidateName), positionName=COALESCE(?,positionName), interviewDate=COALESCE(?,interviewDate), interviewTime=COALESCE(?,interviewTime), interviewer=COALESCE(?,interviewer), status=COALESCE(?,status), feedback=COALESCE(?,feedback) WHERE id=?').run(candidateName, positionName, interviewDate, interviewTime, interviewer, status, feedback, req.params.id);
  res.json({ success: true });
});
router.delete('/recruit/interviews/:id', (req, res) => {
  db.prepare('DELETE FROM recruit_interviews WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Logs ---
router.get('/logs', (req, res) => {
  const page = Number(req.query.page) || 1;
  const pageSize = Number(req.query.pageSize) || 20;
  const rows = db.prepare('SELECT * FROM operation_logs ORDER BY createdAt DESC LIMIT ? OFFSET ?').all(pageSize, (page - 1) * pageSize);
  const total = (db.prepare('SELECT COUNT(*) as cnt FROM operation_logs').get() as {cnt:number}).cnt;
  res.json({ data: rows, total });
});

// --- Integration ---
router.get('/integration/tasks', (req, res) => {
  const rows = db.prepare('SELECT * FROM integration_tasks ORDER BY createdAt DESC').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/integration/tasks', validate([
    { field: 'taskName', required: true },
    { field: 'employeeId', type: 'number' },
    { field: 'description' },
    { field: 'status' },
    { field: 'category' },
    { field: 'dueDate' },
    { field: 'realName' },
  ]), (req, res) => {
  const { employeeId, taskName, description, status, category, dueDate, realName } = req.body;
  const r = db.prepare('INSERT INTO integration_tasks (employeeId, taskName, description, status, category, dueDate, realName) VALUES (?,?,?,?,?,?,?)').run(employeeId, taskName, description, status || '进行中', category, dueDate, realName);
  res.status(201).json({ id: r.lastInsertRowid });
});
router.put('/integration/tasks/:id', validate([
    { field: 'taskName' },
    { field: 'description' },
    { field: 'status' },
    { field: 'category' },
    { field: 'dueDate' },
  ]), (req, res) => {
  const { taskName, description, status, category, dueDate } = req.body;
  db.prepare('UPDATE integration_tasks SET taskName=COALESCE(?,taskName), description=COALESCE(?,description), status=COALESCE(?,status), category=COALESCE(?,category), dueDate=COALESCE(?,dueDate) WHERE id=?').run(taskName, description, status, category, dueDate, req.params.id);
  res.json({ success: true });
});
router.delete('/integration/tasks/:id', (req, res) => {
  db.prepare('DELETE FROM integration_tasks WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Reports ---
router.get('/reports/subscriptions', (_req, res) => {
  const rows = db.prepare('SELECT * FROM report_subscriptions ORDER BY createdAt DESC').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/reports/subscriptions', validate([
    { field: 'reportName', required: true },
    { field: 'frequency' },
    { field: 'recipients' },
    { field: 'format' },
    { field: 'status' },
    { field: 'nextRun' },
  ]), (req, res) => {
  const { reportName, frequency, recipients, format, status, nextRun } = req.body;
  const r = db.prepare('INSERT INTO report_subscriptions (reportName, frequency, recipients, format, status, nextRun) VALUES (?,?,?,?,?,?)').run(reportName, frequency, recipients, format, status || '启用', nextRun);
  res.status(201).json({ id: r.lastInsertRowid });
});
router.put('/reports/subscriptions/:id', validate([
    { field: 'reportName' },
    { field: 'frequency' },
    { field: 'recipients' },
    { field: 'format' },
    { field: 'status' },
    { field: 'nextRun' },
  ]), (req, res) => {
  const { reportName, frequency, recipients, format, status, nextRun } = req.body;
  db.prepare('UPDATE report_subscriptions SET reportName=COALESCE(?,reportName), frequency=COALESCE(?,frequency), recipients=COALESCE(?,recipients), format=COALESCE(?,format), status=COALESCE(?,status), nextRun=COALESCE(?,nextRun) WHERE id=?').run(reportName, frequency, recipients, format, status, nextRun, req.params.id);
  res.json({ success: true });
});
router.delete('/reports/subscriptions/:id', (req, res) => {
  db.prepare('DELETE FROM report_subscriptions WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});
router.get('/reports', (req, res) => {
  const category = req.query.category as string;
  let rows;
  if (category) rows = db.prepare('SELECT * FROM report_catalog WHERE category = ?').all(category);
  else rows = db.prepare('SELECT * FROM report_catalog').all();
  res.json({ data: rows });
});

// --- Admin ---
router.get('/admin/roles', (_req, res) => {
  const rows = db.prepare('SELECT * FROM system_roles ORDER BY id').all();
  res.json({ data: rows, total: rows.length });
});
router.get('/admin/flows', (_req, res) => {
  const rows = db.prepare('SELECT * FROM approval_flows ORDER BY id').all();
  res.json({ data: rows });
});

// --- Settings ---
router.get('/settings/notifications', (_req, res) => {
  const rows = db.prepare('SELECT * FROM notification_settings ORDER BY id').all();
  res.json({ data: rows, total: rows.length });
});
router.put('/settings/notifications/:id', validate([
    { field: 'emailEnabled', type: 'number' },
    { field: 'smsEnabled', type: 'number' },
    { field: 'appEnabled', type: 'number' },
  ]), (req, res) => {
  const { emailEnabled, smsEnabled, appEnabled } = req.body;
  db.prepare('UPDATE notification_settings SET emailEnabled=COALESCE(?,emailEnabled), smsEnabled=COALESCE(?,smsEnabled), appEnabled=COALESCE(?,appEnabled) WHERE id=?').run(emailEnabled ? 1 : 0, smsEnabled ? 1 : 0, appEnabled ? 1 : 0, req.params.id);
  res.json({ success: true });
});

// --- Open Platform ---
router.get('/open/apps', (_req, res) => {
  const rows = db.prepare('SELECT * FROM integration_apps').all();
  res.json({ data: rows });
});
router.get('/open/mappings', (_req, res) => {
  const rows = db.prepare('SELECT * FROM app_field_mappings').all();
  res.json({ data: rows });
});
router.get('/open/logs', (_req, res) => {
  const rows = db.prepare('SELECT * FROM app_sync_logs ORDER BY createdAt DESC').all();
  res.json({ data: rows });
});
router.get('/open/accounts', (_req, res) => {
  const rows = db.prepare('SELECT * FROM open_accounts').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/open-apps/test-connection', async (req, res) => {
  const { appName } = req.body;
  if (!appName) return res.status(400).json({ error: 'appName required' });
  const started = Date.now();
  try {
    const app = db.prepare('SELECT * FROM quick_apps WHERE name = ?').get(appName) as { id: number; url: string; name: string } | undefined;
    if (!app) {
      return res.json({ success: false, message: '应用不存在', latency: (Date.now() - started) + 'ms' });
    }
    if (!app.url) {
      return res.json({ success: false, message: '应用未配置URL', latency: (Date.now() - started) + 'ms' });
    }
    // Resolve relative URLs against localhost (the app path prefixes)
    const target = app.url.startsWith('http') ? app.url : 'http://localhost:' + (process.env.PORT || 3001) + (app.url.startsWith('/') ? app.url : '/' + app.url);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const response = await fetch(target, { method: 'HEAD', signal: controller.signal });
    clearTimeout(timeout);
    const latency = (Date.now() - started) + 'ms';
    if (response.ok) {
      res.json({ success: true, message: '连接成功', latency });
    } else {
      res.json({ success: false, message: '连接失败: HTTP ' + response.status, latency });
    }
  } catch (err: any) {
    res.json({ success: false, message: '连接失败: ' + (err.message || String(err)), latency: (Date.now() - started) + 'ms' });
  }
});
router.post('/open-apps/bind', validate([
    { field: 'platform', required: true },
    { field: 'account', required: true },
  ]), (req, res) => {
  const { platform, account } = req.body;
  const bindTime = new Date().toISOString().replace('T', ' ').substring(0, 19);
  const result = db.prepare('INSERT INTO open_accounts (platform, account, bindTime, status) VALUES (?,?,?,?)').run(
    platform || req.body['平台'] || '',
    account || req.body['帐号'] || '',
    bindTime,
    '已绑定'
  );
  res.json({ id: result.lastInsertRowid as number });
});
router.delete('/open-apps/unbind/:id', (req, res) => {
  db.prepare('DELETE FROM open_accounts WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Salary ---
router.get('/salary/records', (req, res) => {
  const employeeId = req.query.employeeId;
  const year = req.query.year;
  let rows;
  if (employeeId && year) rows = db.prepare('SELECT * FROM salary_records WHERE employeeId = ? AND month LIKE ? ORDER BY month').all(employeeId, `${year}%`);
  else if (employeeId) rows = db.prepare('SELECT * FROM salary_records WHERE employeeId = ? ORDER BY month DESC').all(employeeId);
  else rows = db.prepare('SELECT * FROM salary_records ORDER BY month DESC LIMIT 50').all();
  res.json({ data: rows, total: rows.length });
});

// --- Transfer ---
router.get('/transfer-records', (req, res) => {
  const status = req.query.status as string;
  let rows;
  if (status) rows = db.prepare('SELECT * FROM transfer_records WHERE status = ? ORDER BY createdAt DESC').all(status);
  else rows = db.prepare('SELECT * FROM transfer_records ORDER BY createdAt DESC').all();
  res.json(rows);
});
router.post('/transfer-records', validate([
    { field: 'employeeId', type: 'number' },
    { field: 'employeeName' },
    { field: 'nickname' },
    { field: 'fromDept' },
    { field: 'toDept' },
    { field: 'fromPosition' },
    { field: 'toPosition' },
    { field: 'transferDate' },
    { field: 'type' },
  ]), (req, res) => {
  const { employeeId, employeeName, nickname, fromDept, toDept, fromPosition, toPosition, transferDate, type } = req.body;
  if (!employeeId || !type) return res.status(400).json({ error: 'employeeId and type required' });
  const result = db.prepare('INSERT INTO transfer_records (employeeId, employeeName, nickname, fromDept, toDept, fromPosition, toPosition, transferDate, type, status, createdAt) VALUES (?,?,?,?,?,?,?,?,?,?,?)').run(
    employeeId, employeeName || '', nickname || '', fromDept || '', toDept || '', fromPosition || '', toPosition || '', transferDate || '', type, '审批中', new Date().toISOString()
  );
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/transfer-records/:id/approve', (req, res) => {
  db.prepare('UPDATE transfer_records SET status = ? WHERE id = ?').run('已完成', req.params.id);
  res.json({ success: true });
});
router.put('/transfer-records/:id/reject', (req, res) => {
  db.prepare('UPDATE transfer_records SET status = ? WHERE id = ?').run('已驳回', req.params.id);
  res.json({ success: true });
});

// --- Headcount ---
router.get('/headcount-plans', (req, res) => {
  const orgName = req.query.orgName as string;
  let rows;
  if (orgName) rows = db.prepare('SELECT * FROM headcount_plans WHERE orgName LIKE ?').all(`%${orgName}%`);
  else rows = db.prepare('SELECT * FROM headcount_plans ORDER BY id').all();
  res.json(rows);
});
router.post('/headcount-plans', validate([
    { field: 'orgName', required: true },
    { field: 'approved', type: 'number' },
    { field: 'filled', type: 'number' },
    { field: 'vacant', type: 'number' },
    { field: 'budgeted', type: 'number' },
    { field: 'year', type: 'number' },
    { field: 'status' },
  ]), (req, res) => {
  const { orgName, approved, filled, vacant, budgeted, year, status } = req.body;
  if (!orgName) return res.status(400).json({ error: 'orgName required' });
  const result = db.prepare('INSERT INTO headcount_plans (orgName, approved, filled, vacant, budgeted, year, status) VALUES (?,?,?,?,?,?,?)').run(orgName, approved || 0, filled || 0, vacant || 0, budgeted || 0, year || new Date().getFullYear(), status || '已批准');
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/headcount-plans/:id', validate([
    { field: 'orgName' },
    { field: 'approved', type: 'number' },
    { field: 'filled', type: 'number' },
    { field: 'vacant', type: 'number' },
    { field: 'budgeted', type: 'number' },
    { field: 'year', type: 'number' },
    { field: 'status' },
  ]), (req, res) => {
  const { orgName, approved, filled, vacant, budgeted, year, status } = req.body;
  db.prepare('UPDATE headcount_plans SET orgName=COALESCE(?,orgName), approved=COALESCE(?,approved), filled=COALESCE(?,filled), vacant=COALESCE(?,vacant), budgeted=COALESCE(?,budgeted), year=COALESCE(?,year), status=COALESCE(?,status) WHERE id=?').run(orgName, approved, filled, vacant, budgeted, year, status, req.params.id);
  res.json({ success: true });
});
router.delete('/headcount-plans/:id', (req, res) => {
  db.prepare('DELETE FROM headcount_plans WHERE id=?').run(req.params.id);
  res.json({ success: true });
});

// --- Organization Analytics ---
router.get('/organization/analytics/trend', (_req, res) => {
  const months = [];
  const labels = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(); d.setMonth(d.getMonth() - i);
    months.push(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`);
    labels.push(`${d.getMonth()+1}月`);
  }
  const currentTotal = (db.prepare("SELECT COUNT(*) as cnt FROM employees WHERE employeeStatus = '在职'").get() as {cnt:number}).cnt;
  const data = months.map((m, idx) => {
    const hired = (db.prepare("SELECT COUNT(*) as cnt FROM employees WHERE hireDate LIKE ?").get(`${m}-%`) as {cnt:number}).cnt;
    const left = (db.prepare("SELECT COUNT(*) as cnt FROM employees WHERE leaveDate LIKE ? AND employeeStatus != '在职'").get(`${m}-%`) as {cnt:number}).cnt;
    return { month: labels[idx], hired, left, netGrowth: hired - left, total: currentTotal };
  });
  res.json(data);
});
router.get('/organization/analytics/turnover', (_req, res) => {
  const resigned = (db.prepare("SELECT COUNT(*) as cnt FROM employees WHERE employeeStatus = '离职'").get() as {cnt:number}).cnt;
  const total = (db.prepare("SELECT COUNT(*) as cnt FROM employees").get() as {cnt:number}).cnt;
  const deptRates = db.prepare(`
    SELECT d.name as dept, COUNT(CASE WHEN e.employeeStatus = '离职' THEN 1 END) as leftCount, COUNT(*) as total
    FROM employees e LEFT JOIN departments d ON e.departmentId = d.id WHERE d.name IS NOT NULL
    GROUP BY d.id HAVING total > 0
  `).all() as { dept: string; leftCount: number; total: number }[];
  const typeRows = db.prepare("SELECT COALESCE(terminationType, '主动离职') as name, COUNT(*) as count FROM employees WHERE employeeStatus = '离职' GROUP BY COALESCE(terminationType, '主动离职')").all() as { name: string; count: number }[];
  res.json({
    totalRate: total > 0 ? Math.round((resigned / total) * 1000) / 10 : 0,
    types: typeRows.length > 0 ? typeRows : [{ name: '主动离职', count: resigned }],
    deptRates: deptRates.map(r => ({ dept: r.dept, rate: r.total > 0 ? Math.round((r.leftCount / r.total) * 1000) / 10 : 0 })),
  });
});
router.get('/organization/analytics/age-groups', (_req, res) => {
  const employees = db.prepare("SELECT birthday FROM employees WHERE employeeStatus = '在职' AND birthday IS NOT NULL").all() as { birthday: string }[];
  const ages: Record<string, number> = { '20-25': 0, '26-30': 0, '31-35': 0, '36-40': 0, '41+': 0 };
  const now = new Date();
  for (const e of employees) {
    const age = now.getFullYear() - new Date(e.birthday).getFullYear();
    if (age <= 25) ages['20-25']++;
    else if (age <= 30) ages['26-30']++;
    else if (age <= 35) ages['31-35']++;
    else if (age <= 40) ages['36-40']++;
    else ages['41+']++;
  }
  if (employees.length === 0) {
    res.json({ data: { '20-25': 0, '26-30': 0, '31-35': 0, '36-40': 0, '41+': 0 }, note: 'No birthday data available' });
  } else {
    res.json({ data: ages });
  }
});

// --- Organization Analytics: Distribution ---
router.get('/organization/analytics/summary', (_req, res) => {
  const total = (db.prepare("SELECT COUNT(*) as cnt FROM employees").get() as {cnt:number}).cnt;
  const deptCount = (db.prepare("SELECT COUNT(*) as cnt FROM departments").get() as {cnt:number}).cnt;
  const maleCount = (db.prepare("SELECT COUNT(*) as cnt FROM employees WHERE gender IN ('男','male')").get() as {cnt:number}).cnt;
  const femaleCount = (db.prepare("SELECT COUNT(*) as cnt FROM employees WHERE gender IN ('女','female')").get() as {cnt:number}).cnt;
  res.json({ totalEmployees: total, departmentCount: deptCount, maleCount, femaleCount, genderUnknown: total - maleCount - femaleCount });
});

router.get('/organization/analytics/distribution/department', (_req, res) => {
  const total = (db.prepare("SELECT COUNT(*) as cnt FROM employees").get() as {cnt:number}).cnt;
  const rows = db.prepare(`
    SELECT d.name, COUNT(e.id) as cnt FROM employees e
    LEFT JOIN departments d ON e.departmentId = d.id
    WHERE d.name IS NOT NULL GROUP BY d.id ORDER BY cnt DESC
  `).all() as { name: string; cnt: number }[];
  res.json(rows.map(r => ({ name: r.name, count: r.cnt, percentage: total > 0 ? ((r.cnt / total) * 100).toFixed(1) : '0' })));
});

router.get('/organization/analytics/distribution/employment-type', (_req, res) => {
  const total = (db.prepare("SELECT COUNT(*) as cnt FROM employees").get() as {cnt:number}).cnt;
  const rows = db.prepare("SELECT employmentType as name, COUNT(*) as cnt FROM employees GROUP BY employmentType ORDER BY cnt DESC").all() as { name: string; cnt: number }[];
  res.json(rows.map(r => ({ name: r.name, count: r.cnt, percentage: total > 0 ? ((r.cnt / total) * 100).toFixed(1) : '0' })));
});

router.get('/organization/analytics/distribution/status', (_req, res) => {
  const total = (db.prepare("SELECT COUNT(*) as cnt FROM employees").get() as {cnt:number}).cnt;
  const rows = db.prepare("SELECT employeeStatus as name, COUNT(*) as cnt FROM employees GROUP BY employeeStatus ORDER BY cnt DESC").all() as { name: string; cnt: number }[];
  res.json(rows.map(r => ({ name: r.name, count: r.cnt, percentage: total > 0 ? ((r.cnt / total) * 100).toFixed(1) : '0' })));
});

router.get('/organization/analytics/distribution/gender', (_req, res) => {
  const maleCount = (db.prepare("SELECT COUNT(*) as cnt FROM employees WHERE gender IN ('男','male')").get() as {cnt:number}).cnt;
  const femaleCount = (db.prepare("SELECT COUNT(*) as cnt FROM employees WHERE gender IN ('女','female')").get() as {cnt:number}).cnt;
  const total = (db.prepare("SELECT COUNT(*) as cnt FROM employees").get() as {cnt:number}).cnt;
  res.json({ maleCount, femaleCount, unknown: total - maleCount - femaleCount });
});

// --- Report Export ---
router.get('/reports/:id/export', (req, res) => {
  const report = db.prepare('SELECT * FROM report_catalog WHERE id = ?').get(req.params.id) as { id: number; name: string; description: string; icon: string; category: string; createdAt: string } | undefined;
  if (!report) { res.status(404).json({ error: '报表不存在' }); return; }
  // Generate CSV as export
  let csv = '';
  // Common CSV generation helper
  const rowsToCsv = (rows: Record<string, unknown>[]) => {
    if (rows.length === 0) return '';
    const keys = Object.keys(rows[0]);
    return keys.join(',') + '\n' + rows.map(r => keys.map(k => `"${r[k] ?? ''}"`).join(',')).join('\n');
  };
  if (report.category === '组织' || report.category === '人事') {
    csv = rowsToCsv(db.prepare("SELECT realName as 姓名, gender as 性别, email as 邮箱, phone as 电话, employmentType as 用工类型, employeeStatus as 状态 FROM employees").all() as Record<string, unknown>[]);
  } else if (report.category === '考勤') {
    csv = rowsToCsv(db.prepare("SELECT e.realName as 姓名, a.date as 日期, a.checkIn as 签到, a.checkOut as 签退, a.status as 状态 FROM attendance_records a LEFT JOIN employees e ON a.employeeId = e.id ORDER BY a.date DESC LIMIT 1000").all() as Record<string, unknown>[]);
  } else if (report.category === '薪酬') {
    csv = rowsToCsv(db.prepare("SELECT e.realName as 姓名, s.month as 月份, s.gross as 应发, s.net as 实发, s.base as 基本工资, s.bonus as 奖金, s.allowance as 补贴, s.insurance as 社保, s.tax as 个税 FROM salary_records s LEFT JOIN employees e ON s.employeeId = e.id ORDER BY s.month DESC").all() as Record<string, unknown>[]);
  } else if (report.category === '招聘') {
    csv = rowsToCsv(db.prepare("SELECT position as 职位, department as 部门, demandCount as 需求数, filledCount as 已入职, status as 状态 FROM recruit_demands").all() as Record<string, unknown>[]);
  } else {
    csv = `名称,描述,分类,创建时间\n"${report.name}","${report.description}","${report.category}","${report.createdAt}"\n`;
  }
  const bom = '﻿';
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(report.name)}.csv"`);
  res.send(bom + csv);
});

// --- Dashboard Module Stats ---
router.get('/dashboard/module-stats', (_req, res) => {
  const empTotal = (db.prepare("SELECT COUNT(*) as cnt FROM employees").get() as {cnt:number}).cnt;
  const empActive = (db.prepare("SELECT COUNT(*) as cnt FROM employees WHERE employeeStatus = '在职'").get() as {cnt:number}).cnt;
  const newThisMonth = (db.prepare("SELECT COUNT(*) as cnt FROM employees WHERE hireDate >= date('now','start of month')").get() as {cnt:number}).cnt;
  const empResigned = (db.prepare("SELECT COUNT(*) as cnt FROM employees WHERE employeeStatus = '离职'").get() as {cnt:number}).cnt;
  const deptCount = (db.prepare("SELECT COUNT(*) as cnt FROM departments").get() as {cnt:number}).cnt;
  const posCount = (db.prepare("SELECT COUNT(*) as cnt FROM positions").get() as {cnt:number}).cnt;
  const contractTotal = (db.prepare("SELECT COUNT(*) as cnt FROM contracts").get() as {cnt:number}).cnt;
  const contractActive = (db.prepare("SELECT COUNT(*) as cnt FROM contracts WHERE status IN ('生效中','有效')").get() as {cnt:number}).cnt;
  const contractExpiring = db.prepare("SELECT COUNT(*) as cnt FROM contracts WHERE endDate <= date('now','+30 days') AND endDate >= date('now') AND status IN ('生效中','有效')").get() as {cnt:number};
  const attendanceToday = (db.prepare("SELECT COUNT(DISTINCT employeeId) as cnt FROM attendance_records WHERE date = date('now')").get() as {cnt:number}).cnt;
  const subsets = (db.prepare("SELECT COUNT(*) as cnt FROM subsets").get() as {cnt:number}).cnt;
  const transferPending = (db.prepare("SELECT COUNT(*) as cnt FROM transfer_records WHERE status = '审批中'").get() as {cnt:number}).cnt;

  res.json({
    employee: { total: empTotal, active: empActive, resigned: empResigned, newThisMonth },
    organization: { departments: deptCount, positions: posCount },
    contract: { total: contractTotal, active: contractActive, expiringSoon: contractExpiring.cnt },
    attendance: { today: attendanceToday, rate: empActive > 0 ? Math.round((attendanceToday / empActive) * 1000) / 10 : 0 },
    subsets: { count: subsets },
    transfer: { pending: transferPending },
  });
});

// --- Contracts (global) ---
router.get('/contracts', (_req, res) => {
  const rows = db.prepare(`
    SELECT c.*, e.realName as employeeName, e.nickname as employeeNickname, d.name as department
    FROM contracts c
    LEFT JOIN employees e ON c.employeeId = e.id
    LEFT JOIN departments d ON e.departmentId = d.id
    ORDER BY c.createdAt DESC
  `).all();
  res.json(rows);
});

// --- Leave Balances ---
router.get('/leave-balances', (req, res) => {
  const employeeId = req.query.employeeId;
  let rows;
  if (employeeId) rows = db.prepare('SELECT * FROM leave_balances WHERE employeeId = ?').all(employeeId);
  else rows = db.prepare('SELECT * FROM leave_balances').all();
  res.json({ data: rows, total: rows.length });
});

// --- Attman Settings ---
router.get('/attman/settings', (_req, res) => {
  const rows = db.prepare('SELECT * FROM attman_settings').all();
  res.json({ data: rows });
});

// --- Leave Policies ---
router.get('/leave-policies', (_req, res) => {
  const rows = db.prepare('SELECT * FROM leave_policies').all();
  res.json({ data: rows });
});

// --- Approval Chains ---
router.get('/approval-chains', (_req, res) => {
  const rows = db.prepare('SELECT * FROM approval_chains ORDER BY orderNum').all();
  res.json({ data: rows });
});

// --- Notification Rules ---
router.get('/notification-rules', (_req, res) => {
  const rows = db.prepare('SELECT * FROM notification_rules').all();
  res.json({ data: rows });
});

// --- License Info ---
router.get('/license-info', (_req, res) => {
  const row = db.prepare('SELECT * FROM license_info LIMIT 1').get();
  res.json({ data: row });
});

// --- Mentors ---
router.get('/mentors', (req, res) => {
  const employeeId = req.query.employeeId;
  let rows;
  if (employeeId) rows = db.prepare('SELECT * FROM mentors WHERE employeeId = ?').all(employeeId);
  else rows = db.prepare('SELECT * FROM mentors').all();
  res.json({ data: rows, total: rows.length });
});

// --- Subsets ---
router.get('/subsets', (_req, res) => {
  const rows = db.prepare('SELECT * FROM subsets').all();
  res.json({ data: rows });
});
router.post('/subsets', validate([
    { field: 'name', required: true },
    { field: 'type' },
    { field: 'count', type: 'number' },
    { field: 'description' },
  ]), (req, res) => {
  const { name, type, count, description } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  const r = db.prepare('INSERT INTO subsets (name, type, count, description) VALUES (?,?,?,?)').run(name, type || '', count || 0, description || '');
  res.status(201).json({ id: r.lastInsertRowid });
});
router.get('/subset-types', (_req, res) => {
  const rows = db.prepare('SELECT * FROM subset_types ORDER BY sortOrder').all();
  res.json({ data: rows });
});

// --- Templates ---
router.get('/templates', (req, res) => {
  const type = req.query.type as string;
  let rows;
  if (type) rows = db.prepare('SELECT * FROM templates WHERE type = ?').all(type);
  else rows = db.prepare('SELECT * FROM templates').all();
  res.json({ data: rows });
});
router.post('/templates', validate([
    { field: 'name', required: true },
    { field: 'type' },
    { field: 'content' },
    { field: 'description' },
  ]), (req, res) => {
  const { name, type, content, description } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  const result = db.prepare('INSERT INTO templates (name, type, content, description) VALUES (?,?,?,?)').run(name, type || '', content || '', description || '');
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/templates/:id', validate([
    { field: 'name' },
    { field: 'type' },
    { field: 'content' },
    { field: 'description' },
  ]), (req, res) => {
  const { name, type, content, description } = req.body;
  db.prepare('UPDATE templates SET name=COALESCE(?,name), type=COALESCE(?,type), content=COALESCE(?,content), description=COALESCE(?,description) WHERE id=?').run(name, type, content, description, req.params.id);
  res.json({ success: true });
});
router.delete('/templates/:id', (req, res) => {
  db.prepare('DELETE FROM templates WHERE id=?').run(req.params.id);
  res.json({ success: true });
});

// --- Business Rules ---
router.get('/business-rules', (_req, res) => {
  const rows = db.prepare('SELECT * FROM business_rules ORDER BY priority').all();
  res.json({ data: rows });
});
router.post('/business-rules', (req, res) => {
  const { name, ruleType, content, priority, enabled, description } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  const result = db.prepare('INSERT INTO business_rules (name, ruleType, content, priority, enabled, description) VALUES (?,?,?,?,?,?)')
    .run(name, ruleType || '', content || '', priority ?? 0, enabled !== false ? 1 : 0, description || '');
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/business-rules/:id', (req, res) => {
  const { name, ruleType, content, priority, enabled, description } = req.body;
  const result = db.prepare('UPDATE business_rules SET name=COALESCE(?,name), ruleType=COALESCE(?,ruleType), content=COALESCE(?,content), priority=COALESCE(?,priority), enabled=COALESCE(?,enabled), description=COALESCE(?,description) WHERE id=?')
    .run(name, ruleType, content, priority, enabled !== undefined ? (enabled ? 1 : 0) : undefined, description, req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Business rule not found' });
  res.json({ success: true });
});
router.delete('/business-rules/:id', (req, res) => {
  const result = db.prepare('DELETE FROM business_rules WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Business rule not found' });
  res.json({ success: true });
});

// --- Change Records ---
router.get('/change-records', (req, res) => {
  const headcountPlanId = req.query.headcountPlanId;
  let rows;
  if (headcountPlanId) rows = db.prepare('SELECT * FROM change_records WHERE headcountPlanId = ?').all(headcountPlanId);
  else rows = db.prepare('SELECT * FROM change_records ORDER BY changeDate DESC').all();
  res.json({ data: rows, total: rows.length });
});

// --- Ranks ---
router.get('/ranks', (_req, res) => {
  const rows = db.prepare('SELECT * FROM rank_labels ORDER BY rankLevel').all();
  res.json({ data: rows });
});

// --- Feed Channels ---
router.get('/feed-channels', (_req, res) => {
  const rows = db.prepare('SELECT * FROM feed_channels ORDER BY sortOrder').all();
  res.json({ data: rows });
});
router.post('/feed-channels', validate([
    { field: 'name', required: true },
    { field: 'sortOrder', type: 'number' },
  ]), (req, res) => {
  const { name, sortOrder } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  const result = db.prepare('INSERT INTO feed_channels (name, sortOrder) VALUES (?,?)').run(name, sortOrder || 0);
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/feed-channels/:id', validate([
    { field: 'name' },
    { field: 'sortOrder', type: 'number' },
  ]), (req, res) => {
  const { name, sortOrder } = req.body;
  db.prepare('UPDATE feed_channels SET name=COALESCE(?,name), sortOrder=COALESCE(?,sortOrder) WHERE id=?').run(name, sortOrder, req.params.id);
  res.json({ success: true });
});
router.delete('/feed-channels/:id', (req, res) => {
  db.prepare('DELETE FROM feed_channels WHERE id=?').run(req.params.id);
  res.json({ success: true });
});

// --- Action Types ---
router.get('/action-types', (_req, res) => {
  const rows = db.prepare('SELECT * FROM action_types').all();
  res.json({ data: rows });
});

// --- Employee Filter Options ---
router.get('/employees/filter-options', (_req, res) => {
  const employmentTypes = db.prepare('SELECT DISTINCT employmentType FROM employees WHERE employmentType IS NOT NULL').all().map((r: any) => r.employmentType);
  const employeeStatuses = db.prepare('SELECT DISTINCT employeeStatus FROM employees WHERE employeeStatus IS NOT NULL').all().map((r: any) => r.employeeStatus);
  const workLocations = db.prepare('SELECT DISTINCT workLocation FROM employees WHERE workLocation IS NOT NULL').all().map((r: any) => r.workLocation);
  res.json({ employmentTypes, employeeStatuses, workLocations });
});

// --- Attman Config ---
router.get('/attman-config', (req, res) => {
  const category = req.query.category as string;
  let rows;
  if (category) rows = db.prepare('SELECT * FROM attman_config WHERE category = ? ORDER BY sortOrder').all(category);
  else rows = db.prepare('SELECT * FROM attman_config ORDER BY category, sortOrder').all();
  res.json({ data: rows });
});
router.get('/attman-config/categories', (_req, res) => {
  const rows = db.prepare('SELECT DISTINCT category FROM attman_config ORDER BY category').all();
  const data: Record<string, string[]> = {};
  for (const r of rows as { category: string }[]) {
    const items = db.prepare('SELECT label FROM attman_config WHERE category = ? ORDER BY sortOrder').all(r.category) as { label: string }[];
    data[r.category] = items.map(i => i.label);
  }
  res.json({ data });
});
router.get('/attman/filters', (_req, res) => {
  const config = db.prepare('SELECT * FROM attman_config ORDER BY category, sortOrder').all();
  res.json({ data: config });
});

// --- Handover Checklist ---
router.get('/handover-checklist', (_req, res) => {
  const rows = db.prepare('SELECT * FROM handover_checklist ORDER BY sortOrder').all();
  res.json({ data: rows });
});

// --- Onboarding Steps ---
router.get('/onboarding-steps', (_req, res) => {
  const rows = db.prepare('SELECT * FROM onboarding_steps ORDER BY sortOrder').all();
  res.json({ data: rows });
});

// --- Onboarding Import ---
router.post('/onboarding/import', (req, res) => {
  // CSV import: expects formData with 'file' field; for JSON fallback accept parsed body with 'records'
  const records = req.body?.records;
  let count = 0;
  if (records && Array.isArray(records)) {
    const ins = db.prepare('INSERT INTO employees (realName, nickname, department, position, employmentType, employeeStatus, hireDate) VALUES (?,?,?,?,?,?,?)');
    for (const r of records) {
      ins.run(r.realName || '', r.nickname || '', r.department || '', r.position || '', r.employmentType || '正式', r.employeeStatus || '试用', r.hireDate || new Date().toISOString().slice(0, 10));
      count++;
    }
  }
  res.json({ count });
});

// --- Schedule Types ---
router.get('/schedule-types', (_req, res) => {
  const rows = db.prepare('SELECT * FROM schedule_types ORDER BY sortOrder').all();
  res.json({ data: rows });
});

// --- Schedule Events ---
router.get('/schedule/events', (req, res) => {
  const date = req.query.date as string;
  let rows;
  if (date) rows = db.prepare('SELECT * FROM schedule_events WHERE date = ? ORDER BY date').all(date);
  else rows = db.prepare('SELECT * FROM schedule_events ORDER BY date DESC').all();
  res.json({ data: rows, total: rows.length });
});

router.post('/schedule/events', validate([
    { field: 'title', required: true },
    { field: 'date', required: true },
    { field: 'type' },
    { field: 'description' },
    { field: 'color' },
  ]), (req, res) => {
  const { title, date, type, description, color } = req.body;
  if (!title || !date) return res.status(400).json({ error: 'title and date required' });
  const result = db.prepare('INSERT INTO schedule_events (title, date, type, description, color) VALUES (?, ?, ?, ?, ?)')
    .run(title, date, type || '会议', description || '', color || '#3370ff');
  res.status(201).json({ id: result.lastInsertRowid });
});

router.put('/schedule/events/:id', validate([
    { field: 'title' },
    { field: 'date' },
    { field: 'type' },
    { field: 'description' },
    { field: 'color' },
  ]), (req, res) => {
  const { title, date, type, description, color } = req.body;
  db.prepare('UPDATE schedule_events SET title=COALESCE(?,title), date=COALESCE(?,date), type=COALESCE(?,type), description=COALESCE(?,description), color=COALESCE(?,color) WHERE id=?')
    .run(title, date, type, description, color, req.params.id);
  res.json({ success: true });
});

router.delete('/schedule/events/:id', (req, res) => {
  db.prepare('DELETE FROM schedule_events WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Blessing Types ---
router.get('/blessing-types', (_req, res) => {
  const rows = db.prepare('SELECT * FROM blessing_types ORDER BY sortOrder').all();
  res.json({ data: rows });
});

// --- Medal Grades ---
router.get('/medal-grades', (_req, res) => {
  const rows = db.prepare('SELECT * FROM medal_grades ORDER BY sortOrder').all();
  res.json({ data: rows });
});

// --- System Settings ---
router.get('/system-settings', (_req, res) => {
  const rows = db.prepare('SELECT * FROM system_settings').all();
  res.json({ data: rows });
});
router.post('/system-settings/batch', (req, res) => {
  const { settings } = req.body;
  if (!Array.isArray(settings)) return res.status(400).json({ error: 'settings array required' });
  const upsert = db.prepare('INSERT OR REPLACE INTO system_settings (settingKey, settingValue) VALUES (?,?)');
  const txn = db.transaction(() => { for (const s of settings) upsert.run(s.settingKey, s.settingValue); });
  txn();
  res.json({ success: true, count: settings.length });
});

// --- Dictionary ---
router.get('/dictionary', (req, res) => {
  const category = req.query.category as string;
  let rows;
  if (category) rows = db.prepare('SELECT * FROM dictionary WHERE category = ? ORDER BY sortOrder').all(category);
  else rows = db.prepare('SELECT * FROM dictionary ORDER BY category, sortOrder').all();
  res.json({ data: rows });
});
router.get('/dictionary/grouped', (_req, res) => {
  const rows = db.prepare('SELECT DISTINCT category FROM dictionary').all() as { category: string }[];
  const data: Record<string, string[]> = {};
  for (const r of rows) {
    const items = db.prepare('SELECT label FROM dictionary WHERE category = ? ORDER BY sortOrder').all(r.category) as { label: string }[];
    data[r.category] = items.map(i => i.label);
  }
  res.json({ data });
});

// --- Job Postings ---
router.get('/job-postings', (req, res) => {
  const status = req.query.status as string;
  let rows;
  if (status) rows = db.prepare('SELECT * FROM job_postings WHERE status = ? ORDER BY createdAt DESC').all(status);
  else rows = db.prepare('SELECT * FROM job_postings ORDER BY createdAt DESC').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/job-postings', validate([
    { field: 'title', required: true },
    { field: 'departmentName' },
    { field: 'positionType' },
    { field: 'headcount', type: 'number' },
    { field: 'salary' },
    { field: 'location' },
    { field: 'status' },
    { field: 'urgency' },
    { field: 'description' },
    { field: 'requirements' },
    { field: 'publishDate' },
    { field: 'deadline' },
    { field: 'owner' },
  ]), (req, res) => {
  const { title, departmentName, positionType, headcount, salary, location, status, urgency, description, requirements, publishDate, deadline, owner } = req.body;
  if (!title) return res.status(400).json({ error: 'title required' });
  const result = db.prepare('INSERT INTO job_postings (title, departmentName, positionType, headcount, salary, location, status, urgency, description, requirements, publishDate, deadline, owner) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)')
    .run(title, departmentName || '', positionType || '', headcount || 1, salary || '', location || '', status || '招聘中', urgency || '普通', description || '', requirements || '', publishDate || null, deadline || null, owner || '');
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/job-postings/:id', validate([
    { field: 'title' },
    { field: 'departmentName' },
    { field: 'positionType' },
    { field: 'headcount', type: 'number' },
    { field: 'salary' },
    { field: 'location' },
    { field: 'status' },
    { field: 'urgency' },
    { field: 'description' },
    { field: 'requirements' },
    { field: 'publishDate' },
    { field: 'deadline' },
    { field: 'owner' },
  ]), (req, res) => {
  const { title, departmentName, positionType, headcount, salary, location, status, urgency, description, requirements, publishDate, deadline, owner } = req.body;
  db.prepare('UPDATE job_postings SET title=COALESCE(?,title), departmentName=COALESCE(?,departmentName), positionType=COALESCE(?,positionType), headcount=COALESCE(?,headcount), salary=COALESCE(?,salary), location=COALESCE(?,location), status=COALESCE(?,status), urgency=COALESCE(?,urgency), description=COALESCE(?,description), requirements=COALESCE(?,requirements), publishDate=COALESCE(?,publishDate), deadline=COALESCE(?,deadline), owner=COALESCE(?,owner) WHERE id=?')
    .run(title, departmentName, positionType, headcount, salary, location, status, urgency, description, requirements, publishDate, deadline, owner, req.params.id);
  res.json({ success: true });
});
router.delete('/job-postings/:id', (req, res) => {
  db.prepare('DELETE FROM job_postings WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Recruitment Projects ---
router.get('/recruitment-projects', (_req, res) => {
  const rows = db.prepare('SELECT * FROM recruitment_projects ORDER BY createdAt DESC').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/recruitment-projects', validate([
    { field: 'name', required: true },
    { field: 'description' },
    { field: 'projectType' },
    { field: 'startDate' },
    { field: 'endDate' },
    { field: 'status' },
    { field: 'owner' },
    { field: 'targetCount', type: 'number' },
    { field: 'currentCount', type: 'number' },
  ]), (req, res) => {
  const { name, description, projectType, startDate, endDate, status, owner, targetCount, currentCount } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  const result = db.prepare('INSERT INTO recruitment_projects (name, description, projectType, startDate, endDate, status, owner, targetCount, currentCount) VALUES (?,?,?,?,?,?,?,?,?)')
    .run(name, description || '', projectType || '校招', startDate || null, endDate || null, status || '进行中', owner || '', targetCount || 0, currentCount || 0);
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/recruitment-projects/:id', validate([
    { field: 'name' },
    { field: 'description' },
    { field: 'projectType' },
    { field: 'startDate' },
    { field: 'endDate' },
    { field: 'status' },
    { field: 'owner' },
    { field: 'targetCount', type: 'number' },
    { field: 'currentCount', type: 'number' },
  ]), (req, res) => {
  const { name, description, projectType, startDate, endDate, status, owner, targetCount, currentCount } = req.body;
  db.prepare('UPDATE recruitment_projects SET name=COALESCE(?,name), description=COALESCE(?,description), projectType=COALESCE(?,projectType), startDate=COALESCE(?,startDate), endDate=COALESCE(?,endDate), status=COALESCE(?,status), owner=COALESCE(?,owner), targetCount=COALESCE(?,targetCount), currentCount=COALESCE(?,currentCount) WHERE id=?')
    .run(name, description, projectType, startDate, endDate, status, owner, targetCount, currentCount, req.params.id);
  res.json({ success: true });
});
router.delete('/recruitment-projects/:id', (req, res) => {
  db.prepare('DELETE FROM recruitment_projects WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Talent Pool ---
router.get('/talent-pool', (req, res) => {
  const status = req.query.status as string;
  let rows;
  if (status) rows = db.prepare('SELECT * FROM talent_pool_entries WHERE status = ? ORDER BY addedDate DESC').all(status);
  else rows = db.prepare('SELECT * FROM talent_pool_entries ORDER BY addedDate DESC').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/talent-pool', validate([
    { field: 'candidateName', required: true },
    { field: 'phone' },
    { field: 'email', type: 'email' },
    { field: 'skills' },
    { field: 'education' },
    { field: 'yearsOfExp', type: 'number' },
    { field: 'currentCompany' },
    { field: 'currentPosition' },
    { field: 'source' },
    { field: 'status' },
    { field: 'tags' },
    { field: 'notes' },
    { field: 'addedDate' },
  ]), (req, res) => {
  const { candidateName, phone, email, skills, education, yearsOfExp, currentCompany, currentPosition, source, status, tags, notes, addedDate } = req.body;
  if (!candidateName) return res.status(400).json({ error: 'candidateName required' });
  const result = db.prepare('INSERT INTO talent_pool_entries (candidateName, phone, email, skills, education, yearsOfExp, currentCompany, currentPosition, source, status, tags, notes, addedDate) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)')
    .run(candidateName, phone || '', email || '', skills || '', education || '', yearsOfExp || 0, currentCompany || '', currentPosition || '', source || '', status || '活跃', tags || '', notes || '', addedDate || null);
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/talent-pool/:id', validate([
    { field: 'candidateName' },
    { field: 'phone' },
    { field: 'email', type: 'email' },
    { field: 'skills' },
    { field: 'education' },
    { field: 'yearsOfExp', type: 'number' },
    { field: 'currentCompany' },
    { field: 'currentPosition' },
    { field: 'source' },
    { field: 'status' },
    { field: 'tags' },
    { field: 'notes' },
    { field: 'addedDate' },
  ]), (req, res) => {
  const { candidateName, phone, email, skills, education, yearsOfExp, currentCompany, currentPosition, source, status, tags, notes, addedDate } = req.body;
  db.prepare('UPDATE talent_pool_entries SET candidateName=COALESCE(?,candidateName), phone=COALESCE(?,phone), email=COALESCE(?,email), skills=COALESCE(?,skills), education=COALESCE(?,education), yearsOfExp=COALESCE(?,yearsOfExp), currentCompany=COALESCE(?,currentCompany), currentPosition=COALESCE(?,currentPosition), source=COALESCE(?,source), status=COALESCE(?,status), tags=COALESCE(?,tags), notes=COALESCE(?,notes), addedDate=COALESCE(?,addedDate) WHERE id=?')
    .run(candidateName, phone, email, skills, education, yearsOfExp, currentCompany, currentPosition, source, status, tags, notes, addedDate, req.params.id);
  res.json({ success: true });
});
router.delete('/talent-pool/:id', (req, res) => {
  db.prepare('DELETE FROM talent_pool_entries WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Headhunter Recommends ---
router.get('/headhunter-recommends', (req, res) => {
  const status = req.query.status as string;
  let rows;
  if (status) rows = db.prepare('SELECT * FROM headhunter_recommends WHERE status = ? ORDER BY recommendDate DESC').all(status);
  else rows = db.prepare('SELECT * FROM headhunter_recommends ORDER BY recommendDate DESC').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/headhunter-recommends', validate([
    { field: 'candidateName', required: true },
    { field: 'positionName' },
    { field: 'headhunterFirm' },
    { field: 'headhunterName' },
    { field: 'recommendDate' },
    { field: 'status' },
    { field: 'expectedSalary' },
    { field: 'currentCompany' },
    { field: 'education' },
    { field: 'experience' },
    { field: 'evaluation' },
  ]), (req, res) => {
  const { candidateName, positionName, headhunterFirm, headhunterName, recommendDate, status, expectedSalary, currentCompany, education, experience, evaluation } = req.body;
  if (!candidateName) return res.status(400).json({ error: 'candidateName required' });
  const result = db.prepare('INSERT INTO headhunter_recommends (candidateName, positionName, headhunterFirm, headhunterName, recommendDate, status, expectedSalary, currentCompany, education, experience, evaluation) VALUES (?,?,?,?,?,?,?,?,?,?,?)')
    .run(candidateName, positionName || '', headhunterFirm || '', headhunterName || '', recommendDate || null, status || '待评估', expectedSalary || '', currentCompany || '', education || '', experience || '', evaluation || '');
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/headhunter-recommends/:id', validate([
    { field: 'candidateName' },
    { field: 'positionName' },
    { field: 'headhunterFirm' },
    { field: 'headhunterName' },
    { field: 'recommendDate' },
    { field: 'status' },
    { field: 'expectedSalary' },
    { field: 'currentCompany' },
    { field: 'education' },
    { field: 'experience' },
    { field: 'evaluation' },
  ]), (req, res) => {
  const { candidateName, positionName, headhunterFirm, headhunterName, recommendDate, status, expectedSalary, currentCompany, education, experience, evaluation } = req.body;
  db.prepare('UPDATE headhunter_recommends SET candidateName=COALESCE(?,candidateName), positionName=COALESCE(?,positionName), headhunterFirm=COALESCE(?,headhunterFirm), headhunterName=COALESCE(?,headhunterName), recommendDate=COALESCE(?,recommendDate), status=COALESCE(?,status), expectedSalary=COALESCE(?,expectedSalary), currentCompany=COALESCE(?,currentCompany), education=COALESCE(?,education), experience=COALESCE(?,experience), evaluation=COALESCE(?,evaluation) WHERE id=?')
    .run(candidateName, positionName, headhunterFirm, headhunterName, recommendDate, status, expectedSalary, currentCompany, education, experience, evaluation, req.params.id);
  res.json({ success: true });
});
router.delete('/headhunter-recommends/:id', (req, res) => {
  db.prepare('DELETE FROM headhunter_recommends WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- RPO Recommends ---
router.get('/rpo-recommends', (req, res) => {
  const status = req.query.status as string;
  let rows;
  if (status) rows = db.prepare('SELECT * FROM rpo_recommends WHERE status = ? ORDER BY recommendDate DESC').all(status);
  else rows = db.prepare('SELECT * FROM rpo_recommends ORDER BY recommendDate DESC').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/rpo-recommends', validate([
    { field: 'candidateName', required: true },
    { field: 'positionName' },
    { field: 'rpoFirm' },
    { field: 'contactPerson' },
    { field: 'recommendDate' },
    { field: 'status' },
    { field: 'batchName' },
    { field: 'expectedSalary' },
    { field: 'education' },
    { field: 'phone' },
    { field: 'evaluation' },
  ]), (req, res) => {
  const { candidateName, positionName, rpoFirm, contactPerson, recommendDate, status, batchName, expectedSalary, education, phone, evaluation } = req.body;
  if (!candidateName) return res.status(400).json({ error: 'candidateName required' });
  const result = db.prepare('INSERT INTO rpo_recommends (candidateName, positionName, rpoFirm, contactPerson, recommendDate, status, batchName, expectedSalary, education, phone, evaluation) VALUES (?,?,?,?,?,?,?,?,?,?,?)')
    .run(candidateName, positionName || '', rpoFirm || '', contactPerson || '', recommendDate || null, status || '待评估', batchName || '', expectedSalary || '', education || '', phone || '', evaluation || '');
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/rpo-recommends/:id', validate([
    { field: 'candidateName' },
    { field: 'positionName' },
    { field: 'rpoFirm' },
    { field: 'contactPerson' },
    { field: 'recommendDate' },
    { field: 'status' },
    { field: 'batchName' },
    { field: 'expectedSalary' },
    { field: 'education' },
    { field: 'phone' },
    { field: 'evaluation' },
  ]), (req, res) => {
  const { candidateName, positionName, rpoFirm, contactPerson, recommendDate, status, batchName, expectedSalary, education, phone, evaluation } = req.body;
  db.prepare('UPDATE rpo_recommends SET candidateName=COALESCE(?,candidateName), positionName=COALESCE(?,positionName), rpoFirm=COALESCE(?,rpoFirm), contactPerson=COALESCE(?,contactPerson), recommendDate=COALESCE(?,recommendDate), status=COALESCE(?,status), batchName=COALESCE(?,batchName), expectedSalary=COALESCE(?,expectedSalary), education=COALESCE(?,education), phone=COALESCE(?,phone), evaluation=COALESCE(?,evaluation) WHERE id=?')
    .run(candidateName, positionName, rpoFirm, contactPerson, recommendDate, status, batchName, expectedSalary, education, phone, evaluation, req.params.id);
  res.json({ success: true });
});
router.delete('/rpo-recommends/:id', (req, res) => {
  db.prepare('DELETE FROM rpo_recommends WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Budget ---
router.get('/budgets', (_req, res) => {
  const rows = db.prepare('SELECT * FROM budget_items ORDER BY year DESC, month DESC').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/budgets', validate([
    { field: 'department', required: true },
    { field: 'category', required: true },
    { field: 'year', type: 'number' },
    { field: 'month', type: 'number' },
    { field: 'budgetAmount', type: 'number' },
    { field: 'actualAmount', type: 'number' },
    { field: 'status' },
  ]), (req, res) => {
  const { department, year, month, category, budgetAmount, actualAmount, status } = req.body;
  if (!department || !category) return res.status(400).json({ error: 'department and category required' });
  const result = db.prepare('INSERT INTO budget_items (department, year, month, category, budgetAmount, actualAmount, status) VALUES (?,?,?,?,?,?,?)')
    .run(department, year || null, month || null, category, budgetAmount || 0, actualAmount || 0, status || '已批准');
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/budgets/:id', validate([
    { field: 'department' },
    { field: 'category' },
    { field: 'year', type: 'number' },
    { field: 'month', type: 'number' },
    { field: 'budgetAmount', type: 'number' },
    { field: 'actualAmount', type: 'number' },
    { field: 'status' },
  ]), (req, res) => {
  const { department, year, month, category, budgetAmount, actualAmount, status } = req.body;
  db.prepare('UPDATE budget_items SET department=COALESCE(?,department), year=COALESCE(?,year), month=COALESCE(?,month), category=COALESCE(?,category), budgetAmount=COALESCE(?,budgetAmount), actualAmount=COALESCE(?,actualAmount), status=COALESCE(?,status) WHERE id=?')
    .run(department, year, month, category, budgetAmount, actualAmount, status, req.params.id);
  res.json({ success: true });
});
router.delete('/budgets/:id', (req, res) => {
  db.prepare('DELETE FROM budget_items WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Knowledge Articles ---
router.get('/knowledge-articles', (_req, res) => {
  const rows = db.prepare('SELECT * FROM knowledge_articles ORDER BY viewCount DESC').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/knowledge-articles', validate([
    { field: 'title', required: true },
    { field: 'content' },
    { field: 'category' },
    { field: 'tags' },
    { field: 'author' },
    { field: 'status' },
  ]), (req, res) => {
  const { title, content, category, tags, author, status } = req.body;
  if (!title) return res.status(400).json({ error: 'title required' });
  const result = db.prepare('INSERT INTO knowledge_articles (title, content, category, tags, author, status) VALUES (?,?,?,?,?,?)')
    .run(title, content || '', category || '', tags || '', author || '', status || '已发布');
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/knowledge-articles/:id', validate([
    { field: 'title' },
    { field: 'content' },
    { field: 'category' },
    { field: 'tags' },
    { field: 'author' },
    { field: 'status' },
  ]), (req, res) => {
  const { title, content, category, tags, author, status } = req.body;
  db.prepare('UPDATE knowledge_articles SET title=COALESCE(?,title), content=COALESCE(?,content), category=COALESCE(?,category), tags=COALESCE(?,tags), author=COALESCE(?,author), status=COALESCE(?,status) WHERE id=?')
    .run(title, content, category, tags, author, status, req.params.id);
  res.json({ success: true });
});
router.delete('/knowledge-articles/:id', (req, res) => {
  db.prepare('DELETE FROM knowledge_articles WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Interview Standards ---
router.get('/interview-standards', (_req, res) => {
  const rows = db.prepare('SELECT * FROM interview_standards ORDER BY createdAt DESC').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/interview-standards', validate([
    { field: 'name', required: true },
    { field: 'description' },
    { field: 'position' },
    { field: 'criteria' },
    { field: 'status' },
  ]), (req, res) => {
  const { name, description, position, criteria, status } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  const result = db.prepare('INSERT INTO interview_standards (name, description, position, criteria, status) VALUES (?,?,?,?,?)')
    .run(name, description || '', position || '', criteria || '', status || '启用');
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/interview-standards/:id', validate([
    { field: 'name' },
    { field: 'description' },
    { field: 'position' },
    { field: 'criteria' },
    { field: 'status' },
  ]), (req, res) => {
  const { name, description, position, criteria, status } = req.body;
  db.prepare('UPDATE interview_standards SET name=COALESCE(?,name), description=COALESCE(?,description), position=COALESCE(?,position), criteria=COALESCE(?,criteria), status=COALESCE(?,status) WHERE id=?')
    .run(name, description, position, criteria, status, req.params.id);
  res.json({ success: true });
});
router.delete('/interview-standards/:id', (req, res) => {
  db.prepare('DELETE FROM interview_standards WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Interviewer Empowerment ---
router.get('/interviewer-empowerments', (_req, res) => {
  const rows = db.prepare('SELECT * FROM interviewer_empowerments ORDER BY createdAt DESC').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/interviewer-empowerments', validate([
    { field: 'title', required: true },
    { field: 'description' },
    { field: 'targetAudience' },
    { field: 'content' },
    { field: 'status' },
  ]), (req, res) => {
  const { title, description, targetAudience, content, status } = req.body;
  if (!title) return res.status(400).json({ error: 'title required' });
  const result = db.prepare('INSERT INTO interviewer_empowerments (title, description, targetAudience, content, status) VALUES (?,?,?,?,?)')
    .run(title, description || '', targetAudience || '', content || '', status || '已发布');
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/interviewer-empowerments/:id', validate([
    { field: 'title' },
    { field: 'description' },
    { field: 'targetAudience' },
    { field: 'content' },
    { field: 'status' },
  ]), (req, res) => {
  const { title, description, targetAudience, content, status } = req.body;
  db.prepare('UPDATE interviewer_empowerments SET title=COALESCE(?,title), description=COALESCE(?,description), targetAudience=COALESCE(?,targetAudience), content=COALESCE(?,content), status=COALESCE(?,status) WHERE id=?')
    .run(title, description, targetAudience, content, status, req.params.id);
  res.json({ success: true });
});
router.delete('/interviewer-empowerments/:id', (req, res) => {
  db.prepare('DELETE FROM interviewer_empowerments WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Cadre Profiles ---
router.get('/cadre-profiles', (_req, res) => {
  const rows = db.prepare('SELECT * FROM cadre_profiles ORDER BY createdAt DESC').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/cadre-profiles', validate([
    { field: 'name', required: true },
    { field: 'department' },
    { field: 'position' },
    { field: 'cadreLevel' },
    { field: 'appointmentDate' },
    { field: 'termEndDate' },
    { field: 'performanceRating' },
    { field: 'status' },
  ]), (req, res) => {
  const { name, department, position, cadreLevel, appointmentDate, termEndDate, performanceRating, status } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  const result = db.prepare('INSERT INTO cadre_profiles (name, department, position, cadreLevel, appointmentDate, termEndDate, performanceRating, status) VALUES (?,?,?,?,?,?,?,?)')
    .run(name, department || '', position || '', cadreLevel || '', appointmentDate || null, termEndDate || null, performanceRating || '', status || '在任');
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/cadre-profiles/:id', validate([
    { field: 'name' },
    { field: 'department' },
    { field: 'position' },
    { field: 'cadreLevel' },
    { field: 'appointmentDate' },
    { field: 'termEndDate' },
    { field: 'performanceRating' },
    { field: 'status' },
  ]), (req, res) => {
  const { name, department, position, cadreLevel, appointmentDate, termEndDate, performanceRating, status } = req.body;
  db.prepare('UPDATE cadre_profiles SET name=COALESCE(?,name), department=COALESCE(?,department), position=COALESCE(?,position), cadreLevel=COALESCE(?,cadreLevel), appointmentDate=COALESCE(?,appointmentDate), termEndDate=COALESCE(?,termEndDate), performanceRating=COALESCE(?,performanceRating), status=COALESCE(?,status) WHERE id=?')
    .run(name, department, position, cadreLevel, appointmentDate, termEndDate, performanceRating, status, req.params.id);
  res.json({ success: true });
});
router.delete('/cadre-profiles/:id', (req, res) => {
  db.prepare('DELETE FROM cadre_profiles WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Referral Records ---
router.get('/referral-records', (_req, res) => {
  const rows = db.prepare('SELECT * FROM referral_records ORDER BY referralDate DESC').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/referral-records', validate([
    { field: 'referrerName', required: true },
    { field: 'candidateName', required: true },
    { field: 'position' },
    { field: 'department' },
    { field: 'referralDate' },
    { field: 'interviewStatus' },
    { field: 'offerStatus' },
    { field: 'bonusAmount', type: 'number' },
    { field: 'bonusStatus' },
    { field: 'points', type: 'number' },
    { field: 'status' },
  ]), (req, res) => {
  const { referrerName, candidateName, position, department, referralDate, interviewStatus, offerStatus, bonusAmount, bonusStatus, points, status } = req.body;
  if (!referrerName || !candidateName) return res.status(400).json({ error: 'referrerName and candidateName required' });
  const result = db.prepare('INSERT INTO referral_records (referrerName, candidateName, position, department, referralDate, interviewStatus, offerStatus, bonusAmount, bonusStatus, status, points) VALUES (?,?,?,?,?,?,?,?,?,?,?)')
    .run(referrerName, candidateName, position || '', department || '', referralDate || null, interviewStatus || '', offerStatus || '', bonusAmount || 0, bonusStatus || '', status || '', points || 0);
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/referral-records/:id', validate([
    { field: 'referrerName' },
    { field: 'candidateName' },
    { field: 'position' },
    { field: 'department' },
    { field: 'referralDate' },
    { field: 'interviewStatus' },
    { field: 'offerStatus' },
    { field: 'bonusAmount', type: 'number' },
    { field: 'bonusStatus' },
    { field: 'points', type: 'number' },
    { field: 'status' },
  ]), (req, res) => {
  const { referrerName, candidateName, position, department, referralDate, interviewStatus, offerStatus, bonusAmount, bonusStatus, points, status } = req.body;
  db.prepare('UPDATE referral_records SET referrerName=COALESCE(?,referrerName), candidateName=COALESCE(?,candidateName), position=COALESCE(?,position), department=COALESCE(?,department), referralDate=COALESCE(?,referralDate), interviewStatus=COALESCE(?,interviewStatus), offerStatus=COALESCE(?,offerStatus), bonusAmount=COALESCE(?,bonusAmount), bonusStatus=COALESCE(?,bonusStatus), status=COALESCE(?,status), points=COALESCE(?,points) WHERE id=?')
    .run(referrerName, candidateName, position, department, referralDate, interviewStatus, offerStatus, bonusAmount, bonusStatus, status, points, req.params.id);
  res.json({ success: true });
});
router.delete('/referral-records/:id', (req, res) => {
  db.prepare('DELETE FROM referral_records WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Ambassadors ---
router.get('/ambassadors', (_req, res) => {
  const rows = db.prepare('SELECT * FROM ambassadors ORDER BY createdAt DESC').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/ambassadors', validate([
    { field: 'name', required: true },
    { field: 'school' },
    { field: 'grade' },
    { field: 'major' },
    { field: 'phone' },
    { field: 'status' },
    { field: 'referralCount', type: 'number' },
    { field: 'points', type: 'number' },
    { field: 'totalBonus', type: 'number' },
    { field: 'joinDate' },
  ]), (req, res) => {
  const { name, school, grade, major, phone, status, referralCount, points, totalBonus, joinDate } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  const result = db.prepare('INSERT INTO ambassadors (name, school, grade, major, phone, status, referralCount, points, totalBonus, joinDate) VALUES (?,?,?,?,?,?,?,?,?,?)')
    .run(name, school || '', grade || '', major || '', phone || '', status || '活跃', referralCount || 0, points || 0, totalBonus || 0, joinDate || null);
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/ambassadors/:id', validate([
    { field: 'name' },
    { field: 'school' },
    { field: 'grade' },
    { field: 'major' },
    { field: 'phone' },
    { field: 'status' },
    { field: 'referralCount', type: 'number' },
    { field: 'points', type: 'number' },
    { field: 'totalBonus', type: 'number' },
    { field: 'joinDate' },
  ]), (req, res) => {
  const { name, school, grade, major, phone, status, referralCount, points, totalBonus, joinDate } = req.body;
  db.prepare('UPDATE ambassadors SET name=COALESCE(?,name), school=COALESCE(?,school), grade=COALESCE(?,grade), major=COALESCE(?,major), phone=COALESCE(?,phone), status=COALESCE(?,status), referralCount=COALESCE(?,referralCount), points=COALESCE(?,points), totalBonus=COALESCE(?,totalBonus), joinDate=COALESCE(?,joinDate) WHERE id=?')
    .run(name, school, grade, major, phone, status, referralCount, points, totalBonus, joinDate, req.params.id);
  res.json({ success: true });
});
router.delete('/ambassadors/:id', (req, res) => {
  db.prepare('DELETE FROM ambassadors WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Ocean Themes ---
router.get('/ocean-themes', (_req, res) => {
  const rows = db.prepare('SELECT * FROM ocean_themes ORDER BY isDefault DESC, createdAt DESC').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/ocean-themes', validate([
    { field: 'name', required: true },
    { field: 'description' },
    { field: 'themeType' },
    { field: 'primaryColor' },
    { field: 'layout' },
    { field: 'isDefault', type: 'number' },
    { field: 'status' },
    { field: 'creator' },
  ]), (req, res) => {
  const { name, description, themeType, primaryColor, layout, isDefault, status, creator } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  const result = db.prepare('INSERT INTO ocean_themes (name, description, themeType, primaryColor, layout, isDefault, status, creator) VALUES (?,?,?,?,?,?,?,?)')
    .run(name, description || '', themeType || '自定义', primaryColor || '#3370ff', layout || '默认', isDefault || 0, status || '已发布', creator || '');
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/ocean-themes/:id', validate([
    { field: 'name' },
    { field: 'description' },
    { field: 'themeType' },
    { field: 'primaryColor' },
    { field: 'layout' },
    { field: 'isDefault', type: 'number' },
    { field: 'status' },
    { field: 'creator' },
  ]), (req, res) => {
  const { name, description, themeType, primaryColor, layout, isDefault, status, creator } = req.body;
  db.prepare('UPDATE ocean_themes SET name=COALESCE(?,name), description=COALESCE(?,description), themeType=COALESCE(?,themeType), primaryColor=COALESCE(?,primaryColor), layout=COALESCE(?,layout), isDefault=COALESCE(?,isDefault), status=COALESCE(?,status), creator=COALESCE(?,creator) WHERE id=?')
    .run(name, description, themeType, primaryColor, layout, isDefault, status, creator, req.params.id);
  res.json({ success: true });
});
router.delete('/ocean-themes/:id', (req, res) => {
  db.prepare('DELETE FROM ocean_themes WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Domain Mappings ---
router.get('/domain-mappings', (_req, res) => {
  const rows = db.prepare('SELECT * FROM domain_mappings ORDER BY createdAt DESC').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/domain-mappings', validate([
    { field: 'domain', required: true },
    { field: 'targetUrl' },
    { field: 'protocol' },
    { field: 'port', type: 'number' },
    { field: 'environment' },
    { field: 'description' },
    { field: 'status' },
  ]), (req, res) => {
  const { domain, targetUrl, protocol, port, environment, description, status } = req.body;
  if (!domain) return res.status(400).json({ error: 'domain required' });
  const result = db.prepare('INSERT INTO domain_mappings (domain, targetUrl, protocol, port, environment, description, status) VALUES (?,?,?,?,?,?,?)')
    .run(domain, targetUrl || '', protocol || 'https', port || 443, environment || '生产', description || '', status || '已生效');
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/domain-mappings/:id', validate([
    { field: 'domain' },
    { field: 'targetUrl' },
    { field: 'protocol' },
    { field: 'port', type: 'number' },
    { field: 'environment' },
    { field: 'description' },
    { field: 'status' },
  ]), (req, res) => {
  const { domain, targetUrl, protocol, port, environment, description, status } = req.body;
  db.prepare('UPDATE domain_mappings SET domain=COALESCE(?,domain), targetUrl=COALESCE(?,targetUrl), protocol=COALESCE(?,protocol), port=COALESCE(?,port), environment=COALESCE(?,environment), description=COALESCE(?,description), status=COALESCE(?,status) WHERE id=?')
    .run(domain, targetUrl, protocol, port, environment, description, status, req.params.id);
  res.json({ success: true });
});
router.delete('/domain-mappings/:id', (req, res) => {
  db.prepare('DELETE FROM domain_mappings WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- API Endpoints ---
router.get('/api-endpoints', (_req, res) => {
  const rows = db.prepare('SELECT * FROM api_endpoints ORDER BY module, createdAt DESC').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/api-endpoints', validate([
    { field: 'name', required: true },
    { field: 'path' },
    { field: 'method' },
    { field: 'module' },
    { field: 'description' },
    { field: 'version' },
    { field: 'status' },
  ]), (req, res) => {
  const { name, path, method, module, description, version, status } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  const result = db.prepare('INSERT INTO api_endpoints (name, path, method, module, description, version, status) VALUES (?,?,?,?,?,?,?)')
    .run(name, path || '', method || 'GET', module || '', description || '', version || 'v1', status || '已发布');
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/api-endpoints/:id', validate([
    { field: 'name' },
    { field: 'path' },
    { field: 'method' },
    { field: 'module' },
    { field: 'description' },
    { field: 'version' },
    { field: 'status' },
  ]), (req, res) => {
  const { name, path, method, module, description, version, status } = req.body;
  db.prepare('UPDATE api_endpoints SET name=COALESCE(?,name), path=COALESCE(?,path), method=COALESCE(?,method), module=COALESCE(?,module), description=COALESCE(?,description), version=COALESCE(?,version), status=COALESCE(?,status) WHERE id=?')
    .run(name, path, method, module, description, version, status, req.params.id);
  res.json({ success: true });
});
router.delete('/api-endpoints/:id', (req, res) => {
  db.prepare('DELETE FROM api_endpoints WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Questionnaires ---
router.get('/questionnaires', (_req, res) => {
  const rows = db.prepare('SELECT * FROM questionnaires ORDER BY createdAt DESC').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/questionnaires', validate([
    { field: 'name', required: true },
    { field: 'description' },
    { field: 'questionnaireType' },
    { field: 'questionCount', type: 'number' },
    { field: 'targetAudience' },
    { field: 'deadline' },
    { field: 'status' },
  ]), (req, res) => {
  const { name, description, questionnaireType, questionCount, targetAudience, deadline, status } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  const result = db.prepare('INSERT INTO questionnaires (name, description, questionnaireType, questionCount, targetAudience, deadline, status) VALUES (?,?,?,?,?,?,?)')
    .run(name, description || '', questionnaireType || '调查', questionCount || 0, targetAudience || '', deadline || null, status || '进行中');
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/questionnaires/:id', validate([
    { field: 'name' },
    { field: 'description' },
    { field: 'questionnaireType' },
    { field: 'questionCount', type: 'number' },
    { field: 'targetAudience' },
    { field: 'deadline' },
    { field: 'status' },
  ]), (req, res) => {
  const { name, description, questionnaireType, questionCount, targetAudience, deadline, status } = req.body;
  db.prepare('UPDATE questionnaires SET name=COALESCE(?,name), description=COALESCE(?,description), questionnaireType=COALESCE(?,questionnaireType), questionCount=COALESCE(?,questionCount), targetAudience=COALESCE(?,targetAudience), deadline=COALESCE(?,deadline), status=COALESCE(?,status) WHERE id=?')
    .run(name, description, questionnaireType, questionCount, targetAudience, deadline, status, req.params.id);
  res.json({ success: true });
});
router.delete('/questionnaires/:id', (req, res) => {
  db.prepare('DELETE FROM questionnaires WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Archive Records ---
router.get('/archive-records', (_req, res) => {
  const rows = db.prepare('SELECT * FROM archive_records ORDER BY archiveDate DESC').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/archive-records', validate([
    { field: 'archiveName', required: true },
    { field: 'sourceModule' },
    { field: 'dataType' },
    { field: 'recordCount', type: 'number' },
    { field: 'archiveDate' },
    { field: 'retentionPeriod' },
    { field: 'storageLocation' },
    { field: 'status' },
    { field: 'operator' },
  ]), (req, res) => {
  const { archiveName, sourceModule, dataType, recordCount, archiveDate, retentionPeriod, storageLocation, status, operator } = req.body;
  if (!archiveName) return res.status(400).json({ error: 'archiveName required' });
  const result = db.prepare('INSERT INTO archive_records (archiveName, sourceModule, dataType, recordCount, archiveDate, retentionPeriod, storageLocation, status, operator) VALUES (?,?,?,?,?,?,?,?,?)')
    .run(archiveName, sourceModule || '', dataType || '', recordCount || 0, archiveDate || null, retentionPeriod || '', storageLocation || '', status || '已归档', operator || '');
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/archive-records/:id', validate([
    { field: 'archiveName' },
    { field: 'sourceModule' },
    { field: 'dataType' },
    { field: 'recordCount', type: 'number' },
    { field: 'archiveDate' },
    { field: 'retentionPeriod' },
    { field: 'storageLocation' },
    { field: 'status' },
    { field: 'operator' },
  ]), (req, res) => {
  const { archiveName, sourceModule, dataType, recordCount, archiveDate, retentionPeriod, storageLocation, status, operator } = req.body;
  db.prepare('UPDATE archive_records SET archiveName=COALESCE(?,archiveName), sourceModule=COALESCE(?,sourceModule), dataType=COALESCE(?,dataType), recordCount=COALESCE(?,recordCount), archiveDate=COALESCE(?,archiveDate), retentionPeriod=COALESCE(?,retentionPeriod), storageLocation=COALESCE(?,storageLocation), status=COALESCE(?,status), operator=COALESCE(?,operator) WHERE id=?')
    .run(archiveName, sourceModule, dataType, recordCount, archiveDate, retentionPeriod, storageLocation, status, operator, req.params.id);
  res.json({ success: true });
});
router.delete('/archive-records/:id', (req, res) => {
  db.prepare('DELETE FROM archive_records WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- AI Coach Sessions ---
router.get('/ai-coach-sessions', (_req, res) => {
  const rows = db.prepare('SELECT * FROM ai_coach_sessions ORDER BY createdAt DESC').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/ai-coach-sessions', validate([
    { field: 'title', required: true },
    { field: 'scenario' },
    { field: 'description' },
    { field: 'difficulty' },
    { field: 'duration', type: 'number' },
    { field: 'tags' },
    { field: 'status' },
  ]), (req, res) => {
  const { title, scenario, description, difficulty, duration, tags, status } = req.body;
  if (!title) return res.status(400).json({ error: 'title required' });
  const result = db.prepare('INSERT INTO ai_coach_sessions (title, scenario, description, difficulty, duration, tags, status) VALUES (?,?,?,?,?,?,?)')
    .run(title, scenario || '', description || '', difficulty || '中等', duration || 30, tags || '', status || '已发布');
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/ai-coach-sessions/:id', validate([
    { field: 'title' },
    { field: 'scenario' },
    { field: 'description' },
    { field: 'difficulty' },
    { field: 'duration', type: 'number' },
    { field: 'tags' },
    { field: 'status' },
  ]), (req, res) => {
  const { title, scenario, description, difficulty, duration, tags, status } = req.body;
  db.prepare('UPDATE ai_coach_sessions SET title=COALESCE(?,title), scenario=COALESCE(?,scenario), description=COALESCE(?,description), difficulty=COALESCE(?,difficulty), duration=COALESCE(?,duration), tags=COALESCE(?,tags), status=COALESCE(?,status) WHERE id=?')
    .run(title, scenario, description, difficulty, duration, tags, status, req.params.id);
  res.json({ success: true });
});
router.delete('/ai-coach-sessions/:id', (req, res) => {
  db.prepare('DELETE FROM ai_coach_sessions WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Mr. Sen QAs ---
router.get('/mrsen-qas', (_req, res) => {
  const rows = db.prepare('SELECT * FROM mrsen_qas ORDER BY viewCount DESC').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/mrsen-qas', validate([
    { field: 'question', required: true },
    { field: 'answer' },
    { field: 'category' },
    { field: 'tags' },
    { field: 'author' },
    { field: 'status' },
  ]), (req, res) => {
  const { question, answer, category, tags, author, status } = req.body;
  if (!question) return res.status(400).json({ error: 'question required' });
  const result = db.prepare('INSERT INTO mrsen_qas (question, answer, category, tags, author, status) VALUES (?,?,?,?,?,?)')
    .run(question, answer || '', category || '', tags || '', author || '', status || '已发布');
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/mrsen-qas/:id', validate([
    { field: 'question' },
    { field: 'answer' },
    { field: 'category' },
    { field: 'tags' },
    { field: 'author' },
    { field: 'status' },
  ]), (req, res) => {
  const { question, answer, category, tags, author, status } = req.body;
  db.prepare('UPDATE mrsen_qas SET question=COALESCE(?,question), answer=COALESCE(?,answer), category=COALESCE(?,category), tags=COALESCE(?,tags), author=COALESCE(?,author), status=COALESCE(?,status) WHERE id=?')
    .run(question, answer, category, tags, author, status, req.params.id);
  res.json({ success: true });
});
router.delete('/mrsen-qas/:id', (req, res) => {
  db.prepare('DELETE FROM mrsen_qas WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Campus Jobs ---
router.get('/campus-jobs', (_req, res) => {
  const rows = db.prepare('SELECT * FROM campus_jobs ORDER BY createdAt DESC').all();
  res.json({ data: rows });
});
router.post('/campus-jobs', validate([
    { field: 'title', required: true },
    { field: 'department' },
    { field: 'location' },
    { field: 'quota', type: 'number' },
    { field: 'applicants', type: 'number' },
    { field: 'status' },
  ]), (req, res) => {
  const { title, department, location, quota, applicants, status } = req.body;
  if (!title) return res.status(400).json({ error: 'title required' });
  const result = db.prepare('INSERT INTO campus_jobs (title, department, location, quota, applicants, status) VALUES (?,?,?,?,?,?)')
    .run(title, department || '', location || '', quota || 0, applicants || 0, status || '招聘中');
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/campus-jobs/:id', validate([
    { field: 'title' },
    { field: 'department' },
    { field: 'location' },
    { field: 'quota', type: 'number' },
    { field: 'applicants', type: 'number' },
    { field: 'status' },
  ]), (req, res) => {
  const { title, department, location, quota, applicants, status } = req.body;
  db.prepare('UPDATE campus_jobs SET title=COALESCE(?,title), department=COALESCE(?,department), location=COALESCE(?,location), quota=COALESCE(?,quota), applicants=COALESCE(?,applicants), status=COALESCE(?,status) WHERE id=?')
    .run(title, department, location, quota, applicants, status, req.params.id);
  res.json({ success: true });
});
router.delete('/campus-jobs/:id', (req, res) => {
  db.prepare('DELETE FROM campus_jobs WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Surveys ---
router.get('/surveys', (_req, res) => {
  const rows = db.prepare('SELECT * FROM surveys ORDER BY createdAt DESC').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/surveys', validate([
    { field: 'title', required: true },
    { field: 'description' },
    { field: 'surveyType' },
    { field: 'startDate' },
    { field: 'endDate' },
    { field: 'targetAudience' },
    { field: 'questionCount', type: 'number' },
    { field: 'responseCount', type: 'number' },
    { field: 'status' },
  ]), (req, res) => {
  const { title, description, surveyType, startDate, endDate, targetAudience, questionCount, responseCount, status } = req.body;
  if (!title) return res.status(400).json({ error: 'title required' });
  const result = db.prepare('INSERT INTO surveys (title, description, surveyType, startDate, endDate, targetAudience, questionCount, responseCount, status) VALUES (?,?,?,?,?,?,?,?,?)')
    .run(title, description || '', surveyType || '问卷调查', startDate || null, endDate || null, targetAudience || '', questionCount || 0, responseCount || 0, status || '进行中');
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/surveys/:id', validate([
    { field: 'title' },
    { field: 'description' },
    { field: 'surveyType' },
    { field: 'startDate' },
    { field: 'endDate' },
    { field: 'targetAudience' },
    { field: 'questionCount', type: 'number' },
    { field: 'responseCount', type: 'number' },
    { field: 'status' },
  ]), (req, res) => {
  const { title, description, surveyType, startDate, endDate, targetAudience, questionCount, responseCount, status } = req.body;
  db.prepare('UPDATE surveys SET title=COALESCE(?,title), description=COALESCE(?,description), surveyType=COALESCE(?,surveyType), startDate=COALESCE(?,startDate), endDate=COALESCE(?,endDate), targetAudience=COALESCE(?,targetAudience), questionCount=COALESCE(?,questionCount), responseCount=COALESCE(?,responseCount), status=COALESCE(?,status) WHERE id=?')
    .run(title, description, surveyType, startDate, endDate, targetAudience, questionCount, responseCount, status, req.params.id);
  res.json({ success: true });
});
router.delete('/surveys/:id', (req, res) => {
  db.prepare('DELETE FROM surveys WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Survey Templates ---
router.get('/survey-templates', (_req, res) => {
  const rows = db.prepare('SELECT * FROM survey_templates ORDER BY useCount DESC').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/survey-templates', validate([
    { field: 'name', required: true },
    { field: 'description' },
    { field: 'category' },
    { field: 'questionCount', type: 'number' },
    { field: 'useCount', type: 'number' },
    { field: 'status' },
  ]), (req, res) => {
  const { name, description, category, questionCount, useCount, status } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  const result = db.prepare('INSERT INTO survey_templates (name, description, category, questionCount, useCount, status) VALUES (?,?,?,?,?,?)')
    .run(name, description || '', category || '', questionCount || 0, useCount || 0, status || '已发布');
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/survey-templates/:id', validate([
    { field: 'name' },
    { field: 'description' },
    { field: 'category' },
    { field: 'questionCount', type: 'number' },
    { field: 'useCount', type: 'number' },
    { field: 'status' },
  ]), (req, res) => {
  const { name, description, category, questionCount, useCount, status } = req.body;
  db.prepare('UPDATE survey_templates SET name=COALESCE(?,name), description=COALESCE(?,description), category=COALESCE(?,category), questionCount=COALESCE(?,questionCount), useCount=COALESCE(?,useCount), status=COALESCE(?,status) WHERE id=?')
    .run(name, description, category, questionCount, useCount, status, req.params.id);
  res.json({ success: true });
});
router.delete('/survey-templates/:id', (req, res) => {
  db.prepare('DELETE FROM survey_templates WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Learning Resources ---
router.get('/learning-resources', (_req, res) => {
  const rows = db.prepare('SELECT * FROM learning_resources ORDER BY viewCount DESC').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/learning-resources', validate([
    { field: 'title', required: true },
    { field: 'description' },
    { field: 'resourceType' },
    { field: 'url' },
    { field: 'duration' },
    { field: 'teacher' },
    { field: 'status' },
    { field: 'category' },
  ]), (req, res) => {
  const { title, description, resourceType, url, duration, teacher, status, category } = req.body;
  if (!title) return res.status(400).json({ error: 'title required' });
  const result = db.prepare('INSERT INTO learning_resources (title, description, resourceType, url, duration, teacher, status, category) VALUES (?,?,?,?,?,?,?,?)')
    .run(title, description || '', resourceType || '视频', url || '', duration || '', teacher || '', status || '已发布', category || '');
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/learning-resources/:id', validate([
    { field: 'title' },
    { field: 'description' },
    { field: 'resourceType' },
    { field: 'url' },
    { field: 'duration' },
    { field: 'teacher' },
    { field: 'status' },
    { field: 'category' },
  ]), (req, res) => {
  const { title, description, resourceType, url, duration, teacher, status, category } = req.body;
  db.prepare('UPDATE learning_resources SET title=COALESCE(?,title), description=COALESCE(?,description), resourceType=COALESCE(?,resourceType), url=COALESCE(?,url), duration=COALESCE(?,duration), teacher=COALESCE(?,teacher), status=COALESCE(?,status), category=COALESCE(?,category) WHERE id=?')
    .run(title, description, resourceType, url, duration, teacher, status, category, req.params.id);
  res.json({ success: true });
});
router.delete('/learning-resources/:id', (req, res) => {
  db.prepare('DELETE FROM learning_resources WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Training Plans ---
router.get('/training-plans', (_req, res) => {
  const rows = db.prepare('SELECT * FROM training_plans ORDER BY createdAt DESC').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/training-plans', validate([
    { field: 'name', required: true },
    { field: 'description' },
    { field: 'startDate' },
    { field: 'endDate' },
    { field: 'targetAudience' },
    { field: 'status' },
    { field: 'owner' },
    { field: 'participantCount', type: 'number' },
  ]), (req, res) => {
  const { name, description, startDate, endDate, targetAudience, status, owner, participantCount } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  const result = db.prepare('INSERT INTO training_plans (name, description, startDate, endDate, targetAudience, status, owner, participantCount) VALUES (?,?,?,?,?,?,?,?)')
    .run(name, description || '', startDate || null, endDate || null, targetAudience || '', status || '进行中', owner || '', participantCount || 0);
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/training-plans/:id', validate([
    { field: 'name' },
    { field: 'description' },
    { field: 'startDate' },
    { field: 'endDate' },
    { field: 'targetAudience' },
    { field: 'status' },
    { field: 'owner' },
    { field: 'participantCount', type: 'number' },
  ]), (req, res) => {
  const { name, description, startDate, endDate, targetAudience, status, owner, participantCount } = req.body;
  db.prepare('UPDATE training_plans SET name=COALESCE(?,name), description=COALESCE(?,description), startDate=COALESCE(?,startDate), endDate=COALESCE(?,endDate), targetAudience=COALESCE(?,targetAudience), status=COALESCE(?,status), owner=COALESCE(?,owner), participantCount=COALESCE(?,participantCount) WHERE id=?')
    .run(name, description, startDate, endDate, targetAudience, status, owner, participantCount, req.params.id);
  res.json({ success: true });
});
router.delete('/training-plans/:id', (req, res) => {
  db.prepare('DELETE FROM training_plans WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Training Implementations ---
router.get('/training-implementations', (_req, res) => {
  const rows = db.prepare('SELECT * FROM training_implementations ORDER BY startDate').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/training-implementations', validate([
    { field: 'planId', type: 'number' },
    { field: 'planName' },
    { field: 'sessionName' },
    { field: 'trainer' },
    { field: 'location' },
    { field: 'startDate' },
    { field: 'endDate' },
    { field: 'status' },
    { field: 'attendeeCount', type: 'number' },
    { field: 'maxAttendees', type: 'number' },
    { field: 'feedback' },
  ]), (req, res) => {
  const { planId, planName, sessionName, trainer, location, startDate, endDate, status, attendeeCount, maxAttendees, feedback } = req.body;
  if (!sessionName) return res.status(400).json({ error: 'sessionName required' });
  const result = db.prepare('INSERT INTO training_implementations (planId, planName, sessionName, trainer, location, startDate, endDate, status, attendeeCount, maxAttendees, feedback) VALUES (?,?,?,?,?,?,?,?,?,?,?)')
    .run(planId || null, planName || '', sessionName, trainer || '', location || '', startDate || null, endDate || null, status || '待开始', attendeeCount || 0, maxAttendees || 50, feedback || '');
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/training-implementations/:id', validate([
    { field: 'planId', type: 'number' },
    { field: 'planName' },
    { field: 'sessionName' },
    { field: 'trainer' },
    { field: 'location' },
    { field: 'startDate' },
    { field: 'endDate' },
    { field: 'status' },
    { field: 'attendeeCount', type: 'number' },
    { field: 'maxAttendees', type: 'number' },
    { field: 'feedback' },
  ]), (req, res) => {
  const { planId, planName, sessionName, trainer, location, startDate, endDate, status, attendeeCount, maxAttendees, feedback } = req.body;
  db.prepare('UPDATE training_implementations SET planId=COALESCE(?,planId), planName=COALESCE(?,planName), sessionName=COALESCE(?,sessionName), trainer=COALESCE(?,trainer), location=COALESCE(?,location), startDate=COALESCE(?,startDate), endDate=COALESCE(?,endDate), status=COALESCE(?,status), attendeeCount=COALESCE(?,attendeeCount), maxAttendees=COALESCE(?,maxAttendees), feedback=COALESCE(?,feedback) WHERE id=?')
    .run(planId, planName, sessionName, trainer, location, startDate, endDate, status, attendeeCount, maxAttendees, feedback, req.params.id);
  res.json({ success: true });
});
router.delete('/training-implementations/:id', (req, res) => {
  db.prepare('DELETE FROM training_implementations WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Exams ---
router.get('/exams', (_req, res) => {
  const rows = db.prepare('SELECT * FROM exams ORDER BY createdAt DESC').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/exams', validate([
    { field: 'title', required: true },
    { field: 'description' },
    { field: 'examType' },
    { field: 'duration', type: 'number' },
    { field: 'totalScore', type: 'number' },
    { field: 'passScore', type: 'number' },
    { field: 'status' },
    { field: 'participantCount', type: 'number' },
    { field: 'passCount', type: 'number' },
  ]), (req, res) => {
  const { title, description, examType, duration, totalScore, passScore, status, participantCount, passCount } = req.body;
  if (!title) return res.status(400).json({ error: 'title required' });
  const result = db.prepare('INSERT INTO exams (title, description, examType, duration, totalScore, passScore, status, participantCount, passCount) VALUES (?,?,?,?,?,?,?,?,?)')
    .run(title, description || '', examType || '线上', duration || 60, totalScore || 100, passScore || 60, status || '已发布', participantCount || 0, passCount || 0);
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/exams/:id', validate([
    { field: 'title' },
    { field: 'description' },
    { field: 'examType' },
    { field: 'duration', type: 'number' },
    { field: 'totalScore', type: 'number' },
    { field: 'passScore', type: 'number' },
    { field: 'status' },
    { field: 'participantCount', type: 'number' },
    { field: 'passCount', type: 'number' },
  ]), (req, res) => {
  const { title, description, examType, duration, totalScore, passScore, status, participantCount, passCount } = req.body;
  db.prepare('UPDATE exams SET title=COALESCE(?,title), description=COALESCE(?,description), examType=COALESCE(?,examType), duration=COALESCE(?,duration), totalScore=COALESCE(?,totalScore), passScore=COALESCE(?,passScore), status=COALESCE(?,status), participantCount=COALESCE(?,participantCount), passCount=COALESCE(?,passCount) WHERE id=?')
    .run(title, description, examType, duration, totalScore, passScore, status, participantCount, passCount, req.params.id);
  res.json({ success: true });
});
router.delete('/exams/:id', (req, res) => {
  db.prepare('DELETE FROM exams WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Certificates ---
router.get('/certificates', (req, res) => {
  const employeeId = req.query.employeeId;
  let rows;
  if (employeeId) rows = db.prepare('SELECT * FROM certificates WHERE employeeId = ?').all(employeeId);
  else rows = db.prepare('SELECT * FROM certificates').all();
  res.json(rows);
});
router.post('/certificates', validate([
    { field: 'name', required: true },
    { field: 'org' },
    { field: 'year' },
    { field: 'employeeId', type: 'number' },
  ]), (req, res) => {
  const { name, org, year, employeeId } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  const result = db.prepare('INSERT INTO certificates (name, org, year, employeeId) VALUES (?,?,?,?)')
    .run(name, org || '', year || '', employeeId || null);
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/certificates/:id', validate([
    { field: 'name' },
    { field: 'org' },
    { field: 'year' },
    { field: 'employeeId', type: 'number' },
  ]), (req, res) => {
  const { name, org, year, employeeId } = req.body;
  db.prepare('UPDATE certificates SET name=COALESCE(?,name), org=COALESCE(?,org), year=COALESCE(?,year), employeeId=COALESCE(?,employeeId) WHERE id=?')
    .run(name, org, year, employeeId, req.params.id);
  res.json({ success: true });
});
router.delete('/certificates/:id', (req, res) => {
  db.prepare('DELETE FROM certificates WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Family Members ---
router.get('/family-members', (req, res) => {
  const employeeId = req.query.employeeId as string;
  if (!employeeId) return res.json([]);
  const rows = db.prepare('SELECT * FROM family_members WHERE employeeId = ?').all(employeeId);
  res.json(rows);
});
router.post('/family-members', validate([
    { field: 'employeeId', required: true, type: 'number' },
    { field: 'name', required: true },
    { field: 'relation' },
    { field: 'phone' },
    { field: 'company' },
  ]), (req, res) => {
  const { employeeId, name, relation, phone, company } = req.body;
  if (!employeeId || !name) return res.status(400).json({ error: 'employeeId and name required' });
  const result = db.prepare('INSERT INTO family_members (employeeId, name, relation, phone, company) VALUES (?,?,?,?,?)')
    .run(employeeId, name, relation || '', phone || '', company || '');
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/family-members/:id', validate([
    { field: 'name' },
    { field: 'relation' },
    { field: 'phone' },
    { field: 'company' },
  ]), (req, res) => {
  const { name, relation, phone, company } = req.body;
  db.prepare('UPDATE family_members SET name=COALESCE(?,name), relation=COALESCE(?,relation), phone=COALESCE(?,phone), company=COALESCE(?,company) WHERE id=?')
    .run(name, relation, phone, company, req.params.id);
  res.json({ success: true });
});
router.delete('/family-members/:id', (req, res) => {
  db.prepare('DELETE FROM family_members WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Project Experiences ---
router.get('/project-experiences', (req, res) => {
  const employeeId = req.query.employeeId as string;
  if (!employeeId) return res.json([]);
  const rows = db.prepare('SELECT * FROM project_experiences WHERE employeeId = ?').all(employeeId);
  res.json(rows);
});
router.post('/project-experiences', validate([
    { field: 'employeeId', required: true, type: 'number' },
    { field: 'name', required: true },
    { field: 'role' },
    { field: 'startDate' },
    { field: 'endDate' },
    { field: 'description' },
  ]), (req, res) => {
  const { employeeId, name, role, startDate, endDate, description } = req.body;
  if (!employeeId || !name) return res.status(400).json({ error: 'employeeId and name required' });
  const result = db.prepare('INSERT INTO project_experiences (employeeId, name, role, startDate, endDate, description) VALUES (?,?,?,?,?,?)')
    .run(employeeId, name, role || '', startDate || '', endDate || '', description || '');
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/project-experiences/:id', validate([
    { field: 'name' },
    { field: 'role' },
    { field: 'startDate' },
    { field: 'endDate' },
    { field: 'description' },
  ]), (req, res) => {
  const { name, role, startDate, endDate, description } = req.body;
  db.prepare('UPDATE project_experiences SET name=COALESCE(?,name), role=COALESCE(?,role), startDate=COALESCE(?,startDate), endDate=COALESCE(?,endDate), description=COALESCE(?,description) WHERE id=?')
    .run(name, role, startDate, endDate, description, req.params.id);
  res.json({ success: true });
});
router.delete('/project-experiences/:id', (req, res) => {
  db.prepare('DELETE FROM project_experiences WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Language Skills ---
router.get('/language-skills', (req, res) => {
  const employeeId = req.query.employeeId as string;
  if (!employeeId) return res.json([]);
  const rows = db.prepare('SELECT * FROM language_skills WHERE employeeId = ?').all(employeeId);
  res.json(rows);
});
router.post('/language-skills', validate([
    { field: 'employeeId', required: true, type: 'number' },
    { field: 'language', required: true },
    { field: 'level' },
    { field: 'certificate' },
    { field: 'score' },
  ]), (req, res) => {
  const { employeeId, language, level, certificate, score } = req.body;
  if (!employeeId || !language) return res.status(400).json({ error: 'employeeId and language required' });
  const result = db.prepare('INSERT INTO language_skills (employeeId, language, level, certificate, score) VALUES (?,?,?,?,?)')
    .run(employeeId, language, level || '', certificate || '', score || '');
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/language-skills/:id', validate([
    { field: 'language' },
    { field: 'level' },
    { field: 'certificate' },
    { field: 'score' },
  ]), (req, res) => {
  const { language, level, certificate, score } = req.body;
  db.prepare('UPDATE language_skills SET language=COALESCE(?,language), level=COALESCE(?,level), certificate=COALESCE(?,certificate), score=COALESCE(?,score) WHERE id=?')
    .run(language, level, certificate, score, req.params.id);
  res.json({ success: true });
});
router.delete('/language-skills/:id', (req, res) => {
  db.prepare('DELETE FROM language_skills WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- Self Service Items ---
router.get('/self-service/items', (_req, res) => {
  const rows = db.prepare('SELECT * FROM self_service_items').all();
  res.json({ data: rows, total: rows.length });
});
router.post('/self-service/items', validate([
    { field: 'name', required: true },
    { field: 'description' },
    { field: 'category' },
    { field: 'icon' },
    { field: 'url' },
  ]), (req, res) => {
  const { name, description, category, icon, url } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  const result = db.prepare('INSERT INTO self_service_items (name, description, category, icon, url) VALUES (?,?,?,?,?)')
    .run(name, description || '', category || '', icon || '', url || '');
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/self-service/items/:id', validate([
    { field: 'name' },
    { field: 'description' },
    { field: 'category' },
    { field: 'icon' },
    { field: 'url' },
  ]), (req, res) => {
  const { name, description, category, icon, url } = req.body;
  db.prepare('UPDATE self_service_items SET name=COALESCE(?,name), description=COALESCE(?,description), category=COALESCE(?,category), icon=COALESCE(?,icon), url=COALESCE(?,url) WHERE id=?')
    .run(name, description, category, icon, url, req.params.id);
  res.json({ success: true });
});
router.delete('/self-service/items/:id', (req, res) => {
  db.prepare('DELETE FROM self_service_items WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});
router.post('/self-service/items/seed', (_req, res) => {
  const existing = db.prepare('SELECT COUNT(*) as cnt FROM self_service_items').get() as {cnt: number};
  if (existing.cnt === 0) {
    const ins = db.prepare('INSERT INTO self_service_items (name, description, category, icon, url) VALUES (?,?,?,?,?)');
    ins.run('入职申请', '提交入职材料并办理入职手续', '人事申请', '📋', '/self-service/onboarding');
    ins.run('转正申请', '试用期结束后申请转为正式员工', '人事申请', '✅', '/self-service/regularization');
    ins.run('调岗申请', '申请调整工作岗位或部门', '人事申请', '🔄', '/self-service/transfer');
    ins.run('离职申请', '申请离职并办理离职手续', '人事申请', '🚪', '/self-service/resignation');
    ins.run('请假申请', '申请年假、事假、病假等各类假期', '考勤申请', '🏖️', '/self-service/leave');
    ins.run('加班申请', '申请工作日或节假日加班', '考勤申请', '⏰', '/self-service/overtime');
    ins.run('补签申请', '申请补签漏打的考勤记录', '考勤申请', '📝', '/self-service/resign');
    ins.run('出差申请', '申请因公出差审批', '考勤申请', '✈️', '/self-service/travel');
    ins.run('用章申请', '申请使用公司公章或合同章', '行政申请', '🔖', '/self-service/seal');
    ins.run('用车申请', '申请使用公司车辆', '行政申请', '🚗', '/self-service/vehicle');
    ins.run('办公用品申请', '申请采购办公用品及设备', '行政申请', '🖊️', '/self-service/office-supplies');
    ins.run('访客申请', '申请访客进入公司并登记', '行政申请', '👤', '/self-service/visitor');
    const cnt = db.prepare('SELECT COUNT(*) as cnt FROM self_service_items').get() as {cnt: number};
    return res.json({ success: true, count: cnt.cnt });
  }
  res.json({ success: true, count: 0 });
});

// --- Signs ---
router.get('/signs', (_req, res) => {
  const rows = db.prepare(`
    SELECT s.*, e.realName as employeeRealName
    FROM signs s
    LEFT JOIN employees e ON s.employeeId = e.id
    ORDER BY s.createdAt DESC
  `).all();
  res.json({ data: rows, total: rows.length });
});
router.put('/signs/:id/status', (req, res) => {
  const { status } = req.body;
  if (!status) return res.status(400).json({ error: 'status required' });
  db.prepare('UPDATE signs SET status = ? WHERE id = ?').run(status, req.params.id);
  res.json({ success: true });
});

// --- Applications ---
router.get('/applications', (_req, res) => {
  const rows = db.prepare(`
    SELECT a.*, e.realName as employeeRealName
    FROM applications a
    LEFT JOIN employees e ON a.employeeId = e.id
    ORDER BY a.createdAt DESC
  `).all();
  res.json({ data: rows, total: rows.length });
});
router.post('/applications', validate([
    { field: 'employeeId', required: true, type: 'number' },
    { field: 'applicationType', required: true },
    { field: 'subType' },
    { field: 'startDate' },
    { field: 'endDate' },
    { field: 'reason' },
    { field: 'status' },
  ]), (req, res) => {
  const { employeeId, applicationType, subType, startDate, endDate, reason, status } = req.body;
  if (!employeeId || !applicationType) return res.status(400).json({ error: 'employeeId and applicationType required' });
  const result = db.prepare(
    'INSERT INTO applications (employeeId, applicationType, subType, startDate, endDate, reason, status) VALUES (?,?,?,?,?,?,?)'
  ).run(employeeId, applicationType, subType || '', startDate || null, endDate || null, reason || '', status || '待审批');
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/applications/:id', (req, res) => {
  const fields = ['employeeId', 'applicationType', 'subType', 'startDate', 'endDate', 'reason', 'status', 'approverId'];
  const sets: string[] = [];
  const vals: unknown[] = [];
  for (const f of fields) {
    if (req.body[f] !== undefined) { sets.push(`${f}=?`); vals.push(req.body[f]); }
  }
  if (sets.length === 0) return res.status(400).json({ error: 'No fields to update' });
  vals.push(req.params.id);
  const result = db.prepare(`UPDATE applications SET ${sets.join(', ')} WHERE id=?`).run(...vals);
  if (result.changes === 0) return res.status(404).json({ error: 'Application not found' });
  res.json({ success: true });
});
router.delete('/applications/:id', (req, res) => {
  const result = db.prepare('DELETE FROM applications WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Application not found' });
  res.json({ success: true });
});

// --- Leaves (standalone route for frontend /api/leaves) ---
router.post('/leaves', validate([
    { field: 'employeeId', required: true, type: 'number' },
    { field: 'leaveType', required: true },
    { field: 'startDate', required: true },
    { field: 'endDate', required: true },
    { field: 'days', type: 'number' },
    { field: 'reason' },
    { field: 'status' },
  ]), (req, res) => {
  const { employeeId, leaveType, startDate, endDate, days, reason, status } = req.body;
  if (!employeeId || !leaveType || !startDate || !endDate) {
    return res.status(400).json({ error: 'Missing required fields: employeeId, leaveType, startDate, endDate' });
  }
  const result = db.prepare(
    'INSERT INTO leave_records (employeeId, leaveType, startDate, endDate, days, reason, status) VALUES (?,?,?,?,?,?,?)'
  ).run(employeeId, leaveType, startDate, endDate, days || 0, reason || '', status || '待审批');
  res.status(201).json({ id: result.lastInsertRowid });
});

// --- Weather ---
router.get('/weather/current', (_req, res) => {
  const now = new Date();
  const today = now.toISOString().slice(0, 10);

  // Check cache
  let cached = db.prepare('SELECT * FROM weather_cache WHERE date = ?').get(today) as any;
  if (cached) {
    return res.json({
      city: cached.city,
      temperature: cached.temperature,
      condition: cached.condition,
      icon: cached.icon,
      humidity: cached.humidity,
      windLevel: cached.windLevel,
      updateTime: cached.createdAt,
    });
  }

  // Generate deterministic weather for today
  const conditions = ['晴', '多云', '阴', '小雨', '雾', '霾'];
  const icons = ['☀️', '⛅', '🌥️', '🌧️', '🌫️', '🌁'];
  const daySeed = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
  const seeded = (n: number) => { let x = Math.sin(daySeed * 9301 + n * 49297) * 233280; return x - Math.floor(x); };
  const idx = Math.floor(seeded(1) * conditions.length);
  const weather = {
    city: '北京市',
    temperature: 15 + Math.floor(seeded(2) * 15),
    condition: conditions[idx],
    icon: icons[idx],
    humidity: 20 + Math.floor(seeded(3) * 60),
    windLevel: String(Math.floor(seeded(4) * 5) + 1) + '级',
  };

  // Cache for today
  db.prepare(
    'INSERT OR IGNORE INTO weather_cache (date, city, temperature, condition, icon, humidity, windLevel) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(today, weather.city, weather.temperature, weather.condition, weather.icon, weather.humidity, weather.windLevel);

  res.json({ ...weather, updateTime: now.toISOString() });
});

// --- Org Fields ---
router.get('/org-fields', (_req, res) => {
  const rows = db.prepare('SELECT * FROM org_fields ORDER BY sortOrder').all();
  res.json(rows.map((r: any) => ({ ...r, required: !!r.required, enabled: !!r.enabled })));
});
router.post('/org-fields', validate([
    { field: 'fieldName', required: true },
    { field: 'fieldType' },
    { field: 'fieldGroup' },
    { field: 'required', type: 'number' },
    { field: 'enabled', type: 'number' },
    { field: 'sortOrder', type: 'number' },
  ]), (req, res) => {
  const { fieldName, fieldType, fieldGroup, required, enabled, sortOrder } = req.body;
  if (!fieldName) return res.status(400).json({ error: 'fieldName required' });
  const result = db.prepare('INSERT INTO org_fields (fieldName, fieldType, fieldGroup, required, enabled, sortOrder) VALUES (?,?,?,?,?,?)').run(fieldName, fieldType || 'text', fieldGroup || '基本信息', required ? 1 : 0, enabled !== false ? 1 : 0, sortOrder || 0);
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/org-fields/:id', validate([
    { field: 'fieldName' },
    { field: 'fieldType' },
    { field: 'fieldGroup' },
    { field: 'required', type: 'number' },
    { field: 'enabled', type: 'number' },
    { field: 'sortOrder', type: 'number' },
  ]), (req, res) => {
  const { fieldName, fieldType, fieldGroup, required, enabled, sortOrder } = req.body;
  db.prepare('UPDATE org_fields SET fieldName=COALESCE(?,fieldName), fieldType=COALESCE(?,fieldType), fieldGroup=COALESCE(?,fieldGroup), required=COALESCE(?,required), enabled=COALESCE(?,enabled), sortOrder=COALESCE(?,sortOrder) WHERE id=?').run(fieldName, fieldType, fieldGroup, required != null ? (required ? 1 : 0) : undefined, enabled != null ? (enabled ? 1 : 0) : undefined, sortOrder, req.params.id);
  res.json({ success: true });
});
router.delete('/org-fields/:id', (req, res) => {
  db.prepare('DELETE FROM org_fields WHERE id=?').run(req.params.id);
  res.json({ success: true });
});
router.put('/org-fields/permissions', (req, res) => {
  const { permissions } = req.body;
  if (!permissions) return res.status(400).json({ error: 'permissions required' });
  res.json({ success: true, message: '权限配置已保存' });
});

// --- Module Meta ---
router.get('/module-meta', (_req, res) => {
  const rows = db.prepare('SELECT title, description, icon FROM module_meta ORDER BY id').all();
  res.json({ data: rows });
});

router.get('/module-settings/:module', (req, res) => {
  const rows = db.prepare('SELECT key, value, options FROM module_settings WHERE module = ?').all(req.params.module) as { key: string; value: string; options: string }[];
  const settings: Record<string, string> = {};
  const opts: Record<string, string[]> = {};
  for (const r of rows) {
    settings[r.key] = r.value;
    if (r.options) try { opts[r.key] = JSON.parse(r.options); } catch { opts[r.key] = r.options.split(','); }
  }
  res.json({ settings, options: opts });
});

router.put('/module-settings/:module', (req, res) => {
  const { module: mod } = req.params;
  const { settings } = req.body;
  if (!settings || typeof settings !== 'object') return res.status(400).json({ error: 'settings object required' });
  const upsert = db.prepare('INSERT INTO module_settings (module, key, value) VALUES (?,?,?) ON CONFLICT(module, key) DO UPDATE SET value = excluded.value, updatedAt = datetime(\'now\')');
  const txn = db.transaction(() => { for (const [k, v] of Object.entries(settings)) upsert.run(mod, k, String(v)); });
  txn();
  res.json({ message: 'Settings updated' });
});

export default router;
