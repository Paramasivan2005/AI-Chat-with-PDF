import { PDFParse } from "pdf-parse";

export const extractPDFText = async (filePath: string) => {
  const parser = new PDFParse({
    url: filePath,
  });

  try {
    const result = await parser.getText();
    return result.text;
  } catch (error) {
    await parser.destroy();
  }
};
