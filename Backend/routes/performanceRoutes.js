import express from 'express';
import prisma from '../db/index.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

// All performance records
router.get('/', authenticate, async (req, res) => {
  try {
    const { learner_id, lesson_id } = req.query;
    
    const performance = await prisma.performance.findMany({
      where: {
        ...(learner_id && { learner_id }),
        ...(lesson_id && { lesson_id }),
      },
      include: {
        learner: { select: { name: true } },
        lesson: { select: { title: true, category: true } }
      },
      orderBy: { completed_at: 'desc' }
    });

    const formatted = performance.map(p => ({
      ...p,
      learner_name: p.learner.name,
      lesson_title: p.lesson.title,
      category: p.lesson.category,
      percentage: Math.round((p.score / p.total_items * 100) * 10) / 10
    }));

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Learner summary stats
router.get('/summary/:learnerId', authenticate, async (req, res) => {
  try {
    const stats = await prisma.performance.aggregate({
      where: { learner_id: req.params.learnerId },
      _count: true,
      _avg: {
        score: true,
        total_items: true,
        time_taken: true
      },
      _sum: {
        time_taken: true
      }
    });

    // Best score is more complex since it's a ratio. 
    // We'll fetch all and find the max in JS for simplicity or use a raw query if needed.
    const all = await prisma.performance.findMany({
      where: { learner_id: req.params.learnerId },
      select: { score: true, total_items: true, lesson_id: true }
    });

    const bestScore = all.length > 0 
      ? Math.max(...all.map(p => (p.score / p.total_items * 100))) 
      : 0;
    
    const lessonsAttempted = new Set(all.map(p => p.lesson_id)).size;

    res.json({
      total_sessions: stats._count,
      avg_score: all.length > 0 ? all.reduce((acc, p) => acc + (p.score / p.total_items * 100), 0) / all.length : 0,
      best_score: bestScore,
      total_time: stats._sum.time_taken || 0,
      lessons_attempted: lessonsAttempted
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Submit performance (from IoT device)
router.post('/', async (req, res) => {
  try {
    const { learner_id, lesson_id, score, total_items, time_taken, device_id } = req.body;
    
    const performance = await prisma.performance.create({
      data: {
        learner_id, lesson_id, score, total_items, time_taken
      }
    });

    // Log IoT session
    if (device_id) {
      await prisma.ioTSession.create({
        data: { learner_id, device_id, lesson_id }
      });
    }
    res.status(201).json(performance);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Weekly performance per learner
router.get('/weekly/:learnerId', authenticate, async (req, res) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const performance = await prisma.performance.findMany({
      where: {
        learner_id: req.params.learnerId,
        completed_at: { gte: sevenDaysAgo }
      }
    });

    // Group by day in JS
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const grouped = performance.reduce((acc, p) => {
      const day = days[p.completed_at.getDay()];
      if (!acc[day]) acc[day] = { day, dow: p.completed_at.getDay(), total_score: 0, count: 0 };
      acc[day].total_score += (p.score / p.total_items * 100);
      acc[day].count += 1;
      return acc;
    }, {});

    const result = Object.values(grouped).map(g => ({
      day: g.day,
      dow: g.dow,
      avg_score: g.total_score / g.count,
      sessions: g.count
    })).sort((a, b) => a.dow - b.dow);

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;