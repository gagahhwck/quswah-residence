import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";
import { tambah, ubah, hapus } from "./actions";

function waktuWib(value: Date | null) {
  if (!value) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(value);
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}T${part("hour")}:${part("minute")}`;
}

async function Isi() {
  await requirePermission("pengumuman.kelola");
  const data = await prisma.pengumuman.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <main className="space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#a17f47]">Konten warga</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#244b3d]">Pengumuman</h1>
        <p className="mt-2 text-sm text-[#778078]">Buat, ubah, dan atur informasi yang tampil untuk warga.</p>
      </header>

      <section className="rounded-3xl border border-[#e8e8dd] bg-white p-5 sm:p-7">
        <h2 className="font-serif text-xl font-semibold text-[#244b3d]">Buat pengumuman</h2>
        <form action={tambah} className="mt-5 grid gap-4 md:grid-cols-2">
          <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
            Judul
            <input name="judul" required maxLength={191} className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal outline-none focus:border-[#3d765d]" />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
            Jenis
            <select name="jenis" className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal">
              <option value="INFO">Informasi</option>
              <option value="KEGIATAN">Kegiatan</option>
            </select>
          </label>
          <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
            Waktu kegiatan (opsional)
            <input name="mulai" type="datetime-local" className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal" />
          </label>
          <label className="flex items-center gap-2 self-end pb-3 text-sm text-[#52645a]">
            <input name="publik" type="checkbox" defaultChecked className="size-4 accent-[#1d5743]" />
            Tampilkan di halaman publik
          </label>
          <label className="grid gap-2 text-sm font-semibold text-[#354b3e] md:col-span-2">
            Isi pengumuman
            <textarea name="isi" required rows={4} className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal outline-none focus:border-[#3d765d]" />
          </label>
          <button className="w-fit rounded-xl bg-[#1d5743] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#164331]">
            Simpan pengumuman
          </button>
        </form>
      </section>

      <section className="space-y-4">
        <h2 className="font-serif text-xl font-semibold text-[#244b3d]">Daftar pengumuman ({data.length})</h2>
        {data.length === 0 && <p className="rounded-2xl bg-white p-6 text-sm text-[#778078]">Belum ada pengumuman.</p>}
        {data.map((pengumuman) => (
          <article key={pengumuman.id} className="rounded-3xl border border-[#e8e8dd] bg-white p-5 sm:p-7">
            <form action={ubah} className="grid gap-4 md:grid-cols-2">
              <input type="hidden" name="id" value={pengumuman.id} />
              <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
                Judul
                <input name="judul" required maxLength={191} defaultValue={pengumuman.judul} className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal" />
              </label>
              <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
                Jenis
                <select name="jenis" defaultValue={pengumuman.jenis} className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal">
                  <option value="INFO">Informasi</option>
                  <option value="KEGIATAN">Kegiatan</option>
                </select>
              </label>
              <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
                Waktu kegiatan
                <input name="mulai" type="datetime-local" defaultValue={waktuWib(pengumuman.mulai)} className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal" />
              </label>
              <label className="flex items-center gap-2 self-end pb-3 text-sm text-[#52645a]">
                <input name="publik" type="checkbox" defaultChecked={pengumuman.publik} className="size-4 accent-[#1d5743]" />
                Tampilkan di halaman publik
              </label>
              <label className="grid gap-2 text-sm font-semibold text-[#354b3e] md:col-span-2">
                Isi pengumuman
                <textarea name="isi" required rows={3} defaultValue={pengumuman.isi} className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal" />
              </label>
              <div className="flex flex-wrap gap-3 md:col-span-2">
                <button className="rounded-xl bg-[#1d5743] px-5 py-3 text-sm font-bold text-white hover:bg-[#164331]">Simpan perubahan</button>
              </div>
            </form>
            <form action={hapus} className="mt-3">
              <input type="hidden" name="id" value={pengumuman.id} />
              <button className="rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">Hapus pengumuman</button>
            </form>
          </article>
        ))}
      </section>
    </main>
  );
}

export default function Mading() {
  return <Suspense fallback={<p className="text-sm text-[#778078]">Memuat pengumuman...</p>}><Isi /></Suspense>;
}
