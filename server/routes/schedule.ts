import { Router } from 'express';
import db from '../db.js';

const router = Router();

// List schedules
router.get('/', (req, res) => {
  const { status, page = '1', pageSize = '20' } = req.query;
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (status) {
    conditions.push('status = ?');
    params.push(status);
  }

  const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
  const offset = (Number(page) - 1) * Number(pageSize);

  const countRow = db.prepare(`SELECT COUNT(*) as total FROM schedules ${where}`).get(...params) as { total: number };
  const rows = db.prepare(`SELECT * FROM schedules ${where} ORDER BY startDate DESC LIMIT ? OFFSET ?`).all(...params, Number(pageSize), offset);

  res.json({ data: rows, total: countRow.total });
});

// Get single schedule
router.get('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM schedules WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  res.json(row);
});

// Create schedule
router.post('/', (req, res) => {
  const { name, departmentId, departmentName, scheduleType, dailyHours, startDate, endDate, status } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });

  const result = db.prepare(
    `INSERT INTO schedules (name, departmentId, departmentName, scheduleType, dailyHours, startDate, endDate, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(name, departmentId || null, departmentName || '全公司', scheduleType || '固定班次', dailyHours || '8h', startDate, endDate, status || '启用中');

  res.json({ id: result.lastInsertRowid });
});

// Update schedule
router.put('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM schedules WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Not found' });

  const { name, departmentId, departmentName, scheduleType, dailyHours, startDate, endDate, status } = req.body;
  db.prepare(
    `UPDATE schedules SET name=COALESCE(?, name), departmentId=COALESCE(?, departmentId),
     departmentName=COALESCE(?, departmentName), scheduleType=COALESCE(?, scheduleType),
     dailyHours=COALESCE(?, dailyHours), startDate=COALESCE(?, startDate),
     endDate=COALESCE(?, endDate), status=COALESCE(?, status),
     updatedAt=datetime('now') WHERE id=?`
  ).run(name, departmentId, departmentName, scheduleType, dailyHours, startDate, endDate, status, req.params.id);

  res.json({ success: true });
});

// Delete schedule
router.delete('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM schedules WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Not found' });
  db.prepare('DELETE FROM schedules WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// Seed default schedules if table is empty
router.post('/seed', (_req, res) => {
  const count = (db.prepare('SELECT COUNT(*) as total FROM schedules').get() as { total: number }).total;
  if (count > 0) return res.json({ message: 'Already seeded' });

  const defaults = [
    { name: '标准白班', deptName: '全公司', type: '固定班次', hours: '8h', start: '2026-01-01', end: '2026-12-31', status: '启用中' },
    { name: '技术部弹性班', deptName: '技术研发中心', type: '弹性班次', hours: '8h', start: '2026-01-01', end: '2026-12-31', status: '启用中' },
    { name: '夜班计划', deptName: '后端开发部', type: '轮班制', hours: '8h', start: '2026-03-01', end: '2026-06-30', status: '启用中' },
    { name: '周末值班', deptName: '全公司', type: '值班制', hours: '8h', start: '2026-05-01', end: '2026-05-31', status: '启用中' },
    { name: '产品部考勤', deptName: '产品设计部', type: '固定班次', hours: '8h', start: '2026-01-01', end: '2026-12-31', status: '启用中' },
    { name: '招聘季加班', deptName: '招聘组', type: '临时班次', hours: '10h', start: '2026-04-01', end: '2026-06-30', status: '启用中' },
    { name: '春节值班', deptName: '全公司', type: '值班制', hours: '8h', start: '2026-02-01', end: '2026-02-15', status: '已归档' },
    { name: '元旦调班', deptName: '全公司', type: '临时班次', hours: '8h', start: '2026-01-01', end: '2026-01-03', status: '已归档' },
  ];

  const stmt = db.prepare(
    'INSERT INTO schedules (name, departmentName, scheduleType, dailyHours, startDate, endDate, status) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );

  for (const s of defaults) {
    stmt.run(s.name, s.deptName, s.type, s.hours, s.start, s.end, s.status);
  }

  res.json({ count: defaults.length });
});

// --- Schedule Groups ---

router.get('/groups', (_req, res) => {
  const rows = db.prepare('SELECT * FROM schedule_groups ORDER BY createdAt DESC').all();
  res.json({ data: rows });
});

router.post('/groups', (req, res) => {
  const { name, departmentName, leader } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  const result = db.prepare('INSERT INTO schedule_groups (name, scheduleCount, departmentName, leader) VALUES (?, 0, ?, ?)').run(name, departmentName || '', leader || '');
  res.status(201).json({ id: result.lastInsertRowid });
});

router.put('/groups/:id', (req, res) => {
  const { name, departmentName, leader } = req.body;
  db.prepare('UPDATE schedule_groups SET name=COALESCE(?,name), departmentName=COALESCE(?,departmentName), leader=COALESCE(?,leader) WHERE id=?').run(name, departmentName, leader, req.params.id);
  res.json({ success: true });
});

router.delete('/groups/:id', (req, res) => {
  db.prepare('DELETE FROM schedule_groups WHERE id=?').run(req.params.id);
  res.json({ success: true });
});

// --- Swap Requests ---

router.get('/swaps', (_req, res) => {
  const rows = db.prepare('SELECT * FROM swap_requests ORDER BY createdAt DESC').all();
  res.json({ data: rows });
});

router.post('/swaps', (req, res) => {
  const { applicantName, originalSchedule, targetSchedule, swapDate, reason, status } = req.body;
  if (!applicantName || !originalSchedule || !targetSchedule) return res.status(400).json({ error: 'applicantName, originalSchedule, targetSchedule required' });
  const result = db.prepare('INSERT INTO swap_requests (applicantName, originalSchedule, targetSchedule, swapDate, reason, status) VALUES (?,?,?,?,?,?)').run(applicantName, originalSchedule, targetSchedule, swapDate || '', reason || '', status || '待审批');
  res.status(201).json({ id: result.lastInsertRowid });
});

router.put('/swaps/:id', (req, res) => {
  const { applicantName, originalSchedule, targetSchedule, swapDate, reason, status } = req.body;
  db.prepare('UPDATE swap_requests SET applicantName=COALESCE(?,applicantName), originalSchedule=COALESCE(?,originalSchedule), targetSchedule=COALESCE(?,targetSchedule), swapDate=COALESCE(?,swapDate), reason=COALESCE(?,reason), status=COALESCE(?,status) WHERE id=?').run(applicantName, originalSchedule, targetSchedule, swapDate, reason, status, req.params.id);
  res.json({ success: true });
});

router.delete('/swaps/:id', (req, res) => {
  db.prepare('DELETE FROM swap_requests WHERE id=?').run(req.params.id);
  res.json({ success: true });
});

export default router;
