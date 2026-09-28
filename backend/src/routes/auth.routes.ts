import { Router } from "express";
import { UserRole } from "@prisma/client";

import {
  loginController,
  meController,
  registerController,
} from "../controllers/auth.controller";
import { authenticate } from "../middleware/authenticate";
import { requireRole } from "../middleware/requireRole";
import { validate } from "../middleware/validate";

import {
  loginSchema,
  registerSchema,
} from "../validators/auth.validator";

const router = Router();
router.post(
  "/register",
  validate(registerSchema),
  registerController
);
router.post(
  "/login",
  validate(loginSchema),
  loginController
);

router.get(
  "/me",
  authenticate,
  meController
);

router.get(
  "/admin-test",
  authenticate,
  requireRole(
    UserRole.SUPER_ADMIN,
    UserRole.CITY_ADMIN
  ),
  (_req, res) => {
    return res.status(200).json({
      success: true,
      message: "Administrator authorization successful.",
    });
  }
);

export default router;