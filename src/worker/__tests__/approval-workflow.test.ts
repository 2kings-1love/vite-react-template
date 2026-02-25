import { describe, it, expect } from 'vitest';
import { InMemoryApprovalWorkflow } from '../../worker/automation/approvals';

describe('InMemoryApprovalWorkflow', () => {
  it('createApproval returns an approval with status pending', () => {
    const wf = new InMemoryApprovalWorkflow();
    const approval = wf.createApproval({
      sessionId: 's1',
      taskId: 't1',
      action: 'deploy',
      description: 'Deploy to production',
    });
    expect(approval.id).toBeTruthy();
    expect(approval.status).toBe('pending');
    expect(approval.sessionId).toBe('s1');
    expect(approval.taskId).toBe('t1');
    expect(approval.createdAt).toBeTruthy();
  });

  it('getApproval retrieves the approval by id', () => {
    const wf = new InMemoryApprovalWorkflow();
    const created = wf.createApproval({ sessionId: 's1', taskId: 't1', action: 'deploy', description: 'desc' });
    const found = wf.getApproval(created.id);
    expect(found).toBeDefined();
    expect(found?.id).toBe(created.id);
  });

  it('listPendingApprovals returns only pending ones', () => {
    const wf = new InMemoryApprovalWorkflow();
    const a1 = wf.createApproval({ sessionId: 's1', taskId: 't1', action: 'deploy', description: 'desc' });
    const a2 = wf.createApproval({ sessionId: 's2', taskId: 't2', action: 'delete', description: 'desc' });
    wf.approve(a1.id, 'admin');
    const pending = wf.listPendingApprovals();
    expect(pending).toHaveLength(1);
    expect(pending[0].id).toBe(a2.id);
  });

  it('approve changes status to approved', () => {
    const wf = new InMemoryApprovalWorkflow();
    const approval = wf.createApproval({ sessionId: 's1', taskId: 't1', action: 'deploy', description: 'desc' });
    const result = wf.approve(approval.id, 'admin');
    expect(result?.status).toBe('approved');
    expect(result?.resolvedBy).toBe('admin');
    expect(result?.resolvedAt).toBeTruthy();
  });

  it('reject changes status to rejected', () => {
    const wf = new InMemoryApprovalWorkflow();
    const approval = wf.createApproval({ sessionId: 's1', taskId: 't1', action: 'deploy', description: 'desc' });
    const result = wf.reject(approval.id, 'admin');
    expect(result?.status).toBe('rejected');
    expect(result?.resolvedBy).toBe('admin');
  });

  it('rejecting a non-existent approval returns undefined', () => {
    const wf = new InMemoryApprovalWorkflow();
    const result = wf.reject('nonexistent-id');
    expect(result).toBeUndefined();
  });
});
