
import { prisma } from "../lib/prisma.js";

interface CreateDocumentInput {
  originalName: string;
  storedName: string;
  fileSize: number;
  storagePath: string;
  userId: string;
}

export const createDocument = async (data: CreateDocumentInput) => {
  return await prisma.document.create({
    data: {
      originalName: data.originalName,
      storedName: data.storedName,
      fileSize: data.fileSize,
      storagePath: data.storagePath,
      userId: data.userId,
      status: "PROCESSING",
    },
  });
};

export const saveDocumentChunks = async (
  documentId: string,
  chunks: string[],
) => {
  return await prisma.documentChunk.createManyAndReturn({
    data: chunks.map((content, index) => ({
      documentId,
      content,
      chunkIndex: index,
    })),
    select: {
      id: true,
      content: true,
      chunkIndex: true,
    },
  });
};

export const saveChunkEmbedding = async (
  chunkId: string,
  embedding: number[],
) => {
  if (embedding.length !== 768) {
    throw new Error("Embedding must contain exactly 768 dimensions");
  }

  const vector = JSON.stringify(embedding);

  await prisma.$executeRaw`
    UPDATE "DocumentChunk"
    SET "embedding" = ${vector}::vector
    WHERE "id" = ${chunkId}
  `;
};

export const updateDocumentStatus = async (
  documentId: string,
  status: "COMPLETED" | "FAILED",
  errorMessage: string | null = null,
) => {
  return await prisma.document.update({
    where: {
      id: documentId,
    },
    data: {
      status,
      errorMessage,
    },
  });
};
