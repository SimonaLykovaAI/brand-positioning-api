import path from "path";
import dotenv from "dotenv";
import OpenAI from "openai";
import { Pinecone } from "@pinecone-database/pinecone";
import { fileURLToPath } from "url";
import { loadMarkdownFiles } from "../rag/ingest.js";
import { chunkText } from "../rag/chunker.js";

dotenv.config();

// --- Robust project root (works even if you run from different cwd)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// backend/scripts -> (..) backend -> (..) PROJECT ROOT
const PROJECT_ROOT = path.resolve(__dirname, "..", "..");

const INDEX_NAME = "brand-positioning-rag";
const KNOWLEDGE_DIR = path.join(PROJECT_ROOT, "knowledge");

// --- ENV checks
if (!process.env.OPENAI_API_KEY) {
  throw new Error("Missing OPENAI_API_KEY in .env");
}
if (!process.env.PINECONE_API_KEY) {
  throw new Error("Missing PINECONE_API_KEY in .env");
}

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });

async function embedText(text) {
  const embedding = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: text,
    dimensions: 1024, // IMPORTANT: must match Pinecone index dimension (your index is 1024)
  });

  return embedding.data[0].embedding;
}

async function ingest() {
  console.log("🔹 Loading RAG documents...");
  const docs = loadMarkdownFiles(KNOWLEDGE_DIR);
  console.log(`📄 Found ${docs.length} markdown files in: ${KNOWLEDGE_DIR}`);

  const index = pinecone.index(INDEX_NAME);

  const BATCH_SIZE = 5;
  let batch = [];

  for (const doc of docs) {
    console.log(`➡️ Embedding: ${doc.id}`);
    const chunks = chunkText(doc.text);

    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      const vector = await embedText(chunk);

      batch.push({
        id: `${doc.id}::${i}`,
        values: vector,
        metadata: {
          source: doc.source,
          category: doc.category,
          text: chunk,
        },
      });

      if (batch.length >= BATCH_SIZE) {
        console.log(`⬆️ Upserting batch (${batch.length})...`);
        await index.upsert(batch);
        batch = [];
      }
    }
  }

  if (batch.length > 0) {
    console.log(`⬆️ Upserting final batch (${batch.length})...`);
    await index.upsert(batch);
  }

  console.log("✅ RAG ingestion completed successfully.");
}

ingest().catch((err) => {
  console.error("❌ Ingestion failed:", err?.message || err);
  process.exit(1);
});