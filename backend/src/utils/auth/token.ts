import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../../config/env";
import { UserRole } from "@prisma/client";

export interface AccessTokenPayload {
  userId: string;
  role: UserRole;
}

const accessTokenOptions: SignOptions = {
  expiresIn: env.JWT_ACCESS_EXPIRES_IN,
};

const refreshTokenOptions: SignOptions = {
  expiresIn: env.JWT_REFRESH_EXPIRES_IN,
};

export function createAccessToken(
  payload: AccessTokenPayload
): string {
  return jwt.sign(
    payload,
    env.JWT_ACCESS_SECRET,
    accessTokenOptions
  );
}

export function createRefreshToken(
  payload: AccessTokenPayload
): string {
  return jwt.sign(
    payload,
    env.JWT_REFRESH_SECRET,
    refreshTokenOptions
  );
}

export function verifyAccessToken(
  token: string
): AccessTokenPayload {
  return jwt.verify(
    token,
    env.JWT_ACCESS_SECRET
  ) as AccessTokenPayload;
}

export function verifyRefreshToken(
  token: string
): AccessTokenPayload {
  return jwt.verify(
    token,
    env.JWT_REFRESH_SECRET
  ) as AccessTokenPayload;
}