import { Router } from 'express';
import db from '../db.js';

const router = Router();

function sanitizeEmployee(emp: Record<string, unknown>, isSelf: boolean): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const key of Object.keys(emp)) {
    if (key === 'passwordHash') continue;
    if (!isSelf && (key === 'idNumber' || key === 'phone' || key === 'birthday')) continue;
    result[key] = emp[key];
  }
  return result;
}

// Import employees from JSON array
router.post('/import', (req, res) => {
  const { records } = req.body;
  if (!Array.isArray(records) || records.length === 0) {
    return res.status(400).json({ error: 'records array required' });
  }

  const insert = db.prepare(`
    INSERT INTO employees (nickname, realName, gender, email, phone, idType, idNumber, birthday, departmentId, positionId, employmentType, employeeStatus, hireDate, leaveDate, workLocation, education, jobCategory, personnelType, employeeNumber)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  let imported = 0;
  const txn = db.transaction(() => {
    for (const r of records) {
      if (!r.realName) continue;
      insert.run(
        r.nickname || '', r.realName, r.gender || '男', r.email || '', r.phone || '',
        r.idType || '身份证', r.idNumber || '', r.birthday || null,
        r.departmentId || null, r.positionId || null,
        r.employmentType || '内部员工', r.employeeStatus || '在职',
        r.hireDate || new Date().toISOString().slice(0, 10), r.leaveDate || null,
        r.workLocation || null, r.education || null,
        r.jobCategory || null, r.personnelType || null, r.employeeNumber || null,
      );
      imported++;
    }
  });
  txn();
  res.json({ success: true, count: imported });
});

// Export employees as CSV
router.get('/export/csv', (_req, res) => {
  const rows = db.prepare(`
    SELECT e.id, e.nickname, e.realName, e.gender, e.email, e.phone, e.idNumber,
           e.employmentType, e.employeeStatus, e.hireDate,
           e.jobCategory, e.personnelType, e.employeeNumber,
           d.name as department, p.name as position
    FROM employees e
    LEFT JOIN departments d ON e.departmentId = d.id
    LEFT JOIN positions p ON e.positionId = p.id
    ORDER BY e.id
  `).all() as Record<string, unknown>[];

  const headers = ['ID', '花名', '真实姓名', '性别', '邮箱', '手机', '证件号码', '雇佣类型', '状态', '入职日期', '岗位类别', '人员类别', '工号', '部门', '职位'];
  const keys = ['id', 'nickname', 'realName', 'gender', 'email', 'phone', 'idNumber', 'employmentType', 'employeeStatus', 'hireDate', 'jobCategory', 'personnelType', 'employeeNumber', 'department', 'position'];

  const csvRows = [headers.join(',')];
  for (const row of rows) {
    csvRows.push(keys.map(k => {
      const v = String(row[k] ?? '');
      return v.includes(',') ? `"${v}"` : v;
    }).join(','));
  }

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename=employees-${new Date().toISOString().slice(0, 10)}.csv`);
  res.send('﻿' + csvRows.join('\n'));
});

// Get summary counts
router.get('/summary', (_req, res) => {
  const counts = db.prepare(`
    SELECT employeeStatus, COUNT(*) as cnt FROM employees GROUP BY employeeStatus
  `).all() as { employeeStatus: string; cnt: number }[];

  const byType = db.prepare(`
    SELECT employmentType, COUNT(*) as cnt FROM employees WHERE employeeStatus = '在职' GROUP BY employmentType
  `).all() as { employmentType: string; cnt: number }[];

  const totalActive = (db.prepare("SELECT COUNT(*) as cnt FROM employees WHERE employeeStatus = '在职'").get() as { cnt: number }).cnt;

  const byEmployment: Record<string, number> = {};
  for (const r of byType) byEmployment[r.employmentType] = r.cnt;

  res.json({
    totalActive,
    regular: byEmployment['内部员工'] || 0,
    intern: byEmployment['实习生'] || 0,
    labor: byEmployment['劳务人员'] || 0,
    external: byEmployment['外部人员'] || 0,
    transferredOut: 0,
    resigned: counts.find(c => c.employeeStatus === '离职')?.cnt || 0,
    retired: counts.find(c => c.employeeStatus === '退休')?.cnt || 0,
  });
});

