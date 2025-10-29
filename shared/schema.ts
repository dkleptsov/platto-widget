import { z } from "zod";

export interface ChatThread {
  threadId: string;
  sessionId: string;
  openaiThreadId: string;
  createdAt: Date;
}

export interface ChatMessage {
  id: string;
  threadId: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export const startChatSchema = z.object({
  user_uid: z.string().optional(),
});

export const sendMessageSchema = z.object({
  thread_id: z.string(),
  content: z.string().min(1).max(4000),
});

export const runChatSchema = z.object({
  thread_id: z.string(),
});

export type StartChatRequest = z.infer<typeof startChatSchema>;
export type SendMessageRequest = z.infer<typeof sendMessageSchema>;
export type RunChatRequest = z.infer<typeof runChatSchema>;
