import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@xenova/transformers", "onnxruntime-node", "sharp"],
  outputFileTracingIncludes: {
    "/workspace/**/*": ["./node_modules/onnxruntime-node/bin/napi-v3/linux/x64/**/*"],
    "/api/inngest": ["./node_modules/onnxruntime-node/bin/napi-v3/linux/x64/**/*"],
  },
};

export default nextConfig;
