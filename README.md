# ATLAS - Multi-Agent Intelligent Assistant

ATLAS is a multi-agent AI assistant built on Cloudflare Workers. It routes requests to specialized agents for research, engineering, task management, and compliance, all exposed via the A2A (Agent-to-Agent) JSON-RPC 2.0 protocol.

> **Privacy notice:** ATLAS implements strict zero-retention guardrails for users under 18 and a live compliance policy feed. It is your responsibility to integrate proper age-verification in production.

## Architecture

ATLAS coordinates four specialized agents:

| Agent | Responsibility |
|-------|---------------|
| **Research** | Search and synthesize information with citations |
| **Engineering** | Generate and review code |
| **Task Manager** | Plan and decompose complex tasks |
| **Compliance** | Check messages against policies before routing |

A **Coordinator** agent receives every request, runs a compliance check, then routes to the appropriate specialist. For adult sessions it can also route to registered **remote agents** via the outbound A2A client.

## Age Tiers and Zero-Retention

ATLAS enforces a two-tier minor policy plus an adult tier:

| Tier | Age | Retention | Outbound A2A | Web Search | Multimodal |
|------|-----|-----------|-------------|-----------|-----------|
| **CHILD** | < 13 | ❌ None | ❌ Blocked | ❌ Blocked | ❌ Blocked |
| **TEEN** | 13 – 17 | ❌ None | ❌ Blocked (see Guardian Override) | ❌ Blocked | ❌ Blocked |
| **ADULT** | 18+ | ✅ Standard | ✅ Allowed | ✅ Allowed | ✅ Allowed |

### What "zero-retention" means

For **CHILD** and **TEEN** sessions, the `PersistenceFirewall` layer intercepts and **throws** on any attempted write to:

- **D1** (relational DB)
- **KV / R2** object stores
- **Vector memory** store
- **Knowledge graph** store
- **Approval workflow** persistence
- **Cost tracker** persistence tied to identity

Only ephemeral in-memory processing is permitted. No conversation content or personal data is written to any durable store.

Additionally, inbound messages are passed through a **PII redaction** step before any tool or agent processing. Patterns redacted include email addresses, phone numbers, SSNs, payment card numbers, and IPv4 addresses.

### Guardian Override

A guardian (parent/legal guardian) can provide an explicit `guardianOverride: true` flag inside the `agePolicy` parameter when calling `sendMessage`. This applies only to **TEEN** (13–17) sessions and currently unlocks outbound A2A calls. All other minor restrictions remain in place.

> ⚠️ **Production note:** Guardian override requires proper authentication and identity verification outside of ATLAS. Never rely on client-supplied `agePolicy` without server-side verification.

Pass the age policy in your `sendMessage` JSON-RPC params:

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "sendMessage",
  "params": {
    "message": "Help me with my homework",
    "agePolicy": {
      "tier": "TEEN",
      "guardianOverride": true,
      "allowOutboundA2A": true
    }
  }
}
```

## Compliance Policy Feed

ATLAS ships with a **local default policy bundle** (`src/worker/policy/default-policy.json`). You can optionally point it at a hosted JSON bundle that overrides the defaults.

### Configure `POLICY_FEED_URL`

Set the env var to a publicly accessible URL that returns a JSON policy bundle:

```bash
# wrangler.json or .dev.vars
POLICY_FEED_URL=https://your-domain.example.com/atlas-policy.json
```

The policy engine:
- Loads the local bundle on startup.
- Fetches the remote bundle within the first request to `/api/policy/status`.
- Re-fetches every **60 seconds** using `ETag` / `If-None-Match` for efficient caching.
- Falls back silently to the current bundle on any network error.

### Policy bundle format

```json
{
  "version": "1.0.0",
  "effectiveDate": "2025-01-01T00:00:00Z",
  "source": "local",
  "rules": {
    "retention":        { "CHILD": "none",     "TEEN": "none",     "ADULT": "standard" },
    "logging":          { "CHILD": "ephemeral", "TEEN": "ephemeral","ADULT": "standard" },
    "outboundA2A":      { "CHILD": "blocked",   "TEEN": "blocked",  "ADULT": "allowed"  },
    "webSearch":        { "CHILD": "blocked",   "TEEN": "blocked",  "ADULT": "allowed"  },
    "multimodal":       { "CHILD": "blocked",   "TEEN": "blocked",  "ADULT": "allowed"  },
    "guardianOverride": { "CHILD": "disabled",  "TEEN": "enabled",  "ADULT": "n/a"      }
  }
}
```

Check current policy status:

```
GET /api/policy/status
```

```json
{
  "version": "1.0.0",
  "effectiveDate": "2025-01-01T00:00:00Z",
  "source": "local",
  "lastRefreshedAt": "2025-06-01T12:00:00.000Z",
  "nextRefreshAt": "2025-06-01T12:01:00.000Z"
}
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Clone and Install

