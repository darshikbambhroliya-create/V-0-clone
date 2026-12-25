import "dotenv/config";
import { Template, defaultBuildLogger } from "e2b";
import { env } from "@/env";
import { template as nextJSTemplate } from "./template";

async function main() {
  const result = await Template.build(nextJSTemplate, "co-build", {
    cpuCount: 4,
    memoryMB: 4096,
    apiKey: env.E2B_API_KEY,
    onBuildLogs: defaultBuildLogger(),
  });
  console.log("Template built successfully:", result);
}

main().catch((error) => {
  console.error("Failed to build template:", error);
  process.exit(1);
});
