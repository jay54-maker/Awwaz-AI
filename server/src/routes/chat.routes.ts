import { Router } from 'express';
import {
  addMessageToConversation,
  chatHealth,
  createConversation,
  deleteConversation,
  getConversationById,
  getConversations,
  renameConversation,
} from '../controllers/chat.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

export const chatRouter = Router();

chatRouter.get('/health', requireAuth, chatHealth);
chatRouter.get('/conversations', requireAuth, getConversations);
chatRouter.get('/conversations/:id', requireAuth, getConversationById);
chatRouter.post('/conversations', requireAuth, createConversation);
chatRouter.post('/conversations/:id/messages', requireAuth, addMessageToConversation);
chatRouter.patch('/conversations/:id', requireAuth, renameConversation);
chatRouter.delete('/conversations/:id', requireAuth, deleteConversation);
