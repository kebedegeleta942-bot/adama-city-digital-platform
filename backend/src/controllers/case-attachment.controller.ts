import { Response } from "express";
import fs from "fs";
import path from "path";

import { AuthenticatedRequest } from "../middleware/authenticate";

import {
  createCaseAttachment,
  deleteCaseAttachment,
  getCaseAttachmentById,
  listCaseAttachments,
} from "../services/case-attachment.service";

function getIdParam(
  req: AuthenticatedRequest,
  name: string
): string | null {
  const value = req.params[name];

  if (
    typeof value !== "string" ||
    value.length === 0
  ) {
    return null;
  }

  return value;
}

export async function listCaseAttachmentsController(
  req: AuthenticatedRequest,
  res: Response
) {
  const caseId = getIdParam(req, "id");

  if (!caseId) {
    return res.status(400).json({
      success: false,
      message: "Invalid case ID.",
    });
  }

  try {
    const attachments =
      await listCaseAttachments(caseId);

    return res.status(200).json({
      success: true,
      data: attachments,
    });
  } catch (error) {
    console.error(
      "List case attachments error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to retrieve case attachments.",
    });
  }
}

export async function uploadCaseAttachmentController(
  req: AuthenticatedRequest,
  res: Response
) {
  const caseId = getIdParam(req, "id");

  if (!caseId) {
    return res.status(400).json({
      success: false,
      message: "Invalid case ID.",
    });
  }

  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "A file is required.",
    });
  }

  try {
    const attachment =
      await createCaseAttachment({
        caseId,
        fileName: req.file.filename,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        fileSize: req.file.size,
        storagePath: req.file.path,
      });

    return res.status(201).json({
      success: true,
      message:
        "Case attachment uploaded successfully.",
      data: attachment,
    });
  } catch (error) {
    // Remove uploaded file if database operation fails.
    try {
      if (req.file?.path && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
    } catch (cleanupError) {
      console.error(
        "Attachment cleanup error:",
        cleanupError
      );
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

    console.error(
      "Upload case attachment error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to upload case attachment.",
    });
  }
}

export async function downloadCaseAttachmentController(
  req: AuthenticatedRequest,
  res: Response
) {
  const attachmentId = getIdParam(
    req,
    "attachmentId"
  );

  if (!attachmentId) {
    return res.status(400).json({
      success: false,
      message: "Invalid attachment ID.",
    });
  }

  try {
    const attachment =
      await getCaseAttachmentById(
        attachmentId
      );

    if (!attachment) {
      return res.status(404).json({
        success: false,
        message: "Attachment not found.",
      });
    }

    if (
      !fs.existsSync(attachment.storagePath)
    ) {
      return res.status(404).json({
        success: false,
        message: "Attachment file not found.",
      });
    }

    res.setHeader(
      "Content-Type",
      attachment.mimeType
    );

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${encodeURIComponent(
        attachment.originalName
      )}"`
    );

    return res.sendFile(
      path.resolve(attachment.storagePath)
    );
  } catch (error) {
    console.error(
      "Download case attachment error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to download attachment.",
    });
  }
}

export async function deleteCaseAttachmentController(
  req: AuthenticatedRequest,
  res: Response
) {
  const attachmentId = getIdParam(
    req,
    "attachmentId"
  );

  if (!attachmentId) {
    return res.status(400).json({
      success: false,
      message: "Invalid attachment ID.",
    });
  }

  try {
    const attachment =
      await deleteCaseAttachment(
        attachmentId
      );

    try {
      if (
        attachment.storagePath &&
        fs.existsSync(attachment.storagePath)
      ) {
        fs.unlinkSync(
          attachment.storagePath
        );
      }
    } catch (cleanupError) {
      console.error(
        "Attachment file deletion error:",
        cleanupError
      );
    }

    return res.status(200).json({
      success: true,
      message:
        "Case attachment deleted successfully.",
      data: {
        id: attachment.id,
      },
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "ATTACHMENT_NOT_FOUND"
    ) {
      return res.status(404).json({
        success: false,
        message: "Attachment not found.",
      });
    }

    console.error(
      "Delete case attachment error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to delete case attachment.",
    });
  }
}