import "server-only";
import fs from "node:fs";
import dotenv from "dotenv";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { resolveDatabaseUrl } from "@/utils/db-url";

const globalForPrisma = globalThis;
let lastEnvMtime = 0;

function syncDevEnv() {
  if (process.env.NODE_ENV === "production") return;
  try {
    const stat = fs.statSync(".env.local");
    if (stat.mtimeMs !== lastEnvMtime) {
      lastEnvMtime = stat.mtimeMs;
      Object.assign(process.env, dotenv.parse(fs.readFileSync(".env.local")));
    }
  } catch {
    // .env.local is optional when env vars come from the host environment
  }
}

function getClient() {
  syncDevEnv();
  const connectionString = resolveDatabaseUrl();
  if (!connectionString || connectionString.includes("CHANGE_ME")) {
    throw new Error("DATABASE_URL belum diatur di .env.local.");
  }
  if (globalForPrisma.prisma && globalForPrisma.prismaUrl === connectionString) {
    return globalForPrisma.prisma;
  }
  const client = new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  });
  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = client;
    globalForPrisma.prismaUrl = connectionString;
  }
  return client;
}

// Lazy proxy ensures `.env.local` edits take effect immediately without stale cached clients.
export const prisma = new Proxy(
  {},
  {
    get(_target, prop) {
      const client = getClient();
      const value = client[prop];
      return typeof value === "function" ? value.bind(client) : value;
    },
  }
);

export function isDatabaseUnavailable(error) {
  if (!error) return false;
  const code = error.code ?? error?.cause?.code;
  const msg = String(error.message ?? "");
  return (
    code === "ECONNREFUSED" ||
    code === "ENOTFOUND" ||
    code === "P1000" ||
    code === "P1001" ||
    code === "P1003" ||
    code === "28P01" ||
    code === "3D000" ||
    msg.includes("DATABASE_URL") ||
    msg.includes("ECONNREFUSED") ||
    msg.includes("password authentication failed") ||
    msg.includes("does not exist")
  );
}
