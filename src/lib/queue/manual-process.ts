import { processQueue } from "./processor";
import { prisma } from "../db";

async function main() {
  console.log("Starting queue processing...");
  try {
    const res = await processQueue();
    console.log("Queue processing finished:", res);
  } catch (error) {
    console.error("Queue processing failed with error:", error);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch(console.error);
