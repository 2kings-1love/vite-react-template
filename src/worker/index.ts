import { Hono } from "hono";
import type { AppEnv } from "./types.ts";
import { authMiddleware } from "./auth.ts";
import { routeA2A } from "./a2a/router.ts";
import { getAgentCard, costTracker } from "./a2a/handlers.ts";
import { InMemoryApprovalWorkflow } from "./automation/approvals.ts";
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

export default app;
