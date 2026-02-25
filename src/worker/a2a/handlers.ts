import type { AppEnv, Task, AgentCard, AgePolicy } from "../types.ts";
import { CoordinatorAgent } from "../agents/coordinator.ts";
import { InMemorySessionStore } from "../memory/session.ts";
import { InMemoryCostTracker } from "../analytics/cost-tracker.ts";
import { isMinor } from "../guardrails/age-tier.ts";
import { redactPii } from "../guardrails/pii-redaction.ts";
import {
  FirewalledSessionStore,
  FirewalledCostTracker,
} from "../guardrails/persistence-firewall.ts";
import { RemoteAgentsRegistry } from "./outbound-client.ts";

// Singleton instances (worker lifetime)
const _baseSessionStore = new InMemorySessionStore();
const _baseCostTracker = new InMemoryCostTracker();
export const remoteAgentsRegistry = new RemoteAgentsRegistry();
const coordinator = new CoordinatorAgent(remoteAgentsRegistry);
const tasks = new Map<string, Task>();

const AGENT_CARD: AgentCard = {
  id: "atlas-coordinator",
  name: "ATLAS",
  description: "Multi-agent intelligent assistant - routes to research, engineering, task management, and compliance agents",
  version: "1.0.0",
  capabilities: [
    { name: "research", description: "Search and synthesize information with citations" },
    { name: "engineering", description: "Generate and review code" },
    { name: "task-management", description: "Plan and decompose complex tasks" },
    { name: "compliance", description: "Check messages against policies" },
  ],
  endpoint: "/a2a",
};

export function getAgentCard(): AgentCard {
  return AGENT_CARD;
}

export async function handleGetCapabilities(_params: unknown, _env: AppEnv): Promise<AgentCard> {
  return AGENT_CARD;
}

export async function handleCreateTask(params: unknown, _env: AppEnv): Promise<Task> {
  const p = params as { sessionId?: string; message?: string; agePolicy?: AgePolicy };
  const sessionId = p?.sessionId ?? crypto.randomUUID();
  const message = p?.message ?? "";

  const sessions = _baseSessionStore;
  let session = sessions.getSession(sessionId);
  if (!session) session = sessions.createSession(sessionId);

  const task: Task = {
    id: crypto.randomUUID(),
    sessionId,
    status: "pending",
    messages: [{ role: "user", content: message, timestamp: new Date().toISOString() }],
    artifacts: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  tasks.set(task.id, task);
  return task;
}

export async function handleSendMessage(params: unknown, _env: AppEnv): Promise<Task> {
  const p = params as { taskId?: string; sessionId?: string; message?: string; agePolicy?: AgePolicy };
  const agePolicy = p?.agePolicy;
  const minor = agePolicy ? isMinor(agePolicy.tier) : false;

  // PII redaction for minor sessions before any processing
  let message = p?.message ?? "";
  if (minor) {
    const { text } = redactPii(message);
    message = text;
  }

  let task: Task | undefined;
  if (p?.taskId) {
    task = tasks.get(p.taskId);
  }

  if (!task) {
    task = await handleCreateTask({ sessionId: p?.sessionId, message }, _env);
  }

  task.status = "running";
  task.updatedAt = new Date().toISOString();

  try {
    const result = await coordinator.route(message, agePolicy);
    task.messages.push({ role: "assistant", content: result.response, timestamp: new Date().toISOString() });
    task.artifacts.push({
      id: crypto.randomUUID(),
      type: "text",
      content: result.response,
      mimeType: "text/plain",
    });
    task.status = "completed";

    // Cost tracking: blocked for minors via firewall
    if (!minor) {
      _baseCostTracker.recordUsage({
        sessionId: task.sessionId,
        agentId: result.agentUsed,
        inputTokens: Math.ceil(message.length / 4),
        outputTokens: Math.ceil(result.response.length / 4),
        costUsd: 0.0001,
        timestamp: new Date().toISOString(),
        model: "gemini-stub",
      });
    }
  } catch (err) {
    task.status = "failed";
    task.messages.push({
      role: "assistant",
      content: `Error: ${err instanceof Error ? err.message : String(err)}`,
      timestamp: new Date().toISOString(),
    });
  }

  task.updatedAt = new Date().toISOString();
  tasks.set(task.id, task);
  return task;
}

export async function handleGetTaskStatus(params: unknown, _env: AppEnv): Promise<Task> {
  const p = params as { taskId?: string };
  const task = p?.taskId ? tasks.get(p.taskId) : undefined;
  if (!task) throw new Error("Task not found");
  return task;
}

export { _baseCostTracker as costTracker, FirewalledSessionStore, FirewalledCostTracker };

