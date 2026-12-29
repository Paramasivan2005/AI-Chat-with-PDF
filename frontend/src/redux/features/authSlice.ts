
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  status: "idle",
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    // Start authentication request
    setAuthLoading(state) {
      state.status = "loading";
      state.error = null;
    },

    // Store authenticated user
    setUser(state, action: PayloadAction<User>) {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.status = "succeeded";
      state.error = null;
    },

    // Handle authentication error
    setAuthError(state, action: PayloadAction<string>) {
      state.status = "failed";
      state.error = action.payload;
    },

    // Logout user
    logout(state) {
      state.user = null;
      state.isAuthenticated = false;
      state.status = "idle";
      state.error = null;
    },

    // Reset authentication status
    resetAuthStatus(state) {
      state.status = "idle";
      state.error = null;
    },
  },
});

export const {
  setAuthLoading,
  setUser,
  setAuthError,
  logout,
  resetAuthStatus,
} = authSlice.actions;

export default authSlice.reducer;
