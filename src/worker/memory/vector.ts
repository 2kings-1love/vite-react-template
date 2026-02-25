export interface VectorEntry {
  id: string;
  vector: number[];
  metadata: Record<string, unknown>;
}

export interface VectorMemory {
  store(id: string, vector: number[], metadata: Record<string, unknown>): Promise<void>;
  search(query: number[], topK: number): Promise<VectorEntry[]>;
}

// Cosine similarity helper
function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) return 0;
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

export class InMemoryVectorStore implements VectorMemory {
  private entries: VectorEntry[] = [];

  async store(id: string, vector: number[], metadata: Record<string, unknown>): Promise<void> {
    const idx = this.entries.findIndex((e) => e.id === id);
    if (idx >= 0) {
      this.entries[idx] = { id, vector, metadata };
    } else {
      this.entries.push({ id, vector, metadata });
    }
  }

  async search(query: number[], topK: number): Promise<VectorEntry[]> {
    // TODO: Replace with Vertex AI Vector Search for production
    return this.entries
      .map((e) => ({ entry: e, score: cosineSimilarity(query, e.vector) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, topK)
      .map((r) => r.entry);
  }
}
