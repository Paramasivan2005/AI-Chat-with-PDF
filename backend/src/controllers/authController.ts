import type { Request, Response } from "express";
import { logger } from "../lib/logger.js";
import { signupSchema, loginSchema } from "../validators/auth.validator.js";
import {
  signupUser,
  loginUser,
  saveRefreshToken,
  rotateRefreshToken,
  revokeRefreshToken,
  getCurrentUser
} from "../services/authService.js";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../config/jwt.js";

export const signupController = async (req: Request, res: Response) => {
  try {
    const validation = signupSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const user = await signupUser(validation.data);

    logger.info({ userId: user.id }, "User Registered Successfully");

    return res.status(200).json({
      success: true,
      message: "Account created successfully",
      user,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "Email already registered"
    ) {
      return res.status(409).json({
        success: false,
        message: error.message,
      });
    }

    logger.error({ err: error }, "Signup failed");

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const loginController = async (req: Request, res: Response) => {
  try {
    const validation = loginSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "validation failed",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const user = await loginUser(validation.data);

    const accessToken = generateAccessToken(user.id);
    const refreshToken = generateRefreshToken(user.id);

    await saveRefreshToken(user.id, refreshToken);

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/api/auth",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: "Login successfull",
      accessToken,
      user,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "Invalid email or password"
    ) {
      return res.status(401).json({
        success: false,
        message: error.message,
      });
    }

    logger.error({ err: error }, "Login Failed");

    return res.status(500).json({
      success: false,
      message: "internal server error",
    });
  }
};

// refreshtoken controller
export const refreshTokenController = async (req: Request, res: Response) => {
  try {
    const oldRefreshToken = req.cookies?.refreshToken;

    if (!oldRefreshToken) {
      return res.status(401).json({
        success: false,
        message: "Refresh token is missing",
      });
    }

    const decoded = verifyRefreshToken(oldRefreshToken);

    if (typeof decoded === "string" || typeof decoded.userId !== "string") {
      return res.status(401).json({
        success: false,
        message: "Invalid refresh token",
      });
    }

    const newRefreshToken = generateRefreshToken(decoded.userId);

    const result = await rotateRefreshToken(oldRefreshToken, newRefreshToken);

    const accessToken = generateAccessToken(result.userId);

    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/api/auth",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: "Token refreshed successfully",
      accessToken,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message === "invalid or expired refresh token" ||
        error.name === "JsonWebTokenError" ||
        error.name === "TokenExpiredError")
    ) {
      res.clearCookie("refreshToken", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/api/auth",
      });

      return res.status(401).json({
        success: false,
        message: "Invalid or expired refresh token",
      });
    }

    logger.error({ err: error }, "Token refresh failed");

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// logout controller
export const logoutController = async (req: Request, res: Response) => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    if (refreshToken) {
      await revokeRefreshToken(refreshToken);
    }

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/api/auth",
    });

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    logger.error({ err: error }, "Logout failed");

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Get current logged-in user
export const getMeController = async (req: Request, res: Response) => {
  try {
    const userId = res.locals.userId as string;

    const user = await getCurrentUser(userId);

    return res.status(200).json({
      success: true,
      message: "User fetched successfully",
      user,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "User not found") {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    logger.error({ err: error }, "Get current user failed");

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
