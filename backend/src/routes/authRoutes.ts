import { Router } from "express";
import {
  loginController,
  signupController,
  refreshTokenController,
  logoutController,
  getMeController
} from "../controllers/authController.js";
import {authMiddleware} from "../middlewares/authMiddleware.js"

const router = Router();

router.post("/signup", signupController);
router.post("/login", loginController);
router.post("/refresh", refreshTokenController);
router.post("/logout", logoutController);
router.get("/me", authMiddleware, getMeController);

export default router;
