import { Router } from "express";
import { authenticate } from "../middleware/authenticate";
import { requireRole } from "../middleware/requireRole";
import {
  createServiceCategoryController,
  getServiceCategoryController,
  listServiceCategoriesController,
  updateServiceCategoryController,
} from "../controllers/service-category.controller";

const router = Router();

// List active service categories
router.get(
  "/",
  authenticate,
  listServiceCategoriesController
);

// Get one service category
router.get(
  "/:id",
  authenticate,
  getServiceCategoryController
);

// Create service category
router.post(
  "/",
  authenticate,
  requireRole("SUPER_ADMIN", "CITY_ADMIN"),
  createServiceCategoryController
);

// Update service category
router.patch(
  "/:id",
  authenticate,
  requireRole("SUPER_ADMIN", "CITY_ADMIN"),
  updateServiceCategoryController
);

export default router;