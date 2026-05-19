import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(import.meta.dirname, '..', 'italent.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDB() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS departments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      parentId INTEGER,
      managerId INTEGER,
      sortOrder INTEGER DEFAULT 0,
      createdAt TEXT DEFAULT (datetime('now')),
      updatedAt TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS positions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      departmentId INTEGER,
      rank TEXT,
      createdAt TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS employees (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nickname TEXT,
      realName TEXT NOT NULL,
      gender TEXT DEFAULT '男',
      email TEXT,
      phone TEXT,
      idType TEXT DEFAULT '身份证',
      idNumber TEXT,
      birthday TEXT,
      departmentId INTEGER,
      positionId INTEGER,
      employmentType TEXT DEFAULT '内部员工',
      employeeStatus TEXT DEFAULT '在职',
      hireDate TEXT,
      leaveDate TEXT,
      workLocation TEXT,
      education TEXT,
      jobCategory TEXT,
      personnelType TEXT,
      employeeNumber TEXT,
      passwordHash TEXT,
      createdAt TEXT DEFAULT (datetime('now')),
      updatedAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (departmentId) REFERENCES departments(id),
      FOREIGN KEY (positionId) REFERENCES positions(id)
    );

    CREATE TABLE IF NOT EXISTS attendance_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      employeeId INTEGER NOT NULL,
      date TEXT NOT NULL,
      checkIn TEXT,
      checkOut TEXT,
      status TEXT DEFAULT '正常',
      type TEXT DEFAULT '考勤',
      source TEXT DEFAULT '系统',
      createdAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (employeeId) REFERENCES employees(id)
    );

    CREATE TABLE IF NOT EXISTS leave_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      employeeId INTEGER NOT NULL,
      leaveType TEXT NOT NULL,
      startDate TEXT NOT NULL,
      endDate TEXT NOT NULL,
      days REAL NOT NULL,
      reason TEXT,
      status TEXT DEFAULT '待审批',
      createdAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (employeeId) REFERENCES employees(id)
    );

    CREATE TABLE IF NOT EXISTS org_units (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      code TEXT,
      parentId INTEGER,
      type TEXT DEFAULT '部门',
      description TEXT,
      managerName TEXT,
      employeeCount INTEGER DEFAULT 0,
      sortOrder INTEGER DEFAULT 0,
      createdAt TEXT DEFAULT (datetime('now')),
      updatedAt TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS contracts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      employeeId INTEGER NOT NULL,
      contractType TEXT DEFAULT '劳动合同',
      contractNumber TEXT,
      startDate TEXT,
      endDate TEXT,
      term TEXT,
      status TEXT DEFAULT '生效中',
      signDate TEXT,
      remarks TEXT,
      createdAt TEXT DEFAULT (datetime('now')),
      updatedAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (employeeId) REFERENCES employees(id)
    );

    CREATE TABLE IF NOT EXISTS educations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      employeeId INTEGER NOT NULL,
      school TEXT NOT NULL,
      major TEXT,
      degree TEXT,
      startDate TEXT,
      endDate TEXT,
      description TEXT,
      createdAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (employeeId) REFERENCES employees(id)
    );

    CREATE TABLE IF NOT EXISTS schedules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      departmentId INTEGER,
      departmentName TEXT,
      scheduleType TEXT DEFAULT '固定班次',
      dailyHours TEXT DEFAULT '8h',
      startDate TEXT,
      endDate TEXT,
      status TEXT DEFAULT '启用中',
      createdAt TEXT DEFAULT (datetime('now')),
      updatedAt TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS schedule_groups (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      scheduleCount INTEGER DEFAULT 0,
      departmentName TEXT DEFAULT '',
      leader TEXT DEFAULT '',
      createdAt TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS schedule_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      date TEXT NOT NULL,
      type TEXT DEFAULT '会议',
      description TEXT DEFAULT '',
      color TEXT DEFAULT '#3370ff',
      createdAt TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS swap_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      applicantName TEXT NOT NULL,
      originalSchedule TEXT NOT NULL,
      targetSchedule TEXT NOT NULL,
      swapDate TEXT,
      reason TEXT DEFAULT '',
      status TEXT DEFAULT '待审批',
      createdAt TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS work_experiences (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      employeeId INTEGER NOT NULL,
      company TEXT NOT NULL,
      position TEXT,
      startDate TEXT,
      endDate TEXT,
      description TEXT,
      createdAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (employeeId) REFERENCES employees(id)
    );

    CREATE TABLE IF NOT EXISTS project_experiences (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      employeeId INTEGER NOT NULL,
      name TEXT NOT NULL,
      role TEXT DEFAULT '',
      startDate TEXT DEFAULT '',
      endDate TEXT DEFAULT '',
      description TEXT DEFAULT '',
      createdAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (employeeId) REFERENCES employees(id)
    );

    CREATE TABLE IF NOT EXISTS language_skills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      employeeId INTEGER NOT NULL,
      language TEXT NOT NULL,
      level TEXT DEFAULT '',
      certificate TEXT DEFAULT '',
      score TEXT DEFAULT '',
      createdAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (employeeId) REFERENCES employees(id)
    );

    CREATE TABLE IF NOT EXISTS attendance_profiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      employeeId INTEGER NOT NULL UNIQUE,
      attendanceRule TEXT,
      attendanceOrg TEXT,
      orgFullName TEXT,
      parentOrg TEXT,
      attendanceMethod TEXT,
      cardNumber TEXT,
      attendanceGroup TEXT,
      workHourSystem TEXT,
      attendancePlan TEXT,
      workSystem TEXT,
      shift TEXT,
      cycleTemplate TEXT,
      workCalendarGroup TEXT,
      effectiveDate TEXT,
      endDate TEXT,
      workHourRule TEXT,
      createdAt TEXT DEFAULT (datetime('now')),
      updatedAt TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (employeeId) REFERENCES employees(id)
    );

    CREATE INDEX IF NOT EXISTS idx_employees_dept ON employees(departmentId);
    CREATE INDEX IF NOT EXISTS idx_employees_status ON employees(employeeStatus);
    CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance_records(date);
    CREATE INDEX IF NOT EXISTS idx_attendance_emp ON attendance_records(employeeId);
    CREATE INDEX IF NOT EXISTS idx_org_parent ON org_units(parentId);
    CREATE INDEX IF NOT EXISTS idx_contracts_emp ON contracts(employeeId);
    CREATE INDEX IF NOT EXISTS idx_educations_emp ON educations(employeeId);
    CREATE INDEX IF NOT EXISTS idx_workexp_emp ON work_experiences(employeeId);
    CREATE INDEX IF NOT EXISTS idx_attprofiles_emp ON attendance_profiles(employeeId);
    CREATE INDEX IF NOT EXISTS idx_projectexp_emp ON project_experiences(employeeId);
    CREATE INDEX IF NOT EXISTS idx_langskill_emp ON language_skills(employeeId);
  `);

  // Add columns if they don't exist (safe for existing DBs)
  try { db.exec('ALTER TABLE employees ADD COLUMN jobCategory TEXT'); } catch { /* column exists */ }
  try { db.exec('ALTER TABLE employees ADD COLUMN personnelType TEXT'); } catch { /* column exists */ }
  try { db.exec('ALTER TABLE employees ADD COLUMN employeeNumber TEXT'); } catch { /* column exists */ }
  try { db.exec('ALTER TABLE positions ADD COLUMN category TEXT'); } catch { /* column exists */ }
  try { db.exec('ALTER TABLE employees ADD COLUMN terminationType TEXT'); } catch { /* column exists */ }

  db.exec(`CREATE TABLE IF NOT EXISTS module_meta (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL UNIQUE,
    description TEXT DEFAULT '',
    icon TEXT DEFAULT '📦',
    createdAt TEXT DEFAULT (datetime('now'))
  )`);

  db.exec(`CREATE TABLE IF NOT EXISTS module_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    module TEXT NOT NULL,
    key TEXT NOT NULL,
    value TEXT DEFAULT '',
    options TEXT DEFAULT '',
    createdAt TEXT DEFAULT (datetime('now')),
    updatedAt TEXT DEFAULT (datetime('now')),
    UNIQUE(module, key)
  )`);
}

export default db;
