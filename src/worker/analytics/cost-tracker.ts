import type { UsageRecord } from "../types.ts";

export interface CostTracker {
  recordUsage(record: Omit<UsageRecord, "id">): UsageRecord;
  getTotalCost(): number;
  getUsageBySession(sessionId: string): UsageRecord[];
}

export class InMemoryCostTracker implements CostTracker {
  private records: UsageRecord[] = [];

  recordUsage(record: Omit<UsageRecord, "id">): UsageRecord {
    const full: UsageRecord = { ...record, id: crypto.randomUUID() };
    this.records.push(full);
    return full;
  }

  getTotalCost(): number {
    return this.records.reduce((sum, r) => sum + r.costUsd, 0);
  }

  getUsageBySession(sessionId: string): UsageRecord[] {
    return this.records.filter((r) => r.sessionId === sessionId);
  }
}

// TODO: Implement D1CostTracker using D1 bindings
export class D1CostTracker implements CostTracker {
  private fallback = new InMemoryCostTracker();

  recordUsage(record: Omit<UsageRecord, "id">): UsageRecord {
    // TODO: INSERT INTO usage_records table
    return this.fallback.recordUsage(record);
  }

  getTotalCost(): number {
    // TODO: SELECT SUM(cost_usd) FROM usage_records
    return this.fallback.getTotalCost();
  }

  getUsageBySession(sessionId: string): UsageRecord[] {
    // TODO: SELECT FROM usage_records WHERE session_id = ?
    return this.fallback.getUsageBySession(sessionId);
  }
}
