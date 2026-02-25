import { ResearchAgent } from "./research.ts";
import { EngineeringAgent } from "./engineering.ts";
import { TaskManagerAgent } from "./taskmanager.ts";
import { ComplianceAgent } from "./compliance.ts";
import type { AgePolicy } from "../types.ts";
import { isMinor } from "../guardrails/age-tier.ts";
import { RemoteAgentsRegistry, sendRemoteRpc, fetchRemoteAgentCard } from "../a2a/outbound-client.ts";
import type { RemoteAgent } from "../a2a/outbound-client.ts";

export interface CoordinatorResult {
  agentUsed: string;
  response: string;
}

export class CoordinatorAgent {
  private research = new ResearchAgent();
  private engineering = new EngineeringAgent();
  private taskManager = new TaskManagerAgent();
  private compliance = new ComplianceAgent();
  private remoteRegistry: RemoteAgentsRegistry;

  constructor(remoteRegistry?: RemoteAgentsRegistry) {
    this.remoteRegistry = remoteRegistry ?? new RemoteAgentsRegistry();
  }

  async route(message: string, agePolicy?: AgePolicy): Promise<CoordinatorResult> {
    const lower = message.toLowerCase();

    const policyCheck = await this.compliance.checkPolicy(message);
    if (!policyCheck.allowed) {
      return { agentUsed: "compliance", response: `Policy violation: ${policyCheck.reason}` };
    }

    // Route to remote agents only for adult sessions or when policy allows
    if (agePolicy === undefined || !isMinor(agePolicy.tier)) {
      const remoteMatch = this.remoteRegistry.list().find((r: RemoteAgent) =>
        lower.includes("remote") || lower.includes(r.name.toLowerCase())
      );
      if (remoteMatch) {
        try {
          // Ensure we have an agent card
          if (!remoteMatch.agentCard && remoteMatch.agentCardUrl) {
            remoteMatch.agentCard = await fetchRemoteAgentCard(remoteMatch.agentCardUrl);
          }
          const rpcResponse = await sendRemoteRpc(
            remoteMatch.endpoint,
            { jsonrpc: "2.0", id: crypto.randomUUID(), method: "sendMessage", params: { message } },
            remoteMatch.authToken
          );
          const result = rpcResponse.result as { messages?: { content: string }[] } | undefined;
          const content = result?.messages?.[result.messages.length - 1]?.content ?? JSON.stringify(result);
          return { agentUsed: `remote:${remoteMatch.id}`, response: content };
        } catch (err) {
          return { agentUsed: `remote:${remoteMatch.id}`, response: `Remote agent error: ${err instanceof Error ? err.message : String(err)}` };
        }
      }
    } else if (agePolicy && isMinor(agePolicy.tier) && lower.includes("remote")) {
      // Minor requesting remote A2A – block unless policy allows
      if (!agePolicy.allowOutboundA2A) {
        return { agentUsed: "compliance", response: "Policy violation: Outbound A2A is not allowed for minor sessions." };
      }
    }

    if (lower.includes("search") || lower.includes("research") || lower.includes("find") || lower.includes("what is") || lower.includes("who is")) {
      const result = await this.research.search(message);
      return { agentUsed: "research", response: result };
    }

    if (lower.includes("code") || lower.includes("implement") || lower.includes("function") || lower.includes("class") || lower.includes("write") || lower.includes("debug")) {
      const result = await this.engineering.generate(message);
      return { agentUsed: "engineering", response: result };
    }

    if (lower.includes("task") || lower.includes("plan") || lower.includes("schedule") || lower.includes("todo") || lower.includes("steps")) {
      const result = await this.taskManager.plan(message);
      return { agentUsed: "taskmanager", response: result };
    }

    // Default to research
    const result = await this.research.search(message);
    return { agentUsed: "research", response: result };
  }
}

