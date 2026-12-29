import { configureStore } from "@reduxjs/toolkit";
import chatReducer from "./features/chatSlice"
import uiReducer from "./features/uiSlice"
import authReducer from "./features/authSlice"

export const store = configureStore({
  reducer: {
    chat : chatReducer,
    ui: uiReducer,
    auth: authReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;