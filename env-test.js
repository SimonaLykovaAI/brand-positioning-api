import dotenv from "dotenv";

dotenv.config();

console.log("PINECONE:", process.env.PINECONE_API_KEY ? "OK" : "MISSING");
console.log("OPENAI:", process.env.OPENAI_API_KEY ? "OK" : "MISSING");