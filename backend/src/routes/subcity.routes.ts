import { Router } from "express";
import {
  createSubCityController,
  deleteSubCityController,
  getSubCityController,
  listSubCitiesController,
  updateSubCityController,
} from "../controllers/subcity.controller";
import { authenticate } from "../middleware/authenticate";
import { requireRole } from "../middleware/requireRole";

const router = Router();

router.get(
  "/",
  authenticate,
  listSubCitiesController
);

router.get(
  "/:id",
  authenticate,
  getSubCityController
);

router.post(
  "/",
  authenticate,
  requireRole("SUPER_ADMIN", "CITY_ADMIN"),
  createSubCityController
);

router.patch(
  "/:id",
  authenticate,
  requireRole("SUPER_ADMIN", "CITY_ADMIN"),
  updateSubCityController
);

router.delete(
  "/:id",
  authenticate,
  requireRole("SUPER_ADMIN"),
  deleteSubCityController
);

export default router;