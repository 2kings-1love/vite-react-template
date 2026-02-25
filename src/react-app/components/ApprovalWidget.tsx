import { useApprovals } from '../hooks/useApprovals';

export function ApprovalWidget() {
  const { approvals, loading, approveItem, rejectItem, refresh } = useApprovals();
  const pending = approvals.filter(a => a.status === 'pending');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ color: 'var(--atlas-muted)', fontSize: '0.85rem' }}>
          {pending.length} pending approval{pending.length !== 1 ? 's' : ''}
        </span>
        <button className="atlas-btn-ghost" onClick={() => void refresh()} style={{ fontSize: '0.8rem' }}>
          Refresh
        </button>
      </div>

      {loading ? (
        <p style={{ color: 'var(--atlas-muted)' }}>Loading approvals…</p>
      ) : approvals.length === 0 ? (
        <p style={{ color: 'var(--atlas-muted)' }}>No approval requests.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {approvals.map(item => (
            <div
              key={item.id}
              style={{
                background: 'var(--atlas-surface)',
                borderRadius: '8px',
                padding: '0.75rem 1rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '1rem',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 500, fontSize: '0.9rem' }}>{item.action}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--atlas-muted)', marginTop: '0.2rem' }}>
                  {new Date(item.createdAt).toLocaleString()}
                </div>
              </div>

              <StatusBadge status={item.status} />

              {item.status === 'pending' && (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    className="atlas-btn"
                    style={{ fontSize: '0.8rem', padding: '0.3rem 0.75rem', background: '#10b981' }}
                    onClick={() => void approveItem(item.id)}
                  >
                    Approve
                  </button>
                  <button
                    className="atlas-btn"
                    style={{ fontSize: '0.8rem', padding: '0.3rem 0.75rem', background: '#ef4444' }}
                    onClick={() => void rejectItem(item.id)}
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: 'pending' | 'approved' | 'rejected' }) {
  const colors = {
    pending: { bg: '#f59e0b22', color: '#f59e0b' },
    approved: { bg: '#10b98122', color: '#10b981' },
    rejected: { bg: '#ef444422', color: '#ef4444' },
  };
  const c = colors[status];
  return (
    <span
      style={{
        padding: '0.2rem 0.6rem',
        borderRadius: '12px',
        fontSize: '0.75rem',
        fontWeight: 600,
        background: c.bg,
        color: c.color,
        textTransform: 'capitalize',
      }}
    >
      {status}
    </span>
  );
}
