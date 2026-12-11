import "server-only";
import { io } from "next/cache";
import { prisma } from "@/lib/db";
import { ServiceError, isNotFound, isUniqueViolation } from "@/utils/errors";
import { startOfWibDay } from "@/utils/event";
import { deletePoster } from "@/services/upload-service";

export const PAGE_SIZE = 9;
const DAY_MS = 24 * 60 * 60 * 1000;

const cardSelect = {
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
};

// Pure filter builder so query rules can be unit tested without a database.
export function buildPublicEventWhere({ q, category, type, date }, now = new Date()) {
  const where = { status: "PUBLISHED" };
  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { shortDescription: { contains: q, mode: "insensitive" } },
      { organizer: { contains: q, mode: "insensitive" } },
      { location: { contains: q, mode: "insensitive" } },
    ];
  }
  if (category) where.category = { slug: category };
  if (type) where.type = type;

  const today = startOfWibDay(now);
  if (date === "upcoming") where.endAt = { gte: now };
  if (date === "past") where.endAt = { lt: now };
  if (date === "today") Object.assign(where, { startAt: { lt: new Date(today.getTime() + DAY_MS) }, endAt: { gte: today } });
  if (date === "week") Object.assign(where, { startAt: { lt: new Date(today.getTime() + 7 * DAY_MS) }, endAt: { gte: now } });
  if (date === "month") Object.assign(where, { startAt: { lt: new Date(today.getTime() + 30 * DAY_MS) }, endAt: { gte: now } });
  return where;
}

export function buildOrderBy(sort) {
  return sort === "soonest" ? [{ startAt: "asc" }, { id: "asc" }] : [{ createdAt: "desc" }, { id: "asc" }];
}

export async function listPublicEvents(query) {
  await io();
  const where = buildPublicEventWhere(query);
  const total = await prisma.event.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(query.page, totalPages);
  const events = await prisma.event.findMany({
    where,
    orderBy: buildOrderBy(query.sort),
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    select: cardSelect,
  });
  return { events, total, page, totalPages };
}

export async function listUpcomingEvents(limit = 6) {
  await io();
  return prisma.event.findMany({
    where: { status: "PUBLISHED", endAt: { gte: new Date() } },
    orderBy: [{ startAt: "asc" }, { id: "asc" }],
    take: limit,
    select: cardSelect,
  });
}

export async function getPublicEventBySlug(slug) {
  await io();
  return prisma.event.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: { category: { select: { name: true, slug: true } } },
  });
}

export async function listRelatedEvents(event, limit = 3) {
  await io();
  return prisma.event.findMany({
    where: { status: "PUBLISHED", categoryId: event.categoryId, id: { not: event.id }, endAt: { gte: new Date() } },
    orderBy: { startAt: "asc" },
    take: limit,
    select: cardSelect,
  });
}

export async function listAdminEvents({ q = "", status, page = 1 }) {
  const where = {};
  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { organizer: { contains: q, mode: "insensitive" } },
      { location: { contains: q, mode: "insensitive" } },
      { slug: { contains: q, mode: "insensitive" } },
    ];
  }
  if (status === "DRAFT" || status === "PUBLISHED") where.status = status;
  const total = await prisma.event.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / 10));
  const current = Math.min(page, totalPages);
  const events = await prisma.event.findMany({
    where,
    orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
    skip: (current - 1) * 10,
    take: 10,
    select: { ...cardSelect, status: true, updatedAt: true, _count: { select: { bookmarks: true } } },
  });
  return { events, total, page: current, totalPages };
}

export async function getEventById(id) {
  return prisma.event.findUnique({ where: { id } });
}

async function assertCategoryExists(categoryId) {
  const category = await prisma.category.findUnique({ where: { id: categoryId }, select: { id: true } });
  if (!category) throw new ServiceError("Kategori tidak ditemukan.", { fieldErrors: { categoryId: "Kategori tidak ditemukan." } });
}

function slugConflict() {
  return new ServiceError("Slug sudah digunakan event lain.", { status: 409, fieldErrors: { slug: "Slug sudah digunakan event lain." } });
}

export async function createEvent(data, poster) {
  await assertCategoryExists(data.categoryId);
  try {
    return await prisma.event.create({ data: { ...data, poster } });
  } catch (error) {
    if (isUniqueViolation(error)) throw slugConflict();
    throw error;
  }
}

export async function updateEvent(id, data, poster) {
  await assertCategoryExists(data.categoryId);
  const existing = await prisma.event.findUnique({ where: { id }, select: { poster: true } });
  if (!existing) throw new ServiceError("Event tidak ditemukan.", { status: 404 });
  try {
    const event = await prisma.event.update({ where: { id }, data: poster ? { ...data, poster } : data });
    if (poster && poster !== existing.poster) await deletePoster(existing.poster);
    return event;
  } catch (error) {
    if (isUniqueViolation(error)) throw slugConflict();
    if (isNotFound(error)) throw new ServiceError("Event tidak ditemukan.", { status: 404 });
    throw error;
  }
}

// Bookmarks are removed by the database cascade on Bookmark.eventId.
export async function deleteEvent(id) {
  try {
    const event = await prisma.event.delete({ where: { id }, select: { poster: true } });
    await deletePoster(event.poster);
  } catch (error) {
    if (isNotFound(error)) throw new ServiceError("Event tidak ditemukan.", { status: 404 });
    throw error;
  }
}

export async function setEventStatus(id, status) {
  try {
    return await prisma.event.update({ where: { id }, data: { status } });
  } catch (error) {
    if (isNotFound(error)) throw new ServiceError("Event tidak ditemukan.", { status: 404 });
    throw error;
  }
}

export async function getAdminStats() {
  const [total, published, draft, users, free, paid, latest] = await Promise.all([
    prisma.event.count(),
    prisma.event.count({ where: { status: "PUBLISHED" } }),
    prisma.event.count({ where: { status: "DRAFT" } }),
    prisma.user.count({ where: { role: "USER" } }),
    prisma.event.count({ where: { type: "FREE" } }),
    prisma.event.count({ where: { type: "PAID" } }),
    prisma.event.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, title: true, slug: true, status: true, type: true, price: true, startAt: true, endAt: true, createdAt: true },
    }),
  ]);
  return { total, published, draft, users, free, paid, latest };
}
