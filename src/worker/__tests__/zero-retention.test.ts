import { describe, it, expect } from 'vitest';
import { classifyAge, isMinor, buildAgePolicy } from '../../worker/guardrails/age-tier';
import {
  FirewalledSessionStore,
  FirewalledVectorStore,
  FirewalledKnowledgeGraph,
  FirewalledCostTracker,
  FirewalledApprovalWorkflow,
} from '../../worker/guardrails/persistence-firewall';
import { InMemorySessionStore } from '../../worker/memory/session';
import { InMemoryVectorStore } from '../../worker/memory/vector';
import { InMemoryKnowledgeGraph } from '../../worker/memory/knowledge-graph';
import { InMemoryCostTracker } from '../../worker/analytics/cost-tracker';
import { InMemoryApprovalWorkflow } from '../../worker/automation/approvals';

// ─── Age Tier Classification ──────────────────────────────────────────────────

describe('Age tier classification', () => {
  it('classifies age < 13 as CHILD', () => {
    expect(classifyAge(0)).toBe('CHILD');
    expect(classifyAge(12)).toBe('CHILD');
  });

  it('classifies age 13-17 as TEEN', () => {
    expect(classifyAge(13)).toBe('TEEN');
    expect(classifyAge(17)).toBe('TEEN');
  });

  it('classifies age 18+ as ADULT', () => {
    expect(classifyAge(18)).toBe('ADULT');
    expect(classifyAge(100)).toBe('ADULT');
  });

  it('isMinor returns true for CHILD and TEEN', () => {
    expect(isMinor('CHILD')).toBe(true);
    expect(isMinor('TEEN')).toBe(true);
    expect(isMinor('ADULT')).toBe(false);
  });

  it('buildAgePolicy for ADULT allows everything', () => {
    const p = buildAgePolicy('ADULT');
    expect(p.allowOutboundA2A).toBe(true);
    expect(p.allowWebSearch).toBe(true);
    expect(p.allowMultimodal).toBe(true);
  });

  it('buildAgePolicy for CHILD blocks everything by default', () => {
    const p = buildAgePolicy('CHILD');
    expect(p.allowOutboundA2A).toBe(false);
    expect(p.allowWebSearch).toBe(false);
    expect(p.allowMultimodal).toBe(false);
  });

  it('buildAgePolicy for TEEN with guardianOverride allows outboundA2A', () => {
    const p = buildAgePolicy('TEEN', true);
    expect(p.allowOutboundA2A).toBe(true);
    expect(p.allowWebSearch).toBe(false); // still blocked
  });
});

// ─── PersistenceFirewall – write operations blocked in minor mode ──────────────

describe('FirewalledSessionStore', () => {
  it('blocks createSession', () => {
    const fw = new FirewalledSessionStore(new InMemorySessionStore());
    expect(() => fw.createSession('s1')).toThrow('minor mode');
  });

  it('blocks updateSession', () => {
    const fw = new FirewalledSessionStore(new InMemorySessionStore());
    expect(() => fw.updateSession('s1', { messages: [] })).toThrow('minor mode');
  });

  it('blocks deleteSession', () => {
    const fw = new FirewalledSessionStore(new InMemorySessionStore());
    expect(() => fw.deleteSession('s1')).toThrow('minor mode');
  });

  it('allows getSession (read)', () => {
    const inner = new InMemorySessionStore();
    inner.createSession('s1');
    const fw = new FirewalledSessionStore(inner);
    expect(fw.getSession('s1')).toBeDefined();
  });
});

describe('FirewalledVectorStore', () => {
  it('blocks store', async () => {
    const fw = new FirewalledVectorStore(new InMemoryVectorStore());
    await expect(fw.store('v1', [1, 0], {})).rejects.toThrow('minor mode');
  });

  it('allows search (read)', async () => {
    const fw = new FirewalledVectorStore(new InMemoryVectorStore());
    const results = await fw.search([1, 0], 5);
    expect(Array.isArray(results)).toBe(true);
  });
});

describe('FirewalledKnowledgeGraph', () => {
  it('blocks addNode', () => {
    const fw = new FirewalledKnowledgeGraph(new InMemoryKnowledgeGraph());
    expect(() => fw.addNode({ id: 'n1', type: 'test', label: 'Test', properties: {} })).toThrow('minor mode');
  });

  it('blocks addEdge', () => {
    const fw = new FirewalledKnowledgeGraph(new InMemoryKnowledgeGraph());
    expect(() => fw.addEdge({ id: 'e1', fromId: 'n1', toId: 'n2', type: 'rel', properties: {} })).toThrow('minor mode');
  });

  it('allows getNode and query (reads)', () => {
    const inner = new InMemoryKnowledgeGraph();
    inner.addNode({ id: 'n1', type: 'test', label: 'T', properties: {} });
    const fw = new FirewalledKnowledgeGraph(inner);
    expect(fw.getNode('n1')).toBeDefined();
    expect(fw.query().nodes.length).toBeGreaterThan(0);
  });
});

describe('FirewalledCostTracker', () => {
  it('blocks recordUsage', () => {
    const fw = new FirewalledCostTracker(new InMemoryCostTracker());
    expect(() => fw.recordUsage({
      sessionId: 's1', agentId: 'a1', inputTokens: 10, outputTokens: 5,
      costUsd: 0.001, timestamp: new Date().toISOString(), model: 'test',
    })).toThrow('minor mode');
  });

  it('allows getTotalCost and getUsageBySession (reads)', () => {
    const fw = new FirewalledCostTracker(new InMemoryCostTracker());
    expect(fw.getTotalCost()).toBe(0);
    expect(fw.getUsageBySession('s1')).toHaveLength(0);
  });
});

describe('FirewalledApprovalWorkflow', () => {
  it('blocks createApproval', () => {
    const fw = new FirewalledApprovalWorkflow(new InMemoryApprovalWorkflow());
    expect(() => fw.createApproval({ sessionId: 's1', taskId: 't1', action: 'deploy', description: 'desc' })).toThrow('minor mode');
  });

  it('blocks approve', () => {
    const fw = new FirewalledApprovalWorkflow(new InMemoryApprovalWorkflow());
    expect(() => fw.approve('some-id')).toThrow('minor mode');
  });

  it('blocks reject', () => {
    const fw = new FirewalledApprovalWorkflow(new InMemoryApprovalWorkflow());
    expect(() => fw.reject('some-id')).toThrow('minor mode');
  });

  it('allows listPendingApprovals and getApproval (reads)', () => {
    const fw = new FirewalledApprovalWorkflow(new InMemoryApprovalWorkflow());
    expect(fw.listPendingApprovals()).toHaveLength(0);
    expect(fw.getApproval('nonexistent')).toBeUndefined();
  });
});
