import { Suspense } from "react";
import { requirePermission } from "@/lib/session";
import { getSiteProfile } from "@/lib/profile";
import { simpanProfil } from "./actions";

async function Isi() {
  await requirePermission("profil.kelola");
  const profile = await getSiteProfile();

  return (
    <main className="space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#a17f47]">Identitas portal</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#244b3d]">Profil situs</h1>
        <p className="mt-2 text-sm text-[#778078]">Nama, deskripsi, dan logo ini dipakai di halaman publik, login, dan dashboard.</p>
      </header>

      <section className="rounded-3xl border border-[#e8e8dd] bg-white p-5 sm:p-8">
        <form action={simpanProfil} className="grid gap-6 md:grid-cols-[1fr_240px]">
          <div className="space-y-4">
            <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
              Nama perumahan / portal
              <input name="nama" required maxLength={191} defaultValue={profile.nama} className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal outline-none focus:border-[#3d765d]" />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
              Deskripsi singkat
              <input name="deskripsi" required maxLength={191} defaultValue={profile.deskripsi} className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal outline-none focus:border-[#3d765d]" />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
              URL logo (opsional)
              <input name="logoUrl" type="url" defaultValue={profile.logoUrl ?? ""} placeholder="https://contoh.com/logo.png" className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal outline-none focus:border-[#3d765d]" />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
              Atau upload logo
              <input name="logoFile" type="file" accept="image/png,image/jpeg,image/webp" className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 text-sm font-normal file:mr-3 file:rounded-lg file:border-0 file:bg-[#eaf1e9] file:px-3 file:py-2 file:font-semibold file:text-[#345745]" />
              <span className="text-xs font-normal text-[#899187]">JPG, PNG, atau WebP. Maksimal 2 MB. Upload memerlukan konfigurasi Cloudinary.</span>
            </label>
            <button className="rounded-xl bg-[#1d5743] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#164331]">
              Simpan profil
            </button>
          </div>

          <aside className="flex flex-col items-center justify-center gap-4 rounded-2xl bg-[#f5f4ed] p-6 text-center">
            {profile.logoUrl ? (
              <div
                role="img"
                aria-label={`Logo ${profile.nama}`}
                className="size-24 rounded-2xl bg-contain bg-center bg-no-repeat"
                style={{ backgroundImage: `url("${profile.logoUrl}")` }}
              />
            ) : (
              <span className="flex size-24 items-center justify-center rounded-2xl bg-[#1d5743] text-3xl font-bold text-[#f4d18b]" aria-hidden="true">
                {profile.nama.slice(0, 1).toUpperCase()}
              </span>
            )}
            <div>
              <p className="font-serif text-lg font-bold text-[#244b3d]">{profile.nama}</p>
              <p className="mt-1 text-xs text-[#778078]">{profile.deskripsi}</p>
            </div>
          </aside>
        </form>
      </section>
    </main>
  );
}

export default function Profil() {
  return <Suspense fallback={<p className="text-sm text-[#778078]">Memuat profil...</p>}><Isi /></Suspense>;
}
