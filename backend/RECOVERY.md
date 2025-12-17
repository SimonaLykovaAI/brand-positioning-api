# Project recovery guide

## Requirements
- Node.js 18+
- npm

## Setup
1. Clone or copy project folder
2. Run:
   npm install
3. Create .env file from .env.example
4. Start server:
   npm start

## Default
- Server runs on http://localhost:3000
- If port is busy, change PORT in .env

## RAG ingest (Pinecone)
- Ensure a Pinecone index exists; set `PINECONE_INDEX` in `.env`.
- Index dimension must be **3072** when using `text-embedding-3-large`.
- Run ingest locally:
   ```bash
   node backend/rag/runIngest.js
   ```