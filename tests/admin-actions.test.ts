/// <reference types="vite/client" />
import { beforeEach, describe, expect, it, vi } from "vitest";

const { sql, getSession } = vi.hoisted(() => ({ sql: vi.fn(), getSession: vi.fn() }));

vi.mock("server-only", () => ({}));
// Next.js supplies cache(); plain React 18 does not export it.
vi.mock("react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react")>()),
  cache: <T>(fn: T) => fn,
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECT ${url}`);
  },
}));
vi.mock("@/lib/db", () => ({ sql }));
vi.mock("@/lib/auth/server", () => ({ getSession }));

type Action = (...args: unknown[]) => Promise<unknown>;

// Every action file in an admin section is picked up here, so a new action
// that forgets requireAdmin() fails this suite.
const files = import.meta.glob<Record<string, Action>>("../app/admin/*/*/**/actions.ts", { eager: true });

const actions = Object.entries(files).flatMap(([file, exports]) =>
  Object.entries(exports).map(([name, action]) => ({
    label: `${file.split("/").at(-2)}/${name}`,
    action,
  })),
);

function call(action: Action) {
  const form = new FormData();
  form.set("sellImagePath", "/api/images/1");
  // Most actions take record ids before the form; the form is always last.
  const args = action.length <= 1 ? [form] : [...Array(action.length - 1).fill("id-1"), form];
  return action(...args);
}

beforeEach(() => {
  sql.mockReset().mockResolvedValue([]);
  getSession.mockReset();
});

it("finds the admin actions", () => {
  expect(actions.length).toBeGreaterThanOrEqual(16);
});

describe.each(actions)("$label", ({ action }) => {
  it("refuses a visitor who is not signed in", async () => {
    getSession.mockResolvedValue(null);
    await expect(call(action)).rejects.toThrow("REDIRECT /admin/login");
    expect(sql).not.toHaveBeenCalled();
  });

  it("refuses a signed-in user who is not an admin", async () => {
    getSession.mockResolvedValue({ user: { id: "u1", email: "a@example.com", name: null, role: "user" } });
    await expect(call(action)).rejects.toThrow("REDIRECT /admin/login?error=");
    expect(sql).not.toHaveBeenCalled();
  });

  it("lets an admin through to the database", async () => {
    getSession.mockResolvedValue({ user: { id: "u1", email: "a@example.com", name: null, role: "admin" } });
    // Redirects after saving, and "not found" on the empty fake database, are expected.
    await call(action).catch(() => undefined);
    expect(sql).toHaveBeenCalled();
  });
});
