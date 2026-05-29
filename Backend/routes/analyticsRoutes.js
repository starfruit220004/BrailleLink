import express from 'express';
import prisma from '../db/index.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

// Dashboard overview stats
router.get('/overview', authenticate, async (req, res) => {
  try {
    const [learnersCount, sessionsCount, allPerformances, topLesson] = await Promise.all([
      prisma.learner.count({ where: { is_active: true } }),
      prisma.performance.count(),
      prisma.performance.findMany({ select: { score: true, total_items: true } }),
      prisma.performance.groupBy({
        by: ['lesson_id'],
        _count: { lesson_id: true },
        orderBy: { _count: { lesson_id: 'desc' } },
        take: 1
      })
    ]);

    let topLessonTitle = 'N/A';
    if (topLesson.length > 0) {
      const lesson = await prisma.lesson.findUnique({ where: { id: topLesson[0].lesson_id }, select: { title: true } });
      topLessonTitle = lesson?.title || 'N/A';
    }

    const avgScore = allPerformances.length > 0
      ? allPerformances.reduce((acc, p) => acc + (p.score / p.total_items * 100), 0) / allPerformances.length
      : 0;

    res.json({
      total_learners: learnersCount,
      total_sessions: sessionsCount,
      avg_score: Math.round(avgScore),
      top_lesson: topLessonTitle
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Performance by category
router.get('/by-category', authenticate, async (req, res) => {
  try {
    const performances = await prisma.performance.findMany({
      include: { lesson: { select: { category: true } } }
    });

    const grouped = performances.reduce((acc, p) => {
      const cat = p.lesson.category;
      if (!acc[cat]) acc[cat] = { category: cat, attempts: 0, total_score: 0, learners: new Set() };
      acc[cat].attempts += 1;
      acc[cat].total_score += (p.score / p.total_items * 100);
      acc[cat].learners.add(p.learner_id);
      return acc;
    }, {});

    const result = Object.values(grouped).map(g => ({
      category: g.category,
      attempts: g.attempts,
      avg_score: g.total_score / g.attempts,
      unique_learners: g.learners.size
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Score trend over time (last 30 days)
router.get('/trend', authenticate, async (req, res) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const performances = await prisma.performance.findMany({
      where: { completed_at: { gte: thirtyDaysAgo } },
      orderBy: { completed_at: 'asc' }
    });

    const grouped = performances.reduce((acc, p) => {
      const date = p.completed_at.toISOString().split('T')[0];
      if (!acc[date]) acc[date] = { date, total_score: 0, count: 0 };
      acc[date].total_score += (p.score / p.total_items * 100);
      acc[date].count += 1;
      return acc;
    }, {});

    res.json(Object.values(grouped).map(g => ({
      date: g.date,
      avg_score: g.total_score / g.count,
      sessions: g.count
    })));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Top performers
router.get('/top-performers', authenticate, async (req, res) => {
  try {
    const performers = await prisma.performance.groupBy({
      by: ['learner_id'],
      _count: { id: true },
      take: 10 // Get more to average in JS
    });

    // This is a bit complex for Prisma fluent API without raw SQL for the averaging.
    // We'll fetch the learners and their performances.
    const learners = await prisma.learner.findMany({
      include: { performances: true },
      take: 20
    });

    const result = learners.map(l => ({
      id: l.id,
      name: l.name,
      avatar_color: l.avatar_color,
      avg_score: l.performances.length > 0
        ? l.performances.reduce((acc, p) => acc + (p.score / p.total_items * 100), 0) / l.performances.length
        : 0,
      sessions: l.performances.length
    }))
    .filter(l => l.sessions > 0)
    .sort((a, b) => b.avg_score - a.avg_score)
    .slice(0, 5);

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Attendance stats
router.get('/attendance', authenticate, async (req, res) => {
  try {
    const eightWeeksAgo = new Date();
    eightWeeksAgo.setDate(eightWeeksAgo.getDate() - 56);

    const attendance = await prisma.attendance.findMany({
      where: { date: { gte: eightWeeksAgo } }
    });

    // Group by week
    const grouped = attendance.reduce((acc, a) => {
      // Simple week grouping by rounding down to nearest Sunday
      const d = new Date(a.date);
      d.setDate(d.getDate() - d.getDay());
      const week = d.toISOString().split('T')[0];
      
      if (!acc[week]) acc[week] = { week, present: 0, absent: 0, total: 0 };
      if (a.status === 'present') acc[week].present += 1;
      else if (a.status === 'absent') acc[week].absent += 1;
      acc[week].total += 1;
      return acc;
    }, {});

    res.json(Object.values(grouped).sort((a, b) => a.week.localeCompare(b.week)));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;