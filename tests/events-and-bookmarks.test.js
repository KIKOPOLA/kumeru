import { beforeEach, describe, expect, it, vi } from "vitest";

const db = {
  categories: [],
  events: [],
  bookmarks: [],
};

function matchesWhere(ev, where = {}) {
  if (where.status && ev.status !== where.status) return false;
  if (where.id?.not && ev.id === where.id.not) return false;
  if (where.id && typeof where.id === "string" && ev.id !== where.id) return false;
  if (where.slug && ev.slug !== where.slug) return false;
  if (where.categoryId && ev.categoryId !== where.categoryId) return false;
  if (where.type && ev.type !== where.type) return false;
  if (where.category?.slug) {
    const cat = db.categories.find((c) => c.id === ev.categoryId);
    if (!cat || cat.slug !== where.category.slug) return false;
  }
  if (where.startAt?.lt && !(new Date(ev.startAt) < where.startAt.lt)) return false;
  if (where.endAt?.gte && !(new Date(ev.endAt) >= where.endAt.gte)) return false;
  if (where.endAt?.lt && !(new Date(ev.endAt) < where.endAt.lt)) return false;
  if (where.OR) {
    const matched = where.OR.some((clause) => {
      const field = Object.keys(clause)[0];
      const needle = clause[field].contains.toLowerCase();
      return String(ev[field] ?? "").toLowerCase().includes(needle);
    });
    if (!matched) return false;
  }
  return true;
}

vi.mock("@/lib/db", () => ({
  isDatabaseUnavailable: () => false,
  prisma: {
    category: {
      findUnique: vi.fn(async ({ where }) => db.categories.find((c) => c.id === where.id || c.slug === where.slug) ?? null),
    },
    event: {
      count: vi.fn(async ({ where } = {}) => db.events.filter((e) => matchesWhere(e, where)).length),
      findMany: vi.fn(async ({ where, orderBy, skip = 0, take = 50 } = {}) => {
        const list = db.events.filter((e) => matchesWhere(e, where));
        const primary = Array.isArray(orderBy) ? orderBy[0] : orderBy;
        if (primary?.startAt === "asc") list.sort((a, b) => new Date(a.startAt) - new Date(b.startAt));
        else if (primary?.createdAt === "desc") list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        return list.slice(skip, skip + take).map((e) => ({
          ...e,
          category: db.categories.find((c) => c.id === e.categoryId),
        }));
      }),
      findFirst: vi.fn(async ({ where }) => {
        const found = db.events.find((e) => matchesWhere(e, where));
        if (!found) return null;
        return { ...found, category: db.categories.find((c) => c.id === found.categoryId) };
      }),
      findUnique: vi.fn(async ({ where }) => db.events.find((e) => e.id === where.id) ?? null),
      create: vi.fn(async ({ data }) => {
        if (db.events.some((e) => e.slug === data.slug)) {
          const err = new Error("Duplicate slug");
          err.code = "P2002";
          throw err;
        }
        const created = {
          id: `ev_${db.events.length + 1}`,
          createdAt: new Date(Date.now() + db.events.length * 1000),
          updatedAt: new Date(),
          ...data,
        };
        db.events.push(created);
        return created;
      }),
      update: vi.fn(async ({ where, data }) => {
        const idx = db.events.findIndex((e) => e.id === where.id);
        if (idx === -1) {
          const err = new Error("Not found");
          err.code = "P2025";
          throw err;
        }
        if (data.slug && db.events.some((e, i) => i !== idx && e.slug === data.slug)) {
          const err = new Error("Duplicate slug");
          err.code = "P2002";
          throw err;
        }
        db.events[idx] = { ...db.events[idx], ...data, updatedAt: new Date() };
        return db.events[idx];
      }),
      delete: vi.fn(async ({ where }) => {
        const idx = db.events.findIndex((e) => e.id === where.id);
        if (idx === -1) {
          const err = new Error("Not found");
          err.code = "P2025";
          throw err;
        }
        const [removed] = db.events.splice(idx, 1);
        // Cascade delete bookmarks for removed event
        db.bookmarks = db.bookmarks.filter((b) => b.eventId !== where.id);
        return removed;
      }),
    },
    bookmark: {
      create: vi.fn(async ({ data }) => {
        if (db.bookmarks.some((b) => b.userId === data.userId && b.eventId === data.eventId)) {
          const err = new Error("Duplicate bookmark");
          err.code = "P2002";
          throw err;
        }
        const created = { id: `bm_${db.bookmarks.length + 1}`, createdAt: new Date(), ...data };
        db.bookmarks.push(created);
        return created;
      }),
      deleteMany: vi.fn(async ({ where }) => {
        const before = db.bookmarks.length;
        db.bookmarks = db.bookmarks.filter(
          (b) => !(b.userId === where.userId && b.eventId === where.eventId)
        );
        return { count: before - db.bookmarks.length };
      }),
      findUnique: vi.fn(async ({ where }) => {
        const { userId, eventId } = where.userId_eventId;
        return db.bookmarks.find((b) => b.userId === userId && b.eventId === eventId) ?? null;
      }),
      count: vi.fn(async ({ where }) => {
        return db.bookmarks.filter((b) => {
          if (b.userId !== where.userId) return false;
          const ev = db.events.find((e) => e.id === b.eventId);
          return ev && ev.status === "PUBLISHED";
        }).length;
      }),
      findMany: vi.fn(async ({ where }) => {
        return db.bookmarks
          .filter((b) => {
            if (b.userId !== where.userId) return false;
            const ev = db.events.find((e) => e.id === b.eventId);
            return ev && ev.status === "PUBLISHED";
          })
          .map((b) => {
            const ev = db.events.find((e) => e.id === b.eventId);
            return {
              createdAt: b.createdAt,
              event: { ...ev, category: db.categories.find((c) => c.id === ev.categoryId) },
            };
          });
      }),
    },
  },
}));

