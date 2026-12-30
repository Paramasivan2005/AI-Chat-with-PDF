import type { Request, Response } from "express";

import {
  createDocument,
  saveDocumentChunks,
} from "../services/documentService.js";
import { extractPDFText } from "../services/pdfService.js";
import { uploadPDFToStorage } from "../services/storageService.js";
import { splitTextIntoChunks } from "../services/chunkService.js";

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

    // split extracted text into chunk
    const chunks = splitTextIntoChunks(extractedText, {
      chunkSize: 600,
      overlap: 100,
    });

    // save chunk to db
    await saveDocumentChunks(document.id, chunks);

    return res.status(201).json({
      success: true,
      message: "PDF uploaded, extracted and chunked successfully",
      document,
      totalChunks: chunks.length,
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
