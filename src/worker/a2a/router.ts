import type { JsonRpcRequest, JsonRpcResponse, AppEnv } from "../types.ts";
import {
  handleGetCapabilities,
  handleCreateTask,
  handleSendMessage,
  handleGetTaskStatus,
} from "./handlers.ts";

function makeError(id: string | number | null, code: number, message: string): JsonRpcResponse {
  return { jsonrpc: "2.0", id, error: { code, message } };
}

function makeResult(id: string | number, result: unknown): JsonRpcResponse {
  return { jsonrpc: "2.0", id, result };
}

export async function routeA2A(req: JsonRpcRequest, env: AppEnv): Promise<JsonRpcResponse> {
  const { id, method, params } = req;

  if (req.jsonrpc !== "2.0") {
    return makeError(id ?? null, -32600, "Invalid Request");
  }

  try {
    switch (method) {
      case "getCapabilities": {
        const result = await handleGetCapabilities(params, env);
        return makeResult(id, result);
      }
      case "createTask": {
        const result = await handleCreateTask(params, env);
        return makeResult(id, result);
      }
      case "sendMessage": {
        const result = await handleSendMessage(params, env);
        return makeResult(id, result);
      }
      case "getTaskStatus": {
        const result = await handleGetTaskStatus(params, env);
        return makeResult(id, result);
      }
      default:
        return makeError(id, -32601, `Method not found: ${method}`);
    }
  } catch (err) {
    return makeError(id, -32603, err instanceof Error ? err.message : "Internal error");
  }
}
