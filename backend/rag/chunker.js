// backend/rag/chunker.js
// Simple text chunker to keep segments within a reasonable size for embeddings

export function chunkText(text, maxLength = 1200, overlap = 150) {
  if (!text || typeof text !== "string") return [];

  const normalized = text.replace(/\r\n/g, "\n");
  const paragraphs = normalized.split(/\n\s*\n/);

  const chunks = [];
  let buffer = "";

  const flushBuffer = () => {
    const trimmed = buffer.trim();
    if (trimmed) chunks.push(trimmed);
    buffer = "";
  };

  for (const para of paragraphs) {
    const candidate = buffer ? `${buffer}\n\n${para}` : para;
    if (candidate.length <= maxLength) {
      buffer = candidate;
    } else {
      flushBuffer();
      if (para.length <= maxLength) {
        buffer = para;
      } else {
        // Hard split very long paragraphs
        for (let i = 0; i < para.length; i += maxLength - overlap) {
          const slice = para.slice(i, i + maxLength);
          chunks.push(slice.trim());
        }
        buffer = "";
      }
    }
  }

  flushBuffer();

  // Apply simple overlap to help continuity
  if (overlap > 0 && chunks.length > 1) {
    const overlapped = [];
    for (let i = 0; i < chunks.length; i++) {
      const current = chunks[i];
      if (i === 0) {
        overlapped.push(current);
        continue;
      }
      const prev = chunks[i - 1];
      const overlapText = prev.slice(-overlap);
      overlapped.push(`${overlapText}\n${current}`.trim());
    }
    return overlapped;
  }

  return chunks;
}
