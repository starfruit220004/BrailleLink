import express from 'express';
import prisma from '../db/index.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const { date, schedule_id } = req.query;
    
    const attendance = await prisma.attendance.findMany({
      where: {
        ...(date && { date: new Date(date) }),
        ...(schedule_id && { schedule_id }),
      },
      include: {
        learner: { select: { name: true, avatar_color: true } },
        schedule: { select: { title: true } }
      },
      orderBy: { date: 'desc' }
    });

    const formatted = attendance.map(a => ({
      ...a,
      learner_name: a.learner.name,
      avatar_color: a.learner.avatar_color,
      schedule_title: a.schedule.title
    }));

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', authenticate, async (req, res) => {
  try {
    const { learner_id, schedule_id, date, status } = req.body;
    const formattedDate = new Date(date);
    
    const attendance = await prisma.attendance.upsert({
      where: {
        learner_id_schedule_id_date: {
          learner_id,
          schedule_id,
          date: formattedDate
        }
      },
      update: { status: status || 'present' },
      create: {
        learner_id,
        schedule_id,
        date: formattedDate,
        status: status || 'present'
      }
    });

    res.status(201).json(attendance);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/learner/:id', authenticate, async (req, res) => {
  try {
    const attendance = await prisma.attendance.findMany({
      where: { learner_id: req.params.id },
      include: {
        schedule: { select: { title: true } }
      },
      orderBy: { date: 'desc' },
      take: 30
    });

    const formatted = attendance.map(a => ({
      ...a,
      schedule_title: a.schedule.title
    }));

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;