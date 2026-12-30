import type { Request, Response } from "express";

import { createDocument } from "../services/documentService.js";
import { logger } from "../lib/logger.js";
import {extractPDFText} from "../services/pdfService.js"

export const uploadDocumentController = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "PDF file is required",
      });
    }

    const userId = res.locals.userId as string;

    // extract pdf text
    const extractedText = await extractPDFText(req.file.path)

    const document = await createDocument({
      originalName: req.file.originalname,
      storedName: req.file.filename,
      fileSize: req.file.size,
      storagePath: req.file.path,
      userId,
    });

    return res.status(201).json({
      success: true,
      message: "PDF uploaded and text extracted successfully",
      document,
      extractedText,
    });
  } catch (error) {
    logger.error({ err: error }, "PDF upload failed");

    return res.status(500).json({
      success: false,
      message: "Failed to upload and extract PDF",
    });
  }
};
