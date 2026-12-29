import api from "../lib/axios";

export interface SignupData {
  name: string;
  email: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  accessToken: string;
  user: AuthUser;
}

// signup api response
export const signupUser = async (data: SignupData) => {
  const response = await api.post("/auth/signup", data);
  return response.data;
};

// login api response
export const loginUser = async (data: LoginData) => {
  const response = await api.post("/auth/login", data);
  return response.data;
};

// Refresh access token
export const refreshAccessToken = async (): Promise<string> => {
  const response = await api.post("/auth/refresh");

  return response.data.accessToken;
};

// Get current logged-in user
export const getCurrentUser = async (): Promise<AuthUser> => {
  const response = await api.get("/auth/me");

  return response.data.user;
};

export const logoutUser = async () => {
  const response = await api.post("/auth/logout");
  return response.data;
};
