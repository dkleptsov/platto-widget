import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { openai, getAssistantId } from "./openai";
import { 
  startChatSchema, 
  sendMessageSchema, 
  runChatSchema,
  type ChatMessage 
} from "@shared/schema";
import { randomUUID } from "crypto";
import path from "path";
import fs from "fs";

export async function registerRoutes(app: Express): Promise<Server> {
  // POST /api/chat/start - Create a new chat thread
  app.post("/api/chat/start", async (req: Request, res: Response) => {
    try {
      const validation = startChatSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: "Invalid request body", details: validation.error });
      }

      const body = validation.data;
      const sessionId = body.user_uid || randomUUID();

      // Check if thread already exists for this session
      let thread = await storage.getThreadBySession(sessionId);
      
      if (!thread) {
        // Create a new OpenAI thread
        const openaiThread = await openai.beta.threads.create();
        
        // Store thread in our storage with OpenAI thread ID
        thread = await storage.createThread(sessionId, openaiThread.id);
      }

      res.json({ thread_id: thread.threadId });
    } catch (error: any) {
      console.error("Error creating thread:", error);
      res.status(500).json({ error: error.message || "Failed to create thread" });
    }
  });

  // POST /api/chat/message - Add a message to the thread and stream response
  app.post("/api/chat/message", async (req: Request, res: Response) => {
    try {
      const validation = sendMessageSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ error: "Invalid request body", details: validation.error });
      }

      const body = validation.data;
      const thread = await storage.getThread(body.thread_id);

      if (!thread) {
        return res.status(404).json({ error: "Thread not found" });
      }

      if (!thread.openaiThreadId) {
        console.error("[/api/chat/message] Thread has no openaiThreadId:", thread);
        return res.status(500).json({ error: "Invalid thread state - missing OpenAI thread ID" });
      }

      // Save user message to our storage
      const userMessage: ChatMessage = {
        id: randomUUID(),
        threadId: body.thread_id,
        role: 'user',
        content: body.content,
        timestamp: new Date(),
      };
      await storage.saveMessage(userMessage);

      // Add message to OpenAI thread
      await openai.beta.threads.messages.create(thread.openaiThreadId, {
        role: "user",
        content: body.content,
      });

      const assistantId = getAssistantId();

      // Set up streaming response headers
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      // Create and stream the run
      const stream = openai.beta.threads.runs.stream(thread.openaiThreadId, {
        assistant_id: assistantId,
      });

      let assistantMessageContent = '';

      // Handle stream events using for await
      try {
        for await (const event of stream) {
          if (event.event === 'thread.message.delta') {
            const delta = event.data.delta;
            if (delta.content && delta.content[0] && delta.content[0].type === 'text') {
              const textDelta = delta.content[0].text?.value || '';
              if (textDelta) {
                assistantMessageContent += textDelta;
                res.write(`data: ${JSON.stringify({ type: 'token', content: textDelta })}\n\n`);
              }
            }
          } else if (event.event === 'thread.message.completed') {
            // Save assistant message
            const assistantMessage: ChatMessage = {
              id: randomUUID(),
              threadId: body.thread_id,
              role: 'assistant',
              content: assistantMessageContent,
              timestamp: new Date(),
            };
            await storage.saveMessage(assistantMessage);

            res.write(`data: ${JSON.stringify({ type: 'message_done' })}\n\n`);
          } else if (event.event === 'thread.run.failed' || event.event === 'thread.run.cancelled') {
            res.write(`data: ${JSON.stringify({ type: 'error', message: 'Run failed or cancelled' })}\n\n`);
            break;
          }
        }
      } catch (streamError: any) {
        console.error('Stream error:', streamError);
        res.write(`data: ${JSON.stringify({ type: 'error', message: streamError.message })}\n\n`);
      } finally {
        if (!res.writableEnded) {
          res.end();
        }
      }

    } catch (error: any) {
      console.error("Error in message stream:", error);
      if (!res.headersSent) {
        res.status(500).json({ error: error.message || "Failed to process message" });
      } else {
        res.write(`data: ${JSON.stringify({ type: 'error', message: error.message })}\n\n`);
        res.end();
      }
    }
  });

  // GET /widget.js - Serve the embeddable widget script
  app.get("/widget.js", (req: Request, res: Response) => {
    const widgetPath = path.join(process.cwd(), "dist", "widget", "chat-widget.iife.js");
    
    if (fs.existsSync(widgetPath)) {
      res.setHeader("Content-Type", "application/javascript");
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.sendFile(widgetPath);
    } else {
      res.status(404).json({ error: "Widget script not found. Please build the widget first." });
    }
  });

  // GET /widget.css - Serve the embeddable widget styles
  app.get("/widget.css", (req: Request, res: Response) => {
    const cssPath = path.join(process.cwd(), "dist", "widget", "widget.css");
    
    if (fs.existsSync(cssPath)) {
      res.setHeader("Content-Type", "text/css");
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.sendFile(cssPath);
    } else {
      res.status(404).json({ error: "Widget styles not found. Please build the widget first." });
    }
  });

  // GET /embed-demo - Serve the widget embedding demo page
  app.get("/embed-demo", (req: Request, res: Response) => {
    const demoPath = path.join(process.cwd(), "public", "embed-demo.html");
    
    if (fs.existsSync(demoPath)) {
      res.sendFile(demoPath);
    } else {
      res.status(404).send("Demo page not found");
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
