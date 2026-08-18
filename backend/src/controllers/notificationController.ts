import { Response, NextFunction } from "express";
import prisma from "../config/prisma.js";
import { AuthenticatedRequest } from "../types/index.js";

export async function getNotifications(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const userId = parseInt(req.user!.userId, 10);
    const { unreadOnly } = req.query;

    const where: any = { userId };
    if (unreadOnly === "true") {
      where.read = false;
    }

    const notifications = await prisma.notification.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    const unreadCount = await prisma.notification.count({
      where: { userId, read: false },
    });

    res.json({ notifications, unreadCount });
  } catch (err) {
    next(err);
  }
}

export async function markNotificationAsRead(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const userId = parseInt(req.user!.userId, 10);
    const id = parseInt(req.params.id, 10);

    await prisma.notification.updateMany({
      where: { id, userId },
      data: { read: true },
    });

    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function markAllNotificationsAsRead(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const userId = parseInt(req.user!.userId, 10);

    await prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true },
    });

    res.status(204).send();
  } catch (err) {
    next(err);
  }
}