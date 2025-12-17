// backend/rag/runIngest.js
// Executable RAG ingest runner: loads knowledge, chunks, embeds, and upserts to Pinecone

import 'dotenv/config';
import path from 'path';
import { fileURLToPath } from 'url';
import { loadMarkdownFiles } from './ingest.js';
import { chunkText } from './chunker.js';
import OpenAI from 'openai';
import { Pinecone } from '@pinecone-database/pinecone';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  try {
    const openaiApiKey = process.env.OPENAI_API_KEY;
    const embeddingsModel = process.env.OPENAI_EMBEDDINGS_MODEL || 'text-embedding-3-large';
    const pineconeApiKey = process.env.PINECONE_API_KEY;
    const pineconeIndexName = process.env.PINECONE_INDEX;

    if (!openaiApiKey) throw new Error('Missing OPENAI_API_KEY in environment');
    if (!pineconeApiKey) throw new Error('Missing PINECONE_API_KEY in environment');
    if (!pineconeIndexName) {
      throw new Error('Missing PINECONE_INDEX in environment. Create a Pinecone index and set PINECONE_INDEX in .env');
    }

    const openai = new OpenAI({ apiKey: openaiApiKey });
    const pinecone = new Pinecone({ apiKey: pineconeApiKey });
    const index = pinecone.Index(pineconeIndexName);

    const knowledgeRoot = path.resolve(__dirname, '../../knowledge');

    console.log('Loading knowledge files...');
    const docs = loadMarkdownFiles(knowledgeRoot);
    if (!docs || docs.length === 0) {
      throw new Error(`No markdown files found in knowledge directory: ${knowledgeRoot}`);
    }

    console.log(`Loaded ${docs.length} files`);
    console.log('Chunking documents...');
    const allChunks = [];

    for (const doc of docs) {
      const chunks = chunkText(doc.text, 1200, 150);
      chunks.forEach((text, i) => {
        allChunks.push({
          id: `${doc.id}::${i}`,
          text,
          source: doc.source,
          category: doc.category,
        });
      });
    }

    if (allChunks.length === 0) {
      throw new Error('Chunking produced no content. Check chunker configuration.');
    }

    console.log(`Prepared ${allChunks.length} chunks`);
    console.log('Generating embeddings...');

    // Batch embeddings to avoid large payloads
    const batchSize = 100; // safe default for embeddings API
    const vectors = [];

    for (let i = 0; i < allChunks.length; i += batchSize) {
      const batch = allChunks.slice(i, i + batchSize);
      const input = batch.map((c) => c.text);

      const embRes = await openai.embeddings.create({
        model: embeddingsModel,
        input,
      });

      const embeddings = embRes.data.map((d) => d.embedding);

      for (let j = 0; j < batch.length; j++) {
        const c = batch[j];
        const values = embeddings[j];
        vectors.push({
          id: c.id,
          values,
          metadata: {
            source: c.source,
            category: c.category,
            text: c.text,
          },
        });
      }

      console.log(`Embedded ${Math.min(i + batchSize, allChunks.length)} / ${allChunks.length}`);
    }

    console.log('Upserting to Pinecone...');
    // Pinecone upsert in batches
    const upsertBatchSize = 100;
    for (let i = 0; i < vectors.length; i += upsertBatchSize) {
      const toUpsert = vectors.slice(i, i + upsertBatchSize);
      await index.upsert(toUpsert);
      console.log(`Upserted ${Math.min(i + upsertBatchSize, vectors.length)} / ${vectors.length}`);
    }

    console.log('RAG ingest completed successfully');
  } catch (err) {
    console.error('❌ RAG ingest failed:', err?.message || err);
    if (err?.stack) console.error(err.stack);
    process.exit(1);
  }
}

main();
