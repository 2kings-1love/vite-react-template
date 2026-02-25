import type { AgeTier } from "../types.ts";
import DEFAULT_POLICY from "./default-policy.json";

export interface PolicyRules {
  retention: Record<AgeTier, string>;
  logging: Record<AgeTier, string>;
  outboundA2A: Record<AgeTier, string>;
  webSearch: Record<AgeTier, string>;
  multimodal: Record<AgeTier, string>;
  guardianOverride: Record<AgeTier, string>;
}

export interface PolicyBundle {
  version: string;
  effectiveDate: string;
  source: string;
  rules: PolicyRules;
}

export interface PolicyStatus {
  version: string;
  effectiveDate: string;
  source: string;
  lastRefreshedAt: string | null;
  nextRefreshAt: string | null;
}

const REFRESH_INTERVAL_MS = 60_000; // 60 seconds
const DEFAULT_TTL_MS = 300_000; // 5 minutes

export class PolicyEngine {
  private current: PolicyBundle = DEFAULT_POLICY as PolicyBundle;
  private lastRefreshedAt: Date | null = null;
  private lastEtag: string | null = null;
  private refreshTimer: ReturnType<typeof setInterval> | null = null;

  constructor(private readonly feedUrl: string | undefined) {}

  /** Start background refresh. Call once during worker init. */
  startRefresh(): void {
    if (!this.feedUrl || this.refreshTimer) return;
    // Fetch immediately, then on interval
    void this.refresh();
    this.refreshTimer = setInterval(() => { void this.refresh(); }, REFRESH_INTERVAL_MS);
  }

  /** Stop background refresh. */
  stopRefresh(): void {
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer);
      this.refreshTimer = null;
    }
  }

  /** Fetch remote policy with ETag caching. Falls back to current on error. */
  async refresh(): Promise<void> {
    if (!this.feedUrl) return;
    try {
      const headers: Record<string, string> = { Accept: "application/json" };
      if (this.lastEtag) headers["If-None-Match"] = this.lastEtag;

      const res = await fetch(this.feedUrl, { headers });
      if (res.status === 304) {
        // Not modified – keep current
        this.lastRefreshedAt = new Date();
        return;
      }
      if (!res.ok) {
        console.warn(`[PolicyEngine] Remote feed returned ${res.status}; keeping current policy.`);
        return;
      }
      const etag = res.headers.get("ETag");
      const body = await res.json() as PolicyBundle;
      this.current = { ...body, source: this.feedUrl };
      this.lastEtag = etag;
      this.lastRefreshedAt = new Date();
    } catch (err) {
      console.warn(`[PolicyEngine] Failed to refresh policy: ${err instanceof Error ? err.message : err}`);
    }
  }

  getPolicy(): PolicyBundle {
    return this.current;
  }

  getStatus(): PolicyStatus {
    const nextRefreshAt = this.feedUrl
      ? new Date(Date.now() + REFRESH_INTERVAL_MS).toISOString()
      : null;
    return {
      version: this.current.version,
      effectiveDate: this.current.effectiveDate,
      source: this.current.source,
      lastRefreshedAt: this.lastRefreshedAt?.toISOString() ?? null,
      nextRefreshAt,
    };
  }

  /** Returns whether a capability is allowed for the given tier. */
  isAllowed(capability: keyof PolicyRules, tier: AgeTier): boolean {
    const rule = this.current.rules[capability]?.[tier];
    return rule === "allowed" || rule === "standard" || rule === "enabled";
  }
}

// Singleton instance used across the worker
let _engine: PolicyEngine | null = null;

export function getPolicyEngine(feedUrl?: string): PolicyEngine {
  if (!_engine) {
    _engine = new PolicyEngine(feedUrl);
  }
  return _engine;
}

/** Reset the singleton (used in tests). */
export function resetPolicyEngine(): void {
  _engine?.stopRefresh();
  _engine = null;
}

export { DEFAULT_TTL_MS };
