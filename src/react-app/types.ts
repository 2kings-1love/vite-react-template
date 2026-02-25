export type Mode = 'research' | 'engineer' | 'tasks' | 'hybrid';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface Task {
  id: string;
  title: string;
  status: 'todo' | 'in_progress' | 'done' | 'blocked';
  description?: string;
  createdAt: number;
}

export interface CostRecord {
  sessionId: string;
  tokens: number;
  cost: number;
  timestamp: number;
}

export interface ApprovalItem {
  id: string;
  action: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: number;
}

export interface KGNode {
  id: string;
  label: string;
  type: string;
}

export interface KGEdge {
  source: string;
  target: string;
  label: string;
}
