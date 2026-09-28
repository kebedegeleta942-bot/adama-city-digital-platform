import { Request, Response } from "express";
import {
  createUser,
  getUserById,
  listUsers,
  updateUser,
  updateUserStatus,
} from "../services/user.service";

function getIdParam(req: Request): string | null {
  const id = req.params.id;

  if (typeof id !== "string" || id.length === 0) {
    return null;
  }

  return id;
}

export async function listUsersController(
  _req: Request,
  res: Response
) {
  const users = await listUsers();

  return res.status(200).json({
    success: true,
    data: users,
  });
}

export async function getUserController(
  req: Request,
  res: Response
) {
  const id = getIdParam(req);

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Invalid user ID.",
    });
  }

  const user = await getUserById(id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found.",
    });
  }

  return res.status(200).json({
    success: true,
    data: user,
  });
}

export async function createUserController(
  req: Request,
  res: Response
) {
  try {
    const user = await createUser(req.body);

    return res.status(201).json({
      success: true,
      message: "User created successfully.",
      data: user,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "EMAIL_ALREADY_EXISTS"
    ) {
      return res.status(409).json({
        success: false,
        message: "A user with this email already exists.",
      });
    }

    if (
      error instanceof Error &&
      error.message === "DEPARTMENT_NOT_FOUND"
    ) {
      return res.status(404).json({
        success: false,
        message: "Department not found.",
      });
    }

    console.error("Create user error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create user.",
    });
  }
}

export async function updateUserController(
  req: Request,
  res: Response
) {
  const id = getIdParam(req);

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Invalid user ID.",
    });
  }

  try {
    const user = await updateUser(id, req.body);

    return res.status(200).json({
      success: true,
      message: "User updated successfully.",
      data: user,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("Record to update not found")
    ) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    console.error("Update user error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update user.",
    });
  }
}

export async function updateUserStatusController(
  req: Request,
  res: Response
) {
  const id = getIdParam(req);

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Invalid user ID.",
    });
  }

  try {
    const user = await updateUserStatus(
      id,
      req.body.isActive
    );

    return res.status(200).json({
      success: true,
      message: user.isActive
        ? "User activated successfully."
        : "User deactivated successfully.",
      data: user,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("Record to update not found")
    ) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    console.error(
      "Update user status error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to update user status.",
    });
  }
}