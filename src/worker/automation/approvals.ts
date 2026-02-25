import type { ApprovalRequest, ApprovalStatus } from "../types.ts";

export interface ApprovalWorkflow {
  createApproval(request: Omit<ApprovalRequest, "id" | "createdAt" | "status">): ApprovalRequest;
  getApproval(id: string): ApprovalRequest | undefined;
  listPendingApprovals(): ApprovalRequest[];
  approve(id: string, resolvedBy?: string): ApprovalRequest | undefined;
  reject(id: string, resolvedBy?: string): ApprovalRequest | undefined;
}

export class InMemoryApprovalWorkflow implements ApprovalWorkflow {
  private approvals = new Map<string, ApprovalRequest>();

  createApproval(request: Omit<ApprovalRequest, "id" | "createdAt" | "status">): ApprovalRequest {
    const approval: ApprovalRequest = {
      ...request,
      id: crypto.randomUUID(),
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    this.approvals.set(approval.id, approval);
    return approval;
  }

  getApproval(id: string): ApprovalRequest | undefined {
    return this.approvals.get(id);
  }

  listPendingApprovals(): ApprovalRequest[] {
    return Array.from(this.approvals.values()).filter((a) => a.status === "pending");
  }

  approve(id: string, resolvedBy?: string): ApprovalRequest | undefined {
    return this.resolveApproval(id, "approved", resolvedBy);
  }

  reject(id: string, resolvedBy?: string): ApprovalRequest | undefined {
    return this.resolveApproval(id, "rejected", resolvedBy);
  }

  private resolveApproval(id: string, status: ApprovalStatus, resolvedBy?: string): ApprovalRequest | undefined {
    const approval = this.approvals.get(id);
    if (!approval || approval.status !== "pending") return undefined;
    approval.status = status;
    approval.resolvedAt = new Date().toISOString();
    if (resolvedBy) approval.resolvedBy = resolvedBy;
    return approval;
  }
}

// TODO: Implement D1ApprovalWorkflow using D1 bindings
export class D1ApprovalWorkflow implements ApprovalWorkflow {
  private fallback = new InMemoryApprovalWorkflow();

  createApproval(request: Omit<ApprovalRequest, "id" | "createdAt" | "status">): ApprovalRequest {
    // TODO: INSERT INTO approvals table
    return this.fallback.createApproval(request);
  }

  getApproval(id: string): ApprovalRequest | undefined {
    // TODO: SELECT FROM approvals WHERE id = ?
    return this.fallback.getApproval(id);
  }

  listPendingApprovals(): ApprovalRequest[] {
    // TODO: SELECT FROM approvals WHERE status = 'pending'
    return this.fallback.listPendingApprovals();
  }

  approve(id: string, resolvedBy?: string): ApprovalRequest | undefined {
    // TODO: UPDATE approvals SET status = 'approved' WHERE id = ?
    return this.fallback.approve(id, resolvedBy);
  }

  reject(id: string, resolvedBy?: string): ApprovalRequest | undefined {
    // TODO: UPDATE approvals SET status = 'rejected' WHERE id = ?
    return this.fallback.reject(id, resolvedBy);
  }
}
