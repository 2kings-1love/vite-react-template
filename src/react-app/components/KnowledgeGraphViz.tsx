import type { KGNode, KGEdge } from '../types';

const SAMPLE_NODES: KGNode[] = [
  { id: '1', label: 'ATLAS', type: 'system' },
  { id: '2', label: 'Research', type: 'mode' },
  { id: '3', label: 'Engineer', type: 'mode' },
  { id: '4', label: 'Tasks', type: 'mode' },
  { id: '5', label: 'Knowledge', type: 'concept' },
  { id: '6', label: 'Agent', type: 'entity' },
];

const SAMPLE_EDGES: KGEdge[] = [
  { source: '1', target: '2', label: 'has mode' },
  { source: '1', target: '3', label: 'has mode' },
  { source: '1', target: '4', label: 'has mode' },
  { source: '1', target: '6', label: 'uses' },
  { source: '6', target: '5', label: 'builds' },
  { source: '2', target: '5', label: 'produces' },
];

const TYPE_COLORS: Record<string, string> = {
  system: '#6366f1',
  mode: '#3b82f6',
  concept: '#10b981',
  entity: '#f59e0b',
};

interface KnowledgeGraphVizProps {
  nodes?: KGNode[];
  edges?: KGEdge[];
}

interface NodePos {
  x: number;
  y: number;
}

function computeLayout(nodes: KGNode[], width: number, height: number): Record<string, NodePos> {
  const positions: Record<string, NodePos> = {};
  const cx = width / 2;
  const cy = height / 2;
  const r = Math.min(width, height) * 0.35;
  nodes.forEach((node, i) => {
    if (i === 0) {
      positions[node.id] = { x: cx, y: cy };
    } else {
      const angle = ((i - 1) / (nodes.length - 1)) * 2 * Math.PI;
      positions[node.id] = {
        x: cx + r * Math.cos(angle),
        y: cy + r * Math.sin(angle),
      };
    }
  });
  return positions;
}

export function KnowledgeGraphViz({ nodes, edges }: KnowledgeGraphVizProps) {
  const displayNodes = nodes && nodes.length > 0 ? nodes : SAMPLE_NODES;
  const displayEdges = edges && edges.length > 0 ? edges : SAMPLE_EDGES;

  const width = 600;
  const height = 380;
  const positions = computeLayout(displayNodes, width, height);

  return (
    <div style={{ background: 'var(--atlas-surface)', borderRadius: '8px', padding: '1rem', overflow: 'auto' }}>
      {(!nodes || nodes.length === 0) && (
        <p style={{ color: 'var(--atlas-muted)', fontSize: '0.8rem', marginBottom: '0.5rem' }}>
          Showing sample knowledge graph
        </p>
      )}
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: '100%', maxWidth: `${width}px`, height: 'auto', display: 'block', margin: '0 auto' }}
      >
        <defs>
          <marker id="arrow" markerWidth="8" markerHeight="8" refX="14" refY="3" orient="auto">
            <path d="M0,0 L0,6 L8,3 z" fill="var(--atlas-muted)" />
          </marker>
        </defs>

        {displayEdges.map((edge, i) => {
          const from = positions[edge.source];
          const to = positions[edge.target];
          if (!from || !to) return null;
          const mx = (from.x + to.x) / 2;
          const my = (from.y + to.y) / 2;
          return (
            <g key={i}>
              <line
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke="var(--atlas-border)"
                strokeWidth={1.5}
                markerEnd="url(#arrow)"
              />
              <text x={mx} y={my - 4} textAnchor="middle" fontSize={10} fill="var(--atlas-muted)">
                {edge.label}
              </text>
            </g>
          );
        })}

        {displayNodes.map(node => {
          const pos = positions[node.id];
          if (!pos) return null;
          const color = TYPE_COLORS[node.type] ?? '#888';
          return (
            <g key={node.id}>
              <circle cx={pos.x} cy={pos.y} r={22} fill={color} opacity={0.85} />
              <text
                x={pos.x}
                y={pos.y + 4}
                textAnchor="middle"
                fontSize={11}
                fill="#fff"
                fontWeight="bold"
              >
                {node.label.length > 8 ? node.label.slice(0, 7) + '…' : node.label}
              </text>
            </g>
          );
        })}
      </svg>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '0.75rem' }}>
        {Object.entries(TYPE_COLORS).map(([type, color]) => (
          <div key={type} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.75rem' }}>
            <span style={{ width: 12, height: 12, borderRadius: '50%', background: color, display: 'inline-block' }} />
            {type}
          </div>
        ))}
      </div>
    </div>
  );
}
