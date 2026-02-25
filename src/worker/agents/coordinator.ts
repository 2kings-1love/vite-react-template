import { ResearchAgent } from "./research.ts";
import { EngineeringAgent } from "./engineering.ts";
import { TaskManagerAgent } from "./taskmanager.ts";
import { ComplianceAgent } from "./compliance.ts";

export interface CoordinatorResult {
  agentUsed: string;
  response: string;
}

export class CoordinatorAgent {
  private research = new ResearchAgent();
  private engineering = new EngineeringAgent();
  private taskManager = new TaskManagerAgent();
  private compliance = new ComplianceAgent();

  async route(message: string): Promise<CoordinatorResult> {
    const lower = message.toLowerCase();

    const policyCheck = await this.compliance.checkPolicy(message);
    if (!policyCheck.allowed) {
      return { agentUsed: "compliance", response: `Policy violation: ${policyCheck.reason}` };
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
