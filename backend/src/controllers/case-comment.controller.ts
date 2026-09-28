import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/authenticate";
import {
createCaseComment,
deleteCaseComment,
listCaseComments,
updateCaseComment,
} from "../services/case-comment.service";

function getIdParam(
req: AuthenticatedRequest,
name: string
): string | null {
const value = req.params[name];

if (typeof value !== "string" || value.length === 0) {
return null;
}

return value;
}

export async function listCaseCommentsController(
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
const comments = await listCaseComments(caseId);

return res.status(200).json({
  success: true,
  data: comments,
});

} catch (error) {
console.error("List case comments error:", error);

return res.status(500).json({
  success: false,
  message: "Failed to retrieve case comments.",
});

}
}

export async function createCaseCommentController(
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

if (!req.user) {
return res.status(401).json({
success: false,
message: "Authentication required.",
});
}

const { comment } = req.body;

if (
typeof comment !== "string" ||
comment.trim().length === 0
) {
return res.status(400).json({
success: false,
message: "Comment is required.",
});
}

try {
const commentRecord = await createCaseComment({
caseId,
userId: req.user.userId,
comment: comment.trim(),
});

return res.status(201).json({
  success: true,
  message: "Comment added successfully.",
  data: commentRecord,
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

console.error("Create case comment error:", error);

return res.status(500).json({
  success: false,
  message: "Failed to add case comment.",
});

}
}

export async function updateCaseCommentController(
req: AuthenticatedRequest,
res: Response
) {
const commentId = getIdParam(req, "commentId");

if (!commentId) {
return res.status(400).json({
success: false,
message: "Invalid comment ID.",
});
}

if (!req.user) {
return res.status(401).json({
success: false,
message: "Authentication required.",
});
}

const { comment } = req.body;

if (
typeof comment !== "string" ||
comment.trim().length === 0
) {
return res.status(400).json({
success: false,
message: "Comment is required.",
});
}

try {
const commentRecord = await updateCaseComment(
commentId,
req.user.userId,
{
comment: comment.trim(),
}
);

return res.status(200).json({
  success: true,
  message: "Comment updated successfully.",
  data: commentRecord,
});

} catch (error) {
if (
error instanceof Error &&
error.message === "COMMENT_NOT_FOUND"
) {
return res.status(404).json({
success: false,
message: "Comment not found.",
});
}

if (
  error instanceof Error &&
  error.message === "COMMENT_FORBIDDEN"
) {
  return res.status(403).json({
    success: false,
    message: "You can only update your own comments.",
  });
}

console.error("Update case comment error:", error);

return res.status(500).json({
  success: false,
  message: "Failed to update case comment.",
});

}
}

export async function deleteCaseCommentController(
req: AuthenticatedRequest,
res: Response
) {
const commentId = getIdParam(req, "commentId");

if (!commentId) {
return res.status(400).json({
success: false,
message: "Invalid comment ID.",
});
}

if (!req.user) {
return res.status(401).json({
success: false,
message: "Authentication required.",
});
}

try {
const isAdministrator =
req.user.role === "SUPER_ADMIN" ||
req.user.role === "CITY_ADMIN";

const result = await deleteCaseComment(
  commentId,
  req.user.userId,
  isAdministrator
);

return res.status(200).json({
  success: true,
  message: "Comment deleted successfully.",
  data: result,
});

} catch (error) {
if (
error instanceof Error &&
error.message === "COMMENT_NOT_FOUND"
) {
return res.status(404).json({
success: false,
message: "Comment not found.",
});
}

if (
  error instanceof Error &&
  error.message === "COMMENT_FORBIDDEN"
) {
  return res.status(403).json({
    success: false,
    message: "You can only delete your own comments.",
  });
}

console.error("Delete case comment error:", error);

return res.status(500).json({
  success: false,
  message: "Failed to delete case comment.",
});

}
}
