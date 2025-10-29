import { type ChatThread, type ChatMessage } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  createThread(sessionId: string, openaiThreadId: string): Promise<ChatThread>;
  getThread(threadId: string): Promise<ChatThread | undefined>;
  getThreadBySession(sessionId: string): Promise<ChatThread | undefined>;
  saveMessage(message: ChatMessage): Promise<void>;
  getMessages(threadId: string): Promise<ChatMessage[]>;
}

export class MemStorage implements IStorage {
  private threads: Map<string, ChatThread>;
  private messages: Map<string, ChatMessage[]>;

  constructor() {
    this.threads = new Map();
    this.messages = new Map();
  }

  async createThread(sessionId: string, openaiThreadId: string): Promise<ChatThread> {
    const thread: ChatThread = {
      threadId: randomUUID(),
      sessionId,
      openaiThreadId,
      createdAt: new Date(),
    };
    this.threads.set(thread.threadId, thread);
    this.messages.set(thread.threadId, []);
    return thread;
  }

  async getThread(threadId: string): Promise<ChatThread | undefined> {
    return this.threads.get(threadId);
  }

  async getThreadBySession(sessionId: string): Promise<ChatThread | undefined> {
    return Array.from(this.threads.values()).find(
      (thread) => thread.sessionId === sessionId,
    );
  }

  async saveMessage(message: ChatMessage): Promise<void> {
    const messages = this.messages.get(message.threadId) || [];
    messages.push(message);
    this.messages.set(message.threadId, messages);
  }

  async getMessages(threadId: string): Promise<ChatMessage[]> {
    return this.messages.get(threadId) || [];
  }
}

export const storage = new MemStorage();
