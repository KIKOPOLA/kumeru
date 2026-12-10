import "server-only";
import { prisma } from "@/lib/db";
import { ServiceError, isUniqueViolation } from "@/utils/errors";

// Every function takes the userId from the server session, never from client input.

export async function addBookmark(userId, eventId) {
  const event = await prisma.event.findFirst({ where: { id: eventId, status: "PUBLISHED" }, select: { id: true } });
  if (!event) throw new ServiceError("Event tidak ditemukan.", { status: 404 });
  try {
    await prisma.bookmark.create({ data: { userId, eventId } });
  } catch (error) {
    // Already bookmarked: treat as success so double clicks stay idempotent.
    if (!isUniqueViolation(error)) throw error;
  }
}

export async function removeBookmark(userId, eventId) {
  await prisma.bookmark.deleteMany({ where: { userId, eventId } });
}

export async function isBookmarked(userId, eventId) {
  const bookmark = await prisma.bookmark.findUnique({ where: { userId_eventId: { userId, eventId } }, select: { id: true } });
  return Boolean(bookmark);
}

export async function countBookmarks(userId) {
  return prisma.bookmark.count({ where: { userId, event: { status: "PUBLISHED" } } });
}

export async function listBookmarks(userId, limit) {
  const bookmarks = await prisma.bookmark.findMany({
    where: { userId, event: { status: "PUBLISHED" } },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: {
      createdAt: true,
      event: {
        select: {
          id: true,
          title: true,
          slug: true,
          shortDescription: true,
          poster: true,
          organizer: true,
          location: true,
          startAt: true,
          endAt: true,
          type: true,
          price: true,
          category: { select: { name: true, slug: true } },
        },
      },
    },
  });
  return bookmarks.map((bookmark) => bookmark.event);
}
