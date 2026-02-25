/**
 * PersistenceFirewall – wraps storage interfaces and blocks all write
 * operations when the current session is in minor mode (CHILD or TEEN).
 *
 * Interfaces wrapped:
 *   - SessionStore
 *   - VectorMemory
 *   - KnowledgeGraph
 *   - CostTracker
 *   - ApprovalWorkflow
 */

import type { Session, TaskMessage, KGNode, KGEdge, KGGraph, UsageRecord, ApprovalRequest } from "../types.ts";
import type { SessionStore } from "../memory/session.ts";
import type { VectorMemory, VectorEntry } from "../memory/vector.ts";
import type { KnowledgeGraph } from "../memory/knowledge-graph.ts";
import type { CostTracker } from "../analytics/cost-tracker.ts";
import type { ApprovalWorkflow } from "../automation/approvals.ts";

function blocked(operation: string): never {
  throw new Error(`PersistenceFirewall: '${operation}' is blocked in minor mode`);
}

// ---------------------------------------------------------------------------
// Session store
// ---------------------------------------------------------------------------

export class FirewalledSessionStore implements SessionStore {
  constructor(private readonly inner: SessionStore) {}

  createSession(_id: string): Session {
    blocked("createSession");
  }

  getSession(id: string): Session | undefined {
    return this.inner.getSession(id);
  }

  updateSession(_id: string, _updates: Partial<Pick<Session, "messages" | "state">>): Session | undefined {
    blocked("updateSession");
  }

  deleteSession(_id: string): boolean {
    blocked("deleteSession");
  }
}

// ---------------------------------------------------------------------------
// Vector memory
// ---------------------------------------------------------------------------

export class FirewalledVectorStore implements VectorMemory {
  constructor(private readonly inner: VectorMemory) {}

  async store(_id: string, _vector: number[], _metadata: Record<string, unknown>): Promise<void> {
    blocked("vector.store");
  }

  async search(query: number[], topK: number): Promise<VectorEntry[]> {
    return this.inner.search(query, topK);
  }
}

// ---------------------------------------------------------------------------
// Knowledge graph
// ---------------------------------------------------------------------------

export class FirewalledKnowledgeGraph implements KnowledgeGraph {
  constructor(private readonly inner: KnowledgeGraph) {}

  addNode(_node: KGNode): void {
    blocked("knowledgeGraph.addNode");
  }

  addEdge(_edge: KGEdge): void {
    blocked("knowledgeGraph.addEdge");
  }

  getNode(id: string): KGNode | undefined {
    return this.inner.getNode(id);
  }

  getNeighbors(nodeId: string): KGNode[] {
    return this.inner.getNeighbors(nodeId);
  }

  query(type?: string): KGGraph {
    return this.inner.query(type);
  }
}

// ---------------------------------------------------------------------------
// Cost tracker
// ---------------------------------------------------------------------------

export class FirewalledCostTracker implements CostTracker {
  constructor(private readonly inner: CostTracker) {}

  recordUsage(_record: Omit<UsageRecord, "id">): UsageRecord {
    blocked("costTracker.recordUsage");
  }

  getTotalCost(): number {
    return this.inner.getTotalCost();
  }

  getUsageBySession(sessionId: string): UsageRecord[] {
    return this.inner.getUsageBySession(sessionId);
  }
}

// ---------------------------------------------------------------------------
// Approval workflow
// ---------------------------------------------------------------------------

export class FirewalledApprovalWorkflow implements ApprovalWorkflow {
  constructor(private readonly inner: ApprovalWorkflow) {}

  createApproval(_request: Omit<ApprovalRequest, "id" | "createdAt" | "status">): ApprovalRequest {
    blocked("approvalWorkflow.createApproval");
  }

  getApproval(id: string): ApprovalRequest | undefined {
    return this.inner.getApproval(id);
  }

  listPendingApprovals(): ApprovalRequest[] {
    return this.inner.listPendingApprovals();
  }

  approve(id: string, resolvedBy?: string): ApprovalRequest | undefined {
    blocked(`approvalWorkflow.approve(${id}, ${resolvedBy})`);
  }

  reject(id: string, resolvedBy?: string): ApprovalRequest | undefined {
    blocked(`approvalWorkflow.reject(${id}, ${resolvedBy})`);
  }
}
