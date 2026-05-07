import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import prisma from '../config/db.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

// Configure Multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});
const upload = multer({ storage: storage });

// List all resources
router.get('/', authenticate, async (req, res, next) => {
  try {
    const { type, category, search } = req.query;
    const where = {};
    if (type) where.type = type;
    if (category) where.category = category;
    if (search) where.title = { contains: search };

    const resources = await prisma.resource.findMany({
      where,
      include: {
        uploader: { select: { name: true } },
        progress: { where: { userId: req.user.id } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(resources);
  } catch (err) {
    next(err);
  }
});

// Create resource with file upload (Teacher/Admin)
router.post('/', authenticate, authorize('TEACHER', 'ADMIN'), upload.single('file'), async (req, res, next) => {
  try {
    const { title, description, type, category } = req.body;
    let fileUrl = '';
    let fileSize = 0;

    if (req.file) {
      fileUrl = `/uploads/${req.file.filename}`;
      fileSize = req.file.size;
    } else {
      // For YouTube video links or simple text notes without file
      fileUrl = req.body.fileUrl || '/placeholder';
    }

    const resource = await prisma.resource.create({
      data: {
        title,
        description,
        type,
        category,
        fileUrl,
        fileSize,
        uploadedBy: req.user.id,
      },
    });
    res.status(201).json(resource);
  } catch (err) {
    next(err);
  }
});

// Update resource progress
router.put('/:id/progress', authenticate, async (req, res, next) => {
  try {
    const { downloaded, completed, progress } = req.body;
    const data = {};
    if (downloaded !== undefined) data.downloaded = downloaded;
    if (completed !== undefined) data.completed = completed;
    if (progress !== undefined) data.progress = progress;
    data.lastAccessed = new Date();

    const existing = await prisma.resourceProgress.findUnique({
      where: {
        userId_resourceId: { userId: req.user.id, resourceId: req.params.id },
      },
    });

    let result;
    if (existing) {
      result = await prisma.resourceProgress.update({
        where: { id: existing.id },
        data,
      });
    } else {
      result = await prisma.resourceProgress.create({
        data: { userId: req.user.id, resourceId: req.params.id, ...data },
      });
    }

    // Track analytics
    if (completed) {
      await prisma.analyticsEvent.create({
        data: {
          userId: req.user.id,
          type: 'resource_complete',
          metadata: JSON.stringify({ resourceId: req.params.id }),
        },
      });
    }

    res.json(result);
  } catch (err) {
    next(err);
  }
});

// Get user's progress across all resources
router.get('/my-progress', authenticate, async (req, res, next) => {
  try {
    const progress = await prisma.resourceProgress.findMany({
      where: { userId: req.user.id },
      include: { resource: true },
      orderBy: { lastAccessed: 'desc' },
    });
    res.json(progress);
  } catch (err) {
    next(err);
  }
});

// Delete resource
router.delete('/:id', authenticate, authorize('TEACHER', 'ADMIN'), async (req, res, next) => {
  try {
    await prisma.resource.delete({ where: { id: req.params.id } });
    res.json({ message: 'Resource deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
