import { describe, it, expect } from 'vitest';
import { routeA2A } from '../../worker/a2a/router';
import type { JsonRpcRequest, AppEnv } from '../../worker/types';

const mockEnv: AppEnv = {};

describe('A2A Request Routing', () => {
  it('getCapabilities returns capabilities list', async () => {
    const req: JsonRpcRequest = { jsonrpc: '2.0', id: 1, method: 'getCapabilities' };
    const res = await routeA2A(req, mockEnv);
    expect(res.error).toBeUndefined();
    const result = res.result as { capabilities: unknown[] };
    expect(Array.isArray(result.capabilities)).toBe(true);
    expect(result.capabilities.length).toBeGreaterThan(0);
  });

  it('createTask returns a task with id', async () => {
    const req: JsonRpcRequest = { jsonrpc: '2.0', id: 2, method: 'createTask', params: { sessionId: 'test-session', message: 'hello' } };
    const res = await routeA2A(req, mockEnv);
    expect(res.error).toBeUndefined();
    const task = res.result as { id: string; status: string };
    expect(task.id).toBeTruthy();
    expect(task.status).toBe('pending');
  });

  it('sendMessage routes to coordinator and returns a response', async () => {
    const req: JsonRpcRequest = { jsonrpc: '2.0', id: 3, method: 'sendMessage', params: { message: 'Hello ATLAS' } };
    const res = await routeA2A(req, mockEnv);
    expect(res.error).toBeUndefined();
    const task = res.result as { id: string; status: string; messages: { role: string; content: string }[] };
    expect(task.id).toBeTruthy();
    expect(task.status).toBe('completed');
    expect(task.messages.some((m) => m.role === 'assistant')).toBe(true);
  });

  it('getTaskStatus returns task status for existing task', async () => {
    // First create a task
    const createReq: JsonRpcRequest = { jsonrpc: '2.0', id: 4, method: 'createTask', params: { sessionId: 'sess-1', message: 'test' } };
    const createRes = await routeA2A(createReq, mockEnv);
    const task = createRes.result as { id: string };

    const statusReq: JsonRpcRequest = { jsonrpc: '2.0', id: 5, method: 'getTaskStatus', params: { taskId: task.id } };
    const statusRes = await routeA2A(statusReq, mockEnv);
    expect(statusRes.error).toBeUndefined();
    const status = statusRes.result as { id: string; status: string };
    expect(status.id).toBe(task.id);
  });

  it('unknown method returns JSON-RPC error -32601', async () => {
    const req: JsonRpcRequest = { jsonrpc: '2.0', id: 6, method: 'unknownMethod' };
    const res = await routeA2A(req, mockEnv);
    expect(res.error).toBeDefined();
    expect(res.error?.code).toBe(-32601);
  });

  it('invalid JSON-RPC request (wrong version) returns error -32600', async () => {
    const req = { jsonrpc: '1.0', id: 7, method: 'getCapabilities' } as unknown as JsonRpcRequest;
    const res = await routeA2A(req, mockEnv);
    expect(res.error).toBeDefined();
    expect(res.error?.code).toBe(-32600);
  });
});
