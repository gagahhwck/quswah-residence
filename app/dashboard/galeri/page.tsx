import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";
import { normalizeGalleryImageUrl } from "@/lib/gallery-image-url";
import { tambahFoto, ubahFoto, hapusFoto } from "./actions";

async function Isi() {
  await requirePermission("galeri.kelola");
  const [photos, announcements] = await Promise.all([
    prisma.galeri.findMany({
      include: { pengumuman: { select: { judul: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.pengumuman.findMany({ select: { id: true, judul: true }, orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <main className="space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#a17f47]">Konten warga</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#244b3d]">Galeri</h1>
        <p className="mt-2 text-sm text-[#778078]">Kelola foto yang ditampilkan pada galeri publik.</p>
      </header>

      <section className="rounded-3xl border border-[#e8e8dd] bg-white p-5 sm:p-7">
        <h2 className="font-serif text-xl font-semibold text-[#244b3d]">Tambah foto</h2>
        <form action={tambahFoto} className="mt-5 grid gap-4 md:grid-cols-2">
          <label className="grid gap-2 text-sm font-semibold text-[#354b3e] md:col-span-2">
            Upload foto ke Cloudinary (opsional)
            <input name="fotoFile" type="file" accept="image/jpeg,image/png,image/webp" className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal" />
            <span className="text-xs font-normal text-[#899187]">JPG, PNG, atau WebP maksimal 2 MB. Jika diunggah, file ini digunakan sebagai foto galeri.</span>
          </label>
          <label className="grid gap-2 text-sm font-semibold text-[#354b3e] md:col-span-2">
            Atau URL gambar / link berbagi Google Drive
            <input name="fotoUrl" type="url" maxLength={191} placeholder="https://drive.google.com/file/d/..." className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal" />
            <span className="text-xs font-normal text-[#899187]">Isi URL jika tidak mengunggah file. Pastikan akses file Drive diatur ke “Siapa saja yang memiliki link”.</span>
          </label>
          <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
            Keterangan
            <textarea name="keterangan" rows={3} maxLength={2000} className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal" />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
            Hubungkan ke pengumuman (opsional)
            <select name="pengumumanId" defaultValue="" className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal">
              <option value="">Tidak dihubungkan</option>
              {announcements.map((announcement) => <option key={announcement.id} value={announcement.id}>{announcement.judul}</option>)}
            </select>
          </label>
          <button className="w-fit rounded-xl bg-[#1d5743] px-5 py-3 text-sm font-bold text-white hover:bg-[#164331]">Simpan foto</button>
        </form>
      </section>

      <section className="space-y-4">
        <h2 className="font-serif text-xl font-semibold text-[#244b3d]">Foto tersimpan ({photos.length})</h2>
        {photos.length === 0 && <p className="rounded-2xl bg-white p-6 text-sm text-[#778078]">Belum ada foto warga.</p>}
        <div className="grid gap-4 lg:grid-cols-2">
          {photos.map((photo) => (
            <article key={photo.id} className="overflow-hidden rounded-3xl border border-[#e8e8dd] bg-white">
              <div role="img" aria-label={photo.keterangan || "Foto galeri warga"} className="h-48 bg-cover bg-center" style={{ backgroundImage: `url("${normalizeGalleryImageUrl(photo.fotoUrl)}")` }} />
              <form action={ubahFoto} className="grid gap-4 p-5">
                <input type="hidden" name="id" value={photo.id} />
                <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
                  Upload foto pengganti (opsional)
                  <input name="fotoFile" type="file" accept="image/jpeg,image/png,image/webp" className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal" />
                  <span className="text-xs font-normal text-[#899187]">JPG, PNG, atau WebP maksimal 2 MB. Kosongkan jika tidak ingin mengganti foto dengan file baru.</span>
                </label>
                <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
                  URL foto
                  <input name="fotoUrl" type="url" required defaultValue={photo.fotoUrl} className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal" />
                  <span className="text-xs font-normal text-[#899187]">Jika mengunggah file pengganti, URL ini diabaikan. Untuk Google Drive gunakan link berbagi file gambar.</span>
                </label>
                <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
                  Keterangan
                  <textarea name="keterangan" rows={2} defaultValue={photo.keterangan ?? ""} className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal" />
                </label>
                <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
                  Pengumuman terkait
                  <select name="pengumumanId" defaultValue={photo.pengumumanId ?? ""} className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal">
                    <option value="">Tidak dihubungkan</option>
                    {announcements.map((announcement) => <option key={announcement.id} value={announcement.id}>{announcement.judul}</option>)}
                  </select>
                </label>
                {photo.pengumuman && <p className="text-xs text-[#899187]">Saat ini terkait: {photo.pengumuman.judul}</p>}
                <div className="flex flex-wrap gap-3">
                  <button className="rounded-xl bg-[#1d5743] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#164331]">Simpan perubahan</button>
                </div>
              </form>
              <form action={hapusFoto} className="px-5 pb-5">
                <input type="hidden" name="id" value={photo.id} />
                <button className="rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">Hapus foto</button>
              </form>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

export default function GaleriAdmin() {
  return <Suspense fallback={<p className="text-sm text-[#778078]">Memuat galeri...</p>}><Isi /></Suspense>;
}
