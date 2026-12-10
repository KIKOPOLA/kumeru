"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { changePasswordAction, updateProfileAction } from "@/actions/auth-actions";

export function ProfileSettingsForms({ user }) {
  const [profileState, profileAction, profilePending] = useActionState(updateProfileAction, {
    values: { name: user.name },
  });
  const [pwState, pwAction, pwPending] = useActionState(changePasswordAction, {});

  useEffect(() => {
    if (profileState?.success) toast.success(profileState.success);
    if (profileState?.error) toast.error(profileState.error);
  }, [profileState]);

  useEffect(() => {
    if (pwState?.success) toast.success(pwState.success);
    if (pwState?.error) toast.error(pwState.error);
  }, [pwState]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <form action={profileAction} className="rounded-xl border border-[#e4e1d8] bg-white p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-[#14111d]">Informasi Profil</h2>
          <p className="mt-0.5 text-xs text-[#524e5e]">Perbarui nama tampilan akunmu.</p>
        </div>

        <div>
          <label htmlFor="prof-email" className="block text-sm font-medium text-[#524e5e]">
            Email (tidak dapat diubah)
          </label>
          <input
            id="prof-email"
            name="email"
            type="email"
            autoComplete="email"
            disabled
            value={user.email}
            className="mt-1.5 h-10 w-full rounded-lg border border-[#e4e1d8] bg-[#f2f0ea] px-3 text-sm text-[#524e5e]"
          />
        </div>

        <div>
          <label htmlFor="prof-name" className="block text-sm font-medium text-[#14111d]">
            Nama Lengkap
          </label>
          <input
            id="prof-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            defaultValue={profileState?.values?.name ?? user.name}
            className="input-field mt-1.5 h-10 w-full rounded-lg px-3 text-sm"
          />
          {profileState?.errors?.name && (
            <p className="mt-1 text-xs text-[#c62828]">{profileState.errors.name}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={profilePending}
          className="inline-flex h-10 items-center rounded-lg bg-[#14111d] px-4 text-sm font-semibold text-white hover:bg-[#2a243b] disabled:opacity-60"
        >
          {profilePending ? "Menyimpan..." : "Simpan Perubahan"}
        </button>
      </form>

      <form action={pwAction} className="rounded-xl border border-[#e4e1d8] bg-white p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-[#14111d]">Ubah Password</h2>
          <p className="mt-0.5 text-xs text-[#524e5e]">
            Gunakan minimal 8 karakter dengan kombinasi huruf dan angka.
          </p>
        </div>

        <div>
          <label htmlFor="pw-current" className="block text-sm font-medium text-[#14111d]">
            Password Saat Ini
          </label>
          <input
            id="pw-current"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            required
            className="input-field mt-1.5 h-10 w-full rounded-lg px-3 text-sm"
          />
          {pwState?.errors?.currentPassword && (
            <p className="mt-1 text-xs text-[#c62828]">{pwState.errors.currentPassword}</p>
          )}
        </div>

        <div>
          <label htmlFor="pw-new" className="block text-sm font-medium text-[#14111d]">
            Password Baru
          </label>
          <input
            id="pw-new"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            required
            className="input-field mt-1.5 h-10 w-full rounded-lg px-3 text-sm"
          />
          {pwState?.errors?.newPassword && (
            <p className="mt-1 text-xs text-[#c62828]">{pwState.errors.newPassword}</p>
          )}
        </div>

        <div>
          <label htmlFor="pw-confirm" className="block text-sm font-medium text-[#14111d]">
            Konfirmasi Password Baru
          </label>
          <input
            id="pw-confirm"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            className="input-field mt-1.5 h-10 w-full rounded-lg px-3 text-sm"
          />
          {pwState?.errors?.confirmPassword && (
            <p className="mt-1 text-xs text-[#c62828]">{pwState.errors.confirmPassword}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={pwPending}
          className="inline-flex h-10 items-center rounded-lg bg-[#d94e16] px-4 text-sm font-semibold text-white hover:bg-[#bd400e] disabled:opacity-60"
        >
          {pwPending ? "Memperbarui..." : "Perbarui Password"}
        </button>
      </form>
    </div>
  );
}
