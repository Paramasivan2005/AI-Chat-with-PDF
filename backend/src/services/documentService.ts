import { prisma } from "../lib/prisma.js";

interface CreateDocumentInput {
  originalName: string;
  storedName: string;
  fileSize: number;
  storagePath: string;
  userId: string;
}

export const createDocument = async (data: CreateDocumentInput) => {
  const document = await prisma.document.create({
    data: {
      originalName: data.originalName,
      storedName: data.storedName,
      fileSize: data.fileSize,
      storagePath: data.storagePath,
      userId: data.userId,
      status: "PROCESSING",
    },
  });

  return document;
};

export const saveDocumentChunks = async (
  documentId: string,
  chunks: string[],
) => {
  const result = await prisma.documentChunk.createMany({
    data: chunks.map((content, index) => ({
      documentId,
      content,
      chunkIndex: index,
    })),
  });

  return result;
};
