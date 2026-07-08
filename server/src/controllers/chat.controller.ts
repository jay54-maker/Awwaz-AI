import type { RequestHandler } from 'express';
import { Conversation } from '../models/conversation.model.js';
import { Profile } from '../models/profile.model.js';
import { extractProfileFromConversation, generateAssistantReply } from '../services/gemini.service.js';
import { HttpError } from '../utils/httpError.js';
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js';

export const chatHealth: RequestHandler = (_req, res) => {
  res.json({ success: true, message: 'Chat route ready' });
};

export const getConversations: RequestHandler = async (req: AuthenticatedRequest, res, next) => {
  try {
    const conversations = await Conversation.find({ user: req.user?.id }).sort({ updatedAt: -1 }).lean();
    res.json({
      success: true,
      message: 'Conversations loaded',
      data: conversations.map((conversation) => ({
        id: conversation._id,
        title: conversation.title,
        language: conversation.language,
        updatedAt: conversation.updatedAt,
        lastMessage: conversation.messages.at(-1)?.content ?? '',
      })),
    });
  } catch (error) {
    next(error);
  }
};

export const getConversationById: RequestHandler = async (req: AuthenticatedRequest, res, next) => {
  try {
    const conversation = await Conversation.findOne({ _id: req.params.id, user: req.user?.id }).lean();
    if (!conversation) {
      throw new HttpError(404, 'Conversation not found');
    }
    res.json({ success: true, message: 'Conversation loaded', data: conversation });
  } catch (error) {
    next(error);
  }
};

export const createConversation: RequestHandler = async (req: AuthenticatedRequest, res, next) => {
  try {
    const { content, language } = req.body as { content: string; language?: string };
    if (!content) {
      throw new HttpError(400, 'Message content is required');
    }

    const conversation = await Conversation.create({
      user: req.user?.id,
      title: content.slice(0, 40),
      language: language ?? 'English',
      messages: [{ role: 'user', content }],
    });

    const assistantText = await generateAssistantReply({ messages: [{ role: 'user', content }], language: conversation.language });
    conversation.messages.push({ role: 'assistant', content: assistantText });
    await conversation.save();

    const profileSignals = await extractProfileFromConversation(conversation.messages as any);
    await Profile.findOneAndUpdate({ user: req.user?.id }, { ...profileSignals, user: req.user?.id }, { upsert: true });

    res.status(201).json({ success: true, message: 'Conversation created', data: conversation });
  } catch (error) {
    next(error);
  }
};

export const addMessageToConversation: RequestHandler = async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = req.params;
    const { content, language } = req.body as { content: string; language?: string };
    if (!content) {
      throw new HttpError(400, 'Message content is required');
    }

    const conversation = await Conversation.findOne({ _id: id, user: req.user?.id });
    if (!conversation) {
      throw new HttpError(404, 'Conversation not found');
    }

    conversation.messages.push({ role: 'user', content });
    const assistantText = await generateAssistantReply({
      messages: conversation.messages.map((message) => ({ role: message.role as 'user' | 'assistant', content: message.content })),
      language: language ?? conversation.language,
    });
    conversation.messages.push({ role: 'assistant', content: assistantText });
    conversation.language = (language as 'English' | 'Hindi' | 'Marathi') ?? conversation.language;
    conversation.title = conversation.title === 'New conversation' ? content.slice(0, 40) : conversation.title;
    await conversation.save();

    const profileSignals = await extractProfileFromConversation(conversation.messages as any);
    await Profile.findOneAndUpdate({ user: req.user?.id }, { ...profileSignals, user: req.user?.id }, { upsert: true });

    res.json({ success: true, message: 'Message added', data: conversation });
  } catch (error) {
    next(error);
  }
};

export const renameConversation: RequestHandler = async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = req.params;
    const { title } = req.body as { title?: string };
    if (!title) {
      throw new HttpError(400, 'A new title is required');
    }

    const conversation = await Conversation.findOneAndUpdate(
      { _id: id, user: req.user?.id },
      { title },
      { new: true },
    ).lean();

    if (!conversation) {
      throw new HttpError(404, 'Conversation not found');
    }

    res.json({ success: true, message: 'Conversation renamed', data: conversation });
  } catch (error) {
    next(error);
  }
};

export const deleteConversation: RequestHandler = async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = req.params;
    const conversation = await Conversation.findOneAndDelete({ _id: id, user: req.user?.id });
    if (!conversation) {
      throw new HttpError(404, 'Conversation not found');
    }
    res.json({ success: true, message: 'Conversation deleted' });
  } catch (error) {
    next(error);
  }
};
