import { useState, useEffect } from 'react';
import type { CostRecord } from '../types';

export function useCosts() {
  const [costs, setCosts] = useState<CostRecord[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch('/api/costs')
      .then(res => (res.ok ? (res.json() as Promise<CostRecord[]>) : Promise.resolve([])))
      .then(data => setCosts(data))
      .catch(() => setCosts([]))
      .finally(() => setLoading(false));
  }, []);

  const totalTokens = costs.reduce((sum, r) => sum + r.tokens, 0);
  const totalCost = costs.reduce((sum, r) => sum + r.cost, 0);

  return { costs, totalTokens, totalCost, loading };
}
