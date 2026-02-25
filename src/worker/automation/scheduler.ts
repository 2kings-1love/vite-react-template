export interface ScheduledTask {
  id: string;
  name: string;
  cronExpression?: string;
  runAt?: string;
  payload: Record<string, unknown>;
  createdAt: string;
  lastRunAt?: string;
}

export interface TaskScheduler {
  schedule(task: Omit<ScheduledTask, "id" | "createdAt">): ScheduledTask;
  cancel(id: string): boolean;
  listTasks(): ScheduledTask[];
}

export class InMemoryScheduler implements TaskScheduler {
  private tasks = new Map<string, ScheduledTask>();

  schedule(task: Omit<ScheduledTask, "id" | "createdAt">): ScheduledTask {
    const id = crypto.randomUUID();
    const scheduled: ScheduledTask = {
      ...task,
      id,
      createdAt: new Date().toISOString(),
    };
    this.tasks.set(id, scheduled);
    return scheduled;
  }

  cancel(id: string): boolean {
    return this.tasks.delete(id);
  }

  listTasks(): ScheduledTask[] {
    return Array.from(this.tasks.values());
  }
}

// TODO: Implement CloudflareQueuesScheduler when QUEUES_ENABLED=true
export class CloudflareQueuesScheduler implements TaskScheduler {
  private fallback = new InMemoryScheduler();

  schedule(task: Omit<ScheduledTask, "id" | "createdAt">): ScheduledTask {
    // TODO: Use Cloudflare Queues to enqueue the task
    return this.fallback.schedule(task);
  }

  cancel(id: string): boolean {
    return this.fallback.cancel(id);
  }

  listTasks(): ScheduledTask[] {
    return this.fallback.listTasks();
  }
}

export function createScheduler(queuesEnabled?: string): TaskScheduler {
  if (queuesEnabled === "true") return new CloudflareQueuesScheduler();
  return new InMemoryScheduler();
}
