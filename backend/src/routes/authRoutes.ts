import { Router } from "express";
import {
  loginController,
  signupController,
  refreshTokenController,
  logoutController,
} from "../controllers/authController.js";

const router = Router();

router.post("/signup", signupController);
router.post("/login", loginController);
router.post("/refresh", refreshTokenController);
router.post("/logout", logoutController);

export default router;
