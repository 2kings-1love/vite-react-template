export interface ResearchResult {
  summary: string;
  citations: string[];
}

export class ResearchAgent {
  async search(query: string): Promise<string> {
    // TODO: Integrate Google Search API and Gemini for real research
    const result: ResearchResult = {
      summary: `Research results for: "${query}"\n\nThis is a stub response. In production, this would query Google Search and synthesize results using Gemini.`,
      citations: [
        "[1] https://example.com/source1",
        "[2] https://example.com/source2",
      ],
    };
    return `${result.summary}\n\nCitations:\n${result.citations.join("\n")}`;
  }
}
