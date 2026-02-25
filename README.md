# ATLAS - Multi-Agent Intelligent Assistant

ATLAS is a multi-agent AI assistant built on Cloudflare Workers. It routes requests to specialized agents for research, engineering, task management, and compliance, all exposed via the A2A (Agent-to-Agent) JSON-RPC 2.0 protocol.

## Architecture

ATLAS coordinates four specialized agents:

| Agent | Responsibility |
|-------|---------------|
| **Research** | Search and synthesize information with citations |
| **Engineering** | Generate and review code |
| **Task Manager** | Plan and decompose complex tasks |
| **Compliance** | Check messages against policies before routing |

A **Coordinator** agent receives every request, runs a compliance check, then routes to the appropriate specialist.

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
