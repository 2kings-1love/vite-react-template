import type { KGNode, KGEdge, KGGraph } from "../types.ts";

export const D1_SCHEMA = `
CREATE TABLE IF NOT EXISTS kg_nodes (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  label TEXT NOT NULL,
  properties TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS kg_edges (
  id TEXT PRIMARY KEY,
  from_id TEXT NOT NULL,
  to_id TEXT NOT NULL,
  type TEXT NOT NULL,
  properties TEXT NOT NULL,
  FOREIGN KEY (from_id) REFERENCES kg_nodes(id),
  FOREIGN KEY (to_id) REFERENCES kg_nodes(id)
);
`;

export interface KnowledgeGraph {
  addNode(node: KGNode): void;
  addEdge(edge: KGEdge): void;
  getNode(id: string): KGNode | undefined;
  getNeighbors(nodeId: string): KGNode[];
  query(type?: string): KGGraph;
}

export class InMemoryKnowledgeGraph implements KnowledgeGraph {
  private nodes = new Map<string, KGNode>();
  private edges: KGEdge[] = [];

  addNode(node: KGNode): void {
    this.nodes.set(node.id, node);
  }

  addEdge(edge: KGEdge): void {
    this.edges.push(edge);
  }

  getNode(id: string): KGNode | undefined {
    return this.nodes.get(id);
  }

  getNeighbors(nodeId: string): KGNode[] {
    const neighborIds = this.edges
      .filter((e) => e.fromId === nodeId || e.toId === nodeId)
      .map((e) => (e.fromId === nodeId ? e.toId : e.fromId));
    return neighborIds.map((id) => this.nodes.get(id)).filter((n): n is KGNode => n !== undefined);
  }

  query(type?: string): KGGraph {
    const nodes = type
      ? Array.from(this.nodes.values()).filter((n) => n.type === type)
      : Array.from(this.nodes.values());
    const nodeIds = new Set(nodes.map((n) => n.id));
    const edges = this.edges.filter((e) => nodeIds.has(e.fromId) && nodeIds.has(e.toId));
    return { nodes, edges };
  }
}

// TODO: Implement CloudflareD1KnowledgeGraph using D1 bindings
// Use D1_SCHEMA to initialize the database
export class CloudflareD1KnowledgeGraph implements KnowledgeGraph {
  private fallback = new InMemoryKnowledgeGraph();

  addNode(node: KGNode): void {
    // TODO: INSERT INTO kg_nodes
    this.fallback.addNode(node);
  }

  addEdge(edge: KGEdge): void {
    // TODO: INSERT INTO kg_edges
    this.fallback.addEdge(edge);
  }

  getNode(id: string): KGNode | undefined {
    // TODO: SELECT FROM kg_nodes WHERE id = ?
    return this.fallback.getNode(id);
  }

  getNeighbors(nodeId: string): KGNode[] {
    // TODO: JOIN kg_nodes and kg_edges
    return this.fallback.getNeighbors(nodeId);
  }

  query(type?: string): KGGraph {
    // TODO: SELECT FROM kg_nodes WHERE type = ?
    return this.fallback.query(type);
  }
}
