import { Router } from "express";
import { UserRole } from "@prisma/client";

import {
  listCasesController,
  getCaseController,
  createCaseController,
  updateCaseController,
} from "../controllers/case.controller";

import {
  assignCaseController,
} from "../controllers/case-assignment.controller";

import {
  listCaseAttachmentsController,
  uploadCaseAttachmentController,
  downloadCaseAttachmentController,
  deleteCaseAttachmentController,
} from "../controllers/case-attachment.controller";

import {
  listCaseCommentsController,
  createCaseCommentController,
  updateCaseCommentController,
  deleteCaseCommentController,
} from "../controllers/case-comment.controller";

import { authenticate } from "../middleware/authenticate";
import { requireRole } from "../middleware/requireRole";
import { uploadCaseAttachment } from "../middleware/upload";

const router = Router();

// All case operations require authentication
router.use(authenticate);

// ======================================================
// CASE ASSIGNMENT
// ======================================================

router.post(
  "/:id/assign",
  requireRole(
    UserRole.SUPER_ADMIN,
    UserRole.CITY_ADMIN,
    UserRole.DEPARTMENT_ADMIN,
    UserRole.SUPERVISOR
  ),
  assignCaseController
);

// ======================================================
// CASE COMMENTS
// ======================================================

// List comments
router.get(
  "/:id/comments",
  listCaseCommentsController
);

// Create comment
router.post(
  "/:id/comments",
  createCaseCommentController
);

// Update comment
router.patch(
  "/:id/comments/:commentId",
  updateCaseCommentController
);

// Delete comment
router.delete(
  "/:id/comments/:commentId",
  deleteCaseCommentController
);

// ======================================================
// CASE ATTACHMENTS
// ======================================================

// List attachments
router.get(
  "/:id/attachments",
  listCaseAttachmentsController
);

// Upload attachment
router.post(
  "/:id/attachments",
  (req, res, next) => {
    uploadCaseAttachment.single("file")(
      req,
      res,
      (error) => {
        if (!error) {
          return next();
        }

        if (
          error instanceof Error &&
          error.message === "INVALID_FILE_TYPE"
        ) {
          return res.status(400).json({
            success: false,
            message:
              "Invalid file type. Allowed types are PDF, JPEG, PNG and WebP.",
          });
        }

        if (
          error instanceof Error &&
          error.message === "LIMIT_FILE_SIZE"
        ) {
          return res.status(400).json({
            success: false,
            message:
              "File size exceeds the 10 MB limit.",
          });
        }

        console.error(
          "File upload error:",
          error
        );

        return res.status(400).json({
          success: false,
          message: "File upload failed.",
        });
      }
    );
  },
  uploadCaseAttachmentController
);

// Download attachment
router.get(
  "/:id/attachments/:attachmentId",
  downloadCaseAttachmentController
);

// Delete attachment
router.delete(
  "/:id/attachments/:attachmentId",
  deleteCaseAttachmentController
);

// ======================================================
// CASE LIST
// ======================================================

router.get(
  "/",
  requireRole(
    UserRole.SUPER_ADMIN,
    UserRole.CITY_ADMIN,
    UserRole.DEPARTMENT_ADMIN,
    UserRole.SUPERVISOR,
    UserRole.OFFICER,
    UserRole.FIELD_WORKER
  ),
  listCasesController
);

// ======================================================
// SINGLE CASE
// ======================================================

router.get(
  "/:id",
  requireRole(
    UserRole.SUPER_ADMIN,
    UserRole.CITY_ADMIN,
    UserRole.DEPARTMENT_ADMIN,
    UserRole.SUPERVISOR,
    UserRole.OFFICER,
    UserRole.FIELD_WORKER
  ),
  getCaseController
);

// ======================================================
// CREATE CASE
// ======================================================

router.post(
  "/",
  requireRole(
    UserRole.SUPER_ADMIN,
    UserRole.CITY_ADMIN,
    UserRole.DEPARTMENT_ADMIN,
    UserRole.SUPERVISOR,
    UserRole.OFFICER,
    UserRole.FIELD_WORKER,
    UserRole.CITIZEN
  ),
  createCaseController
);

// ======================================================
// UPDATE CASE
// ======================================================

router.patch(
  "/:id",
  requireRole(
    UserRole.SUPER_ADMIN,
    UserRole.CITY_ADMIN,
    UserRole.DEPARTMENT_ADMIN,
    UserRole.SUPERVISOR
  ),
  updateCaseController
);

export default router;