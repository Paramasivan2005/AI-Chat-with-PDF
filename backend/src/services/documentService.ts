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
