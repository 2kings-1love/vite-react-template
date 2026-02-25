import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { PolicyEngine, resetPolicyEngine, getPolicyEngine } from '../../worker/policy/policy-engine';

describe('PolicyEngine – local default policy', () => {
  it('loads default policy with version 1.0.0', () => {
    const engine = new PolicyEngine(undefined);
    const policy = engine.getPolicy();
    expect(policy.version).toBe('1.0.0');
    expect(policy.source).toBe('local');
  });

  it('status returns correct version and null lastRefreshedAt before any refresh', () => {
    const engine = new PolicyEngine(undefined);
    const status = engine.getStatus();
    expect(status.version).toBe('1.0.0');
    expect(status.lastRefreshedAt).toBeNull();
    expect(status.nextRefreshAt).toBeNull(); // no feed URL
  });

  it('isAllowed for ADULT returns true for outboundA2A', () => {
    const engine = new PolicyEngine(undefined);
    expect(engine.isAllowed('outboundA2A', 'ADULT')).toBe(true);
  });

  it('isAllowed for CHILD returns false for outboundA2A', () => {
    const engine = new PolicyEngine(undefined);
    expect(engine.isAllowed('outboundA2A', 'CHILD')).toBe(false);
  });

  it('isAllowed for TEEN returns false for webSearch', () => {
    const engine = new PolicyEngine(undefined);
    expect(engine.isAllowed('webSearch', 'TEEN')).toBe(false);
  });
});

describe('PolicyEngine – remote feed refresh', () => {
  beforeEach(() => {
    resetPolicyEngine();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    resetPolicyEngine();
  });

  it('refresh fetches remote policy on 200', async () => {
    const remotePolicyBundle = {
      version: '2.0.0',
      effectiveDate: '2025-06-01T00:00:00Z',
      source: 'remote',
      rules: {
        retention: { CHILD: 'none', TEEN: 'none', ADULT: 'standard' },
        logging: { CHILD: 'ephemeral', TEEN: 'ephemeral', ADULT: 'standard' },
        outboundA2A: { CHILD: 'blocked', TEEN: 'blocked', ADULT: 'allowed' },
        webSearch: { CHILD: 'blocked', TEEN: 'blocked', ADULT: 'allowed' },
        multimodal: { CHILD: 'blocked', TEEN: 'blocked', ADULT: 'allowed' },
        guardianOverride: { CHILD: 'disabled', TEEN: 'enabled', ADULT: 'n/a' },
      },
    };

    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: { get: () => '"etag-1"' },
      json: async () => remotePolicyBundle,
    } as unknown as Response);
    vi.stubGlobal('fetch', mockFetch);

    const engine = new PolicyEngine('https://example.com/policy.json');
    await engine.refresh();

    const policy = engine.getPolicy();
    expect(policy.version).toBe('2.0.0');
    expect(policy.source).toBe('https://example.com/policy.json');

    const status = engine.getStatus();
    expect(status.version).toBe('2.0.0');
    expect(status.lastRefreshedAt).not.toBeNull();
  });

  it('refresh keeps current policy on 304 Not Modified', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 304,
      headers: { get: () => null },
      json: async () => ({}),
    } as unknown as Response);
    vi.stubGlobal('fetch', mockFetch);

    const engine = new PolicyEngine('https://example.com/policy.json');
    await engine.refresh();

    // Should still be the default policy
    expect(engine.getPolicy().version).toBe('1.0.0');
    expect(engine.getStatus().lastRefreshedAt).not.toBeNull();
  });

  it('refresh keeps current policy on fetch error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network error')));

    const engine = new PolicyEngine('https://example.com/policy.json');
    await engine.refresh();

    expect(engine.getPolicy().version).toBe('1.0.0');
  });

  it('status returns nextRefreshAt when feedUrl is set', () => {
    const engine = new PolicyEngine('https://example.com/policy.json');
    const status = engine.getStatus();
    expect(status.nextRefreshAt).not.toBeNull();
  });

  it('getPolicyEngine returns singleton', () => {
    const a = getPolicyEngine();
    const b = getPolicyEngine();
    expect(a).toBe(b);
  });
});
