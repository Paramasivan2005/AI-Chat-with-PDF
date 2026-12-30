import type { Request, Response } from "express";

import { createDocument } from "../services/documentService.js";
import { extractPDFText } from "../services/pdfService.js";
import { uploadPDFToStorage } from "../services/storageService.js";

import { logger } from "../lib/logger.js";

export const uploadDocumentController = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "PDF file is required",
      });
    }

    const userId = res.locals.userId as string;

    // Upload PDF to Supabase Storage
    const uploadedFile = await uploadPDFToStorage(req.file, userId);

    // Extract PDF text from memory
    const extractedText = await extractPDFText(req.file.buffer);

    // Create document record
    const document = await createDocument({
      originalName: req.file.originalname,
      storedName: uploadedFile.storedName,
      fileSize: req.file.size,
      storagePath: uploadedFile.storagePath,
      userId,
    });

    return res.status(201).json({
      success: true,
      message: "PDF uploaded to cloud and text extracted successfully",
      document,
      extractedText,
    });
  } catch (error) {
    logger.error({ err: error }, "PDF upload failed");

    return res.status(500).json({
      success: false,
      message: "Failed to upload PDF",
    });
  }
};
