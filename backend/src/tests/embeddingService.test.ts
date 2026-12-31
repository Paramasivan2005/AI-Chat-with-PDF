import { generateEmbedding } from "../services/embeddingService.js";

const testEmbedding = async () => {
  try {
    const sampleText =
      "React and Node.js are used to build full-stack applications.";

    const embedding = await generateEmbedding(sampleText);

    console.log("Embedding generated successfully!");
    console.log("Embedding dimensions:", embedding.length);
    console.log("First 5 values:", embedding.slice(0, 5));
  } catch (error) {
    console.error("Embedding generation failed:", error);
  }
};

testEmbedding();
