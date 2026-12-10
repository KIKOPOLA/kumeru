import { beforeEach, describe, expect, it, vi } from "vitest";

const state = {
  users: [],
  session: {},
};

vi.mock("@/lib/db", () => ({
  isDatabaseUnavailable: () => false,
  prisma: {
    user: {
      findUnique: vi.fn(async ({ where, select }) => {
        const found = state.users.find(
          (u) => (where.id && u.id === where.id) || (where.email && u.email === where.email)
        );
        if (!found) return null;
        if (!select) return { ...found };
        return Object.fromEntries(Object.keys(select).filter((k) => select[k]).map((k) => [k, found[k]]));
      }),
      create: vi.fn(async ({ data, select }) => {
        if (state.users.some((u) => u.email === data.email)) {
          const err = new Error("Unique constraint");
          err.code = "P2002";
          throw err;
        }
        const created = {
          id: `usr_${state.users.length + 1}`,
          createdAt: new Date("2026-12-10T00:00:00Z"),
          updatedAt: new Date("2026-12-10T00:00:00Z"),
          ...data,
        };
        state.users.push(created);
        if (!select) return created;
        return Object.fromEntries(Object.keys(select).filter((k) => select[k]).map((k) => [k, created[k]]));
      }),
      update: vi.fn(async ({ where, data, select }) => {
        const idx = state.users.findIndex((u) => u.id === where.id);
        state.users[idx] = { ...state.users[idx], ...data };
        const updated = state.users[idx];
        if (!select) return updated;
        return Object.fromEntries(Object.keys(select).filter((k) => select[k]).map((k) => [k, updated[k]]));
      }),
    },
  },
}));

vi.mock("@/lib/session", () => ({
  getSession: vi.fn(async () => state.session),
  createSession: vi.fn(async (userId) => {
    state.session = { userId };
  }),
  destroySession: vi.fn(async () => {
    state.session = {};
  }),
}));

describe("Authentication, Session & RBAC", () => {
  beforeEach(() => {
    state.users = [];
    state.session = {};
  });

  it("registers user with hashed password, forces USER role, and blocks duplicate email", async () => {
    const { registerUser, verifyCredentials } = await import("@/services/user-service");

    const user = await registerUser({
      name: "Demo User",
      email: "user@kumeru.test",
      password: "User123!",
    });

    expect(user.role).toBe("USER");
    expect(user.passwordHash).toBeUndefined();
    expect(state.users[0].passwordHash).not.toBe("User123!");
    expect(state.users[0].passwordHash.startsWith("$2")).toBe(true);

    await expect(
      registerUser({
        name: "Another User",
        email: "user@kumeru.test",
        password: "User123!",
      })
    ).rejects.toThrow(/Email sudah terdaftar/i);

    const wrongPw = await verifyCredentials({
      email: "user@kumeru.test",
      password: "WrongPassword99",
    });
    expect(wrongPw).toBeNull();

    const validLogin = await verifyCredentials({
      email: "user@kumeru.test",
      password: "User123!",
    });
    expect(validLogin?.id).toBe(user.id);
    expect(validLogin?.passwordHash).toBeUndefined();
  });

  it("handles login, session lookup, and logout via API routes", async () => {
    const { POST: registerRoute } = await import("@/app/api/auth/register/route");
    const { POST: loginRoute } = await import("@/app/api/auth/login/route");
    const { POST: logoutRoute } = await import("@/app/api/auth/logout/route");

    const regRes = await registerRoute(
      new Request("http://localhost:3000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Siti Aminah",
          email: "siti@kumeru.test",
          password: "User123!",
          confirmPassword: "User123!",
        }),
      })
    );
    expect(regRes.status).toBe(201);
    expect(state.session.userId).toBeDefined();

    const outRes = await logoutRoute();
    expect(outRes.status).toBe(200);
    expect(state.session.userId).toBeUndefined();

    const badLogin = await loginRoute(
      new Request("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "siti@kumeru.test", password: "WrongPassword1" }),
      })
    );
    expect(badLogin.status).toBe(401);

    const goodLogin = await loginRoute(
      new Request("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "siti@kumeru.test", password: "User123!" }),
      })
    );
    expect(goodLogin.status).toBe(200);
    expect(state.session.userId).toBeDefined();
  });

  it("blocks unauthenticated and regular USER role from Admin guards and event creation", async () => {
    const { hashPassword } = await import("@/services/user-service");
    const { POST: createEventRoute } = await import("@/app/api/events/route");
    const { POST: createCategoryRoute } = await import("@/app/api/categories/route");

    state.users.push(
      {
        id: "usr_regular",
        name: "Regular User",
        email: "user@kumeru.test",
        passwordHash: await hashPassword("User123!"),
        role: "USER",
        createdAt: new Date(),
      },
      {
        id: "usr_admin",
        name: "Admin User",
        email: "admin@kumeru.test",
        passwordHash: await hashPassword("Admin123!"),
        role: "ADMIN",
        createdAt: new Date(),
      }
    );

    // 1. Unauthenticated -> 401
    const unauthRes = await createCategoryRoute(
      new Request("http://localhost:3000/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Technology" }),
      })
    );
    expect(unauthRes.status).toBe(401);

    // 2. Logged in as USER -> 403 Forbidden on category & event management
    state.session = { userId: "usr_regular" };

    const userCatRes = await createCategoryRoute(
      new Request("http://localhost:3000/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Technology" }),
      })
    );
    expect(userCatRes.status).toBe(403);

    const userEventRes = await createEventRoute(
      new Request("http://localhost:3000/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Unauthorized Event" }),
      })
    );
    expect(userEventRes.status).toBe(403);
  });

  it("blocks cross-origin CSRF mutation requests on REST Route Handlers", async () => {
    const { POST: logoutRoute } = await import("@/app/api/auth/logout/route");

    const crossOriginRes = await logoutRoute(
      new Request("http://localhost:3000/api/auth/logout", {
        method: "POST",
        headers: { Origin: "https://attacker.example.com", Host: "localhost:3000" },
      })
    );
    expect(crossOriginRes.status).toBe(403);

    const crossSiteFetchRes = await logoutRoute(
      new Request("http://localhost:3000/api/auth/logout", {
        method: "POST",
        headers: { "Sec-Fetch-Site": "cross-site", Host: "localhost:3000" },
      })
    );
    expect(crossSiteFetchRes.status).toBe(403);

    const sameOriginRes = await logoutRoute(
      new Request("http://localhost:3000/api/auth/logout", {
        method: "POST",
        headers: { Origin: "http://localhost:3000", Host: "localhost:3000" },
      })
    );
    expect(sameOriginRes.status).toBe(200);
  });
});
