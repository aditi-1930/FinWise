import { Response, NextFunction } from "express";
import { z } from "zod";
import { AuthenticatedRequest } from "../types/index.js";
import { processAssistantChat } from "../services/assistantService.js";

const chatSchema = z.object({
  message: z.string().min(1, "Message cannot be empty"),
  conversationId: z.string().optional(),
});

export async function chatWithAssistant(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const userId = parseInt(req.user!.userId, 10);
    const { message, conversationId } = chatSchema.parse(req.body);

    const result = await processAssistantChat(message, userId);

    res.json({
      reply: result.reply,
      toolCallsUsed: result.toolCallsUsed,
      conversationId: conversationId || `conv-${Date.now()}`,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
}