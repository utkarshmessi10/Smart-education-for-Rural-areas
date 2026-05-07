import { Router } from 'express';
import prisma from '../config/db.js';
import { authenticate } from '../middleware/auth.js';
import { chatWithAI } from '../services/aiService.js';

const router = Router();

// Send a message to AI
router.post('/chat', authenticate, async (req, res, next) => {
  try {
    const { message, conversationId, simpleMode } = req.body;
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Get or create conversation
    let conversation;
    if (conversationId) {
      conversation = await prisma.aIConversation.findUnique({
        where: { id: conversationId },
        include: { messages: { orderBy: { createdAt: 'asc' }, take: 20 } },
      });
    }

    if (!conversation) {
      conversation = await prisma.aIConversation.create({
        data: {
          userId: req.user.id,
          title: message.substring(0, 50),
          messages: {
            create: { role: 'user', content: message },
          },
        },
        include: { messages: true },
      });
    } else {
      await prisma.aIMessage.create({
        data: {
          conversationId: conversation.id,
          role: 'user',
          content: message,
        },
      });
      conversation.messages.push({ role: 'user', content: message });
    }

    // Get AI response
    const aiResponse = await chatWithAI(
      conversation.messages.map(m => ({ role: m.role, content: m.content })),
      simpleMode || false
    );

    // Save AI response
    const savedMessage = await prisma.aIMessage.create({
      data: {
        conversationId: conversation.id,
        role: 'assistant',
        content: aiResponse.content,
      },
    });

    // Track analytics
    await prisma.analyticsEvent.create({
      data: {
        userId: req.user.id,
        type: 'ai_query',
        metadata: JSON.stringify({ conversationId: conversation.id }),
      },
    });

    res.json({
      conversationId: conversation.id,
      message: {
        id: savedMessage.id,
        role: 'assistant',
        content: aiResponse.content,
        source: aiResponse.source,
      },
    });
  } catch (err) {
    next(err);
  }
});

// Get user's conversations
router.get('/conversations', authenticate, async (req, res, next) => {
  try {
    const conversations = await prisma.aIConversation.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      include: { messages: { take: 1, orderBy: { createdAt: 'desc' } } },
    });
    res.json(conversations);
  } catch (err) {
    next(err);
  }
});

// Get conversation messages
router.get('/conversations/:id', authenticate, async (req, res, next) => {
  try {
    const conversation = await prisma.aIConversation.findUnique({
      where: { id: req.params.id },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    });
    if (!conversation) return res.status(404).json({ error: 'Not found' });
    res.json(conversation);
  } catch (err) {
    next(err);
  }
});

export default router;
