import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/authenticate";
import {
  getNotificationById,
  listUserNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  getUnreadNotificationCount,
} from "../services/notification.service";

export async function listNotificationsController(
  req: AuthenticatedRequest,
  res: Response
) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Authentication required.",
    });
  }

  try {
    const notifications = await listUserNotifications(
      req.user.userId
    );

    return res.status(200).json({
      success: true,
      data: notifications,
    });
  } catch (error) {
    console.error("List notifications error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve notifications.",
    });
  }
}

export async function getNotificationController(
  req: AuthenticatedRequest,
  res: Response
) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Authentication required.",
    });
  }

  const id = req.params.id;

  if (typeof id !== "string" || id.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Invalid notification ID.",
    });
  }

  try {
    const notification = await getNotificationById(
      id,
      req.user.userId
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: notification,
    });
  } catch (error) {
    console.error("Get notification error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve notification.",
    });
  }
}

export async function markNotificationAsReadController(
  req: AuthenticatedRequest,
  res: Response
) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Authentication required.",
    });
  }

  const id = req.params.id;

  if (typeof id !== "string" || id.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Invalid notification ID.",
    });
  }

  try {
    const notification = await markNotificationAsRead(
      id,
      req.user.userId
    );

    return res.status(200).json({
      success: true,
      message: "Notification marked as read.",
      data: notification,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "NOTIFICATION_NOT_FOUND"
    ) {
      return res.status(404).json({
        success: false,
        message: "Notification not found.",
      });
    }

    console.error(
      "Mark notification as read error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to update notification.",
    });
  }
}

export async function markAllNotificationsAsReadController(
  req: AuthenticatedRequest,
  res: Response
) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Authentication required.",
    });
  }

  try {
    const result = await markAllNotificationsAsRead(
      req.user.userId
    );

    return res.status(200).json({
      success: true,
      message: "All notifications marked as read.",
      data: result,
    });
  } catch (error) {
    console.error(
      "Mark all notifications as read error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to update notifications.",
    });
  }
}

export async function unreadNotificationCountController(
  req: AuthenticatedRequest,
  res: Response
) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Authentication required.",
    });
  }

  try {
    const count = await getUnreadNotificationCount(
      req.user.userId
    );

    return res.status(200).json({
      success: true,
      data: {
        count,
      },
    });
  } catch (error) {
    console.error(
      "Unread notification count error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to retrieve unread notification count.",
    });
  }
}