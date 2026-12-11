"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { loginAction, registerAction } from "@/actions/auth-actions";

const initialState = { errors: {}, values: {}, error: null };

function PasswordInput({ id, name, autoComplete, placeholder, required = true }) {
  const [show, setShow] = useState(false);

  return (
    <div className="relative mt-1.5">
      <input
        id={id}
        name={name}
        type={show ? "text" : "password"}
        autoComplete={autoComplete}
        required={required}
        placeholder={placeholder}
        className="input-field h-10 w-full rounded-lg pl-3 pr-10 text-sm placeholder:text-[#6d6978]"
      />
      <button
        type="button"
        aria-label={show ? "Sembunyikan password" : "Lihat password"}
        onClick={() => setShow((prev) => !prev)}
        className="absolute right-1.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-[#4b5568] hover:bg-[#e4e9f1] hover:text-[#121521]"
      >
        {show ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
      </button>
    </div>
  );
}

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
        <label htmlFor="login-email" className="block text-sm font-medium text-[#121521]">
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
        <label htmlFor="login-password" className="block text-sm font-medium text-[#121521]">
          Password
        </label>
        <PasswordInput
          id="login-password"
          name="password"
          autoComplete="current-password"
          placeholder="Masukkan password"
        />
        {state?.errors?.password && (
          <p className="mt-1 text-xs text-[#c62828]">{state.errors.password}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#d94e16] text-sm font-semibold text-white hover:bg-[#bd400e] disabled:opacity-60"
      >
        {isPending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {isPending ? "Memeriksa akun..." : "Masuk"}
      </button>

      <p className="text-center text-sm text-[#4b5568]">
        Belum punya akun?{" "}
        <Link href="/register" className="font-semibold text-[#121521] underline underline-offset-4 hover:text-[#d94e16]">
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
        <label htmlFor="reg-name" className="block text-sm font-medium text-[#121521]">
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
        <label htmlFor="reg-email" className="block text-sm font-medium text-[#121521]">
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
        <label htmlFor="reg-password" className="block text-sm font-medium text-[#121521]">
          Password
        </label>
        <PasswordInput
          id="reg-password"
          name="password"
          autoComplete="new-password"
          placeholder="Min. 8 karakter, huruf & angka"
        />
        {state?.errors?.password && (
          <p className="mt-1 text-xs text-[#c62828]">{state.errors.password}</p>
        )}
      </div>

      <div>
        <label htmlFor="reg-confirm" className="block text-sm font-medium text-[#121521]">
          Konfirmasi Password
        </label>
        <PasswordInput
          id="reg-confirm"
          name="confirmPassword"
          autoComplete="new-password"
          placeholder="Ulangi password"
        />
        {state?.errors?.confirmPassword && (
          <p className="mt-1 text-xs text-[#c62828]">{state.errors.confirmPassword}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#d94e16] text-sm font-semibold text-white hover:bg-[#bd400e] disabled:opacity-60"
      >
        {isPending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {isPending ? "Membuat akun..." : "Daftar Akun"}
      </button>

      <p className="text-center text-sm text-[#4b5568]">
        Sudah punya akun?{" "}
        <Link href="/login" className="font-semibold text-[#121521] underline underline-offset-4 hover:text-[#d94e16]">
          Masuk di sini
        </Link>
      </p>
    </form>
  );
}
