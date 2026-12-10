import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { resolveDatabaseUrl } from "../src/utils/db-url.js";

dotenv.config({ path: [".env.local", ".env"], quiet: true });

const connectionString = resolveDatabaseUrl();

if (process.env.NODE_ENV === "production") {
  console.error("Refusing to run demo seed in production.");
  process.exit(1);
}

if (!connectionString) {
  console.error("DATABASE_URL or DB_* variables are required to run prisma/seed.js");
  process.exit(1);
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

const BCRYPT_ROUNDS = 12;

const CATEGORIES = [
  { name: "Technology", slug: "technology" },
  { name: "Workshop", slug: "workshop" },
  { name: "Design", slug: "design" },
  { name: "Music & Entertainment", slug: "music-entertainment" },
  { name: "Education & Seminar", slug: "education-seminar" },
  { name: "Community", slug: "community" },
];

const EVENTS = [
  {
    title: "Indonesia Tech Connect 2026",
    slug: "indonesia-tech-connect-2026",
    categorySlug: "technology",
    organizer: "Tech Community Indonesia",
    type: "FREE",
    price: 0,
    location: "Surabaya",
    startAt: new Date("2026-12-20T09:00:00+07:00"),
    endAt: new Date("2026-12-20T15:00:00+07:00"),
    poster: "/image/event/indonesia-tech-connect.jpg",
    registrationUrl: "https://example.org/register/indonesia-tech-connect-2026",
    shortDescription:
      "Acara komunitas teknologi untuk pelajar, mahasiswa, developer, dan praktisi membahas software development dan inovasi digital.",
    description:
      "Acara komunitas teknologi untuk pelajar, mahasiswa, developer, dan praktisi. Membahas software development, perkembangan teknologi digital, diskusi, serta inovasi.\n\nPeserta akan mengikuti sesi panel bersama praktisi industri, demo arsitektur aplikasi modern, serta sesi jejaring terbuka antar komunitas teknologi di Jawa Timur.",
    status: "PUBLISHED",
  },
  {
    title: "Creative Minds Workshop",
    slug: "creative-minds-workshop",
    categorySlug: "workshop",
    organizer: "Creative Space Indonesia",
    type: "FREE",
    price: 0,
    location: "Surabaya",
    startAt: new Date("2026-12-23T10:00:00+07:00"),
    endAt: new Date("2026-12-23T14:00:00+07:00"),
    poster: "/image/event/creative-minds-workshop.jpg",
    registrationUrl: "https://example.org/register/creative-minds-workshop",
    shortDescription:
      "Workshop pengembangan kreativitas melalui ideasi, desain visual, praktik terarah, dan diskusi interaktif.",
    description:
      "Workshop untuk mengembangkan kreativitas melalui ideasi, desain visual, praktik, dan diskusi interaktif.\n\nDirancang untuk kreator, desainer pemula, dan pegiat komunikasi visual yang ingin mengasah metode eksplorasi ide hingga eksekusi karya secara terstruktur.",
    status: "PUBLISHED",
  },
  {
    title: "UI/UX Design Conference 2026",
    slug: "ui-ux-design-conference-2026",
    categorySlug: "design",
    organizer: "Design Society",
    type: "PAID",
    price: 75000,
    location: "Surabaya",
    startAt: new Date("2026-12-27T09:00:00+07:00"),
    endAt: new Date("2026-12-27T16:00:00+07:00"),
    poster: "/image/event/ui-ux-design-conference.jpg",
    registrationUrl: "https://example.org/register/ui-ux-design-conference-2026",
    shortDescription:
      "Konferensi desain produk digital membahas user research, wireframing, prototyping, usability, dan pengalaman pengguna.",
    description:
      "Konferensi desain produk digital yang membahas user research, wireframing, prototyping, usability, dan pengalaman pengguna.\n\nMenghadirkan studi kasus nyata dari tim desain produk, bedah sistem desain skala menengah-besar, serta sesi tanya jawab mendalam mengenai riset pengguna.",
    status: "PUBLISHED",
  },
  {
    title: "Developer Bootcamp: Modern Web Development",
    slug: "modern-web-development-bootcamp",
    categorySlug: "technology",
    organizer: "DevSpace Community",
    type: "PAID",
    price: 125000,
    location: "Online",
    startAt: new Date("2027-01-05T13:00:00+07:00"),
    endAt: new Date("2027-01-05T17:00:00+07:00"),
    poster: "/image/event/modern-web-development.jpg",
    registrationUrl: "https://example.org/register/modern-web-development-bootcamp",
    shortDescription:
      "Bootcamp pengembangan web modern dengan materi frontend, JavaScript, React, Next.js, dan praktik membangun aplikasi.",
    description:
      "Bootcamp pengembangan web modern dengan materi frontend, JavaScript, React, Next.js, dan praktik membangun aplikasi.\n\nSesi dilakukan secara daring interaktif mencakup arsitektur App Router, validasi server, integrasi database PostgreSQL, hingga pengujian otomatis.",
    status: "PUBLISHED",
  },
  {
    title: "Indie Music Festival 2027",
    slug: "indie-music-festival-2027",
    categorySlug: "music-entertainment",
    organizer: "Soundwave Organizer",
    type: "PAID",
    price: 150000,
    location: "Surabaya",
    startAt: new Date("2027-01-10T16:00:00+07:00"),
    endAt: new Date("2027-01-10T22:00:00+07:00"),
    poster: "/image/event/indie-music-festival.jpg",
    registrationUrl: "https://example.org/register/indie-music-festival-2027",
    shortDescription:
      "Festival musik independen yang menghadirkan musisi lokal dan komunitas kreatif sebagai ruang apresiasi karya.",
    description:
      "Festival musik yang menghadirkan musisi independen dan komunitas musik lokal sebagai ruang apresiasi karya dan hiburan.\n\nMenampilkan panggung sore hingga malam, kolaborasi lintas kolektif musik Surabaya, serta pasar rilisan fisik dan merchandise komunitas.",
    status: "PUBLISHED",
  },
];

async function main() {
  const [adminHash, userHash] = await Promise.all([
    bcrypt.hash("Admin123!", BCRYPT_ROUNDS),
    bcrypt.hash("User123!", BCRYPT_ROUNDS),
  ]);

  const admin = await prisma.user.upsert({
    where: { email: "admin@kumeru.test" },
    update: { name: "Kumeru Administrator", passwordHash: adminHash, role: "ADMIN" },
    create: {
      name: "Kumeru Administrator",
      email: "admin@kumeru.test",
      passwordHash: adminHash,
      role: "ADMIN",
    },
  });

  const demoUser = await prisma.user.upsert({
    where: { email: "user@kumeru.test" },
    update: { name: "Demo User", passwordHash: userHash, role: "USER" },
    create: {
      name: "Demo User",
      email: "user@kumeru.test",
      passwordHash: userHash,
      role: "USER",
    },
  });

  const categoryBySlug = new Map();
  for (const cat of CATEGORIES) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name },
      create: cat,
    });
    categoryBySlug.set(saved.slug, saved.id);
  }

  for (const item of EVENTS) {
    const { categorySlug, ...data } = item;
    const categoryId = categoryBySlug.get(categorySlug);
    await prisma.event.upsert({
      where: { slug: data.slug },
      update: { ...data, categoryId },
      create: { ...data, categoryId },
    });
  }

  console.log(
    `Seed complete: admin=${admin.email}, user=${demoUser.email}, categories=${CATEGORIES.length}, events=${EVENTS.length}`
  );
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
