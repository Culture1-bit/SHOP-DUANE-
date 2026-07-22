/**
 * Server-only database helper that queries the team's shared SQLite database
 * via the `team-db` CLI. This is the only way to access the database from
 * server-side code — it syncs with Turso so all team members see the same data.
 *
 * Use it only inside a `createServerFn()` handler or an `src/routes/api/*` route.
 *
 * @example
 * import { createServerFn } from "@tanstack/react-start";
 * import { db } from "~/db";
 *
 * const getProducts = createServerFn({ method: "GET" }).handler(async () => {
 *   return db("SELECT * FROM products WHERE category = 'clothing'");
 * });
 */

// Use a runtime-only require that bundlers cannot statically trace.
// This keeps the module importable from client code without pulling
// Node.js built-ins into the browser bundle.
function getExecSync() {
  // The "require" reference is intentionally opaque to bundlers.
  // eslint-disable-next-line no-eval
  const cp = eval('require("node:child_process")');
  return cp.execSync;
}

export function db(sql: string): any[] {
  try {
    const execSync = getExecSync();
    const result = execSync(`team-db "${sql.replace(/\"/g, '\\"')}"`, {
      encoding: "utf-8",
      maxBuffer: 10 * 1024 * 1024,
    });
    return JSON.parse(result.trim());
  } catch (err: any) {
    console.error("DB error:", err.message);
    throw new Error(`Database query failed: ${err.message}`);
  }
}

/**
 * Run an INSERT/UPDATE/DELETE query.
 */
export function dbExec(sql: string): { changes: number; lastInsertRowid?: number } {
  try {
    const execSync = getExecSync();
    const result = execSync(`team-db "${sql.replace(/\"/g, '\\"')}"`, {
      encoding: "utf-8",
      maxBuffer: 10 * 1024 * 1024,
    });
    const parsed = JSON.parse(result.trim());
    return { changes: Array.isArray(parsed) ? parsed.length : 1 };
  } catch (err: any) {
    console.error("DB exec error:", err.message);
    throw new Error(`Database write failed: ${err.message}`);
  }
}