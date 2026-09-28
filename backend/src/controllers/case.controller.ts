import { Request, Response } from "express";
import { AuthenticatedRequest } from "../middleware/authenticate";
import {
  createCase,
  getCaseById,
  listCases,
  updateCase,
} from "../services/case.service";

function getIdParam(req: Request): string | null {
  const id = req.params.id;

  if (typeof id !== "string" || id.length === 0) {
    return null;
  }

  return id;
}

// ======================================================
// LIST CASES
// ======================================================

export async function listCasesController(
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
    const cases = await listCases(
      req.user.userId,
      req.user.role
    );

    return res.status(200).json({
      success: true,
      data: cases,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "USER_NOT_FOUND"
    ) {
      return res.status(401).json({
        success: false,
        message: "User not found.",
      });
    }

    console.error("List cases error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve cases.",
    });
  }
}

// ======================================================
// GET SINGLE CASE
// ======================================================

export async function getCaseController(
  req: AuthenticatedRequest,
  res: Response
) {
  const id = getIdParam(req);

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Invalid case ID.",
    });
  }

  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Authentication required.",
    });
  }

  try {
    const caseRecord = await getCaseById(
      id,
      req.user.userId,
      req.user.role
    );

    if (!caseRecord) {
      return res.status(404).json({
        success: false,
        message: "Case not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: caseRecord,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "USER_NOT_FOUND"
    ) {
      return res.status(401).json({
        success: false,
        message: "User not found.",
      });
    }

    console.error("Get case error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve case.",
    });
  }
}

// ======================================================
// CREATE CASE
// ======================================================

export async function createCaseController(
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
    const {
      title,
      description,
      categoryId,
      departmentId,
      kebeleId,
      priority,
      latitude,
      longitude,
      address,
    } = req.body;

    if (!title || !description || !categoryId) {
      return res.status(400).json({
        success: false,
        message:
          "title, description and categoryId are required.",
      });
    }

    const caseRecord = await createCase({
      title,
      description,
      citizenId: req.user.userId,
      categoryId,
      departmentId,
      kebeleId,
      priority,
      latitude,
      longitude,
      address,
    });

    return res.status(201).json({
      success: true,
      message: "Case created successfully.",
      data: caseRecord,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "Citizen profile not found."
    ) {
      return res.status(403).json({
        success: false,
        message:
          "Authenticated user is not registered as a citizen.",
      });
    }

    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "P2003"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "One or more referenced records do not exist.",
      });
    }

    console.error("Create case error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create case.",
    });
  }
}

// ======================================================
// UPDATE CASE
// ======================================================

export async function updateCaseController(
  req: AuthenticatedRequest,
  res: Response
) {
  const id = getIdParam(req);

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Invalid case ID.",
    });
  }

  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Authentication required.",
    });
  }

  try {
    const caseRecord = await updateCase(
      id,
      req.body,
      req.user.userId
    );

    return res.status(200).json({
      success: true,
      message: "Case updated successfully.",
      data: caseRecord,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.startsWith(
        "INVALID_STATUS_TRANSITION:"
      )
    ) {
      const [, currentStatus, newStatus] =
        error.message.split(":");

      return res.status(400).json({
        success: false,
        message: `Invalid status transition from ${currentStatus} to ${newStatus}.`,
      });
    }

    if (
      error instanceof Error &&
      error.message === "CASE_NOT_FOUND"
    ) {
      return res.status(404).json({
        success: false,
        message: "Case not found.",
      });
    }

    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "P2003"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "One or more referenced records do not exist.",
      });
    }

    console.error("Update case error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update case.",
    });
  }
}