import type { Request, Response } from "express";

import {
  createDocument,
  saveDocumentChunks,
  saveChunkEmbedding,
  updateDocumentStatus,
} from "../services/documentService.js";

import { extractPDFText } from "../services/pdfService.js";
import { uploadPDFToStorage } from "../services/storageService.js";
import { splitTextIntoChunks } from "../services/chunkService.js";
import { generateEmbedding } from "../services/embeddingService.js";

import { logger } from "../lib/logger.js";

export const uploadDocumentController = async (req: Request, res: Response) => {
  let documentId: string | undefined;

  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "PDF file is required",
      });
    }

    const userId = res.locals.userId as string;

    // 1. Upload PDF to Supabase Storage
    const uploadedFile = await uploadPDFToStorage(req.file, userId);

    // 2. Extract PDF text
    const extractedText = await extractPDFText(req.file.buffer);

    if (!extractedText.trim()) {
      throw new Error("No readable text found in PDF");
    }

    // 3. Create document record
    const document = await createDocument({
      originalName: req.file.originalname,
      storedName: uploadedFile.storedName,
      fileSize: req.file.size,
      storagePath: uploadedFile.storagePath,
      userId,
    });

    documentId = document.id;

    // 4. Split text into chunks
    const chunks = splitTextIntoChunks(extractedText, {
      chunkSize: 600,
      overlap: 100,
    });

    if (chunks.length === 0) {
      throw new Error("Failed to generate PDF text chunks");
    }

    // 5. Save chunks in PostgreSQL
    const savedChunks = await saveDocumentChunks(document.id, chunks);

    // 6. Generate and save embeddings
    for (const chunk of savedChunks) {
      const embedding = await generateEmbedding(chunk.content);

      await saveChunkEmbedding(chunk.id, embedding);
    }

    // 7. Mark document as completed
    await updateDocumentStatus(document.id, "COMPLETED");

    return res.status(201).json({
      success: true,
      message: "PDF processed and embeddings stored successfully",
      documentId: document.id,
      originalName: document.originalName,
      totalChunks: savedChunks.length,
      embeddingDimensions: 768,
      status: "COMPLETED",
      extractedText,
    });
  } catch (error) {
    logger.error({ err: error }, "PDF processing failed");

    // Mark document as failed if it was already created
    if (documentId) {
      try {
        await updateDocumentStatus(
          documentId,
          "FAILED",
          error instanceof Error ? error.message : "Unknown processing error",
        );
      } catch (statusError) {
        logger.error(
          { err: statusError, documentId },
          "Failed to update document status",
        );
      }
    }

    return res.status(500).json({
      success: false,
      message: "Failed to process PDF",
    });
  }
};
