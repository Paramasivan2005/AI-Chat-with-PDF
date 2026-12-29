import jwt, { type SignOptions } from "jsonwebtoken";

const accessToken = process.env.JWT_ACCESS_SECRET;
const refreshToken = process.env.JWT_REFRESH_SECRET;

if (!accessToken || !refreshToken) {
  throw new Error("JWT secrets are missing in ENV");
}

const accessExpiresIn = (process.env.JWT_ACCESS_EXPIRES_IN ||
  "15m") as SignOptions["expiresIn"];
const refreshExpiresIn = (process.env.JWT_REFRESH_EXPIRES_IN ||
  "7d") as SignOptions["expiresIn"];

export const generateAccessToken = (userId: string): string => {
  return jwt.sign({ userId }, accessToken!, {
    expiresIn: accessExpiresIn,
  });
};

export const generateRefreshToken = (userId: string): string => {
  return jwt.sign({ userId }, refreshToken!, {
    expiresIn: refreshExpiresIn,
  });
};

export function verifyAccessToken(token: string): jwt.JwtPayload | string {
  return jwt.verify(token, accessToken!);
}

export function verifyRefreshToken(token: string): jwt.JwtPayload | string {
  return jwt.verify(token, refreshToken!);
}
