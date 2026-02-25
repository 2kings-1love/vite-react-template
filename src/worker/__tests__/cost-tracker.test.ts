import { describe, it, expect } from 'vitest';
import { InMemoryCostTracker } from '../../worker/analytics/cost-tracker';

describe('InMemoryCostTracker', () => {
  it('recordUsage stores a record and returns it with an id', () => {
    const tracker = new InMemoryCostTracker();
    const record = tracker.recordUsage({
      sessionId: 's1',
      agentId: 'agent1',
      inputTokens: 100,
      outputTokens: 50,
      costUsd: 0.002,
      timestamp: new Date().toISOString(),
      model: 'gemini-pro',
    });
    expect(record.id).toBeTruthy();
    expect(record.sessionId).toBe('s1');
    expect(record.costUsd).toBe(0.002);
  });

  it('getTotalCost returns sum of all costs', () => {
    const tracker = new InMemoryCostTracker();
    tracker.recordUsage({ sessionId: 's1', agentId: 'a1', inputTokens: 100, outputTokens: 50, costUsd: 0.001, timestamp: new Date().toISOString(), model: 'gemini-pro' });
    tracker.recordUsage({ sessionId: 's2', agentId: 'a2', inputTokens: 200, outputTokens: 100, costUsd: 0.003, timestamp: new Date().toISOString(), model: 'gemini-pro' });
    expect(tracker.getTotalCost()).toBeCloseTo(0.004);
  });

  it('getUsageBySession returns only records for that session', () => {
    const tracker = new InMemoryCostTracker();
    tracker.recordUsage({ sessionId: 's1', agentId: 'a1', inputTokens: 100, outputTokens: 50, costUsd: 0.001, timestamp: new Date().toISOString(), model: 'gemini-pro' });
    tracker.recordUsage({ sessionId: 's2', agentId: 'a2', inputTokens: 200, outputTokens: 100, costUsd: 0.003, timestamp: new Date().toISOString(), model: 'gemini-pro' });
    tracker.recordUsage({ sessionId: 's1', agentId: 'a3', inputTokens: 50, outputTokens: 25, costUsd: 0.0005, timestamp: new Date().toISOString(), model: 'gemini-pro' });
    const s1Records = tracker.getUsageBySession('s1');
    expect(s1Records).toHaveLength(2);
    expect(s1Records.every((r) => r.sessionId === 's1')).toBe(true);
  });

  it('multiple sessions are tracked independently', () => {
    const tracker = new InMemoryCostTracker();
    tracker.recordUsage({ sessionId: 'alpha', agentId: 'a1', inputTokens: 100, outputTokens: 50, costUsd: 0.01, timestamp: new Date().toISOString(), model: 'gemini-pro' });
    tracker.recordUsage({ sessionId: 'beta', agentId: 'a2', inputTokens: 100, outputTokens: 50, costUsd: 0.02, timestamp: new Date().toISOString(), model: 'gemini-pro' });
    expect(tracker.getUsageBySession('alpha')).toHaveLength(1);
    expect(tracker.getUsageBySession('beta')).toHaveLength(1);
    expect(tracker.getUsageBySession('gamma')).toHaveLength(0);
  });
});
