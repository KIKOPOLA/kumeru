"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction, registerAction } from "@/actions/auth-actions";

const initialState = { errors: {}, values: {}, error: null };

export function LoginForm({ nextPath = "" }) {
  const [state, formAction, isPending] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <input type="hidden" name="next" value={nextPath} />

      {state?.error && (
        <div role="alert" className="rounded-lg border border-[#efc2c2] bg-[#fff2f2] px-3.5 py-2.5 text-sm text-[#a91f1f]">
          {state.error}
        </div>
      )}

      <div>
        <label htmlFor="login-email" className="block text-sm font-medium text-[#14111d]">
          Email
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={state?.values?.email ?? ""}
          placeholder="nama@contoh.id"
          className="input-field mt-1.5 h-10 w-full rounded-lg px-3 text-sm placeholder:text-[#6d6978]"
        />
        {state?.errors?.email && (
          <p className="mt-1 text-xs text-[#c62828]">{state.errors.email}</p>
        )}
      </div>

      <div>
        <label htmlFor="login-password" className="block text-sm font-medium text-[#14111d]">
          Password
        </label>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          placeholder="Masukkan password"
          className="input-field mt-1.5 h-10 w-full rounded-lg px-3 text-sm placeholder:text-[#6d6978]"
        />
        {state?.errors?.password && (
          <p className="mt-1 text-xs text-[#c62828]">{state.errors.password}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="h-10 w-full rounded-lg bg-[#d94e16] text-sm font-semibold text-white transition-colors hover:bg-[#bd400e] disabled:opacity-60"
      >
        {isPending ? "Memeriksa akun..." : "Masuk"}
      </button>

      <p className="text-center text-sm text-[#524e5e]">
        Belum punya akun?{" "}
        <Link href="/register" className="font-semibold text-[#14111d] underline underline-offset-4 hover:text-[#d94e16]">
          Daftar sekarang
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const [state, formAction, isPending] = useActionState(registerAction, initialState);

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {state?.error && (
        <div role="alert" className="rounded-lg border border-[#efc2c2] bg-[#fff2f2] px-3.5 py-2.5 text-sm text-[#a91f1f]">
          {state.error}
        </div>
      )}

      <div>
        <label htmlFor="reg-name" className="block text-sm font-medium text-[#14111d]">
          Nama Lengkap
        </label>
        <input
          id="reg-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          defaultValue={state?.values?.name ?? ""}
          placeholder="Nama kamu"
          className="input-field mt-1.5 h-10 w-full rounded-lg px-3 text-sm placeholder:text-[#6d6978]"
        />
        {state?.errors?.name && (
          <p className="mt-1 text-xs text-[#c62828]">{state.errors.name}</p>
        )}
      </div>

      <div>
        <label htmlFor="reg-email" className="block text-sm font-medium text-[#14111d]">
          Email
        </label>
        <input
          id="reg-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={state?.values?.email ?? ""}
          placeholder="nama@contoh.id"
          className="input-field mt-1.5 h-10 w-full rounded-lg px-3 text-sm placeholder:text-[#6d6978]"
        />
        {state?.errors?.email && (
          <p className="mt-1 text-xs text-[#c62828]">{state.errors.email}</p>
        )}
      </div>

      <div>
        <label htmlFor="reg-password" className="block text-sm font-medium text-[#14111d]">
          Password
        </label>
        <input
          id="reg-password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          placeholder="Min. 8 karakter, huruf & angka"
          className="input-field mt-1.5 h-10 w-full rounded-lg px-3 text-sm placeholder:text-[#6d6978]"
        />
        {state?.errors?.password && (
          <p className="mt-1 text-xs text-[#c62828]">{state.errors.password}</p>
        )}
      </div>

      <div>
        <label htmlFor="reg-confirm" className="block text-sm font-medium text-[#14111d]">
          Konfirmasi Password
        </label>
        <input
          id="reg-confirm"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          placeholder="Ulangi password"
          className="input-field mt-1.5 h-10 w-full rounded-lg px-3 text-sm placeholder:text-[#6d6978]"
        />
        {state?.errors?.confirmPassword && (
          <p className="mt-1 text-xs text-[#c62828]">{state.errors.confirmPassword}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="h-10 w-full rounded-lg bg-[#d94e16] text-sm font-semibold text-white transition-colors hover:bg-[#bd400e] disabled:opacity-60"
      >
        {isPending ? "Membuat akun..." : "Daftar Akun"}
      </button>

      <p className="text-center text-sm text-[#524e5e]">
        Sudah punya akun?{" "}
        <Link href="/login" className="font-semibold text-[#14111d] underline underline-offset-4 hover:text-[#d94e16]">
          Masuk di sini
        </Link>
      </p>
    </form>
  );
}
