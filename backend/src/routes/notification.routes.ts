import { Router } from "express";

import {
  listNotificationsController,
  getNotificationController,
  markNotificationAsReadController,
  markAllNotificationsAsReadController,
  unreadNotificationCountController,
} from "../controllers/notification.controller";

import { authenticate } from "../middleware/authenticate";

const router = Router();

// All notification operations require authentication
router.use(authenticate);

// GET /api/notifications
router.get("/", listNotificationsController);

// GET /api/notifications/unread-count
router.get(
  "/unread-count",
  unreadNotificationCountController
);

// GET /api/notifications/:id
router.get("/:id", getNotificationController);

// PATCH /api/notifications/:id/read
router.patch(
  "/:id/read",
  markNotificationAsReadController
);

// PATCH /api/notifications/read-all
router.patch(
  "/read-all",
  markAllNotificationsAsReadController
);

export default router;