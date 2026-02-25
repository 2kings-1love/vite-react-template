import { useCosts } from '../hooks/useCosts';

export function CostDashboard() {
  const { costs, totalTokens, totalCost, loading } = useCosts();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem' }}>
        <StatCard label="Total Tokens" value={totalTokens.toLocaleString()} />
        <StatCard label="Total Cost" value={`$${totalCost.toFixed(4)}`} />
        <StatCard label="Sessions" value={costs.length.toString()} />
      </div>

      {loading ? (
        <p style={{ color: 'var(--atlas-muted)' }}>Loading cost data…</p>
      ) : costs.length === 0 ? (
        <p style={{ color: 'var(--atlas-muted)' }}>No cost records available yet.</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--atlas-border)' }}>
                {['Session ID', 'Tokens', 'Cost', 'Timestamp'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '0.5rem', color: 'var(--atlas-muted)', fontWeight: 500 }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {costs.map((r, i) => (
                <tr key={i} style={{ borderBottom: '1px solid var(--atlas-border)' }}>
                  <td style={{ padding: '0.5rem', fontFamily: 'monospace', fontSize: '0.8rem' }}>
                    {r.sessionId.slice(0, 12)}…
                  </td>
                  <td style={{ padding: '0.5rem' }}>{r.tokens.toLocaleString()}</td>
                  <td style={{ padding: '0.5rem' }}>${r.cost.toFixed(4)}</td>
                  <td style={{ padding: '0.5rem', color: 'var(--atlas-muted)' }}>
                    {new Date(r.timestamp).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        background: 'var(--atlas-surface)',
        borderRadius: '8px',
        padding: '1rem',
        textAlign: 'center',
      }}
    >
      <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--atlas-accent)' }}>{value}</div>
      <div style={{ fontSize: '0.8rem', color: 'var(--atlas-muted)', marginTop: '0.25rem' }}>{label}</div>
    </div>
  );
}
