import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import db from '../db.js';
import { generateToken, requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: '登录尝试过于频繁，请15分钟后再试' },
});

router.post('/login', loginLimiter, validate([
  { field: 'username', required: true, type: 'email' },
  { field: 'password', required: true, minLength: 6, maxLength: 128 },
]), async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: '用户名和密码不能为空' });
  }

  // Look up employee by email
  const emp = db.prepare(
    'SELECT id, email, realName, passwordHash FROM employees WHERE email = ? AND employeeStatus = ?'
  ).get(username, '在职') as { id: number; email: string; realName: string; passwordHash: string } | undefined;

  if (!emp || !emp.passwordHash) {
    return res.status(401).json({ error: '用户名或密码错误' });
  }

  const valid = await bcrypt.compare(password, emp.passwordHash);
  if (!valid) {
    return res.status(401).json({ error: '用户名或密码错误' });
  }

  const token = generateToken(emp.id, emp.email);
  res.json({ token, username: emp.email, realName: emp.realName, expiresIn: 86400 });
});

const smsLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 3,
  message: { error: '验证码发送过于频繁，请稍后再试' },
});

router.post('/send-sms', smsLimiter, (req, res) => {
  const { phone } = req.body;
  if (!phone) {
    return res.status(400).json({ error: '手机号不能为空' });
  }
  // Mock SMS send - in production, integrate with SMS provider
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  console.log(`[SMS] Verification code ${code} sent to ${phone}`);
  // Store code temporarily (in production, store in Redis with TTL)
  res.json({ success: true, message: '验证码已发送', expiresIn: 300 });
});

router.get('/me', requireAuth, (req, res) => {
  const emp = db.prepare(
    'SELECT e.*, d.name as department FROM employees e LEFT JOIN departments d ON e.departmentId = d.id WHERE e.id = ?'
  ).get((req as any).employeeId) as Record<string, unknown> | undefined;

  if (!emp) return res.status(404).json({ error: '用户不存在' });
  // Remove sensitive fields
  const { passwordHash, ...safe } = emp;
  res.json(safe);
});

export default router;
