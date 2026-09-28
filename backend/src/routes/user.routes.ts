import { Router } from "express";
import { UserRole } from "@prisma/client";

import {
  listUsersController,
  getUserController,
  createUserController,
  updateUserController,
  updateUserStatusController,
} from "../controllers/user.controller";

import { authenticate } from "../middleware/authenticate";
import { requireRole } from "../middleware/requireRole";
import { validate } from "../middleware/validate";

import {
  createUserSchema,
  updateUserSchema,
  userStatusSchema,
} from "../validators/user.validator";

const router = Router();

const adminOnly = [
  UserRole.SUPER_ADMIN,
  UserRole.CITY_ADMIN,
];

router.use(
  authenticate,
  requireRole(...adminOnly)
);

router.get(
  "/",
  listUsersController
);

router.get(
  "/:id",
  getUserController
);

router.post(
  "/",
  validate(createUserSchema),
  createUserController
);

router.patch(
  "/:id",
  validate(updateUserSchema),
  updateUserController
);

router.patch(
  "/:id/status",
  validate(userStatusSchema),
  updateUserStatusController
);

export default router;