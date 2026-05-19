import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { initDB } from './db.js';
import { seed } from './seed.js';
import employeesRouter from './routes/employees.js';
import attendanceRouter from './routes/attendance.js';
import organizationRouter from './routes/organization.js';
import scheduleRouter from './routes/schedule.js';
import authRouter from './routes/auth.js';
import allRouter, { initAllRoutes } from './routes/all.js';
import { requireAuth } from './middleware/auth.js';

const app = express();
const PORT = process.env.PORT || 3456;

app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
}));
app.use(cors({
  origin: ['http://localhost:80', 'http://localhost:5173', 'http://127.0.0.1:80'],
  credentials: true,
}));
app.use(express.json());

// Initialize DB and seed data
initDB();
seed();
initAllRoutes();

// Public routes
app.use('/api/auth', authRouter);
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

// Protected routes
app.use('/api/employees', requireAuth, employeesRouter);
app.use('/api/attendance', requireAuth, attendanceRouter);
app.use('/api/organization', requireAuth, organizationRouter);
app.use('/api/schedules', requireAuth, scheduleRouter);
app.use('/api', requireAuth, allRouter);

app.listen(PORT, () => {
  console.log(`iTalent API server running on http://localhost:${PORT}`);
});
