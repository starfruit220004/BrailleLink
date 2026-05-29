import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import learnerRoutes from './routes/learnersRoutes.js';
import lessonRoutes from './routes/lessonsRoutes.js';
import performanceRoutes from './routes/performanceRoutes.js';
import scheduleRoutes from './routes/schedulesRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import attendanceRoutes from './routes/attendanceRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/learners', learnerRoutes);
app.use('/api/lessons', lessonRoutes);
app.use('/api/performance', performanceRoutes);
app.use('/api/schedules', scheduleRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/attendance', attendanceRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'BrailleLink API running', timestamp: new Date() });
});

app.listen(PORT, () => {
  console.log(`🟦 BrailleLink API running on port ${PORT}`);
});