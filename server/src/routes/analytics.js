import { Router } from 'express';
import prisma from '../config/db.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

// Track an event
router.post('/event', authenticate, async (req, res, next) => {
  try {
    const { type, metadata } = req.body;
    await prisma.analyticsEvent.create({
      data: {
        userId: req.user.id,
        type,
        metadata: metadata ? JSON.stringify(metadata) : null,
      },
    });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// Dashboard stats (Admin/Teacher)
router.get('/dashboard', authenticate, authorize('ADMIN', 'TEACHER'), async (req, res, next) => {
  try {
    const totalStudents = await prisma.user.count({ where: { role: 'STUDENT' } });
    const totalTeachers = await prisma.user.count({ where: { role: 'TEACHER' } });
    const totalResources = await prisma.resource.count();
    const totalAIQueries = await prisma.analyticsEvent.count({ where: { type: 'ai_query' } });

    // Recent activity (last 7 days)
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentLogins = await prisma.analyticsEvent.count({
      where: { type: 'login', createdAt: { gte: weekAgo } },
    });
    const recentCompletions = await prisma.analyticsEvent.count({
      where: { type: 'resource_complete', createdAt: { gte: weekAgo } },
    });

    // Resource type breakdown
    const resourcesByType = await prisma.resource.groupBy({
      by: ['type'],
      _count: { id: true },
    });

    // Daily activity for last 7 days
    const dailyEvents = await prisma.analyticsEvent.findMany({
      where: { createdAt: { gte: weekAgo } },
      select: { type: true, createdAt: true },
    });

    const dailyStats = {};
    for (let i = 6; i >= 0; i--) {
      const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      const key = date.toISOString().split('T')[0];
      dailyStats[key] = { logins: 0, queries: 0, completions: 0 };
    }
    dailyEvents.forEach(ev => {
      const key = ev.createdAt.toISOString().split('T')[0];
      if (dailyStats[key]) {
        if (ev.type === 'login') dailyStats[key].logins++;
        if (ev.type === 'ai_query') dailyStats[key].queries++;
        if (ev.type === 'resource_complete') dailyStats[key].completions++;
      }
    });

    res.json({
      totalStudents,
      totalTeachers,
      totalResources,
      totalAIQueries,
      recentLogins,
      recentCompletions,
      resourcesByType: resourcesByType.map(r => ({ type: r.type, count: r._count.id })),
      dailyStats: Object.entries(dailyStats).map(([date, data]) => ({ date, ...data })),
    });
  } catch (err) {
    next(err);
  }
});

// Student engagement (for Teacher view)
router.get('/students', authenticate, authorize('ADMIN', 'TEACHER'), async (req, res, next) => {
  try {
    const students = await prisma.user.findMany({
      where: { role: 'STUDENT' },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        resourceProgress: {
          select: { completed: true, progress: true, resource: { select: { title: true, type: true } } },
        },
        _count: { select: { conversations: true, analytics: true } },
      },
    });
    res.json(students);
  } catch (err) {
    next(err);
  }
});

export default router;
