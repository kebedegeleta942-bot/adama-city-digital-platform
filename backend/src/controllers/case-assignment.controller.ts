import { UserRole } from "@prisma/client";
import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/authenticate";
import { assignCase } from "../services/case-assignment.service";

export async function assignCaseController(
  req: AuthenticatedRequest,
  res: Response
) {
  const caseId = req.params.id;

  if (typeof caseId !== "string" || !caseId) {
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

  const { assignedToId, notes } = req.body;

  if (!assignedToId) {
    return res.status(400).json({
      success: false,
      message: "assignedToId is required.",
    });
  }

  try {
  const assignment = await assignCase({
  caseId,
  assignedToId,
  assignedById: req.user.userId,
  assignedByRole: req.user.role as UserRole,
  notes,
});
  return res.status(201).json({
      success: true,
      message: "Case assigned successfully.",
      data: assignment,
    });
  } catch (error) {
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
  error.message === "ASSIGNEE_WRONG_DEPARTMENT"
) {
  return res.status(403).json({
    success: false,
    message:
      "The selected user belongs to a different department.",
  });
}

if (
  error instanceof Error &&
  error.message === "CASE_NOT_ASSIGNABLE"
) {
  return res.status(400).json({
    success: false,
    message:
      "Closed or cancelled cases cannot be assigned.",
  });
}
    if (
      error instanceof Error &&
      error.message === "ASSIGNEE_NOT_FOUND"
    ) {
      return res.status(404).json({
        success: false,
        message: "Assigned user not found or inactive.",
      });
    }

    if (
      error instanceof Error &&
      error.message === "ASSIGNER_NOT_FOUND"
    ) {
      return res.status(401).json({
        success: false,
        message: "Assigning user is not valid or inactive.",
      });
    }

    if (
      error instanceof Error &&
      error.message === "INVALID_ASSIGNEE_ROLE"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Case can only be assigned to an officer, field worker, or supervisor.",
      });
    }

    console.error("Assign case error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to assign case.",
    });
  }
}