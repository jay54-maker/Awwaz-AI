import { api } from './api';
import type { ApiResponse } from '@/types/api';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export interface ConversationSummary {
  id: string;
  title: string;
  language: string;
  updatedAt: string;
  lastMessage: string;
}

export interface ConversationDetail {
  _id: string;
  title: string;
  language: string;
  messages: ChatMessage[];
  updatedAt: string;
}

export async function fetchConversations() {
  const response = await api.get<ApiResponse<ConversationSummary[]>>('/chat/conversations');
  return response.data.data ?? [];
}

export async function fetchConversation(id: string): Promise<ConversationDetail> {
  const response = await api.get<ApiResponse<ConversationDetail>>(`/chat/conversations/${id}`);
  if (!response.data.data) {
    throw new Error('Conversation not found');
  }
  return response.data.data;
}

export async function createConversation(content: string, language: string): Promise<ConversationDetail> {
  const response = await api.post<ApiResponse<ConversationDetail>>('/chat/conversations', { content, language });
  if (!response.data.data) {
    throw new Error('Unable to create conversation');
  }
  return response.data.data;
}

export async function sendMessage(conversationId: string, content: string, language: string): Promise<ConversationDetail> {
  const response = await api.post<ApiResponse<ConversationDetail>>(`/chat/conversations/${conversationId}/messages`, {
    content,
    language,
  });
  if (!response.data.data) {
    throw new Error('Unable to update conversation');
  }
  return response.data.data;
}

export async function renameConversation(id: string, title: string) {
  const response = await api.patch<ApiResponse<ConversationDetail>>(`/chat/conversations/${id}`, { title });
  return response.data.data;
}

export async function deleteConversation(id: string) {
  const response = await api.delete<ApiResponse<null>>(`/chat/conversations/${id}`);
  return response.data.success;
}
