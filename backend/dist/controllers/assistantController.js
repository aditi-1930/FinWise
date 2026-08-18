"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.chatWithAssistant = chatWithAssistant;
const zod_1 = require("zod");
const assistantService_js_1 = require("../services/assistantService.js");
const chatSchema = zod_1.z.object({
    message: zod_1.z.string().min(1, "Message cannot be empty"),
    conversationId: zod_1.z.string().optional(),
});
async function chatWithAssistant(req, res, next) {
    try {
        const userId = parseInt(req.user.userId, 10);
        const { message, conversationId } = chatSchema.parse(req.body);
        const result = await (0, assistantService_js_1.processAssistantChat)(message, userId);
        res.json({
            reply: result.reply,
            toolCallsUsed: result.toolCallsUsed,
            conversationId: conversationId || `conv-${Date.now()}`,
            timestamp: new Date().toISOString(),
        });
    }
    catch (err) {
        next(err);
    }
}
