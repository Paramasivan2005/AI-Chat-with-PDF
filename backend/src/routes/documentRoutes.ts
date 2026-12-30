import { Router } from "express";

import { authMiddleware } from "../middlewares/authMiddleware.js";
import { uploadPDF } from "../middlewares/uploadMiddleware.js";
import { uploadDocumentController } from "../controllers/documentController.js";

const router = Router();

router.post("/upload", authMiddleware, uploadPDF, uploadDocumentController);

export default router;
