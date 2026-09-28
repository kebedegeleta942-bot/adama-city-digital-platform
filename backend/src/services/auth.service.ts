import { prisma } from "../config/prisma";
import { comparePassword, hashPassword } from "../utils/auth/password";
import {
  createAccessToken,
  createRefreshToken,
} from "../utils/auth/token";
import { RegisterInput } from "../validators/auth.validator";
import { UserRole } from "@prisma/client";
export async function registerCitizen(input: RegisterInput) {
  const existingUser = await prisma.user.findUnique({
    where: {
      email: input.email,
    },
  });

  if (existingUser) {
    throw new Error("EMAIL_ALREADY_EXISTS");
  }

  if (input.kebeleId) {
    const kebele = await prisma.kebele.findUnique({
      where: {
        id: input.kebeleId,
      },
    });

    if (!kebele || !kebele.isActive) {
      throw new Error("INVALID_KEBELE");
    }
  }

  const passwordHash = await hashPassword(input.password);

  const result = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email: input.email,
        passwordHash,
        firstName: input.firstName,
        lastName: input.lastName,
        role: UserRole.CITIZEN,
        isActive: true,

        ...(input.phone !== undefined && {
          phone: input.phone,
        }),
      },
    });

    const citizenProfile = await tx.citizenProfile.create({
      data: {
        userId: user.id,

        ...(input.nationalId !== undefined && {
          nationalId: input.nationalId,
        }),

        ...(input.address !== undefined && {
          address: input.address,
        }),

        ...(input.kebeleId !== undefined && {
          kebeleId: input.kebeleId,
        }),
      },
    });

    return {
      user,
      citizenProfile,
    };
  });

  return {
    id: result.user.id,
    email: result.user.email,
    firstName: result.user.firstName,
    lastName: result.user.lastName,
    phone: result.user.phone,
    role: result.user.role,
    citizenProfile: {
      id: result.citizenProfile.id,
      nationalId: result.citizenProfile.nationalId,
      address: result.citizenProfile.address,
      kebeleId: result.citizenProfile.kebeleId,
    },
  };
}
export async function login(
  email: string,
  password: string
) {
  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      department: true,
      citizenProfile: true,
    },
  });

  if (!user || !user.isActive) {
    throw new Error("INVALID_CREDENTIALS");
  }

  const passwordValid = await comparePassword(
    password,
    user.passwordHash
  );

  if (!passwordValid) {
    throw new Error("INVALID_CREDENTIALS");
  }

  const tokenPayload = {
    userId: user.id,
    role: user.role,
  };

  const accessToken = createAccessToken(tokenPayload);
  const refreshToken = createRefreshToken(tokenPayload);

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      department: user.department
        ? {
            id: user.department.id,
            name: user.department.name,
          }
        : null,
    },
  };
}