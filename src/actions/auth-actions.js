"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { actionError } from "@/lib/api";
import { assertUser } from "@/lib/auth";
import { createSession, destroySession } from "@/lib/session";
import { changePassword, registerUser, updateProfile, verifyCredentials } from "@/services/user-service";
import { loginSchema, parseForm, passwordChangeSchema, profileSchema, registerSchema, safeRedirect } from "@/utils/validation";

export async function registerAction(_prevState, formData) {
  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  };
  const values = { name: raw.name, email: raw.email };
  const parsed = parseForm(registerSchema, raw);
  if (parsed.errors) return { errors: parsed.errors, values };

  try {
    const user = await registerUser(parsed.data);
    await createSession(user.id);
  } catch (error) {
    return actionError(error, values);
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function loginAction(_prevState, formData) {
  const raw = {
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };
  const nextPath = String(formData.get("next") ?? "");
  const values = { email: raw.email };
  const parsed = parseForm(loginSchema, raw);
  if (parsed.errors) return { errors: parsed.errors, values };

  let target = "/dashboard";
  try {
    const user = await verifyCredentials(parsed.data);
    if (!user) {
      return { error: "Email atau password salah.", values };
    }
    await createSession(user.id);
    const defaultTarget = user.role === "ADMIN" ? "/admin" : "/dashboard";
    const candidate = safeRedirect(nextPath, defaultTarget);
    target = user.role !== "ADMIN" && candidate.startsWith("/admin") ? "/dashboard" : candidate;
  } catch (error) {
    return actionError(error, values);
  }

  revalidatePath("/", "layout");
  redirect(target);
}

export async function logoutAction() {
  await destroySession();
  revalidatePath("/", "layout");
  redirect("/");
}

export async function updateProfileAction(_prevState, formData) {
  const raw = { name: String(formData.get("name") ?? "") };
  const parsed = parseForm(profileSchema, raw);
  if (parsed.errors) return { errors: parsed.errors, values: raw };

  try {
    const user = await assertUser();
    await updateProfile(user.id, parsed.data);
    revalidatePath("/", "layout");
    return { success: "Profil berhasil diperbarui.", values: { name: parsed.data.name } };
  } catch (error) {
    return actionError(error, raw);
  }
}

export async function changePasswordAction(_prevState, formData) {
  const raw = {
    currentPassword: String(formData.get("currentPassword") ?? ""),
    newPassword: String(formData.get("newPassword") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  };
  const parsed = parseForm(passwordChangeSchema, raw);
  if (parsed.errors) return { errors: parsed.errors };

  try {
    const user = await assertUser();
    await changePassword(user.id, parsed.data);
    return { success: "Password berhasil diperbarui." };
  } catch (error) {
    return actionError(error);
  }
}
