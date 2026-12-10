import "server-only";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { getIronSession } from "iron-session";

const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

function sessionOptions() {
  const password = process.env.SESSION_SECRET;
  if (!password || password.length < 32) {
    throw new Error("SESSION_SECRET must be set and at least 32 characters long.");
  }
  return {
    password,
    cookieName: "kumeru_session",
    ttl: SESSION_TTL_SECONDS,
    cookieOptions: {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
    },
  };
}

// Session holds only the user id; role is always re-read from the database.
export async function getSession() {
  await io();
  return getIronSession(await cookies(), sessionOptions());
}

export async function createSession(userId) {
  const session = await getSession();
  for (const key of Object.keys(session)) {
    delete session[key];
  }
  session.userId = userId;
  await session.save();
}

export async function destroySession() {
  const session = await getSession();
  session.destroy();
}
