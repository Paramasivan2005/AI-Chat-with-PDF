import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type AuthMode = "login" | "signup" | "forget";

interface UIState {
  isAuthOpen: boolean;
  authMode: AuthMode;
}

const initialState: UIState = {
  isAuthOpen: false,
  authMode: "login",
};

const uiSlice = createSlice({
  name: "ui",
  initialState,

  reducers: {
    openAuthModal(state) {
      state.isAuthOpen = true;
    },

    closeAuthModal(state) {
      state.isAuthOpen = false;
      state.authMode = "login";
    },

    setAuthMode(state, action: PayloadAction<AuthMode>) {
      state.authMode = action.payload;
    },
  },
});

export const { openAuthModal, closeAuthModal, setAuthMode } = uiSlice.actions;

export default uiSlice.reducer;
