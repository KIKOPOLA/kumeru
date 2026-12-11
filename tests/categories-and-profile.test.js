import { beforeEach, describe, expect, it, vi } from "vitest";
import bcrypt from "bcryptjs";

const store = {
  categories: [],
  events: [],
  users: [],
};

vi.mock("@/lib/db", () => ({
  isDatabaseUnavailable: () => false,
  prisma: {
    category: {
      findMany: vi.fn(async () => [...store.categories]),
      create: vi.fn(async ({ data }) => {
        if (store.categories.some((c) => c.slug === data.slug || c.name === data.name)) {
          const err = new Error("Duplicate category");
          err.code = "P2002";
          throw err;
        }
        const created = { id: `cat_${store.categories.length + 1}`, ...data };
        store.categories.push(created);
        return created;
      }),
      update: vi.fn(async ({ where, data }) => {
        const idx = store.categories.findIndex((c) => c.id === where.id);
        if (idx === -1) {
          const err = new Error("Not found");
          err.code = "P2025";
          throw err;
        }
        if (store.categories.some((c, i) => i !== idx && c.slug === data.slug)) {
          const err = new Error("Duplicate category");
          err.code = "P2002";
          throw err;
        }
        store.categories[idx] = { ...store.categories[idx], ...data };
        return store.categories[idx];
      }),
      delete: vi.fn(async ({ where }) => {
        const idx = store.categories.findIndex((c) => c.id === where.id);
        if (idx === -1) {
          const err = new Error("Not found");
          err.code = "P2025";
          throw err;
        }
        const [removed] = store.categories.splice(idx, 1);
        return removed;
      }),
    },
    event: {
      count: vi.fn(async ({ where }) => store.events.filter((e) => e.categoryId === where.categoryId).length),
    },
    user: {
      findUnique: vi.fn(async ({ where }) => store.users.find((u) => u.id === where.id) ?? null),
      update: vi.fn(async ({ where, data, select }) => {
        const idx = store.users.findIndex((u) => u.id === where.id);
        store.users[idx] = { ...store.users[idx], ...data };
        const u = store.users[idx];
        if (!select) return u;
        return Object.fromEntries(Object.keys(select).filter((k) => select[k]).map((k) => [k, u[k]]));
      }),
    },
  },
}));

describe("Category CRUD & User Profile Security", () => {
  beforeEach(async () => {
    store.categories = [];
    store.events = [];
    store.users = [
      {
        id: "usr_1",
        name: "Demo User",
        email: "user@kumeru.test",
        passwordHash: await bcrypt.hash("User123!", 4),
        role: "USER",
        createdAt: new Date(),
      },
    ];
  });

  it("supports Category Create, Read, Update, Delete and protects categories used by events", async () => {
    const { createCategory, deleteCategory, listCategories, updateCategory } = await import(
      "@/services/category-service"
    );

    const tech = await createCategory({ name: "Technology" });
    expect(tech.slug).toBe("technology");

    await expect(createCategory({ name: "Technology" })).rejects.toThrow(/sudah ada/i);

    const updated = await updateCategory(tech.id, { name: "Tech & AI" });
    expect(updated.slug).toBe("tech-ai");
    expect(await listCategories()).toHaveLength(1);

    // Block deletion while an event references this category
    store.events.push({ id: "ev_1", categoryId: tech.id });
    await expect(deleteCategory(tech.id)).rejects.toThrow(/masih dipakai/i);

    // Allow deletion once no event references it
    store.events = [];
    await deleteCategory(tech.id);
    expect(await listCategories()).toHaveLength(0);
  });

  it("updates user profile name and enforces current password verification on password change", async () => {
    const { changePassword, updateProfile } = await import("@/services/user-service");

    const updated = await updateProfile("usr_1", { name: "Demo User Updated" });
    expect(updated.name).toBe("Demo User Updated");
    expect(updated.passwordHash).toBeUndefined();

    await expect(
      changePassword("usr_1", { currentPassword: "WrongOldPassword", newPassword: "NewPassword123" })
    ).rejects.toThrow(/Password lama salah/i);

    await changePassword("usr_1", { currentPassword: "User123!", newPassword: "NewPassword123" });
    expect(await bcrypt.compare("NewPassword123", store.users[0].passwordHash)).toBe(true);
  });
});
