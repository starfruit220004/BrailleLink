import express from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../db/index.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

// Get all learners
router.get('/', authenticate, async (req, res) => {
  try {
    const learners = await prisma.learner.findMany({
      include: {
        classes: true,
        performances: true
      },
      orderBy: { created_at: 'desc' }
    });

    const formatted = learners.map(l => ({
      ...l,
      class_count: l.classes.length,
      avg_score: l.performances.length > 0 
        ? l.performances.reduce((acc, p) => acc + (p.score / p.total_items * 100), 0) / l.performances.length 
        : 0,
      total_sessions: l.performances.length
    }));

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get learner by id
router.get('/:id', authenticate, async (req, res) => {
  try {
    const learner = await prisma.learner.findUnique({ where: { id: req.params.id } });
    if (!learner) return res.status(404).json({ message: 'Learner not found' });
    const { password: _, ...learnerWithoutPassword } = learner;
    res.json(learnerWithoutPassword);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add learner
router.post('/', authenticate, async (req, res) => {
  try {
    const { name, email, password, student_id, grade_level, disability_notes } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ message: 'Name, email, and password required' });

    const exists = await prisma.learner.findUnique({ where: { email } });
    if (exists) return res.status(409).json({ message: 'Email already exists' });

    const colors = ['#38bdf8', '#818cf8', '#34d399', '#f472b6', '#fb923c', '#a78bfa'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    const hash = await bcrypt.hash(password, 10);

    const learner = await prisma.learner.create({
      data: {
        name, email, password: hash, student_id, grade_level, disability_notes, avatar_color: color
      },
      select: { id: true, name: true, email: true, student_id: true, grade_level: true, avatar_color: true, created_at: true }
    });
    res.status(201).json(learner);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update learner
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { name, email, grade_level, disability_notes, is_active } = req.body;
    const learner = await prisma.learner.update({
      where: { id: req.params.id },
      data: { name, email, grade_level, disability_notes, is_active },
      select: { id: true, name: true, email: true, grade_level: true, is_active: true }
    });
    res.json(learner);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete learner
router.delete('/:id', authenticate, async (req, res) => {
  try {
    await prisma.learner.delete({ where: { id: req.params.id } });
    res.json({ message: 'Learner deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Enroll in class
router.post('/:id/enroll', authenticate, async (req, res) => {
  try {
    const { class_id } = req.body;
    const classInfo = await prisma.class.findUnique({ where: { id: class_id }, include: { _count: { select: { learners: true } } } });
    if (!classInfo) return res.status(404).json({ message: 'Class not found' });

    if (classInfo._count.learners >= classInfo.max_learners)
      return res.status(400).json({ message: 'Class is full' });

    await prisma.classLearner.upsert({
      where: { class_id_learner_id: { class_id, learner_id: req.params.id } },
      update: {},
      create: { class_id, learner_id: req.params.id }
    });
    res.json({ message: 'Enrolled successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;