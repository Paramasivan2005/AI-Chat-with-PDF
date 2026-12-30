import { splitTextIntoChunks } from "../services/chunkService.js";

const sampleText = "A".repeat(1500);

const chunks = splitTextIntoChunks(sampleText, {
  chunkSize: 600,
  overlap: 100,
});

console.log("Total chunks:", chunks.length);

chunks.forEach((chunk, index) => {
  console.log(`Chunk ${index + 1} length:`, chunk.length);
});

console.log(
  "First chunk and second chunk overlap:",
  chunks[0].slice(-100) === chunks[1].slice(0, 100),
);
