import { Request, Response } from "express";
import { prisma } from "../config/prisma";
import {
  login,
  registerCitizen,
} from "../services/auth.service";
import { AuthenticatedRequest } from "../middleware/authenticate";
export async function registerController(
  req: Request,
  res: Response
) {
  try {
    const result = await registerCitizen(req.body);

    return res.status(201).json({
      success: true,
      message: "Citizen registration successful.",
      data: result,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "EMAIL_ALREADY_EXISTS"
    ) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    if (
      error instanceof Error &&
      error.message === "INVALID_KEBELE"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid or inactive kebele.",
      });
    }

    console.error("Registration error:", error);

    return res.status(500).json({
      success: false,
      message: "An unexpected error occurred.",
    });
  }
}
export async function loginController(
  req: Request,
  res: Response
) {
  try {
    const result = await login(
      req.body.email,
      req.body.password
    );

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      data: result,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "INVALID_CREDENTIALS"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "An unexpected error occurred.",
    });
  }
}

export async function meController(
  req: AuthenticatedRequest,
  res: Response
) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Authentication required.",
    });
  }

  const user = await prisma.user.findUnique({
    where: {
      id: req.user.userId,
    },
    include: {
      department: true,
      citizenProfile: {
        include: {
          kebele: true,
        },
      },
    },
  });

  if (!user || !user.isActive) {
    return res.status(401).json({
      success: false,
      message: "User account is unavailable.",
    });
  }

  return res.status(200).json({
    success: true,
    data: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      role: user.role,
      department: user.department
        ? {
            id: user.department.id,
            name: user.department.name,
          }
        : null,
      citizenProfile: user.citizenProfile
        ? {
            id: user.citizenProfile.id,
            nationalId: user.citizenProfile.nationalId,
            address: user.citizenProfile.address,
            kebele: user.citizenProfile.kebele
              ? {
                  id: user.citizenProfile.kebele.id,
                  name: user.citizenProfile.kebele.name,
                  code: user.citizenProfile.kebele.code,
                }
              : null,
          }
        : null,
    },
  });
}