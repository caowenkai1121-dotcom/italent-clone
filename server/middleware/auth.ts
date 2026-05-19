import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export function getJwtSecret(): string {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (process.env.NODE_ENV === 'production') throw new Error('JWT_SECRET environment variable is required in production');
  return 'italent-dev-secret-change-in-production';
}
const JWT_SECRET = getJwtSecret();

export function verifyToken(token: string): { sub: number; email: string } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as { sub: number; email: string };
  } catch {
    return null;
  }
}

export function generateToken(employeeId: number, email: string): string {
  return jwt.sign({ sub: employeeId, email }, JWT_SECRET, { expiresIn: '24h' });
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ error: '未登录，请先登录' });
  }

  try {
    const token = auth.slice(7);
    const payload = jwt.verify(token, JWT_SECRET) as { sub: number; email: string };
    (req as any).employeeId = payload.sub;
    (req as any).employeeEmail = payload.email;
    next();
  } catch {
    return res.status(401).json({ error: '登录已过期，请重新登录' });
  }
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    try {
      const token = auth.slice(7);
      const payload = jwt.verify(token, JWT_SECRET) as { sub: number; email: string };
      (req as any).employeeId = payload.sub;
      (req as any).employeeEmail = payload.email;
    } catch { /* ignore invalid tokens for optional auth */ }
  }
  next();
}
