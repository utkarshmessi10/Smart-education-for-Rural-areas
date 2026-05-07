import { Router } from 'express';
import prisma from '../config/db.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

// Get all announcements
router.get('/', authenticate, async (req, res, next) => {
  try {
    const announcements = await prisma.announcement.findMany({
      orderBy: { createdAt: 'desc' },
      take: 20,
      include: { author: { select: { name: true, role: true } } },
    });
    res.json(announcements);
  } catch (err) {
    next(err);
  }
});

// Create announcement (Teacher/Admin)
router.post('/', authenticate, authorize('TEACHER', 'ADMIN'), async (req, res, next) => {
  try {
    const { title, content } = req.body;
    const announcement = await prisma.announcement.create({
      data: { title, content, authorId: req.user.id },
      include: { author: { select: { name: true } } },
    });
    res.status(201).json(announcement);
  } catch (err) {
    next(err);
  }
});

export default router;
