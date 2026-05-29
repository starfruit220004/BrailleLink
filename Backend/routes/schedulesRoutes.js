import express from 'express';
import prisma from '../db/index.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const schedules = await prisma.schedule.findMany({
      include: {
        class: {
          include: {
            _count: { select: { learners: true } }
          }
        }
      },
      orderBy: [
        { day_of_week: 'asc' },
        { start_time: 'asc' }
      ]
    });

    const formatted = schedules.map(s => ({
      ...s,
      class_name: s.class.name,
      enrolled_count: s.class._count.learners,
      available_slots: s.max_slots - s.class._count.learners,
      is_full: s.class._count.learners >= s.max_slots
    }));

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', authenticate, async (req, res) => {
  try {
    const { class_id, title, day_of_week, start_time, end_time, room, max_slots } = req.body;
    const schedule = await prisma.schedule.create({
      data: {
        class_id, title, day_of_week, start_time, end_time, room, max_slots: max_slots || 20
      }
    });
    res.status(201).json(schedule);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', authenticate, async (req, res) => {
  try {
    const { title, day_of_week, start_time, end_time, room, max_slots, is_active } = req.body;
    const schedule = await prisma.schedule.update({
      where: { id: req.params.id },
      data: { title, day_of_week, start_time, end_time, room, max_slots, is_active }
    });
    res.json(schedule);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', authenticate, async (req, res) => {
  try {
    await prisma.schedule.delete({ where: { id: req.params.id } });
    res.json({ message: 'Schedule deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Classes
router.get('/classes', authenticate, async (req, res) => {
  try {
    const classes = await prisma.class.findMany({
      include: {
        _count: { select: { learners: true } }
      },
      orderBy: { created_at: 'desc' }
    });

    const formatted = classes.map(c => ({
      ...c,
      enrolled: c._count.learners,
      available: c.max_learners - c._count.learners
    }));

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/classes', authenticate, async (req, res) => {
  try {
    const { name, max_learners, description } = req.body;
    const newClass = await prisma.class.create({
      data: {
        name, admin_id: req.user.id, max_learners: max_learners || 20, description
      }
    });
    res.status(201).json(newClass);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;