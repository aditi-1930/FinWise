"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getNotifications = getNotifications;
exports.markNotificationAsRead = markNotificationAsRead;
exports.markAllNotificationsAsRead = markAllNotificationsAsRead;
const prisma_js_1 = __importDefault(require("../config/prisma.js"));
async function getNotifications(req, res, next) {
    try {
        const userId = parseInt(req.user.userId, 10);
        const { unreadOnly } = req.query;
        const where = { userId };
        if (unreadOnly === "true") {
            where.read = false;
        }
        const notifications = await prisma_js_1.default.notification.findMany({
            where,
            orderBy: { createdAt: "desc" },
            take: 50,
        });
        const unreadCount = await prisma_js_1.default.notification.count({
            where: { userId, read: false },
        });
        res.json({ notifications, unreadCount });
    }
    catch (err) {
        next(err);
    }
}
async function markNotificationAsRead(req, res, next) {
    try {
        const userId = parseInt(req.user.userId, 10);
        const id = parseInt(req.params.id, 10);
        await prisma_js_1.default.notification.updateMany({
            where: { id, userId },
            data: { read: true },
        });
        res.status(204).send();
    }
    catch (err) {
        next(err);
    }
}
async function markAllNotificationsAsRead(req, res, next) {
    try {
        const userId = parseInt(req.user.userId, 10);
        await prisma_js_1.default.notification.updateMany({
            where: { userId, read: false },
            data: { read: true },
        });
        res.status(204).send();
    }
    catch (err) {
        next(err);
    }
}
