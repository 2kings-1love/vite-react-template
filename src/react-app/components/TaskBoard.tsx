import { useState } from 'react';
import { useTasks } from '../hooks/useTasks';
import type { Task } from '../types';

const COLUMNS: { status: Task['status']; label: string }[] = [
  { status: 'todo', label: 'Todo' },
  { status: 'in_progress', label: 'In Progress' },
  { status: 'done', label: 'Done' },
  { status: 'blocked', label: 'Blocked' },
];

const STATUS_COLORS: Record<Task['status'], string> = {
  todo: '#6b7280',
  in_progress: '#3b82f6',
  done: '#10b981',
  blocked: '#ef4444',
};

export function TaskBoard() {
  const { tasks, createTask, updateTask, deleteTask } = useTasks();
  const [newTitle, setNewTitle] = useState('');

  const handleAdd = () => {
    const title = newTitle.trim();
    if (!title) return;
    createTask(title);
    setNewTitle('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <input
          className="atlas-input"
          style={{ flex: 1 }}
          placeholder="New task title…"
          value={newTitle}
          onChange={e => setNewTitle(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleAdd()}
        />
        <button className="atlas-btn" onClick={handleAdd}>Add Task</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
        {COLUMNS.map(col => {
          const colTasks = tasks.filter(t => t.status === col.status);
          return (
            <div
              key={col.status}
              style={{
                background: 'var(--atlas-surface)',
                borderRadius: '8px',
                padding: '0.75rem',
                minHeight: '200px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <span
                  style={{
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    background: STATUS_COLORS[col.status],
                    flexShrink: 0,
                  }}
                />
                <strong style={{ fontSize: '0.85rem' }}>{col.label}</strong>
                <span style={{ marginLeft: 'auto', color: 'var(--atlas-muted)', fontSize: '0.75rem' }}>
                  {colTasks.length}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {colTasks.map(task => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onStatusChange={status => updateTask(task.id, { status })}
                    onDelete={() => deleteTask(task.id)}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface TaskCardProps {
  task: Task;
  onStatusChange: (status: Task['status']) => void;
  onDelete: () => void;
}

function TaskCard({ task, onStatusChange, onDelete }: TaskCardProps) {
  return (
    <div
      style={{
        background: 'var(--atlas-card)',
        borderRadius: '6px',
        padding: '0.6rem',
        fontSize: '0.85rem',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.25rem' }}>
        <span style={{ flex: 1, wordBreak: 'break-word' }}>{task.title}</span>
        <button
          onClick={onDelete}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--atlas-muted)',
            padding: '0 0.2rem',
            fontSize: '0.9rem',
            lineHeight: 1,
          }}
          title="Delete task"
        >
          ×
        </button>
      </div>
      <select
        value={task.status}
        onChange={e => onStatusChange(e.target.value as Task['status'])}
        style={{
          marginTop: '0.4rem',
          width: '100%',
          fontSize: '0.75rem',
          background: 'var(--atlas-surface)',
          color: 'var(--atlas-text)',
          border: '1px solid var(--atlas-border)',
          borderRadius: '4px',
          padding: '0.2rem',
          cursor: 'pointer',
        }}
      >
        {COLUMNS.map(c => (
          <option key={c.status} value={c.status}>{c.label}</option>
        ))}
      </select>
    </div>
  );
}
