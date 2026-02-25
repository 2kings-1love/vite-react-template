import type { AgentCard, JsonRpcRequest, JsonRpcResponse } from "../types.ts";

export interface RemoteAgent {
  id: string;
  name: string;
  endpoint: string;
  agentCardUrl?: string;
  authToken?: string;
  agentCard?: AgentCard;
  createdAt: string;
}

/** Fetch the agent card from a remote agent. */
export async function fetchRemoteAgentCard(agentCardUrl: string): Promise<AgentCard> {
  const res = await fetch(agentCardUrl, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`fetchRemoteAgentCard: HTTP ${res.status} from ${agentCardUrl}`);
  return res.json() as Promise<AgentCard>;
}

/** Send a JSON-RPC request to a remote A2A endpoint. */
export async function sendRemoteRpc(
  endpoint: string,
  request: JsonRpcRequest,
  authToken?: string
): Promise<JsonRpcResponse> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (authToken) headers["Authorization"] = `Bearer ${authToken}`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify(request),
  });
  if (!res.ok) throw new Error(`sendRemoteRpc: HTTP ${res.status} from ${endpoint}`);
  return res.json() as Promise<JsonRpcResponse>;
}

/** In-memory registry for remote agent endpoints. */
export class RemoteAgentsRegistry {
  private agents = new Map<string, RemoteAgent>();

  add(agent: Omit<RemoteAgent, "id" | "createdAt">): RemoteAgent {
    const full: RemoteAgent = {
      ...agent,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    this.agents.set(full.id, full);
    return full;
  }

  get(id: string): RemoteAgent | undefined {
    return this.agents.get(id);
  }

  list(): RemoteAgent[] {
    return Array.from(this.agents.values());
  }

  remove(id: string): boolean {
    return this.agents.delete(id);
  }
}
