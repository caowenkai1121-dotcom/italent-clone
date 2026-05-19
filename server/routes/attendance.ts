import { Router } from 'express';
import db from '../db.js';
import { verifyToken } from '../middleware/auth.js';

const router = Router();

// Export attendance as CSV
router.get('/export/csv', (req, res) => {
  const { date, departmentId } = req.query;
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (date) { conditions.push('a.date = ?'); params.push(date); }
  if (departmentId) { conditions.push('e.departmentId = ?'); params.push(departmentId); }

  const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

  const rows = db.prepare(`
    SELECT a.id, e.realName, e.nickname, d.name as department, a.date, a.checkIn, a.checkOut, a.status, a.type
    FROM attendance_records a
    LEFT JOIN employees e ON a.employeeId = e.id
    LEFT JOIN departments d ON e.departmentId = d.id
    ${where}
    ORDER BY a.date DESC, a.checkIn ASC
  `).all(...params) as Record<string, unknown>[];

  const headers = ['ID', '真实姓名', '花名', '部门', '日期', '签到', '签退', '状态', '类型'];
  const keys = ['id', 'realName', 'nickname', 'department', 'date', 'checkIn', 'checkOut', 'status', 'type'];

  const csvRows = [headers.join(',')];
  for (const row of rows) {
    csvRows.push(keys.map(k => {
      const v = String(row[k] ?? '');
      return v.includes(',') ? `"${v}"` : v;
    }).join(','));
  }

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename=attendance-${new Date().toISOString().slice(0, 10)}.csv`);
  res.send('﻿' + csvRows.join('\n'));
});

// Get attendance records
router.get('/', (req, res) => {
  const { date, employeeId, departmentId, status, search, type, page = '1', pageSize = '20', sortBy, sortOrder } = req.query;
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (date) {
    conditions.push('a.date = ?');
    params.push(date);
  }
  if (employeeId) {
    conditions.push('a.employeeId = ?');
    params.push(employeeId);
  }
  if (departmentId) {
    conditions.push('e.departmentId = ?');
    params.push(departmentId);
  }
  if (status) {
    conditions.push('a.status = ?');
    params.push(status);
  }
  if (type) {
    conditions.push('a.type = ?');
    params.push(type);
  }
  if (search) {
    conditions.push('(e.realName LIKE ? OR e.nickname LIKE ?)');
    const q = `%${search}%`;
    params.push(q, q);
  }

  const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
  const offset = (Number(page) - 1) * Number(pageSize);

  const SORT_COLUMNS: Record<string, string> = {
    id: 'a.id', realName: 'e.realName', nickname: 'e.nickname',
    department: 'd.name', date: 'a.date', checkIn: 'a.checkIn',
    checkOut: 'a.checkOut', status: 'a.status', type: 'a.type',
  };
  const sortCol = SORT_COLUMNS[String(sortBy)] || 'a.date';
  const sortDir = String(sortOrder || 'DESC').toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
  const orderClause = `ORDER BY ${sortCol} ${sortDir}, a.checkIn ASC`;

  const total = (db.prepare(`SELECT COUNT(*) as cnt FROM attendance_records a LEFT JOIN employees e ON a.employeeId = e.id ${where}`).get(...params) as { cnt: number }).cnt;

  const rows = db.prepare(`
    SELECT a.*, e.realName, e.nickname, d.name as department
    FROM attendance_records a
    LEFT JOIN employees e ON a.employeeId = e.id
    LEFT JOIN departments d ON e.departmentId = d.id
    ${where}
    ${orderClause}
    LIMIT ? OFFSET ?
  `).all(...params, Number(pageSize), offset);

  res.json({ data: rows, total, page: Number(page), pageSize: Number(pageSize) });
});

// Get daily summary stats
router.get('/summary', (req, res) => {
  const { date } = req.query;
  const targetDate = date || new Date().toISOString().slice(0, 10);

  const stats = db.prepare(`
    SELECT status, COUNT(*) as cnt
    FROM attendance_records
    WHERE date = ?
    GROUP BY status
  `).all(targetDate) as { status: string; cnt: number }[];

  const totalEmployees = (db.prepare("SELECT COUNT(*) as cnt FROM employees WHERE employeeStatus = '在职'").get() as { cnt: number }).cnt;
  const presentCount = (db.prepare("SELECT COUNT(DISTINCT employeeId) as cnt FROM attendance_records WHERE date = ?").get(targetDate) as { cnt: number }).cnt;

  const byStatus: Record<string, number> = {};
  for (const s of stats) byStatus[s.status] = s.cnt;

  res.json({
    date: targetDate,
    totalEmployees,
    presentCount,
    absentCount: totalEmployees - presentCount,
    normal: byStatus['正常'] || 0,
    late: byStatus['迟到'] || 0,
    early: byStatus['早退'] || 0,
    absent: totalEmployees - presentCount,
  });
});

// Create attendance record
router.post('/', (req, res) => {
  const { employeeId, date, checkIn, checkOut, status, type } = req.body;
  if (!employeeId || !date) return res.status(400).json({ error: 'employeeId and date are required' });
  const result = db.prepare(`
    INSERT INTO attendance_records (employeeId, date, checkIn, checkOut, status, type)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(employeeId, date, checkIn || null, checkOut || null, status || '正常', type || '考勤');
  res.status(201).json({ id: result.lastInsertRowid });
});

