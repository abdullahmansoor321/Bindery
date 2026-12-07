import { env, pipeline } from "@xenova/transformers";

if (process.env.VERCEL) {
  env.cacheDir = "/tmp/bindery-model-cache";
  env.allowLocalModels = false;
}

let extractor: ReturnType<typeof createExtractor> | undefined;

function createExtractor() {
  return pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2");
}

export async function generateEmbedding(text: string): Promise<number[]> {
  extractor ??= createExtractor();
  const model = await extractor.catch((error: unknown) => {
    extractor = undefined;
    throw error;
  });
  const output = await model(text, { pooling: "mean", normalize: true });
  const vector = Array.from(output.data, Number);
  if (vector.length !== 384 || !vector.every(Number.isFinite)) {
    throw new Error("Embedding model returned an invalid vector");
  }
  return vector;
}
