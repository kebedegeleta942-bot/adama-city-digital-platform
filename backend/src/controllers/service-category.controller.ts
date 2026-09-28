import { Request, Response } from "express";
import {
  createServiceCategory,
  getServiceCategoryById,
  listServiceCategories,
  updateServiceCategory,
} from "../services/service-category.service";

function getIdParam(req: Request): string | null {
  const id = req.params.id;

  if (typeof id !== "string" || id.length === 0) {
    return null;
  }

  return id;
}

export async function listServiceCategoriesController(
  _req: Request,
  res: Response
) {
  const categories = await listServiceCategories();

  return res.status(200).json({
    success: true,
    data: categories,
  });
}

export async function getServiceCategoryController(
  req: Request,
  res: Response
) {
  const id = getIdParam(req);

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Invalid service category ID.",
    });
  }

  const category = await getServiceCategoryById(id);

  if (!category) {
    return res.status(404).json({
      success: false,
      message: "Service category not found.",
    });
  }

  return res.status(200).json({
    success: true,
    data: category,
  });
}

export async function createServiceCategoryController(
  req: Request,
  res: Response
) {
  try {
    const category = await createServiceCategory(req.body);

    return res.status(201).json({
      success: true,
      message: "Service category created successfully.",
      data: category,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        success: false,
        message: "A service category with this name already exists.",
      });
    }

    console.error("Create service category error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create service category.",
    });
  }
}

export async function updateServiceCategoryController(
  req: Request,
  res: Response
) {
  const id = getIdParam(req);

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Invalid service category ID.",
    });
  }

  try {
    const category = await updateServiceCategory(id, req.body);

    return res.status(200).json({
      success: true,
      message: "Service category updated successfully.",
      data: category,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "P2025"
    ) {
      return res.status(404).json({
        success: false,
        message: "Service category not found.",
      });
    }

    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        success: false,
        message: "A service category with this name already exists.",
      });
    }

    console.error("Update service category error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update service category.",
    });
  }
}