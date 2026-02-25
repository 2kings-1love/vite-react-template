export interface SubTask {
  id: string;
  title: string;
  description: string;
  priority: "high" | "medium" | "low";
  estimatedMinutes: number;
}

export interface TaskPlan {
  title: string;
  subtasks: SubTask[];
}

export class TaskManagerAgent {
  async plan(description: string): Promise<string> {
    // TODO: Integrate Gemini for intelligent task decomposition
    const plan: TaskPlan = {
      title: `Plan for: ${description}`,
      subtasks: [
        {
          id: "subtask-1",
          title: "Research and gather requirements",
          description: "Understand the full scope of the task",
          priority: "high",
          estimatedMinutes: 30,
        },
        {
          id: "subtask-2",
          title: "Design solution",
          description: "Create a design for the solution",
          priority: "high",
          estimatedMinutes: 60,
        },
        {
          id: "subtask-3",
          title: "Implement and test",
          description: "Build and validate the solution",
          priority: "medium",
          estimatedMinutes: 120,
        },
      ],
    };

    const lines = [`## ${plan.title}\n`];
    for (const st of plan.subtasks) {
      lines.push(`### [${st.priority.toUpperCase()}] ${st.title}`);
      lines.push(`${st.description} (~${st.estimatedMinutes} min)\n`);
    }
    return lines.join("\n");
  }
}
