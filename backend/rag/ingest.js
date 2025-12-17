// backend/rag/ingest.js
import fs from "fs";
import path from "path";

export function loadMarkdownFiles(rootDir) {
  if (!fs.existsSync(rootDir)) {
    throw new Error(`Knowledge directory not found: ${rootDir}`);
  }

  const files = walkMarkdown(rootDir);
  return files.map((fullPath) => {
    const relativePath = path.relative(rootDir, fullPath);
    const category = inferCategory(relativePath);
    const source = path.basename(fullPath);
    const text = fs.readFileSync(fullPath, "utf-8");
    return {
      id: relativePath.replace(/\\/g, "/"),
      text,
      category,
      source,
    };
  });
}

function walkMarkdown(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkMarkdown(fullPath));
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith(".md")) {
      files.push(fullPath);
    }
  }
  return files;
}

function inferCategory(relativePath) {
  const lower = relativePath.toLowerCase();
  if (lower.includes("theory")) return "theory";
  if (lower.includes("framework")) return "framework";
  return "general";
}
