import type { Request } from "express";

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
}

export interface AuthRequest extends Request {
  user?: AuthenticatedUser;
}

export interface TokenPayload {
  userId: string;
}
