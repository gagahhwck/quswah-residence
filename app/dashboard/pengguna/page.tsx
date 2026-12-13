import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";
import { buatPengguna, ubahPengguna } from "./actions";

async function Isi() {
  const currentUser = await requirePermission("user.kelola");
  const [pengguna, roles, rumah] = await Promise.all([
    prisma.user.findMany({
      where: currentUser.role.nama === "super_admin" ? undefined : { role: { nama: "warga" } },
      select: {
        id: true,
        nama: true,
        noWa: true,
        aktif: true,
        roleId: true,
        rumahId: true,
        role: { select: { nama: true } },
        rumah: { select: { nomor: true } },
      },
      orderBy: { nama: "asc" },
    }),
    prisma.role.findMany({
      where: currentUser.role.nama === "super_admin" ? undefined : { nama: "warga" },
      select: { id: true, nama: true },
      orderBy: { nama: "asc" },
    }),
    prisma.rumah.findMany({ where: { aktif: true }, select: { id: true, nomor: true }, orderBy: { nomor: "asc" } }),
  ]);

  return (
    <main className="space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#a17f47]">Akun & akses</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#244b3d]">Pengguna</h1>
        <p className="mt-2 text-sm text-[#778078]">Kelola akun warga dan pengurus. Akun dinonaktifkan tetap tersimpan untuk menjaga riwayat.</p>
      </header>

      <section className="rounded-3xl border border-[#e8e8dd] bg-white p-5 sm:p-7">
        <h2 className="font-serif text-xl font-semibold text-[#244b3d]">Tambah pengguna</h2>
        <form action={buatPengguna} className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
            Nama
            <input name="nama" required maxLength={191} className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal" />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
            Nomor WhatsApp
            <input name="noWa" type="tel" inputMode="tel" required placeholder="08xxxxxxxxxx" className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal" />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
            Role
            <select name="roleId" required className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal">
              {roles.map((role) => <option key={role.id} value={role.id}>{role.nama.replaceAll("_", " ")}</option>)}
            </select>
          </label>
          <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
            Rumah (wajib untuk warga)
            <select name="rumahId" defaultValue="" className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal">
              <option value="">Tidak dipilih</option>
              {rumah.map((item) => <option key={item.id} value={item.id}>Rumah {item.nomor}</option>)}
            </select>
          </label>
          <label className="grid gap-2 text-sm font-semibold text-[#354b3e] sm:col-span-2">
            Password awal (opsional)
            <input name="password" type="password" minLength={8} autoComplete="new-password" placeholder="Kosongkan untuk memakai nomor WhatsApp" className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal sm:max-w-md" />
            <span className="text-xs font-normal text-[#899187]">Jika dikosongkan, nomor WhatsApp yang disimpan menjadi password awal.</span>
          </label>
          <button className="w-fit rounded-xl bg-[#1d5743] px-5 py-3 text-sm font-bold text-white hover:bg-[#164331]">Buat akun</button>
        </form>
      </section>

      <section className="space-y-4">
        <h2 className="font-serif text-xl font-semibold text-[#244b3d]">Daftar pengguna ({pengguna.length})</h2>
        {pengguna.map((item) => (
          <article key={item.id} className="rounded-3xl border border-[#e8e8dd] bg-white p-5 sm:p-7">
            <form action={ubahPengguna} className="grid gap-4 sm:grid-cols-2">
              <input type="hidden" name="id" value={item.id} />
              <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
                Nama
                <input name="nama" required defaultValue={item.nama} className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal" />
              </label>
              <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
                Nomor WhatsApp
                <input name="noWa" type="tel" required defaultValue={item.noWa} className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal" />
              </label>
              <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
                Role
                <select name="roleId" defaultValue={item.roleId} className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal">
                  {roles.map((role) => <option key={role.id} value={role.id}>{role.nama.replaceAll("_", " ")}</option>)}
                </select>
              </label>
              <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
                Rumah
                <select name="rumahId" defaultValue={item.rumahId ?? ""} className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal">
                  <option value="">Tidak dipilih</option>
                  {rumah.map((entry) => <option key={entry.id} value={entry.id}>Rumah {entry.nomor}</option>)}
                  {item.rumahId && !rumah.some((entry) => entry.id === item.rumahId) && (
                    <option value={item.rumahId}>Rumah {item.rumah?.nomor} (nonaktif)</option>
                  )}
                </select>
              </label>
              <label className="grid gap-2 text-sm font-semibold text-[#354b3e] sm:col-span-2">
                Password baru (kosongkan jika tidak diubah)
                <input name="password" type="password" minLength={8} autoComplete="new-password" className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal sm:max-w-md" />
              </label>
              <label className="flex items-center gap-2 text-sm text-[#52645a]">
                <input name="aktif" type="checkbox" defaultChecked={item.aktif} className="size-4 accent-[#1d5743]" />
                Akun aktif
              </label>
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-[#929990]">Saat ini: {item.role.nama.replaceAll("_", " ")}{item.rumah ? ` · Rumah ${item.rumah.nomor}` : ""}</span>
                <button className="rounded-xl bg-[#1d5743] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#164331]">Simpan</button>
              </div>
            </form>
          </article>
        ))}
      </section>
    </main>
  );
}

export default function Pengguna() {
  return <Suspense fallback={<p className="text-sm text-[#778078]">Memuat pengguna...</p>}><Isi /></Suspense>;
}
