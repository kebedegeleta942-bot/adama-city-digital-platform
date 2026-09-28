import { prisma } from "../config/prisma";
import { NotificationType } from "@prisma/client";

export async function listUserNotifications(userId: string) {
  return prisma.notification.findMany({
    where: {
      userId,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getNotificationById(
  id: string,
  userId: string
) {
  return prisma.notification.findFirst({
    where: {
      id,
      userId,
    },
  });
}

export async function createNotification(input: {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
}) {
  return prisma.notification.create({
    data: {
      userId: input.userId,
      type: input.type,
      title: input.title,
      message: input.message,
    },
  });
}

export async function markNotificationAsRead(
  id: string,
  userId: string
) {
  const notification = await prisma.notification.findFirst({
    where: {
      id,
      userId,
    },
  });

  if (!notification) {
    throw new Error("NOTIFICATION_NOT_FOUND");
  }

  return prisma.notification.update({
    where: {
      id,
    },
    data: {
      isRead: true,
      readAt: new Date(),
    },
  });
}

export async function markAllNotificationsAsRead(
  userId: string
) {
  const result = await prisma.notification.updateMany({
    where: {
      userId,
      isRead: false,
    },
    data: {
      isRead: true,
      readAt: new Date(),
    },
  });

  return {
    count: result.count,
  };
}

export async function getUnreadNotificationCount(
  userId: string
) {
  return prisma.notification.count({
    where: {
      userId,
      isRead: false,
    },
  });
}