export interface McpTool {
  name: string;
  description: string;
  execute(params: Record<string, unknown>): Promise<unknown>;
}

export interface McpToolset {
  listTools(): Promise<McpTool[]>;
  executeTool(name: string, params: Record<string, unknown>): Promise<unknown>;
}

export class MockMcpToolset implements McpToolset {
  async listTools(): Promise<McpTool[]> {
    // TODO: Connect to real MCP server
    return [
      {
        name: "mock_tool",
        description: "A placeholder MCP tool",
        execute: async (_params: Record<string, unknown>) => ({ result: "mock" }),
      },
    ];
  }

  async executeTool(name: string, params: Record<string, unknown>): Promise<unknown> {
    // TODO: Route to real MCP server
    const tools = await this.listTools();
    const tool = tools.find((t) => t.name === name);
    if (!tool) throw new Error(`MCP tool not found: ${name}`);
    return tool.execute(params);
  }
}

export function createMcpToolset(mcpEnabled?: string): McpToolset | null {
  if (mcpEnabled !== "true") return null;
  return new MockMcpToolset();
}
