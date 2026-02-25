import { describe, it, expect } from 'vitest';
import { CoordinatorAgent } from '../../worker/agents/coordinator';
import { buildAgePolicy } from '../../worker/guardrails/age-tier';
import { RemoteAgentsRegistry } from '../../worker/a2a/outbound-client';

describe('Outbound A2A – minor mode blocking', () => {
  it('blocks outbound A2A for CHILD sessions', async () => {
    const coordinator = new CoordinatorAgent();
    const childPolicy = buildAgePolicy('CHILD');
    const result = await coordinator.route('send remote request to external agent', childPolicy);
    expect(result.agentUsed).toBe('compliance');
    expect(result.response).toContain('not allowed for minor sessions');
  });

  it('blocks outbound A2A for TEEN sessions without guardian override', async () => {
    const coordinator = new CoordinatorAgent();
    const teenPolicy = buildAgePolicy('TEEN', false);
    const result = await coordinator.route('remote task for external agent', teenPolicy);
    expect(result.agentUsed).toBe('compliance');
    expect(result.response).toContain('not allowed for minor sessions');
  });

  it('allows outbound A2A for TEEN with guardian override (but no remote registered)', async () => {
    const registry = new RemoteAgentsRegistry();
    const coordinator = new CoordinatorAgent(registry);
    // No remote agents registered, so it falls through to normal routing
    const teenPolicy = buildAgePolicy('TEEN', true);
    const result = await coordinator.route('remote request something', teenPolicy);
    // With guardian override and no registered remote agents it routes normally
    expect(result.agentUsed).not.toBe('compliance');
  });

  it('allows outbound A2A for ADULT sessions', async () => {
    const registry = new RemoteAgentsRegistry();
    const coordinator = new CoordinatorAgent(registry);
    const adultPolicy = buildAgePolicy('ADULT');
    // No remote agents registered - just check it does NOT block on compliance for A2A
    const result = await coordinator.route('remote request something', adultPolicy);
    expect(result.agentUsed).not.toBe('compliance');
  });

  it('no outbound calls without agePolicy (defaults to adult-like behavior)', async () => {
    const coordinator = new CoordinatorAgent();
    const result = await coordinator.route('Hello ATLAS');
    // Should succeed without compliance block
    expect(result.agentUsed).not.toBe('compliance');
  });
});

describe('RemoteAgentsRegistry', () => {
  it('add and list remote agents', () => {
    const registry = new RemoteAgentsRegistry();
    const agent = registry.add({ name: 'TestAgent', endpoint: 'https://example.com/a2a' });
    expect(agent.id).toBeTruthy();
    expect(agent.name).toBe('TestAgent');
    expect(registry.list()).toHaveLength(1);
  });

  it('remove a remote agent', () => {
    const registry = new RemoteAgentsRegistry();
    const agent = registry.add({ name: 'TestAgent', endpoint: 'https://example.com/a2a' });
    expect(registry.remove(agent.id)).toBe(true);
    expect(registry.list()).toHaveLength(0);
  });

  it('remove returns false for non-existent id', () => {
    const registry = new RemoteAgentsRegistry();
    expect(registry.remove('nonexistent')).toBe(false);
  });

  it('get returns agent by id', () => {
    const registry = new RemoteAgentsRegistry();
    const agent = registry.add({ name: 'A', endpoint: 'https://a.example.com/a2a' });
    expect(registry.get(agent.id)?.name).toBe('A');
  });
});