describe("Event CRUD, Draft Visibility, Discovery & Bookmark Ownership", () => {
  beforeEach(() => {
    db.categories = [
      { id: "cat_tech", name: "Technology", slug: "technology" },
      { id: "cat_music", name: "Music & Entertainment", slug: "music-entertainment" },
    ];
    db.events = [];
    db.bookmarks = [];
  });

  it("supports Event CRUD, enforces unique slug, hides DRAFT from public, and keeps Ended visible", async () => {
    const {
      createEvent,
      deleteEvent,
      getPublicEventBySlug,
      listPublicEvents,
      setEventStatus,
      updateEvent,
    } = await import("@/services/event-service");
    const { EVENT_STATUS_LABEL, getEventStatus } = await import("@/utils/event");

    const draft = await createEvent(
      {
        title: "Secret Draft Event",
        slug: "secret-draft-event",
        shortDescription: "Draft event belum siap tampil.",
        description: "Deskripsi lengkap untuk event draft yang sedang disiapkan admin.",
        categoryId: "cat_tech",
        organizer: "Kumeru Team",
        location: "Surabaya",
        startAt: new Date("2026-12-20T09:00:00+07:00"),
        endAt: new Date("2026-12-20T15:00:00+07:00"),
        type: "FREE",
        price: 0,
        registrationUrl: "https://example.org/draft",
        status: "DRAFT",
      },
      "/image/event/indonesia-tech-connect.jpg"
    );

    // Duplicate slug rejected with 409
    await expect(
      createEvent(
        {
          ...draft,
          title: "Collision Event",
        },
        "/image/event/indonesia-tech-connect.jpg"
      )
    ).rejects.toThrow(/Slug sudah digunakan/i);

    // Draft hidden from public list & public detail
    expect(await getPublicEventBySlug("secret-draft-event")).toBeNull();
    const pubBefore = await listPublicEvents({ q: "", category: "", sort: "newest", page: 1 });
    expect(pubBefore.total).toBe(0);

    // Publish event -> now visible publicly
    await setEventStatus(draft.id, "PUBLISHED");
    const pubDetail = await getPublicEventBySlug("secret-draft-event");
    expect(pubDetail?.title).toBe("Secret Draft Event");

    // Update event to a past date -> remains visible with status Ended
    const updated = await updateEvent(draft.id, {
      ...draft,
      status: "PUBLISHED",
      startAt: new Date("2025-01-10T09:00:00+07:00"),
      endAt: new Date("2025-01-10T12:00:00+07:00"),
    });
    expect(getEventStatus(updated, new Date("2026-12-10T00:00:00Z"))).toBe("ENDED");
    expect(EVENT_STATUS_LABEL[getEventStatus(updated, new Date("2026-12-10T00:00:00Z"))]).toBe("Ended");
    expect(await getPublicEventBySlug("secret-draft-event")).not.toBeNull();

    // Delete event -> cascades bookmarks and removes event
    await deleteEvent(draft.id);
    expect(await getPublicEventBySlug("secret-draft-event")).toBeNull();
  });

  it("supports search, category/type/date filters, sorting, and pagination", async () => {
    const { createEvent, listPublicEvents } = await import("@/services/event-service");

    for (let i = 1; i <= 11; i += 1) {
      await createEvent(
        {
          title: i <= 2 ? `Surabaya Music Night ${i}` : `JavaScript Tech Meetup ${i}`,
          slug: `event-slug-${i}`,
          shortDescription: "Deskripsi singkat event untuk pengujian pencarian.",
          description: "Deskripsi lengkap event untuk pengujian fitur filter dan pagination.",
          categoryId: i <= 2 ? "cat_music" : "cat_tech",
          organizer: "Organizer",
          location: i % 2 === 0 ? "Online" : "Surabaya",
          startAt: new Date(Date.UTC(2026, 11, 10 + i, 2, 0)),
          endAt: new Date(Date.UTC(2026, 11, 10 + i, 8, 0)),
          type: i <= 2 ? "PAID" : "FREE",
          price: i <= 2 ? 150000 : 0,
          registrationUrl: "https://example.org",
          status: "PUBLISHED",
        },
        "/image/event/indonesia-tech-connect.jpg"
      );
    }

    // Pagination: 11 total -> page 1 has 9, page 2 has 2
    const page1 = await listPublicEvents({ q: "", category: "", sort: "newest", page: 1 });
    expect(page1.total).toBe(11);
    expect(page1.totalPages).toBe(2);
    expect(page1.events).toHaveLength(9);

    const page2 = await listPublicEvents({ q: "", category: "", sort: "newest", page: 2 });
    expect(page2.events).toHaveLength(2);

    // Search + category + PAID filter
    const musicPaid = await listPublicEvents({
      q: "Music",
      category: "music-entertainment",
      type: "PAID",
      sort: "soonest",
      page: 1,
    });
    expect(musicPaid.total).toBe(2);
    expect(musicPaid.events[0].slug).toBe("event-slug-1");
  });

  it("prevents duplicate bookmarks, enforces user ownership, and cleans up on event delete", async () => {
    const { addBookmark, countBookmarks, isBookmarked, listBookmarks, removeBookmark } =
      await import("@/services/bookmark-service");
    const { createEvent, deleteEvent } = await import("@/services/event-service");

    const ev = await createEvent(
      {
        title: "Bookmarkable Event",
        slug: "bookmarkable-event",
        shortDescription: "Event publik untuk diuji bookmark.",
        description: "Deskripsi lengkap event publik untuk pengujian kepemilikan bookmark.",
        categoryId: "cat_tech",
        organizer: "Tech Org",
        location: "Surabaya",
        startAt: new Date("2026-12-20T09:00:00+07:00"),
        endAt: new Date("2026-12-20T15:00:00+07:00"),
        type: "FREE",
        price: 0,
        registrationUrl: "https://example.org",
        status: "PUBLISHED",
      },
      "/image/event/indonesia-tech-connect.jpg"
    );

    // User A bookmarks twice -> idempotent, only 1 bookmark stored
    await addBookmark("user_A", ev.id);
    await addBookmark("user_A", ev.id);
    expect(await countBookmarks("user_A")).toBe(1);
    expect(await isBookmarked("user_A", ev.id)).toBe(true);

    // User B sees 0 bookmarks and cannot delete User A's bookmark
    expect(await countBookmarks("user_B")).toBe(0);
    expect(await listBookmarks("user_B")).toHaveLength(0);
    await removeBookmark("user_B", ev.id);
    expect(await countBookmarks("user_A")).toBe(1);

    // Deleting the event removes User A's bookmark cleanly
    await deleteEvent(ev.id);
    expect(await countBookmarks("user_A")).toBe(0);
  });
});
