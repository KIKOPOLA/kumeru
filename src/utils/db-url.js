// Builds a PostgreSQL connection URL from either DATABASE_URL or Laravel-style DB_* env vars.
export function resolveDatabaseUrl(env = process.env) {
  if (env.DATABASE_URL && !env.DATABASE_URL.includes("CHANGE_ME")) return env.DATABASE_URL;
  if (!env.DB_HOST && !env.DB_DATABASE && !env.DB_USERNAME) return env.DATABASE_URL || undefined;
  const host = env.DB_HOST || "127.0.0.1";
  const port = env.DB_PORT || "5432";
  const database = encodeURIComponent(env.DB_DATABASE || "kumeru");
  const user = encodeURIComponent(env.DB_USERNAME || "postgres");
  const pass = env.DB_PASSWORD ? `:${encodeURIComponent(env.DB_PASSWORD)}` : "";
  return `postgresql://${user}${pass}@${host}:${port}/${database}?schema=public`;
}
