import { randomUUID } from "node:crypto";

import { supabase } from "../lib/supabase.js";

const BUCKET_NAME = "pdf-documents";

export const uploadPDFToStorage = async (
  file: Express.Multer.File,
  userId: string,
) => {
  const filePath = `${userId}/${randomUUID()}.pdf`;

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, file.buffer, {
      contentType: "application/pdf",
      upsert: false,
    });

  if (error) {
    throw new Error(`Supabase PDF upload failed: ${error.message}`);
  }

  return {
    storagePath: data.path,
    storedName: filePath.split("/").pop()!,
  };
};
