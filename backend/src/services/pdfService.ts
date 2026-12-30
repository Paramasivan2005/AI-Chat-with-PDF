import { PDFParse } from "pdf-parse";

export const extractPDFText = async (fileBuffer: Buffer) => {
  const parser = new PDFParse({
    data: new Uint8Array(fileBuffer),
  });

  try {
    const result = await parser.getText();

    return result.text;
  } finally {
    await parser.destroy();
  }
};