// Get filter options
router.get('/filter-options', (_req, res) => {
  const employmentTypes = db.prepare('SELECT DISTINCT employmentType FROM employees WHERE employmentType IS NOT NULL').all().map((r: any) => r.employmentType);
  const employeeStatuses = db.prepare('SELECT DISTINCT employeeStatus FROM employees WHERE employeeStatus IS NOT NULL').all().map((r: any) => r.employeeStatus);
  const workLocations = db.prepare('SELECT DISTINCT workLocation FROM employees WHERE workLocation IS NOT NULL').all().map((r: any) => r.workLocation);
  res.json({ employmentTypes, employeeStatuses, workLocations });
});

// Get employee list with filters
router.get('/', (req, res) => {
  const { search, department, departmentName, employmentType, status, position, gender, personnelType, jobCategory, page = '1', pageSize = '20', sortBy, sortOrder } = req.query;
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (search) {
    conditions.push('(e.realName LIKE ? OR e.nickname LIKE ? OR e.email LIKE ? OR e.phone LIKE ?)');
    const q = `%${search}%`;
    params.push(q, q, q, q);
  }
  if (department) {
    conditions.push('e.departmentId = ?');
    params.push(department);
  }
  if (departmentName) {
    conditions.push('d.name = ?');
    params.push(departmentName);
  }
  if (employmentType) {
    conditions.push('e.employmentType = ?');
    params.push(employmentType);
  }
  if (status) {
    conditions.push('e.employeeStatus = ?');
    params.push(status);
  } else {
    conditions.push("e.employeeStatus = '在职'");
  }
  if (position) {
    conditions.push('p.name LIKE ?');
    params.push(`%${position}%`);
  }
  if (gender) {
    conditions.push('e.gender = ?');
    params.push(gender);
  }
  if (personnelType) {
    conditions.push('e.personnelType = ?');
    params.push(personnelType);
  }
  if (jobCategory) {
    conditions.push('e.jobCategory = ?');
    params.push(jobCategory);
  }

  const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
  const offset = (Number(page) - 1) * Number(pageSize);

  const SORT_COLUMNS: Record<string, string> = {
    id: 'e.id', realName: 'e.realName', nickname: 'e.nickname', gender: 'e.gender',
    email: 'e.email', phone: 'e.phone', employmentType: 'e.employmentType',
    employeeStatus: 'e.employeeStatus', hireDate: 'e.hireDate', department: 'd.name',
    position: 'p.name', jobCategory: 'e.jobCategory', personnelType: 'e.personnelType',
    employeeNumber: 'e.employeeNumber',
  };
  const sortCol = SORT_COLUMNS[String(sortBy)] || 'e.id';
  const sortDir = String(sortOrder || 'DESC').toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
  const orderClause = `ORDER BY ${sortCol} ${sortDir}`;

  const total = (db.prepare(`SELECT COUNT(*) as cnt FROM employees e LEFT JOIN departments d ON e.departmentId = d.id LEFT JOIN positions p ON e.positionId = p.id ${where}`).get(...params) as { cnt: number }).cnt;

  const rows = db.prepare(`
    SELECT e.*, d.name as department, p.name as position
    FROM employees e
    LEFT JOIN departments d ON e.departmentId = d.id
    LEFT JOIN positions p ON e.positionId = p.id
    ${where}
    ${orderClause}
    LIMIT ? OFFSET ?
  `).all(...params, Number(pageSize), offset);

  res.json({ data: (rows as Record<string, unknown>[]).map(r => sanitizeEmployee(r, false)), total, page: Number(page), pageSize: Number(pageSize) });
});

