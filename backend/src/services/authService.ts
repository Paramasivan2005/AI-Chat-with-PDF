import bcrypt from "bcrypt";
import { prisma } from "../lib/prisma.js";
import type { SignupInput, LoginInput } from "../validators/auth.validator.js";
import { createHash } from "node:crypto";

//  signup user
export const signupUser = async (data: SignupInput) => {
  const existingUser = await prisma.user.findUnique({
    where: {
      email: data.email,
    },
  });

  if (existingUser) {
    throw new Error("Email is already registered");
  }

  const passwordHash = await bcrypt.hash(data.password, 12);

  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      passwordHash,
    },
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
    },
  });

  return user;
};

// login user
export const loginUser = async (data: LoginInput) => {
  const user = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (!user) {
    throw new Error("Invalid email or password");
  }

  const validPassword = await bcrypt.compare(data.password, user.passwordHash);

  if (!validPassword) {
    throw new Error("Invalid email or password");
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
  };
};

// save refreshToken
export const saveRefreshToken = async (
  userId: string,
  refreshToken: string,
) => {
  const tokenHash = createHash("sha256").update(refreshToken).digest("hex");

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await prisma.refreshToken.create({
    data: {
      userId,
      tokenHash,
      expiresAt,
    },
  });
};

// rotate refrehToken
export const rotateRefreshToken = async (
  oldRefreshToken: string,
  newRefreshToken: string,
): Promise<{ userId: string }> => {
  const oldTokenHash = createHash("sha256")
    .update(oldRefreshToken)
    .digest("hex");

  const newTokenHash = createHash("sha256")
    .update(newRefreshToken)
    .digest("hex");

  const existingToken = await prisma.refreshToken.findUnique({
    where: { tokenHash: oldTokenHash },
  });

  if (
    !existingToken ||
    existingToken.revokedAt ||
    existingToken.expiresAt <= new Date()
  ) {
    throw new Error("invalid or expired refresh token");
  }

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  return prisma.$transaction(async (tx) => {
    const result = await tx.refreshToken.updateMany({
      where: {
        id: existingToken.id,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
      data: {
        revokedAt: new Date(),
      },
    });

    if (result.count !== 1) {
      throw new Error("Invalid or expired refresh token");
    }

    await tx.refreshToken.create({
      data: {
        userId: existingToken.userId,
        tokenHash: newTokenHash,
        expiresAt,
      },
    });

    return {
      userId: existingToken.userId,
    };
  });
};

// revoke refresh token
export const revokeRefreshToken = async (refreshToken: string) => {
  const tokenHash = createHash("sha256").update(refreshToken).digest("hex");

  await prisma.refreshToken.updateMany({
    where: {
      tokenHash,
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });
};

// Get current authenticated user
export const getCurrentUser = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  return user;
};
