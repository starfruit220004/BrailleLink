import express from 'express';
import prisma from '../db/index.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const lessons = await prisma.lesson.findMany({
      include: {
        performances: true
      },
      orderBy: { order_index: 'asc' }
    });

    const formatted = lessons.map(l => ({
      ...l,
      learner_count: new Set(l.performances.map(p => p.learner_id)).size,
      avg_score: l.performances.length > 0
        ? l.performances.reduce((acc, p) => acc + (p.score / p.total_items * 100), 0) / l.performances.length
        : 0
    }));

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', authenticate, async (req, res) => {
  try {
    const lesson = await prisma.lesson.findUnique({ where: { id: req.params.id } });
    if (!lesson) return res.status(404).json({ message: 'Lesson not found' });
    res.json(lesson);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', authenticate, async (req, res) => {
  try {
    const { title, category, content, difficulty, order_index } = req.body;
    const lesson = await prisma.lesson.create({
      data: {
        title, category, content, difficulty, order_index
      }
    });
    res.status(201).json(lesson);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;