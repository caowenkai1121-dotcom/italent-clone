import { Router } from 'express';
import db from '../db.js';

const router = Router();

// Get org tree with dynamic employee counts (hierarchical - parent includes children)
router.get('/tree', (_req, res) => {
  const units = db.prepare('SELECT * FROM org_units ORDER BY sortOrder, id').all() as any[];
  const allDeptCounts = new Map<string, number>();
  const deptCountStmt = db.prepare("SELECT COUNT(*) as cnt FROM employees WHERE departmentId = ? AND employeeStatus = '在职'");
  const allDepts = db.prepare('SELECT id, name FROM departments').all() as { id: number; name: string }[];
  for (const d of allDepts) {
    allDeptCounts.set(d.name, (deptCountStmt.get(d.id) as { cnt: number }).cnt);
  }
  // Compute hierarchical counts: each unit's count = own dept count + all descendants
  function getDescendantCount(unitId: number, unitName: string): number {
    const own = allDeptCounts.get(unitName) || 0;
    const children = units.filter(u => u.parentId === unitId);
    let childTotal = 0;
    for (const child of children) {
      childTotal += getDescendantCount(child.id, child.name);
    }
    return own + childTotal;
  }
  const unitsWithCount = units.map(u => ({
    ...u,
    employeeCount: getDescendantCount(u.id, u.name),
  }));
  res.json(unitsWithCount);
});

// Get org unit by ID
router.get('/:id', (req, res) => {
  const unit = db.prepare('SELECT * FROM org_units WHERE id = ?').get(req.params.id);
  if (!unit) return res.status(404).json({ error: 'Org unit not found' });
  res.json(unit);
});

// Create org unit
router.post('/', (req, res) => {
  const { name, code, parentId, type, description, managerName, sortOrder } = req.body;
  if (!name) return res.status(400).json({ error: 'name is required' });
  const result = db.prepare(`
    INSERT INTO org_units (name, code, parentId, type, description, managerName, sortOrder)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(name, code || '', parentId || null, type || '部门', description || '', managerName || '', sortOrder || 0);
  res.status(201).json({ id: result.lastInsertRowid });
});

// Update org unit
router.put('/:id', (req, res) => {
  const fields = ['name', 'code', 'parentId', 'type', 'description', 'managerName', 'employeeCount', 'sortOrder'];
  const sets: string[] = [];
  const vals: any[] = [];
  for (const f of fields) {
    if (req.body[f] !== undefined) { sets.push(`${f}=?`); vals.push(req.body[f]); }
  }
  if (sets.length === 0) return res.status(400).json({ error: 'No fields to update' });
  sets.push("updatedAt=datetime('now')");
  vals.push(req.params.id);
  db.prepare(`UPDATE org_units SET ${sets.join(', ')} WHERE id=?`).run(...vals);
  res.json({ success: true });
});

// Delete org unit
router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM org_units WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// Get departments list (simple)
router.get('/list/departments', (_req, res) => {
  const depts = db.prepare('SELECT id, name, parentId FROM departments ORDER BY sortOrder, id').all();
  res.json(depts);
});

// Create department
router.post('/departments', (req, res) => {
  const { name, parentId, managerId, sortOrder } = req.body;
  if (!name) return res.status(400).json({ error: 'name is required' });
  const result = db.prepare('INSERT INTO departments (name, parentId, managerId, sortOrder) VALUES (?, ?, ?, ?)')
    .run(name, parentId || null, managerId || null, sortOrder || 0);
  res.status(201).json({ id: result.lastInsertRowid });
});

// Update department
router.put('/departments/:id', (req, res) => {
  const { name, parentId, managerId, sortOrder } = req.body;
  if (!name) return res.status(400).json({ error: 'name is required' });
  db.prepare("UPDATE departments SET name=?, parentId=?, managerId=?, sortOrder=?, updatedAt=datetime('now') WHERE id=?")
    .run(name, parentId || null, managerId || null, sortOrder || 0, req.params.id);
  res.json({ success: true });
});

// Delete department
router.delete('/departments/:id', (req, res) => {
  db.prepare('DELETE FROM departments WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// Get positions list
router.get('/list/positions', (_req, res) => {
  const positions = db.prepare('SELECT p.*, d.name as department FROM positions p LEFT JOIN departments d ON p.departmentId = d.id ORDER BY p.id').all();
  res.json(positions);
});

// Create position
router.post('/positions', (req, res) => {
  const { name, departmentId, rank, category } = req.body;
  if (!name) return res.status(400).json({ error: 'name is required' });
  const result = db.prepare('INSERT INTO positions (name, departmentId, rank, category) VALUES (?, ?, ?, ?)')
    .run(name, departmentId || null, rank || null, category || null);
  res.status(201).json({ id: result.lastInsertRowid });
});

// Update position
router.put('/positions/:id', (req, res) => {
  const { name, departmentId, rank, category } = req.body;
  if (!name) return res.status(400).json({ error: 'name is required' });
  db.prepare('UPDATE positions SET name=?, departmentId=?, rank=?, category=COALESCE(?, category) WHERE id=?')
    .run(name, departmentId || null, rank || null, category || null, req.params.id);
  res.json({ success: true });
});

// Delete position
router.delete('/positions/:id', (req, res) => {
  db.prepare('DELETE FROM positions WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

export default router;
