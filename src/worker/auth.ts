import type { Context, Next } from "hono";
import type { AppEnv } from "./types.ts";

export async function authMiddleware(
  c: Context<{ Bindings: AppEnv }>,
  next: Next
): Promise<Response | void> {
  const env = c.env;
  if (!env.AUTH_TOKEN) {
    // Dev mode: bypass auth
    await next();
    return;
  }
  const authHeader = c.req.header("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  const token = authHeader.slice(7);
  if (token !== env.AUTH_TOKEN) {
    return c.json({ error: "Forbidden" }, 403);
  }
  await next();
}