// Get single employee
router.get('/:id', (req, res) => {
  const emp = db.prepare(`
    SELECT e.*, d.name as department, p.name as position
    FROM employees e
    LEFT JOIN departments d ON e.departmentId = d.id
    LEFT JOIN positions p ON e.positionId = p.id
    WHERE e.id = ?
  `).get(req.params.id);
  if (!emp) return res.status(404).json({ error: 'Employee not found' });
  res.json(sanitizeEmployee(emp as Record<string, unknown>, String((req as any).employeeId) === String(req.params.id)));
});

// Create employee
router.post('/', (req, res) => {
  const { nickname, realName, gender, email, phone, idType, idNumber, birthday, departmentId, positionId, employmentType, hireDate, leaveDate, workLocation, education, jobCategory, personnelType, employeeNumber } = req.body;
  if (!realName) return res.status(400).json({ error: 'realName is required' });
  const result = db.prepare(`
    INSERT INTO employees (nickname, realName, gender, email, phone, idType, idNumber, birthday, departmentId, positionId, employmentType, hireDate, leaveDate, workLocation, education, jobCategory, personnelType, employeeNumber)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(nickname || '', realName, gender || '男', email || '', phone || '', idType || '身份证', idNumber || '', birthday || null, departmentId || null, positionId || null, employmentType || '内部员工', hireDate || new Date().toISOString().slice(0, 10), leaveDate || null, workLocation || null, education || null, jobCategory || null, personnelType || null, employeeNumber || null);
  res.status(201).json({ id: result.lastInsertRowid });
});

// Update employee
router.put('/:id', (req, res) => {
  const fields = ['nickname', 'realName', 'gender', 'email', 'phone', 'idType', 'idNumber', 'birthday', 'departmentId', 'positionId', 'employmentType', 'employeeStatus', 'hireDate', 'leaveDate', 'workLocation', 'education', 'jobCategory', 'personnelType', 'employeeNumber'];
  const sets: string[] = [];
  const vals: any[] = [];
  for (const f of fields) {
    if (req.body[f] !== undefined) { sets.push(`${f}=?`); vals.push(req.body[f]); }
  }
  if (sets.length === 0) return res.status(400).json({ error: 'No fields to update' });
  sets.push("updatedAt=datetime('now')");
  vals.push(req.params.id);
  db.prepare(`UPDATE employees SET ${sets.join(', ')} WHERE id=?`).run(...vals);
  res.json({ success: true });
});

// Delete employee (cascade: contracts, educations, work_experiences, attendance_records, leave_records, attendance_profiles, language_skills, project_experiences)
router.delete('/:id', (_req, res) => {
  const cascadeTables = ['contracts', 'educations', 'work_experiences', 'attendance_records', 'leave_records', 'attendance_profiles', 'language_skills', 'project_experiences'];
  const txn = db.transaction(() => {
    for (const table of cascadeTables) {
      db.prepare(`DELETE FROM ${table} WHERE employeeId = ?`).run(_req.params.id);
    }
    db.prepare('DELETE FROM employees WHERE id = ?').run(_req.params.id);
  });
  txn();
  res.json({ success: true });
});

// Batch delete employees
router.delete('/batch', (req, res) => {
  const { ids } = req.body;
  if (!Array.isArray(ids) || ids.length === 0) {
    return res.status(400).json({ error: 'ids array required' });
  }
  const cascadeTables = ['contracts', 'educations', 'work_experiences', 'attendance_records', 'leave_records', 'attendance_profiles', 'language_skills', 'project_experiences'];
  const delEmployee = db.prepare('DELETE FROM employees WHERE id = ?');
  const txn = db.transaction(() => {
    for (const id of ids) {
      for (const table of cascadeTables) {
        db.prepare(`DELETE FROM ${table} WHERE employeeId = ?`).run(id);
      }
      delEmployee.run(id);
    }
  });
  txn();
  res.json({ success: true, count: ids.length });
});

// Batch update employee status
router.put('/batch/status', (req, res) => {
  const { ids, status } = req.body;
  if (!Array.isArray(ids) || ids.length === 0 || !status) {
    return res.status(400).json({ error: 'ids array and status required' });
  }
  const upd = db.prepare("UPDATE employees SET employeeStatus = ?, updatedAt = datetime('now') WHERE id = ?");
  const txn = db.transaction(() => {
    for (const id of ids) upd.run(status, id);
  });
  txn();
  res.json({ success: true, count: ids.length });
});

// Contracts CRUD
router.get('/:id/contracts', (req, res) => {
  const rows = db.prepare('SELECT * FROM contracts WHERE employeeId = ? ORDER BY createdAt DESC').all(req.params.id);
  res.json(rows);
});

router.post('/:id/contracts', (req, res) => {
  const { contractType, contractNumber, startDate, endDate, term, signDate, remarks } = req.body;
  if (!contractType) return res.status(400).json({ error: 'contractType is required' });
  const result = db.prepare(`INSERT INTO contracts (employeeId, contractType, contractNumber, startDate, endDate, term, status, signDate, remarks) VALUES (?, ?, ?, ?, ?, ?, '生效中', ?, ?)`)
    .run(req.params.id, contractType, contractNumber || null, startDate || null, endDate || null, term || null, signDate || null, remarks || null);
  res.status(201).json({ id: result.lastInsertRowid });
});

router.put('/:id/contracts/:contractId', (req, res) => {
  const { contractType, contractNumber, startDate, endDate, term, status, signDate, remarks } = req.body;
  db.prepare(`UPDATE contracts SET contractType=?, contractNumber=?, startDate=?, endDate=?, term=?, status=?, signDate=?, remarks=?, updatedAt=datetime('now') WHERE id=? AND employeeId=?`)
    .run(contractType, contractNumber, startDate, endDate, term, status, signDate, remarks, req.params.contractId, req.params.id);
  res.json({ success: true });
});

router.delete('/:id/contracts/:contractId', (req, res) => {
  db.prepare('DELETE FROM contracts WHERE id = ? AND employeeId = ?').run(req.params.contractId, req.params.id);
  res.json({ success: true });
});

// Educations CRUD
router.get('/:id/educations', (req, res) => {
  const rows = db.prepare('SELECT * FROM educations WHERE employeeId = ? ORDER BY startDate DESC').all(req.params.id);
  res.json(rows);
});

router.post('/:id/educations', (req, res) => {
  const { school, major, degree, startDate, endDate, description } = req.body;
  if (!school) return res.status(400).json({ error: 'school is required' });
  const result = db.prepare('INSERT INTO educations (employeeId, school, major, degree, startDate, endDate, description) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(req.params.id, school, major || null, degree || null, startDate || null, endDate || null, description || null);
  res.status(201).json({ id: result.lastInsertRowid });
});

router.put('/:id/educations/:eduId', (req, res) => {
  const { school, major, degree, startDate, endDate, description } = req.body;
  db.prepare('UPDATE educations SET school=?, major=?, degree=?, startDate=?, endDate=?, description=? WHERE id=? AND employeeId=?')
    .run(school, major, degree, startDate, endDate, description, req.params.eduId, req.params.id);
  res.json({ success: true });
});

router.delete('/:id/educations/:eduId', (req, res) => {
  db.prepare('DELETE FROM educations WHERE id = ? AND employeeId = ?').run(req.params.eduId, req.params.id);
  res.json({ success: true });
});

// Work Experiences CRUD
router.get('/:id/work-experiences', (req, res) => {
  const rows = db.prepare('SELECT * FROM work_experiences WHERE employeeId = ? ORDER BY startDate DESC').all(req.params.id);
  res.json(rows);
});

router.post('/:id/work-experiences', (req, res) => {
  const { company, position, startDate, endDate, description } = req.body;
  if (!company) return res.status(400).json({ error: 'company is required' });
  const result = db.prepare('INSERT INTO work_experiences (employeeId, company, position, startDate, endDate, description) VALUES (?, ?, ?, ?, ?, ?)')
    .run(req.params.id, company, position || null, startDate || null, endDate || null, description || null);
  res.status(201).json({ id: result.lastInsertRowid });
});

router.put('/:id/work-experiences/:expId', (req, res) => {
  const { company, position, startDate, endDate, description } = req.body;
  db.prepare('UPDATE work_experiences SET company=?, position=?, startDate=?, endDate=?, description=? WHERE id=? AND employeeId=?')
    .run(company, position, startDate, endDate, description, req.params.expId, req.params.id);
  res.json({ success: true });
});

router.delete('/:id/work-experiences/:expId', (req, res) => {
  db.prepare('DELETE FROM work_experiences WHERE id = ? AND employeeId = ?').run(req.params.expId, req.params.id);
  res.json({ success: true });
});

// Batch update employees (edit common fields)
router.post('/batch-update', (req, res) => {
  const { ids, data } = req.body;
  if (!Array.isArray(ids) || ids.length === 0 || !data) {
    return res.status(400).json({ error: 'ids array and data required' });
  }

  const fields: string[] = [];
  const values: unknown[] = [];

  if (data.employmentType) {
    fields.push('employmentType = ?');
    values.push(data.employmentType);
  }
  if (data.status) {
    fields.push('employeeStatus = ?');
    values.push(data.status);
  }
  if (data.department) {
    const dept = db.prepare('SELECT id FROM departments WHERE name = ?').get(data.department) as any;
    if (dept) {
      fields.push('departmentId = ?');
      values.push(dept.id);
    }
  }
  if (data.position) {
    const pos = db.prepare('SELECT id FROM positions WHERE name = ?').get(data.position) as any;
    if (pos) {
      fields.push('positionId = ?');
      values.push(pos.id);
    }
  }
  if (data.jobCategory) {
    fields.push('jobCategory = ?');
    values.push(data.jobCategory);
  }

  if (fields.length === 0) {
    return res.status(400).json({ error: 'no valid fields to update' });
  }

  fields.push("updatedAt = datetime('now')");

  const txn = db.transaction(() => {
    for (const id of ids) {
      db.prepare(`UPDATE employees SET ${fields.join(', ')} WHERE id = ?`).run(...values, id);
    }
  });
  txn();

  res.json({ success: true, count: ids.length });
});

// Initiate data collection
router.post('/data-collection', (req, res) => {
  const { employeeIds } = req.body;
  if (!Array.isArray(employeeIds) || employeeIds.length === 0) {
    return res.status(400).json({ error: 'employeeIds array required' });
  }
  const insert = db.prepare(
    "INSERT INTO operation_logs (employeeId, category, module, action, detail, targetType, targetId) VALUES (?, '数据采集', 'employees', 'data_collection', ?, 'employee', ?)"
  );
  const txn = db.transaction(() => {
    for (const id of employeeIds) {
      insert.run(id, `已发起信息采集: employeeId=${id}`, id);
    }
  });
  txn();
  res.json({ success: true, message: '已发起信息采集', count: employeeIds.length });
});

// Send notification to selected employees
router.post('/send-notification', (req, res) => {
  const { ids, message, type } = req.body;
  if (!Array.isArray(ids) || ids.length === 0 || !message) {
    return res.status(400).json({ error: 'ids array and message required' });
  }
  const notifInsert = db.prepare(
    `INSERT INTO notifications (title, content, type, employeeId, "read") VALUES (?, ?, ?, ?, 0)`
  );
  const txn = db.transaction(() => {
    for (const id of ids) {
      notifInsert.run(type || '系统通知', message, type || 'system', id);
    }
  });
  txn();
  res.json({ success: true, message: '通知已发送', count: ids.length });
});

// Download attachments (returns CSV with employee basic info)
router.get('/attachments/download', (req, res) => {
  const ids = (req.query.ids as string)?.split(',').map(Number).filter(Boolean) || [];
  if (ids.length === 0) return res.status(400).json({ error: 'ids query param required' });
  const rows = db.prepare(`
    SELECT e.id, e.realName, e.email, e.phone, e.employeeNumber,
           d.name as department, p.name as position
    FROM employees e
    LEFT JOIN departments d ON e.departmentId = d.id
    LEFT JOIN positions p ON e.positionId = p.id
    WHERE e.id IN (${ids.map(() => '?').join(',')})
  `).all(...ids) as Record<string, unknown>[];
  res.json({ data: rows, total: rows.length });
});

export default router;
