import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";

import { store } from "./redux/store.ts";
import { Provider } from "react-redux";
import { initializeAuth } from "./redux/features/authSlice";

import "./lib/axiosInterceptors.ts";

// Initialize authentication
store.dispatch(initializeAuth());

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
);
