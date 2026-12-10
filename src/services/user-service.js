import "server-only";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { ServiceError, isUniqueViolation } from "@/utils/errors";

const BCRYPT_ROUNDS = 12;
// Compared against when the email does not exist, so response time does not reveal registered emails.
let dummyHash;
const getDummyHash = () => (dummyHash ??= bcrypt.hash("kumeru-timing-guard", BCRYPT_ROUNDS));

const publicUser = { id: true, name: true, email: true, role: true, createdAt: true };

export function hashPassword(password) {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export async function registerUser({ name, email, password }) {
  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (existing) throw new ServiceError("Email sudah terdaftar.", { status: 409, fieldErrors: { email: "Email sudah terdaftar." } });
  try {
    // Role is fixed server-side; registration can never create an admin.
    return await prisma.user.create({ data: { name, email, passwordHash: await hashPassword(password), role: "USER" }, select: publicUser });
  } catch (error) {
    if (isUniqueViolation(error)) throw new ServiceError("Email sudah terdaftar.", { status: 409, fieldErrors: { email: "Email sudah terdaftar." } });
    throw error;
  }
}

export async function verifyCredentials({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email }, select: { ...publicUser, passwordHash: true } });
  const valid = await bcrypt.compare(password, user?.passwordHash ?? (await getDummyHash()));
  if (!user || !valid) return null;
  const { passwordHash: _passwordHash, ...safeUser } = user;
  return safeUser;
}

export async function updateProfile(userId, { name }) {
  return prisma.user.update({ where: { id: userId }, data: { name }, select: publicUser });
}

export async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { passwordHash: true } });
  if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw new ServiceError("Password lama salah.", { fieldErrors: { currentPassword: "Password lama salah." } });
  }
  await prisma.user.update({ where: { id: userId }, data: { passwordHash: await hashPassword(newPassword) } });
}

export async function listUsers({ page = 1 } = {}) {
  const total = await prisma.user.count();
  const totalPages = Math.max(1, Math.ceil(total / 20));
  const current = Math.min(page, totalPages);
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    skip: (current - 1) * 20,
    take: 20,
    select: { ...publicUser, _count: { select: { bookmarks: true } } },
  });
  return { users, total, page: current, totalPages };
}