```bash
git clone <repo-url>
cd vite-react-template
npm install
```

### Environment Variables

| Variable | Description |
|----------|-------------|
| `GEMINI_API_KEY` | Google Gemini API key (optional for dev) |
| `AUTH_TOKEN` | Bearer token for API authentication (optional in dev) |
| `MCP_ENABLED` | Set to `"true"` to enable MCP toolset (optional) |
| `QUEUES_ENABLED` | Set to `"true"` to enable Cloudflare Queues (optional) |
| `POLICY_FEED_URL` | URL of a remote policy JSON bundle (optional) |

### Local Development

```bash
npm run dev
```

### Run Tests

```bash
npm test
```

## Deployment to Cloudflare

```bash
npm run build
npm run deploy
```

Add secrets via Wrangler:

```bash
wrangler secret put GEMINI_API_KEY
wrangler secret put AUTH_TOKEN
wrangler secret put POLICY_FEED_URL
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/a2a` | A2A protocol endpoint (JSON-RPC 2.0) |
| `GET` | `/agent-card` | Agent card discovery |
| `GET` | `/api/approvals` | List pending approvals |
| `POST` | `/api/approvals/:id/approve` | Approve an action |
| `POST` | `/api/approvals/:id/reject` | Reject an action |
| `GET` | `/api/costs` | Cost summary |
| `GET` | `/api/tasks/:id` | Task status |
| `GET` | `/api/policy/status` | Policy engine status |
| `GET` | `/api/remote-agents` | List registered remote agents |
| `POST` | `/api/remote-agents` | Register a remote agent |
| `DELETE` | `/api/remote-agents/:id` | Remove a remote agent |
| `POST` | `/api/remote-agents/:id/rpc` | Proxy a JSON-RPC call to a remote agent |

## Frontend Features

- **Chat interface** with mode selection (research, engineering, task management)
- **Task board** (kanban-style task tracking)
- **Knowledge graph visualization**
- **Cost dashboard** (token usage and cost tracking per session)
- **Approval workflow** (human-in-the-loop approvals for sensitive actions)

## A2A Protocol

ATLAS uses JSON-RPC 2.0 over HTTP. Send requests to `POST /a2a`.

**Example – sendMessage:**

Request:
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "sendMessage",
  "params": {
    "message": "Research the latest advances in quantum computing"
  }
}
```

Response:
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "id": "task-uuid",
    "status": "completed",
    "messages": [
      { "role": "user", "content": "Research the latest advances in quantum computing", "timestamp": "..." },
      { "role": "assistant", "content": "Research results for: ...", "timestamp": "..." }
    ],
    "artifacts": [{ "id": "...", "type": "text", "content": "...", "mimeType": "text/plain" }]
  }
}
```

## Outbound A2A (Remote Agents)

ATLAS can act as an A2A *client* and call other agents. Register a remote agent:

```bash
curl -X POST http://localhost:5173/api/remote-agents \
  -H 'Content-Type: application/json' \
  -d '{"name":"MyAgent","endpoint":"https://my-agent.example.com/a2a","agentCardUrl":"https://my-agent.example.com/agent-card"}'
```

Then proxy a call to it:

```bash
curl -X POST http://localhost:5173/api/remote-agents/<id>/rpc \
  -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"sendMessage","params":{"message":"Hello from ATLAS"}}'
```

> Outbound A2A calls are **automatically blocked** for CHILD and TEEN sessions unless a guardian override is explicitly granted.

## Legal Disclaimer

ATLAS implements technical enforcement controls (zero-retention firewall, PII redaction, policy gating) as a best-effort measure. **These controls do not constitute guaranteed legal compliance** with COPPA, GDPR-K, or any other regulation. You must obtain independent legal advice and implement appropriate age verification, consent management, and data governance for your jurisdiction.

