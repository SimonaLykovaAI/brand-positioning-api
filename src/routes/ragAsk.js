// src/routes/ragAsk.js
import express from "express";
import OpenAI from "openai";
import { Pinecone } from "@pinecone-database/pinecone";

const router = express.Router();

// Initialize clients
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
const INDEX_NAME = "brand-positioning-rag";

/**
 * POST /api/rag/expert
 * RAG-based expert commentary using Pinecone vector search + OpenAI
 * Accepts: { question, brief, positioning }
 * Responds: { expertCommentary }
 */
router.post("/rag/expert", async (req, res) => {
  try {
    const { question, brief, positioning } = req.body || {};

    // Helper function to safely normalize values to text
    const normalizeToText = (value) => {
      if (value === null || value === undefined) return "";
      if (typeof value === "string") return value.trim();
      if (typeof value === "object") return JSON.stringify(value, null, 2);
      return String(value);
    };

    // Create safe string versions
    const safeBrief = normalizeToText(brief);
    const safePositioning = normalizeToText(positioning);

    if (!question || question.trim() === "") {
      return res.status(400).json({
        error: "Missing required field: question",
      });
    }

    // Step 1: Create embeddings for the question using OpenAI
    const embeddingResponse = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: question,
      dimensions: 1024,
    });
    const questionEmbedding = embeddingResponse.data[0].embedding;

    // Step 2: Retrieve relevant documents via Pinecone vector search
    const index = pinecone.index(INDEX_NAME);
    const queryResponse = await index.query({
      vector: questionEmbedding,
      topK: 5,
      includeMetadata: true,
    });

    const matchesCount = queryResponse.matches.length;
    console.log(`[RAG] Pinecone vector search retrieved ${matchesCount} matches for expert query`);

    // Step 3: Extract context from Pinecone matches
    const contextChunks = queryResponse.matches
      .filter((match) => match.metadata?.text)
      .map((match) => match.metadata.text);

    const retrievedContext = contextChunks.join("\n\n---\n\n");
    console.log(`[RAG] Using ${contextChunks.length} context chunks from Pinecone for expert commentary`);

    // Step 4: Build system prompt with retrieved context
    let systemPrompt = `You are an expert brand positioning consultant. Use the following knowledge base to provide expert commentary on the user's question accurately and professionally.\n\nKnowledge Base:\n${retrievedContext}`;

    if (safeBrief && safeBrief.toLowerCase() !== "nenurodyta" && safeBrief.toLowerCase() !== "null") {
      systemPrompt += `\n\nUser's Business Context:\n${safeBrief}`;
    }

    if (safePositioning && safePositioning.toLowerCase() !== "nenurodyta" && safePositioning.toLowerCase() !== "null") {
      systemPrompt += `\n\nUser's Positioning:\n${safePositioning}`;
    }

    systemPrompt += `\n\nProvide clear, actionable expert commentary based on the knowledge base and context above.`;

    // Step 5: Generate expert commentary using OpenAI chat completion
    const completion = await openai.chat.completions.create({
      model: process.env.MODEL_NAME || "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: question },
      ],
      temperature: 0.7,
      max_tokens: 800,
    });

    const expertCommentary = completion.choices[0]?.message?.content || "No commentary generated.";

    return res.json({ expertCommentary });
  } catch (error) {
    console.error("[RAG] Error in expert commentary endpoint:", error);

    const details = error?.message || "Unknown error";

    return res.status(500).json({
      error: "Failed to generate expert commentary",
      details,
    });
  }
});

export default router;
