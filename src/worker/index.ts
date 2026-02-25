import { Hono } from "hono";
import type { AppEnv } from "./types.ts";
import { authMiddleware } from "./auth.ts";
import { routeA2A } from "./a2a/router.ts";
import { getAgentCard, costTracker, remoteAgentsRegistry } from "./a2a/handlers.ts";
import { InMemoryApprovalWorkflow } from "./automation/approvals.ts";
import { fetchRemoteAgentCard, sendRemoteRpc } from "./a2a/outbound-client.ts";
import { getPolicyEngine } from "./policy/policy-engine.ts";
import type { JsonRpcRequest } from "./types.ts";

const app = new Hono<{ Bindings: AppEnv }>();
const approvals = new InMemoryApprovalWorkflow();

// Existing route
app.get("/api/", (c) => c.json({ name: "ATLAS" }));

// Agent card
app.get("/agent-card", (c) => c.json(getAgentCard()));

// A2A endpoint (authenticated)
app.post("/a2a", authMiddleware, async (c) => {
  const body = await c.req.json<JsonRpcRequest>();
  const response = await routeA2A(body, c.env);
  return c.json(response);
});

// Approvals API
app.get("/api/approvals", (c) => {
  const pending = approvals.listPendingApprovals();
  return c.json({ approvals: pending });
});

app.post("/api/approvals/:id/approve", (c) => {
  const id = c.req.param("id");
  const result = approvals.approve(id);
  if (!result) return c.json({ error: "Approval not found or already resolved" }, 404);
  return c.json({ approval: result });
});

app.post("/api/approvals/:id/reject", (c) => {
  const id = c.req.param("id");
  const result = approvals.reject(id);
  if (!result) return c.json({ error: "Approval not found or already resolved" }, 404);
  return c.json({ approval: result });
});

// Cost summary
app.get("/api/costs", (c) => {
  const total = costTracker.getTotalCost();
  return c.json({ totalCostUsd: total });
});

// Task status
app.get("/api/tasks/:id", async (c) => {
  const id = c.req.param("id");
  try {
    const { handleGetTaskStatus } = await import("./a2a/handlers.ts");
    const task = await handleGetTaskStatus({ taskId: id }, c.env);
    return c.json({ task });
  } catch {
    return c.json({ error: "Task not found" }, 404);
  }
});

// Policy status
app.get("/api/policy/status", (c) => {
  const engine = getPolicyEngine(c.env.POLICY_FEED_URL);
  engine.startRefresh();
  return c.json(engine.getStatus());
});

// Remote agents management
app.get("/api/remote-agents", (c) => {
  return c.json({ agents: remoteAgentsRegistry.list() });
});

app.post("/api/remote-agents", async (c) => {
  const body = await c.req.json<{ name: string; endpoint: string; agentCardUrl?: string; authToken?: string }>();
  if (!body.name || !body.endpoint) {
    return c.json({ error: "name and endpoint are required" }, 400);
  }
  let agentCard;
  if (body.agentCardUrl) {
    try {
      agentCard = await fetchRemoteAgentCard(body.agentCardUrl);
    } catch {
      // non-fatal
    }
  }
  const agent = remoteAgentsRegistry.add({ ...body, agentCard });
  return c.json({ agent }, 201);
});

app.delete("/api/remote-agents/:id", (c) => {
  const id = c.req.param("id");
  const removed = remoteAgentsRegistry.remove(id);
  if (!removed) return c.json({ error: "Remote agent not found" }, 404);
  return c.json({ success: true });
});

// Proxy outbound JSON-RPC call to a registered remote agent
app.post("/api/remote-agents/:id/rpc", async (c) => {
  const id = c.req.param("id");
  const agent = remoteAgentsRegistry.get(id);
  if (!agent) return c.json({ error: "Remote agent not found" }, 404);
  const body = await c.req.json<JsonRpcRequest>();
  try {
    const response = await sendRemoteRpc(agent.endpoint, body, agent.authToken);
    return c.json(response);
  } catch (err) {
    return c.json({ error: err instanceof Error ? err.message : "RPC error" }, 502);
  }
});

export default app;

