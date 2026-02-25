export interface PolicyCheckResult {
  allowed: boolean;
  reason?: string;
}

const BLOCKED_PATTERNS = [
  /\bpassword\b.*\bshare\b/i,
  /\bsecret\b.*\bleak\b/i,
  /\bharm\b.*\bpeople\b/i,
];

export class ComplianceAgent {
  async checkPolicy(message: string): Promise<PolicyCheckResult> {
    // TODO: Integrate real policy engine
    for (const pattern of BLOCKED_PATTERNS) {
      if (pattern.test(message)) {
        return { allowed: false, reason: "Message matches blocked policy pattern" };
      }
    }
    return { allowed: true };
  }

  async audit(sessionId: string, action: string): Promise<void> {
    // TODO: Store audit log to D1
    console.log(`[AUDIT] session=${sessionId} action=${action}`);
  }
}
