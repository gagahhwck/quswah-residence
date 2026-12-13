"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { login } from "./actions";
import type { SiteProfile } from "@/lib/profile";

export default function LoginForm({ profile }: { profile: SiteProfile }) {
  const [pesan, action, pending] = useActionState(login, "");
  const [pesanGoogle, setPesanGoogle] = useState("");

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f1f0e8] px-4 py-8 sm:px-6 sm:py-12">
      <div className="w-full max-w-5xl">
        <Link href="/" className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-[#52645a] transition-colors hover:text-[#1d5743]">
          <span aria-hidden="true">←</span>
          Kembali ke beranda
        </Link>

        <section className="grid overflow-hidden rounded-[2rem] bg-white shadow-[0_24px_80px_rgba(29,55,43,0.12)] md:min-h-[650px] md:grid-cols-[1.02fr_0.98fr]">
          <div
            className="relative flex min-h-64 flex-col justify-between overflow-hidden bg-cover bg-center p-7 text-white sm:p-10 md:min-h-[650px] md:p-12"
            style={{
              backgroundImage: 'linear-gradient(180deg, rgba(16,43,37,0.25), rgba(16,43,37,0.88)), url("https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1400&q=85")',
            }}
          >
            <Link href="/" className="relative z-10 inline-flex w-fit items-center gap-3" aria-label={`${profile.nama}, beranda`}>
              <span
                className={`flex size-11 items-center justify-center rounded-2xl bg-white/15 text-[#f4d18b] backdrop-blur-sm ${profile.logoUrl ? "bg-contain bg-center bg-no-repeat" : ""}`}
                style={profile.logoUrl ? { backgroundImage: `url("${profile.logoUrl}")` } : undefined}
                aria-hidden="true"
              >
                {!profile.logoUrl && (
                  <svg viewBox="0 0 24 24" fill="none" className="size-6" aria-hidden="true">
                    <path d="m3.5 11 8.5-7 8.5 7v9h-6v-6h-5v6h-6v-9Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                    <path d="M2.5 11.5 12 3.8l9.5 7.7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                  </svg>
                )}
              </span>
              <span>
                <span className="block max-w-56 truncate font-serif text-lg font-bold leading-tight">{profile.nama}</span>
                <span className="mt-1 block max-w-56 truncate text-[9px] font-semibold uppercase tracking-[0.18em] text-white/75">{profile.deskripsi}</span>
              </span>
            </Link>

            <div className="relative z-10 mt-12 max-w-md md:mt-0">
              <p className="mb-4 inline-flex rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wide text-white/90 backdrop-blur-sm">
                Khusus warga {profile.nama}
              </p>
              <h1 className="font-serif text-4xl font-medium leading-tight sm:text-5xl">
                Tetap terhubung dengan lingkungan.
              </h1>
              <p className="mt-4 text-sm leading-7 text-white/80 sm:text-base">
                Masuk untuk mengakses layanan dan informasi khusus warga.
              </p>
            </div>

            <p className="relative z-10 mt-10 text-xs text-white/60 md:mt-0">
              Akun warga dan pengurus diberikan oleh administrator.
            </p>
          </div>

          <div className="flex items-center px-6 py-9 sm:px-10 sm:py-12 md:px-12">
            <div className="mx-auto w-full max-w-sm">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a17f47]">Portal warga</p>
              <h2 className="mt-3 font-serif text-3xl font-semibold text-[#244b3d] sm:text-4xl">Selamat datang</h2>
              <p className="mt-3 text-sm leading-6 text-[#778078]">
                Masuk dengan nomor WhatsApp dan password akun warga Anda.
              </p>

              <form action={action} className="mt-8 space-y-5">
                <div>
                  <label htmlFor="noWa" className="mb-2 block text-sm font-semibold text-[#354b3e]">
                    Nomor WhatsApp
                  </label>
                  <input
                    id="noWa"
                    name="noWa"
                    type="tel"
                    inputMode="tel"
                    autoComplete="username"
                    placeholder="08xxxxxxxxxx"
                    required
                    className="w-full rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] px-4 py-3.5 text-sm text-[#244b3d] outline-none transition focus:border-[#3d765d] focus:ring-4 focus:ring-[#1d5743]/10"
                  />
                </div>

                <div>
                  <label htmlFor="password" className="mb-2 block text-sm font-semibold text-[#354b3e]">
                    Password
                  </label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="Masukkan password"
                    required
                    className="w-full rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] px-4 py-3.5 text-sm text-[#244b3d] outline-none transition focus:border-[#3d765d] focus:ring-4 focus:ring-[#1d5743]/10"
                  />
                </div>

                {pesan && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{pesan}</p>}

                <button
                  type="submit"
                  disabled={pending}
                  className="w-full rounded-xl bg-[#1d5743] px-5 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#164331] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {pending ? "Memproses..." : "Masuk ke portal warga"}
                </button>
              </form>

              <div className="my-6 flex items-center gap-4">
                <span className="h-px flex-1 bg-[#e8e9e2]" />
                <span className="text-xs font-medium text-[#929990]">atau</span>
                <span className="h-px flex-1 bg-[#e8e9e2]" />
              </div>

              <button
                type="button"
                onClick={() => setPesanGoogle("Login Google masih berupa demo dan belum terhubung. Silakan gunakan nomor WhatsApp dan password akun warga.")}
                className="flex w-full items-center justify-center gap-3 rounded-xl border border-[#e1e4dc] bg-white px-5 py-3.5 text-sm font-semibold text-[#3d4c42] transition-colors hover:bg-[#fbfaf6]"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.05 5.05 0 0 1-2.2 3.31v2.77h3.57c2.09-1.92 3.27-4.74 3.27-8.09Z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.99 7.29-2.66l-3.57-2.77c-.99.66-2.25 1.06-3.72 1.06-2.86 0-5.29-1.93-6.16-4.53H2.15v2.84A11 11 0 0 0 12 23Z" />
                  <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.15a11 11 0 0 0 0 9.88l3.69-2.84Z" />
                  <path fill="#EA4335" d="M12 4.37c1.62 0 3.08.56 4.22 1.66l3.16-3.16C17.45 1.09 14.97 0 12 0A11 11 0 0 0 2.15 7.06l3.69 2.84C6.71 7.3 9.14 4.37 12 4.37Z" />
                </svg>
                Lanjutkan dengan Google
              </button>
              <p role="status" aria-live="polite" className="mt-3 min-h-5 text-center text-xs leading-5 text-[#778078]">
                {pesanGoogle}
              </p>

              <p className="mt-5 text-center text-xs leading-5 text-[#929990]">
                Belum punya akun? Hubungi administrator perumahan.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
