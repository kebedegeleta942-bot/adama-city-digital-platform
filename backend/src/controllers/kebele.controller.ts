import { Request, Response } from "express";
import {
  createKebele,
  deleteKebele,
  getKebeleById,
  listKebeles,
  listKebelesBySubCity,
  updateKebele,
} from "../services/kebele.service";

function getIdParam(req: Request): string | null {
  const id = req.params.id;

  if (typeof id !== "string" || id.length === 0) {
    return null;
  }

  return id;
}

export async function listKebelesController(
  _req: Request,
  res: Response
) {
  const kebeles = await listKebeles();

  return res.status(200).json({
    success: true,
    data: kebeles,
  });
}

export async function listKebelesBySubCityController(
  req: Request,
  res: Response
) {
  const subCityId = getIdParam(req);

  if (!subCityId) {
    return res.status(400).json({
      success: false,
      message: "Invalid sub-city ID.",
    });
  }

  const kebeles = await listKebelesBySubCity(subCityId);

  return res.status(200).json({
    success: true,
    data: kebeles,
  });
}

export async function getKebeleController(
  req: Request,
  res: Response
) {
  const id = getIdParam(req);

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Invalid Kebele ID.",
    });
  }

  const kebele = await getKebeleById(id);

  if (!kebele) {
    return res.status(404).json({
      success: false,
      message: "Kebele not found.",
    });
  }

  return res.status(200).json({
    success: true,
    data: kebele,
  });
}

export async function createKebeleController(
  req: Request,
  res: Response
) {
  try {
    const kebele = await createKebele(req.body);

    return res.status(201).json({
      success: true,
      message: "Kebele created successfully.",
      data: kebele,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        success: false,
        message: "A Kebele with this name or code already exists.",
      });
    }

    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "P2003"
    ) {
      return res.status(400).json({
        success: false,
        message: "The selected sub-city does not exist.",
      });
    }

    console.error("Create Kebele error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create Kebele.",
    });
  }
}

export async function updateKebeleController(
  req: Request,
  res: Response
) {
  const id = getIdParam(req);

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Invalid Kebele ID.",
    });
  }

  try {
    const kebele = await updateKebele(id, req.body);

    return res.status(200).json({
      success: true,
      message: "Kebele updated successfully.",
      data: kebele,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "P2025"
    ) {
      return res.status(404).json({
        success: false,
        message: "Kebele not found.",
      });
    }

    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return res.status(409).json({
        success: false,
        message: "A Kebele with this name or code already exists.",
      });
    }

    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "P2003"
    ) {
      return res.status(400).json({
        success: false,
        message: "The selected sub-city does not exist.",
      });
    }

    console.error("Update Kebele error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update Kebele.",
    });
  }
}

export async function deleteKebeleController(
  req: Request,
  res: Response
) {
  const id = getIdParam(req);

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Invalid Kebele ID.",
    });
  }

  try {
    await deleteKebele(id);

    return res.status(200).json({
      success: true,
      message: "Kebele deleted successfully.",
    });
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "P2025"
    ) {
      return res.status(404).json({
        success: false,
        message: "Kebele not found.",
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
          "Cannot delete this Kebele because it has related records.",
      });
    }

    console.error("Delete Kebele error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete Kebele.",
    });
  }
}