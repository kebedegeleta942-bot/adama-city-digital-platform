import { Router } from "express";
import { authenticate } from "../middleware/authenticate";
import { requireRole } from "../middleware/requireRole";
import {
  createKebeleController,
  deleteKebeleController,
  getKebeleController,
  listKebelesBySubCityController,
  listKebelesController,
  updateKebeleController,
} from "../controllers/kebele.controller";

const router = Router();

// Anyone authenticated can view Kebeles
router.get("/", authenticate, listKebelesController);

// Get Kebeles belonging to a specific Sub-City
router.get(
  "/subcity/:id",
  authenticate,
  listKebelesBySubCityController
);

// Get one Kebele
router.get("/:id", authenticate, getKebeleController);

// Create Kebele
router.post(
  "/",
  authenticate,
  requireRole("SUPER_ADMIN", "CITY_ADMIN"),
  createKebeleController
);

// Update Kebele
router.patch(
  "/:id",
  authenticate,
  requireRole("SUPER_ADMIN", "CITY_ADMIN"),
  updateKebeleController
);

// Delete Kebele
router.delete(
  "/:id",
  authenticate,
  requireRole("SUPER_ADMIN"),
  deleteKebeleController
);

export default router;