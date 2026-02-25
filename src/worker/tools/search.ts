export interface SearchResult {
  title: string;
  url: string;
  snippet: string;
}

export interface GoogleSearchTool {
  search(query: string): Promise<SearchResult[]>;
}

export class MockGoogleSearchTool implements GoogleSearchTool {
  async search(query: string): Promise<SearchResult[]> {
    // TODO: Integrate real Google Custom Search API
    // Requires GOOGLE_SEARCH_API_KEY and GOOGLE_SEARCH_CX env vars
    return [
      {
        title: `Result 1 for "${query}"`,
        url: "https://example.com/result1",
        snippet: "This is a placeholder search result.",
      },
      {
        title: `Result 2 for "${query}"`,
        url: "https://example.com/result2",
        snippet: "Another placeholder search result.",
      },
    ];
  }
}
