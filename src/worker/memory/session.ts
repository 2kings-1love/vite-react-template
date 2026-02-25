import type { Session, TaskMessage } from "../types.ts";

export interface SessionStore {
  createSession(id: string): Session;
  getSession(id: string): Session | undefined;
  updateSession(id: string, updates: Partial<Pick<Session, "messages" | "state">>): Session | undefined;
  deleteSession(id: string): boolean;
}

export class InMemorySessionStore implements SessionStore {
  private sessions = new Map<string, Session>();

  createSession(id: string): Session {
    const session: Session = {
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: [],
      state: {},
    };
    this.sessions.set(id, session);
    return session;
  }

  getSession(id: string): Session | undefined {
    return this.sessions.get(id);
  }

  updateSession(id: string, updates: Partial<Pick<Session, "messages" | "state">>): Session | undefined {
    const session = this.sessions.get(id);
    if (!session) return undefined;
    if (updates.messages) session.messages = updates.messages;
    if (updates.state) session.state = updates.state;
    session.updatedAt = new Date().toISOString();
    this.sessions.set(id, session);
    return session;
  }

  deleteSession(id: string): boolean {
    return this.sessions.delete(id);
  }

  appendMessage(sessionId: string, message: TaskMessage): Session | undefined {
    const session = this.sessions.get(sessionId);
    if (!session) return undefined;
    session.messages.push(message);
    session.updatedAt = new Date().toISOString();
    return session;
  }
}