// Batch create/update attendance records
router.post('/batch', (req, res) => {
  const { records } = req.body;
  if (!Array.isArray(records)) return res.status(400).json({ error: 'records array required' });
  const insert = db.prepare(`
    INSERT OR REPLACE INTO attendance_records (id, employeeId, date, checkIn, checkOut, status, type)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const txn = db.transaction(() => {
    for (const r of records) {
      insert.run(r.id || null, r.employeeId, r.date, r.checkIn, r.checkOut, r.status || '正常', r.type || '考勤');
    }
  });
  txn();
  res.json({ success: true, count: records.length });
});

// Leave records
router.get('/leaves', (req, res) => {
  const { employeeId, status, page = '1', pageSize = '20' } = req.query;
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (employeeId) { conditions.push('l.employeeId = ?'); params.push(employeeId); }
  if (status) { conditions.push('l.status = ?'); params.push(status); }

  const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
  const offset = (Number(page) - 1) * Number(pageSize);

  const rows = db.prepare(`
    SELECT l.*, e.realName, e.nickname
    FROM leave_records l
    LEFT JOIN employees e ON l.employeeId = e.id
    ${where}
    ORDER BY l.createdAt DESC
    LIMIT ? OFFSET ?
  `).all(...params, Number(pageSize), offset);

  res.json({ data: rows });
});

router.post('/leaves', (req, res) => {
  const { employeeId, leaveType, startDate, endDate, days, reason } = req.body;
  if (!employeeId || !leaveType || !startDate || !endDate) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  const result = db.prepare(`
    INSERT INTO leave_records (employeeId, leaveType, startDate, endDate, days, reason)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(employeeId, leaveType, startDate, endDate, days || 0, reason || '');
  res.status(201).json({ id: result.lastInsertRowid });
});

// Update leave record
router.put('/leaves/:id', (req, res) => {
  const { leaveType, startDate, endDate, days, reason, status } = req.body;
  db.prepare(`UPDATE leave_records SET leaveType=COALESCE(?,leaveType), startDate=COALESCE(?,startDate), endDate=COALESCE(?,endDate), days=COALESCE(?,days), reason=COALESCE(?,reason), status=COALESCE(?,status) WHERE id=?`)
    .run(leaveType, startDate, endDate, days, reason, status, req.params.id);
  res.json({ success: true });
});

// Delete leave record
router.delete('/leaves/:id', (req, res) => {
  db.prepare('DELETE FROM leave_records WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// Batch delete attendance records
router.delete('/batch', (req, res) => {
  const { ids } = req.body;
  if (!Array.isArray(ids) || ids.length === 0) {
    return res.status(400).json({ error: 'ids array required' });
  }
  const del = db.prepare('DELETE FROM attendance_records WHERE id = ?');
  const txn = db.transaction(() => {
    for (const id of ids) del.run(id);
  });
  txn();
  res.json({ success: true, count: ids.length });
});

// Batch update attendance status
router.put('/batch/status', (req, res) => {
  const { ids, status } = req.body;
  if (!Array.isArray(ids) || ids.length === 0 || !status) {
    return res.status(400).json({ error: 'ids array and status required' });
  }
  const upd = db.prepare('UPDATE attendance_records SET status = ? WHERE id = ?');
  const txn = db.transaction(() => {
    for (const id of ids) upd.run(status, id);
  });
  txn();
  res.json({ success: true, count: ids.length });
});

// Monthly attendance summary
router.get('/monthly', (req, res) => {
  const { month } = req.query;
  const monthStr = String(month || new Date().toISOString().slice(0, 7));
  const prefix = `${monthStr}-`;

  const dailyStats = db.prepare(`
    SELECT a.date,
           COUNT(*) as total,
           SUM(CASE WHEN a.status = '正常' THEN 1 ELSE 0 END) as normal,
           SUM(CASE WHEN a.status = '迟到' THEN 1 ELSE 0 END) as late,
           SUM(CASE WHEN a.status = '早退' THEN 1 ELSE 0 END) as early,
           SUM(CASE WHEN a.status = '缺勤' THEN 1 ELSE 0 END) as absent,
           SUM(CASE WHEN a.status = '请假' THEN 1 ELSE 0 END) as leaveCount,
           SUM(CASE WHEN a.status = '加班' THEN 1 ELSE 0 END) as overtime
    FROM attendance_records a
    WHERE a.date LIKE ?
    GROUP BY a.date
    ORDER BY a.date
  `).all(`${prefix}%`) as { date: string; total: number; normal: number; late: number; early: number; absent: number; leaveCount: number; overtime: number }[];

  const totalEmployees = (db.prepare("SELECT COUNT(*) as cnt FROM employees WHERE employeeStatus = '在职'").get() as { cnt: number }).cnt;

  res.json({ month: monthStr, dailyStats, totalEmployees });
});

// Department attendance stats
router.get('/department-stats', (req, res) => {
  const { date } = req.query;
  const targetDate = date || new Date().toISOString().slice(0, 10);

  const rows = db.prepare(`
    SELECT d.id, d.name,
           COUNT(DISTINCT e.id) as totalEmployees,
           COUNT(DISTINCT a.employeeId) as presentCount,
           SUM(CASE WHEN a.status = '正常' THEN 1 ELSE 0 END) as normal,
           SUM(CASE WHEN a.status = '迟到' THEN 1 ELSE 0 END) as late,
           SUM(CASE WHEN a.status = '早退' THEN 1 ELSE 0 END) as early
    FROM departments d
    LEFT JOIN employees e ON e.departmentId = d.id AND e.employeeStatus = '在职'
    LEFT JOIN attendance_records a ON a.employeeId = e.id AND a.date = ?
    WHERE d.name != '培训组'
    GROUP BY d.id
    ORDER BY d.sortOrder, d.id
  `).all(targetDate) as { id: number; name: string; totalEmployees: number; presentCount: number; normal: number; late: number; early: number }[];

  res.json(rows.map(r => ({
    ...r,
    rate: r.totalEmployees > 0 ? Math.round((r.presentCount / r.totalEmployees) * 100) : 0,
  })));
});

// Seed leave records
router.post('/leaves/seed', (_req, res) => {
  const count = (db.prepare('SELECT COUNT(*) as cnt FROM leave_records').get() as { cnt: number }).cnt;
  if (count > 0) return res.json({ message: 'Already seeded', count });

  const employees = db.prepare("SELECT id, realName, nickname, departmentId FROM employees WHERE employeeStatus = '在职' LIMIT 20").all() as { id: number; realName: string; nickname: string; departmentId: number }[];
  const leaveTypes = ['休假', '出差', '加班', '公出'];
  const statuses = ['待审批', '已通过', '已通过', '已通过', '已拒绝'];
  const reasons: Record<string, string[]> = {
    '休假': ['个人事假', '病假', '年假', '婚假', '调休'],
    '出差': ['客户拜访', '培训', '项目出差', '会议'],
    '加班': ['项目上线', '紧急任务', '系统维护'],
    '公出': ['社保局办事', '银行办事', '政府办事', '外勤'],
  };

  const insert = db.prepare(
    'INSERT INTO leave_records (employeeId, leaveType, startDate, endDate, days, reason, status) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );

  const txn = db.transaction(() => {
    for (let i = 0; i < 16; i++) {
      const emp = employees[i % employees.length];
      const type = leaveTypes[i % 4];
      const status = statuses[i % 5];
      const reasonList = reasons[type];
      const reason = reasonList[i % reasonList.length];
      const today = new Date();
      const startDate = new Date(today);
      startDate.setDate(today.getDate() + i + 1);
      const endDate = new Date(startDate);
      const days = type === '加班' ? 0.5 : type === '公出' ? 1 : (i % 3) + 1;
      endDate.setDate(startDate.getDate() + Math.max(0, Math.ceil(days) - 1));

      insert.run(
        emp.id, type,
        startDate.toISOString().slice(0, 10),
        endDate.toISOString().slice(0, 10),
        days, reason, status
      );
    }
  });
  txn();

  res.json({ success: true, count: 16 });
});

// Personal attendance query
router.get('/personal', (req, res) => {
  const { month, date } = req.query;

  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const payload = verifyToken(auth.slice(7));
  if (!payload) return res.status(401).json({ error: '登录已过期，请重新登录' });

  const emp = db.prepare(
    'SELECT e.*, d.name as department FROM employees e LEFT JOIN departments d ON e.departmentId = d.id WHERE e.id = ?'
  ).get(payload.sub) as Record<string, unknown> | undefined;

  if (!emp) return res.status(404).json({ error: 'Employee not found' });

  const employeeId = emp.id as number;

  function toCalendar(records: any[]): { date: string; dayOfWeek: number; status: string; clockIn: string; clockOut: string }[] {
    const map = new Map<string, { date: string; dayOfWeek: number; status: string; clockIn: string; clockOut: string }>();
    for (const r of records) {
      if (!map.has(r.date)) {
        const d = new Date(r.date);
        map.set(r.date, { date: r.date, dayOfWeek: d.getDay(), status: '正常', clockIn: r.checkIn || '', clockOut: r.checkOut || '' });
      }
      const entry = map.get(r.date)!;
      if (r.status === '迟到' || r.status === '缺勤') entry.status = r.status;
      if (r.checkIn && (!entry.clockIn || r.checkIn < entry.clockIn)) entry.clockIn = r.checkIn;
      if (r.checkOut && (!entry.clockOut || r.checkOut > entry.clockOut)) entry.clockOut = r.checkOut;
    }
    return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
  }

  if (date) {
    const records = db.prepare(
      'SELECT * FROM attendance_records WHERE employeeId = ? AND date = ? ORDER BY checkIn'
    ).all(employeeId, date) as Record<string, unknown>[];

    // Compute daily stats from actual attendance records
    const leaveCount = (db.prepare(
      "SELECT COUNT(*) as cnt FROM leave_records WHERE employeeId = ? AND ? BETWEEN startDate AND endDate"
    ).get(employeeId, date) as { cnt: number }).cnt;

    const overtimeRecords = db.prepare(
      "SELECT * FROM leave_records WHERE employeeId = ? AND leaveType = '加班' AND ? BETWEEN startDate AND endDate"
    ).all(employeeId, date) as Record<string, unknown>[];

    const dailyStats = records.length > 0 ? {
      shouldClock: '09:00',
      clockRange: '09:00-18:00',
      actualClockIn: (records[0].checkIn as string) || '',
      actualClockOut: ((records.length > 1 ? records[records.length - 1].checkOut : records[0].checkOut) as string) || '',
      documents: leaveCount,
      absent: records.some(r => r.status === '缺勤'),
    } : {
      shouldClock: '09:00',
      clockRange: '09:00-18:00',
      actualClockIn: '',
      actualClockOut: '',
      documents: leaveCount,
      absent: true,
    };

    res.json({ employeeName: emp.realName, departmentName: emp.department, employeeNumber: emp.employeeNumber, date, calendar: toCalendar(records), dailyStats, mismatchedSchedules: [], overtimeRecords });
  } else if (month) {
    const prefix = `${month}-`;
    const records = db.prepare(
      'SELECT * FROM attendance_records WHERE employeeId = ? AND date LIKE ? ORDER BY date, checkIn'
    ).all(employeeId, `${prefix}%`);
    res.json({ employeeName: emp.realName, departmentName: emp.department, employeeNumber: emp.employeeNumber, month, calendar: toCalendar(records), dailyStats: null, mismatchedSchedules: [], overtimeRecords: [] });
  } else {
    const currentMonth = new Date().toISOString().slice(0, 7);
    const prefix = `${currentMonth}-`;
    const records = db.prepare(
      'SELECT * FROM attendance_records WHERE employeeId = ? AND date LIKE ? ORDER BY date, checkIn'
    ).all(employeeId, `${prefix}%`);
    res.json({ employeeName: emp.realName, departmentName: emp.department, employeeNumber: emp.employeeNumber, month: currentMonth, calendar: toCalendar(records), dailyStats: null, mismatchedSchedules: [], overtimeRecords: [] });
  }
});

// Get attendance profiles (aggregate stats per employee)
router.get('/profiles', (req, res) => {
  const { page = '1', pageSize = '20', search, employeeName, personnelCategory, attendanceOrg, department, employeeStatus, tab, attendanceMethod, workHourSystem } = req.query;
  const pageNum = Number(page);
  const size = Number(pageSize);
  const offset = (pageNum - 1) * size;

  const conditions: string[] = [];
  const params: unknown[] = [];

  if (search) {
    conditions.push('(e.realName LIKE ? OR e.nickname LIKE ?)');
    const q = `%${search}%`;
    params.push(q, q);
  }
  if (employeeName) {
    conditions.push('(e.realName LIKE ? OR e.nickname LIKE ?)');
    const q = `%${employeeName}%`;
    params.push(q, q);
  }
  if (personnelCategory) {
    conditions.push('e.employmentType = ?');
    params.push(personnelCategory);
  }
  if (attendanceOrg) {
    conditions.push('ap.attendanceOrg = ?');
    params.push(attendanceOrg);
  }
  if (department) {
    conditions.push('d.name = ?');
    params.push(department);
  }
  if (employeeStatus) {
    conditions.push('e.employeeStatus = ?');
    params.push(employeeStatus);
  }
  if (attendanceMethod) {
    conditions.push('ap.attendanceMethod = ?');
    params.push(attendanceMethod);
  }
  if (workHourSystem) {
    conditions.push('ap.workHourSystem = ?');
    params.push(workHourSystem);
  }
  if (tab === '生效档案') {
    conditions.push('(ap.endDate IS NULL OR ap.endDate >= date(\'now\'))');
  }
  if (tab === '异常生效档案') {
    conditions.push('(ap.endDate IS NOT NULL AND ap.endDate < date(\'now\'))');
  }
  if (tab === '本月入职') {
    conditions.push("e.hireDate >= date('now','start of month')");
  }
  if (tab === '本月离职') {
    conditions.push("e.leaveDate >= date('now','start of month')");
  }
  if (tab === '本月调动') {
    conditions.push("ap.updatedAt >= date('now','start of month')");
  }

  const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

  const total = (db.prepare(`
    SELECT COUNT(*) as cnt FROM employees e
    LEFT JOIN departments d ON e.departmentId = d.id
    LEFT JOIN attendance_profiles ap ON ap.employeeId = e.id
    ${where}
  `).get(...params) as { cnt: number }).cnt;

  const rows = db.prepare(`
    SELECT e.id as employeeId, e.realName as employeeName, e.nickname,
           e.employmentType as personnelCategory, e.employeeStatus,
           e.employeeNumber, NULL as jobTitle, e.hireDate, e.leaveDate, e.workLocation,
           d.name as department, e.gender,
           p.name as position,
           ap.attendanceRule, ap.attendanceOrg, ap.orgFullName, ap.parentOrg,
           ap.attendanceMethod, ap.cardNumber, ap.attendanceGroup,
           ap.workHourSystem, ap.attendancePlan, ap.workSystem,
           ap.shift, ap.cycleTemplate, ap.workCalendarGroup,
           ap.effectiveDate, ap.endDate as profileEndDate, ap.workHourRule,
           ap.id as profileId
    FROM employees e
    LEFT JOIN departments d ON e.departmentId = d.id
    LEFT JOIN positions p ON e.positionId = p.id
    LEFT JOIN attendance_profiles ap ON ap.employeeId = e.id
    ${where}
    ORDER BY e.id
    LIMIT ? OFFSET ?
  `).all(...params, size, offset) as Record<string, unknown>[];

  const data = rows.map(r => ({ ...r }));

  res.json({ content: data, totalElements: total });
});

// Validate profile data consistency
router.post('/profiles/validate', (_req, res) => {
  const issues: string[] = [];

  const missingRule = db.prepare(
    "SELECT COUNT(*) as cnt FROM employees e LEFT JOIN attendance_profiles ap ON ap.employeeId = e.id WHERE e.employeeStatus = '在职' AND (ap.attendanceRule IS NULL OR ap.attendanceRule = '')"
  ).get() as { cnt: number };
  if (missingRule.cnt > 0) issues.push(`${missingRule.cnt}名在职员工缺少考勤档案规则`);

  const missingOrg = db.prepare(
    "SELECT COUNT(*) as cnt FROM employees e LEFT JOIN attendance_profiles ap ON ap.employeeId = e.id WHERE e.employeeStatus = '在职' AND (ap.attendanceOrg IS NULL OR ap.attendanceOrg = '')"
  ).get() as { cnt: number };
  if (missingOrg.cnt > 0) issues.push(`${missingOrg.cnt}名在职员工缺少考勤组织`);

  const expired = db.prepare(
    "SELECT COUNT(*) as cnt FROM attendance_profiles WHERE endDate IS NOT NULL AND endDate < date('now')"
  ).get() as { cnt: number };
  if (expired.cnt > 0) issues.push(`${expired.cnt}条档案已过期`);

  const withoutProfile = db.prepare(
    "SELECT COUNT(*) as cnt FROM employees e LEFT JOIN attendance_profiles ap ON ap.employeeId = e.id WHERE e.employeeStatus = '在职' AND ap.id IS NULL"
  ).get() as { cnt: number };
  if (withoutProfile.cnt > 0) issues.push(`${withoutProfile.cnt}名在职员工未建立考勤档案`);

  const message = issues.length > 0 ? issues.join('；') : '所有档案数据正常';
  res.json({ success: issues.length === 0, message });
});

// Import attendance profiles from CSV
router.post('/profiles/import', (req, res) => {
  const csv = req.body?.csv;
  if (!csv || typeof csv !== 'string') {
    return res.status(400).json({ error: 'CSV data required in body.csv' });
  }

  const lines = csv.trim().split('\n');
  if (lines.length < 2) return res.status(400).json({ error: 'CSV must have header and at least one row' });

  const headers = lines[0].split(',').map((h: string) => h.trim().replace(/^"|"$/g, ''));
  const nameIdx = headers.findIndex((h: string) => h === 'employeeName' || h === '员工姓名' || h === 'realName');
  if (nameIdx === -1) return res.status(400).json({ error: 'CSV must contain employeeName column' });

  const upsert = db.prepare(`
    INSERT INTO attendance_profiles (employeeId, attendanceRule, attendanceOrg, orgFullName, parentOrg, attendanceMethod, cardNumber, attendanceGroup, workHourSystem, attendancePlan, workSystem, shift, cycleTemplate, workCalendarGroup, effectiveDate, endDate, workHourRule, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
    ON CONFLICT(employeeId) DO UPDATE SET
      attendanceRule=excluded.attendanceRule, attendanceOrg=excluded.attendanceOrg,
      orgFullName=excluded.orgFullName, parentOrg=excluded.parentOrg,
      attendanceMethod=excluded.attendanceMethod, cardNumber=excluded.cardNumber,
      attendanceGroup=excluded.attendanceGroup, workHourSystem=excluded.workHourSystem,
      attendancePlan=excluded.attendancePlan, workSystem=excluded.workSystem,
      shift=excluded.shift, cycleTemplate=excluded.cycleTemplate,
      workCalendarGroup=excluded.workCalendarGroup, effectiveDate=excluded.effectiveDate,
      endDate=excluded.endDate, workHourRule=excluded.workHourRule,
      updatedAt=datetime('now')
  `);

  let count = 0;
  const txn = db.transaction(() => {
    for (let i = 1; i < lines.length; i++) {
      const vals = lines[i].split(',').map((v: string) => v.trim().replace(/^"|"$/g, ''));
      const empName = vals[nameIdx];
      if (!empName) continue;
      const emp = db.prepare('SELECT id FROM employees WHERE realName = ?').get(empName) as { id: number } | undefined;
      if (!emp) continue;

      const get = (name: string) => {
        const idx = headers.findIndex((h: string) => h === name);
        return idx >= 0 && idx < vals.length ? vals[idx] : '';
      };

      upsert.run(
        emp.id,
        get('attendanceRule') || get('考勤档案规则'),
        get('attendanceOrg') || get('考勤组织'),
        get('orgFullName') || get('组织全称'),
        get('parentOrg') || get('上级组织'),
        get('attendanceMethod') || get('考勤方式'),
        get('cardNumber') || get('考勤卡号'),
        get('attendanceGroup') || get('隶属考勤组'),
        get('workHourSystem') || get('工时制'),
        get('attendancePlan') || get('考勤方案'),
        get('workSystem') || get('工作制'),
        get('shift') || get('班次'),
        get('cycleTemplate') || get('循环模板'),
        get('workCalendarGroup') || get('工作日历组'),
        get('effectiveDate') || get('生效日期'),
        get('endDate') || get('截止日期'),
        get('workHourRule') || get('工时规则')
      );
      count++;
    }
  });
  txn();

  res.json({ count });
});

// Batch update attendance profiles
router.post('/profiles/batch-update', (req, res) => {
  const { ids, data } = req.body;
  if (!Array.isArray(ids) || ids.length === 0) {
    return res.status(400).json({ error: 'ids array required' });
  }

  const allowedFields = ['attendanceRule', 'attendanceOrg', 'orgFullName', 'parentOrg', 'attendanceMethod', 'cardNumber', 'attendanceGroup', 'workHourSystem', 'attendancePlan', 'workSystem', 'shift', 'cycleTemplate', 'workCalendarGroup', 'effectiveDate', 'endDate', 'workHourRule'];

  const updates = Object.entries(data as Record<string, string>).filter(([k]) => allowedFields.includes(k));
  if (updates.length === 0) return res.status(400).json({ error: 'No valid fields to update' });

  const setClauses = updates.map(([k]) => `${k} = ?`);
  const setParams = updates.map(([_, v]) => v);

  const ensureProfile = db.prepare('INSERT OR IGNORE INTO attendance_profiles (employeeId) VALUES (?)');
  const upd = db.prepare(`UPDATE attendance_profiles SET ${setClauses.join(', ')}, updatedAt = datetime('now') WHERE employeeId = ?`);

  const txn = db.transaction(() => {
    for (const id of ids) {
      ensureProfile.run(id);
      upd.run(...setParams, id);
    }
  });
  txn();

  res.json({ success: true });
});

// Update a single attendance profile
router.put('/profiles/:id', (req, res) => {
  const employeeId = Number(req.params.id);
  const { data } = req.body;

  const allowedFields = ['attendanceRule', 'attendanceOrg', 'orgFullName', 'parentOrg', 'attendanceMethod', 'cardNumber', 'attendanceGroup', 'workHourSystem', 'attendancePlan', 'workSystem', 'shift', 'cycleTemplate', 'workCalendarGroup', 'effectiveDate', 'endDate', 'workHourRule'];

  const updates = Object.entries(data as Record<string, string> || {}).filter(([k]) => allowedFields.includes(k));
  if (updates.length === 0) return res.status(400).json({ error: 'No valid fields to update' });

  db.prepare('INSERT OR IGNORE INTO attendance_profiles (employeeId) VALUES (?)').run(employeeId);

  const setClauses = updates.map(([k]) => `${k} = ?`);
  const setParams = updates.map(([_, v]) => v);

  db.prepare(`UPDATE attendance_profiles SET ${setClauses.join(', ')}, updatedAt = datetime('now') WHERE employeeId = ?`).run(...setParams, employeeId);

  res.json({ success: true });
});

// Export attendance profiles as CSV
router.get('/profiles/export/csv', (req, res) => {
  const rows = db.prepare(`
    SELECT e.id, e.realName as employeeName, e.nickname, e.employmentType as personnelCategory,
           e.employeeStatus, e.employeeNumber, e.jobTitle, e.hireDate, e.leaveDate,
           e.workLocation, d.name as department, e.gender, p.name as position,
           ap.attendanceRule, ap.attendanceOrg, ap.orgFullName, ap.parentOrg,
           ap.attendanceMethod, ap.cardNumber, ap.attendanceGroup,
           ap.workHourSystem, ap.attendancePlan, ap.workSystem,
           ap.shift, ap.cycleTemplate, ap.workCalendarGroup,
           ap.effectiveDate, ap.endDate, ap.workHourRule
    FROM employees e
    LEFT JOIN departments d ON e.departmentId = d.id
    LEFT JOIN positions p ON e.positionId = p.id
    LEFT JOIN attendance_profiles ap ON ap.employeeId = e.id
    ORDER BY e.id
  `).all() as Record<string, unknown>[];

  const headers = ['ID', '员工姓名', '考勤档案规则', '考勤组织', '组织全称', '上级组织', '部门', '性别', '人员类别', '人员状态', '工号', '职务', '入职日期', '离职日期', '工作地点', '考勤方式', '考勤卡号', '隶属考勤组', '工时制', '考勤方案', '工作制', '班次', '循环模板', '工作日历组', '生效日期', '截止日期', '职位', '工时规则'];
  const keys = ['id', 'employeeName', 'attendanceRule', 'attendanceOrg', 'orgFullName', 'parentOrg', 'department', 'gender', 'personnelCategory', 'employeeStatus', 'employeeNumber', 'jobTitle', 'hireDate', 'leaveDate', 'workLocation', 'attendanceMethod', 'cardNumber', 'attendanceGroup', 'workHourSystem', 'attendancePlan', 'workSystem', 'shift', 'cycleTemplate', 'workCalendarGroup', 'effectiveDate', 'endDate', 'position', 'workHourRule'];

  const csvRows = [headers.join(',')];
  for (const row of rows) {
    csvRows.push(keys.map(k => {
      const v = String(row[k] ?? '');
      return v.includes(',') ? `"${v}"` : v;
    }).join(','));
  }

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename=attendance-profiles-${new Date().toISOString().slice(0, 10)}.csv`);
  res.send('﻿' + csvRows.join('\n'));
});

// Seed attendance records for today
router.post('/seed', (_req, res) => {
  const employees = db.prepare("SELECT id FROM employees WHERE employeeStatus = '在职' LIMIT 30").all() as { id: number }[];
  const today = new Date().toISOString().slice(0, 10);
  const statuses = ['正常', '正常', '正常', '正常', '迟到', '早退', '缺勤'];
  const times = [
    { in: '08:55', out: '18:05' }, { in: '09:02', out: '18:10' },
    { in: '08:50', out: '17:55' }, { in: '09:30', out: '18:00' },
    { in: '08:45', out: '17:00' }, { in: null, out: null },
  ];

  const ins = db.prepare('INSERT OR IGNORE INTO attendance_records (employeeId, date, checkIn, checkOut, status, type, source) VALUES (?,?,?,?,?,?,?)');
  let count = 0;
  for (const emp of employees) {
    const seed = (emp.id * 2654435761 + parseInt(today.replace(/-/g, ''), 10)) >>> 0;
    const random = (n: number) => { let x = Math.sin(seed + n * 49297) * 233280; return x - Math.floor(x); };
    const st = statuses[Math.floor(random(1) * statuses.length)];
    const t = st === '缺勤' ? { in: null, out: null } : times[Math.floor(random(2) * times.length)];
    const result = ins.run(emp.id, today, t.in, t.out, st, '考勤', '系统');
    if (result.changes) count++;
  }
  res.json({ success: true, count });
});

// Leave balance management (extended)
router.get('/leaves/balance', (_req, res) => {
  const rows = db.prepare(`
    SELECT lb.*, e.realName, d.name as departmentName
    FROM leave_balances lb
    LEFT JOIN employees e ON lb.employeeId = e.id
    LEFT JOIN departments d ON e.departmentId = d.id
    WHERE e.employeeStatus = '在职'
    ORDER BY e.id
  `).all();
  res.json({
    data: rows,
    summary: {
      annualLeaveTotal: (rows as any[]).reduce((a: number, r: any) => a + (r.annualLeave || 0), 0),
      compensatoryTotal: (rows as any[]).reduce((a: number, r: any) => a + (r.compensatoryLeave || 0), 0),
      sickLeaveTotal: (rows as any[]).reduce((a: number, r: any) => a + (r.sickLeave || 0), 0),
      personalLeaveTotal: (rows as any[]).reduce((a: number, r: any) => a + (r.personalLeave || 0), 0),
    },
  });
});

// Overtime records
router.get('/overtime', (req, res) => {
  const { page = '1', pageSize = '20', status, overtimeType, search } = req.query;
  const conditions: string[] = [];
  const params: unknown[] = [];
  if (status) { conditions.push('status = ?'); params.push(status); }
  if (overtimeType) { conditions.push('overtimeType = ?'); params.push(overtimeType); }
  if (search) { conditions.push('(applicantName LIKE ? OR departmentName LIKE ?)'); const q = `%${search}%`; params.push(q, q); }
  const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
  const offset = (Number(page) - 1) * Number(pageSize);
  const total = (db.prepare(`SELECT COUNT(*) as cnt FROM overtime_records ${where}`).get(...params) as { cnt: number }).cnt;
  const rows = db.prepare(`SELECT * FROM overtime_records ${where} ORDER BY createdAt DESC LIMIT ? OFFSET ?`).all(...params, Number(pageSize), offset);
  res.json({ data: rows, total });
});
router.post('/overtime', (req, res) => {
  const { employeeId, overtimeDate, startTime, endTime, hours, overtimeType, reason, applicantName, departmentName } = req.body;
  if (!employeeId || !overtimeDate) return res.status(400).json({ error: 'employeeId and overtimeDate required' });
  const result = db.prepare('INSERT INTO overtime_records (employeeId, overtimeDate, startTime, endTime, hours, overtimeType, reason, status, applicantName, departmentName) VALUES (?,?,?,?,?,?,?,?,?,?)').run(employeeId, overtimeDate, startTime || '', endTime || '', hours || 0, overtimeType || '工作日加班', reason || '', '待审批', applicantName || '', departmentName || '');
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/overtime/:id', (req, res) => {
  const { overtimeDate, startTime, endTime, hours, overtimeType, reason, status } = req.body;
  db.prepare('UPDATE overtime_records SET overtimeDate=COALESCE(?,overtimeDate), startTime=COALESCE(?,startTime), endTime=COALESCE(?,endTime), hours=COALESCE(?,hours), overtimeType=COALESCE(?,overtimeType), reason=COALESCE(?,reason), status=COALESCE(?,status) WHERE id=?').run(overtimeDate, startTime, endTime, hours, overtimeType, reason, status, req.params.id);
  res.json({ success: true });
});
router.delete('/overtime/:id', (req, res) => {
  db.prepare('DELETE FROM overtime_records WHERE id=?').run(req.params.id);
  res.json({ success: true });
});

// Business trip records
router.get('/business-trips', (req, res) => {
  const { page = '1', pageSize = '20', status, search } = req.query;
  const conditions: string[] = [];
  const params: unknown[] = [];
  if (status) { conditions.push('status = ?'); params.push(status); }
  if (search) { conditions.push('(applicantName LIKE ? OR destination LIKE ?)'); const q = `%${search}%`; params.push(q, q); }
  const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
  const offset = (Number(page) - 1) * Number(pageSize);
  const total = (db.prepare(`SELECT COUNT(*) as cnt FROM business_trips ${where}`).get(...params) as { cnt: number }).cnt;
  const rows = db.prepare(`SELECT * FROM business_trips ${where} ORDER BY createdAt DESC LIMIT ? OFFSET ?`).all(...params, Number(pageSize), offset);
  res.json({ data: rows, total });
});
router.post('/business-trips', (req, res) => {
  const { employeeId, destination, startDate, endDate, days, purpose, applicantName, departmentName } = req.body;
  if (!employeeId || !destination || !startDate) return res.status(400).json({ error: 'employeeId, destination, startDate required' });
  const result = db.prepare('INSERT INTO business_trips (employeeId, destination, startDate, endDate, days, purpose, status, applicantName, departmentName) VALUES (?,?,?,?,?,?,?,?,?)').run(employeeId, destination, endDate || startDate, days || 1, purpose || '', '待审批', applicantName || '', departmentName || '');
  res.status(201).json({ id: result.lastInsertRowid });
});
router.put('/business-trips/:id', (req, res) => {
  const { destination, startDate, endDate, days, purpose, status } = req.body;
  db.prepare('UPDATE business_trips SET destination=COALESCE(?,destination), startDate=COALESCE(?,startDate), endDate=COALESCE(?,endDate), days=COALESCE(?,days), purpose=COALESCE(?,purpose), status=COALESCE(?,status) WHERE id=?').run(destination, startDate, endDate, days, purpose, status, req.params.id);
  res.json({ success: true });
});
router.delete('/business-trips/:id', (req, res) => {
  db.prepare('DELETE FROM business_trips WHERE id=?').run(req.params.id);
  res.json({ success: true });
});

// Work hour records
router.get('/work-hours', (req, res) => {
  const { date, month, department, page = '1', pageSize = '20' } = req.query;
  const conditions: string[] = [];
  const params: unknown[] = [];
  if (date) { conditions.push('wh.date = ?'); params.push(date); }
  if (month) { conditions.push('wh.date LIKE ?'); params.push(`${month}-%`); }
  if (department) { conditions.push('wh.departmentName = ?'); params.push(department); }
  const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
  const offset = (Number(page) - 1) * Number(pageSize);
  const total = (db.prepare(`SELECT COUNT(*) as cnt FROM work_hour_records wh ${where}`).get(...params) as { cnt: number }).cnt;
  const rows = db.prepare(`SELECT * FROM work_hour_records wh ${where} ORDER BY wh.date DESC LIMIT ? OFFSET ?`).all(...params, Number(pageSize), offset);
  // Monthly summary
  const summaryRow = month ? (db.prepare(`SELECT SUM(expectedHours) as expectedTotal, SUM(actualHours) as actualTotal, SUM(overtimeHours) as overtimeTotal FROM work_hour_records wh WHERE wh.date LIKE ?`).get(`${month}-%`) as any) : null;
  res.json({ data: rows, total, summary: summaryRow || null });
});

// Daily attendance stats for reports
router.get('/daily-stats', (req, res) => {
  const { dateFrom, dateTo, department } = req.query;
  if (!dateFrom || !dateTo) return res.status(400).json({ error: 'dateFrom and dateTo required' });
  const conditions: string[] = ['date >= ?', 'date <= ?'];
  const params: unknown[] = [dateFrom, dateTo];
  if (department && department !== '全部') {
    conditions.push(`date IN (SELECT date FROM attendance_daily_stats WHERE departmentName = ?)`);
    params.push(department);
  }
  const where = 'WHERE ' + conditions.join(' AND ');
  const rows = db.prepare(`SELECT * FROM attendance_daily_stats ${where} ORDER BY date`).all(...params);
  res.json({ data: rows });
});

// Monthly attendance report
router.get('/monthly-report', (req, res) => {
  const { month, department } = req.query;
  if (!month) return res.status(400).json({ error: 'month parameter required' });
  // Get monthly stats
  const stats = db.prepare('SELECT * FROM attendance_monthly_stats WHERE month = ?').get(month) as any;
  // Get department breakdown
  const deptBreakdown = department
    ? db.prepare(`SELECT departmentName as department, COUNT(*) as headcount, SUM(expectedHours) as shouldAttend, SUM(actualHours) as actualAttend, SUM(overtimeHours) as overtimeTotal FROM work_hour_records WHERE date LIKE ? AND departmentName = ? GROUP BY departmentName`).all(`${month}-%`, department)
    : db.prepare(`SELECT departmentName as department, COUNT(DISTINCT employeeId) as headcount FROM work_hour_records WHERE date LIKE ? GROUP BY departmentName`).all(`${month}-%`);
  // Get daily breakdown for the month
  const dailyBreakdown = db.prepare('SELECT * FROM attendance_daily_stats WHERE date LIKE ? ORDER BY date').all(`${month}-%`);
  res.json({ stats: stats || null, deptBreakdown, dailyBreakdown });
});

// Attendance Dashboard
router.get('/dashboard', (_req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  const currentMonth = today.slice(0, 7);
  const totalEmp = (db.prepare("SELECT COUNT(*) as cnt FROM employees WHERE employeeStatus = '在职'").get() as { cnt: number }).cnt;
  // Today's attendance
  const todayStats = db.prepare('SELECT * FROM attendance_daily_stats WHERE date = ?').get(today) as any || { attendanceRate: 0, presentCount: 0, lateCount: 0, absentCount: 0, leaveCount: 0, totalHeadcount: totalEmp };
  // This month's totals
  const monthStats = db.prepare("SELECT COALESCE(SUM(lateCount),0) as lateCount, COALESCE(SUM(absentCount),0) as absentCount, COALESCE(SUM(leaveCount),0) as leaveCount, COALESCE(SUM(overtimeTotal),0) as overtimeTotal FROM attendance_daily_stats WHERE date LIKE ?").get(`${currentMonth}-%`) as any;
  // Pending leave/overtime counts
  const pendingLeaves = (db.prepare("SELECT COUNT(*) as cnt FROM leave_records WHERE status = '待审批'").get() as { cnt: number }).cnt;
  const pendingOvertime = (db.prepare("SELECT COUNT(*) as cnt FROM overtime_records WHERE status = '待审批'").get() as { cnt: number }).cnt;
  const pendingTrips = (db.prepare("SELECT COUNT(*) as cnt FROM business_trips WHERE status = '待审批'").get() as { cnt: number }).cnt;
  // Department breakdown
  const deptStats = db.prepare(`
    SELECT d.name as department,
           COALESCE(SUM(wh.actualHours),0) as actualHours,
           COALESCE(SUM(wh.overtimeHours),0) as overtimeHours,
           COUNT(DISTINCT wh.employeeId) as employeeCount
    FROM departments d
    LEFT JOIN work_hour_records wh ON wh.departmentName = d.name AND wh.date LIKE ?
    WHERE d.name != '培训组'
    GROUP BY d.name
    ORDER BY actualHours DESC
  `).all(`${currentMonth}-%`);
  res.json({
    today: todayStats,
    month: monthStats,
    pendingLeaves,
    pendingOvertime,
    pendingTrips,
    totalEmployees: totalEmp,
    departmentStats: deptStats,
  });
});

// Single attendance record CRUD (must be after all specific routes)
router.get('/:id', (req, res) => {
  const row = db.prepare(`
    SELECT a.*, e.realName, e.nickname, d.name as department
    FROM attendance_records a
    LEFT JOIN employees e ON a.employeeId = e.id
    LEFT JOIN departments d ON e.departmentId = d.id
    WHERE a.id = ?
  `).get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Record not found' });
  res.json(row);
});

router.put('/:id', (req, res) => {
  const { employeeId, date, checkIn, checkOut, status, type } = req.body;
  db.prepare(`UPDATE attendance_records SET employeeId=COALESCE(?,employeeId), date=COALESCE(?,date), checkIn=COALESCE(?,checkIn), checkOut=COALESCE(?,checkOut), status=COALESCE(?,status), type=COALESCE(?,type) WHERE id=?`)
    .run(employeeId, date, checkIn, checkOut, status, type, req.params.id);
  res.json({ success: true });
});

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM attendance_records WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

export default router;
