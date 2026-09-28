import { Request, Response } from "express";
import {
  createSubCity,
  deleteSubCity,
  getSubCityById,
  listSubCities,
  updateSubCity,
} from "../services/subcity.service";

function getIdParam(req: Request): string | null {
  const id = req.params.id;

  if (typeof id !== "string" || id.length === 0) {
    return null;
  }

  return id;
}

export async function listSubCitiesController(
  _req: Request,
  res: Response
) {
  const subCities = await listSubCities();

  return res.status(200).json({
    success: true,
    data: subCities,
  });
}

export async function getSubCityController(
  req: Request,
  res: Response
) {
  const id = getIdParam(req);

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Invalid sub-city ID.",
    });
  }

  const subCity = await getSubCityById(id);

  if (!subCity) {
    return res.status(404).json({
      success: false,
      message: "Sub-city not found.",
    });
  }

  return res.status(200).json({
    success: true,
    data: subCity,
  });
}

export async function createSubCityController(
  req: Request,
  res: Response
) {
  try {
    const subCity = await createSubCity(req.body);

    return res.status(201).json({
      success: true,
      message: "Sub-city created successfully.",
      data: subCity,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        success: false,
        message: "A sub-city with this name or code already exists.",
      });
    }

    console.error("Create sub-city error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create sub-city.",
    });
  }
}

export async function updateSubCityController(
  req: Request,
  res: Response
) {
  const id = getIdParam(req);

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Invalid sub-city ID.",
    });
  }

  try {
    const subCity = await updateSubCity(id, req.body);

    return res.status(200).json({
      success: true,
      message: "Sub-city updated successfully.",
      data: subCity,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "P2025"
    ) {
      return res.status(404).json({
        success: false,
        message: "Sub-city not found.",
      });
    }

    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        success: false,
        message: "A sub-city with this name or code already exists.",
      });
    }

    console.error("Update sub-city error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update sub-city.",
    });
  }
}

export async function deleteSubCityController(
  req: Request,
  res: Response
) {
  const id = getIdParam(req);

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Invalid sub-city ID.",
    });
  }

  try {
    await deleteSubCity(id);

    return res.status(200).json({
      success: true,
      message: "Sub-city deleted successfully.",
    });
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "P2025"
    ) {
      return res.status(404).json({
        success: false,
        message: "Sub-city not found.",
      });
    }

    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "P2003"
    ) {
      return res.status(409).json({
        success: false,
        message:
          "Cannot delete this sub-city because it has related records.",
      });
    }

    console.error("Delete sub-city error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete sub-city.",
    });
  }
}