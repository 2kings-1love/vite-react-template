import type { Mode } from '../types';

const MODES: { value: Mode; label: string }[] = [
  { value: 'research', label: 'Research' },
  { value: 'engineer', label: 'Engineer' },
  { value: 'tasks', label: 'Tasks' },
  { value: 'hybrid', label: 'Hybrid' },
];

interface ModeSelectorProps {
  mode: Mode;
  onModeChange: (mode: Mode) => void;
}

export function ModeSelector({ mode, onModeChange }: ModeSelectorProps) {
  return (
    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
      {MODES.map(m => (
        <button
          key={m.value}
          onClick={() => onModeChange(m.value)}
          style={{
            padding: '0.4rem 1rem',
            borderRadius: '20px',
            border: '1px solid var(--atlas-accent)',
            background: mode === m.value ? 'var(--atlas-accent)' : 'transparent',
            color: mode === m.value ? '#fff' : 'var(--atlas-accent)',
            cursor: 'pointer',
            fontWeight: 500,
            fontSize: '0.85rem',
            transition: 'all 0.2s',
          }}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}
