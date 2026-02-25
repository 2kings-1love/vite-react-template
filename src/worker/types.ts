// A2A JSON-RPC types
export interface JsonRpcRequest {
  jsonrpc: "2.0";
  id: string | number;
  method: string;
  params?: unknown;
}

export interface JsonRpcResponse {
  jsonrpc: "2.0";
  id: string | number | null;
  result?: unknown;
  error?: JsonRpcError;
}

export interface JsonRpcError {
  code: number;
  message: string;
  data?: unknown;
}

// Task types
export type TaskStatus = "pending" | "running" | "completed" | "failed" | "cancelled";

export interface TaskMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface TaskArtifact {
  id: string;
  type: string;
  content: string;
  mimeType?: string;
}

export interface Task {
  id: string;
  sessionId: string;
  status: TaskStatus;
  messages: TaskMessage[];
  artifacts: TaskArtifact[];
  createdAt: string;
  updatedAt: string;
  metadata?: Record<string, unknown>;
}

// Agent types
export interface AgentCapability {
  name: string;
  description: string;
  inputSchema?: Record<string, unknown>;
}

export interface AgentCard {
  id: string;
  name: string;
  description: string;
  version: string;
  capabilities: AgentCapability[];
  endpoint: string;
}

// Session types
export interface Session {
  id: string;
  createdAt: string;
  updatedAt: string;
  messages: TaskMessage[];
  state: Record<string, unknown>;
}

// Cost tracking types
export interface UsageRecord {
  id: string;
  sessionId: string;
  agentId: string;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
  timestamp: string;
  model: string;
}

// Approval types
export type ApprovalStatus = "pending" | "approved" | "rejected";

export interface ApprovalRequest {
  id: string;
  sessionId: string;
  taskId: string;
  action: string;
  description: string;
  status: ApprovalStatus;
  createdAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
  metadata?: Record<string, unknown>;
}

// Knowledge graph types
export interface KGNode {
  id: string;
  type: string;
  label: string;
  properties: Record<string, unknown>;
}

export interface KGEdge {
  id: string;
  fromId: string;
  toId: string;
  type: string;
  properties: Record<string, unknown>;
}

export interface KGGraph {
  nodes: KGNode[];
  edges: KGEdge[];
}

// Age tier types for zero-retention guardrails
export type AgeTier = "CHILD" | "TEEN" | "ADULT";

export interface AgePolicy {
  tier: AgeTier;
  guardianOverride?: boolean;
  allowOutboundA2A?: boolean;
  allowWebSearch?: boolean;
  allowMultimodal?: boolean;
}

// Env type used across the worker
export interface AppEnv {
  AUTH_TOKEN?: string;
  GEMINI_API_KEY?: string;
  DB?: D1Database;
  MCP_ENABLED?: string;
  QUEUES_ENABLED?: string;
  POLICY_FEED_URL?: string;
}
