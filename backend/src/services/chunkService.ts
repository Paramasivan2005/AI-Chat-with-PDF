interface chunkOptions {
  chunkSize?: number;
  overlap?: number;
}

export const splitTextIntoChunks = (
  text: string,
  options: chunkOptions,
): string[] => {
  const chunkSize = options.chunkSize ?? 600;
  const overlap = options.overlap ?? 100;

  if (!text.trim()) {
    return [];
  }

  if (overlap >= chunkSize) {
    throw new Error("Overlap must be smaller than chunk size");
  }

  const chunks: string[] = [];

  let start = 0;

  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);

    const chunk = text.slice(start, end).trim();

    if (chunk) {
      chunks.push(chunk);
    }

    if (end === text.length) {
      break;
    }

    start = end - overlap;
  }

  return chunks;
};
