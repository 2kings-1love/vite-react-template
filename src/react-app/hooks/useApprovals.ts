import { useState, useCallback, useEffect } from 'react';
import type { ApprovalItem } from '../types';

export function useApprovals() {
  const [approvals, setApprovals] = useState<ApprovalItem[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/approvals');
      if (res.ok) {
        const data = (await res.json()) as ApprovalItem[];
        setApprovals(data);
      }
    } catch {
      // silently ignore fetch errors
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const approveItem = useCallback(async (id: string) => {
    try {
      await fetch(`/api/approvals/${id}/approve`, { method: 'POST' });
      setApprovals(prev =>
        prev.map(a => (a.id === id ? { ...a, status: 'approved' as const } : a))
      );
    } catch {
      // silently ignore
    }
  }, []);

  const rejectItem = useCallback(async (id: string) => {
    try {
      await fetch(`/api/approvals/${id}/reject`, { method: 'POST' });
      setApprovals(prev =>
        prev.map(a => (a.id === id ? { ...a, status: 'rejected' as const } : a))
      );
    } catch {
      // silently ignore
    }
  }, []);

  return { approvals, loading, approveItem, rejectItem, refresh };
}
