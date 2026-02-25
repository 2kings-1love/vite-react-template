import { useState, useCallback } from 'react';
import type { Task } from '../types';

let taskIdCounter = 0;
const nextId = () => `task-${Date.now()}-${++taskIdCounter}`;

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);

  const createTask = useCallback((title: string, description?: string) => {
    const task: Task = {
      id: nextId(),
      title,
      status: 'todo',
      description,
      createdAt: Date.now(),
    };
    setTasks(prev => [...prev, task]);
  }, []);

  const updateTask = useCallback((id: string, updates: Partial<Omit<Task, 'id' | 'createdAt'>>) => {
    setTasks(prev =>
      prev.map(t => (t.id === id ? { ...t, ...updates } : t))
    );
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  }, []);

  return { tasks, createTask, updateTask, deleteTask };
}
