import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";

async function Isi() {
  await requirePermission("kamera.kelola");
  const kamera = await prisma.kamera.findMany({ orderBy: { nama: "asc" } });

  return (
    <main className="space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#a17f47]">Modul mendatang</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#244b3d]">Kamera CCTV</h1>
        <p className="mt-2 text-sm text-[#778078]">Halaman ini disiapkan untuk integrasi CCTV pada tahap berikutnya.</p>
      </header>

      <section className="rounded-3xl border border-[#e8e8dd] bg-white p-5 sm:p-7">
        <div className="rounded-2xl bg-[#f4f5ef] p-5">
          <p className="font-semibold text-[#345745]">Streaming belum diaktifkan</p>
          <p className="mt-2 text-sm leading-6 text-[#778078]">
            Data kamera dapat disiapkan di database, tetapi tampilan live stream memerlukan konfigurasi CCTV dan server streaming. Jangan simpan password kamera di data stream.
          </p>
        </div>
        <h2 className="mt-6 font-serif text-xl font-semibold text-[#244b3d]">Kamera terdaftar ({kamera.length})</h2>
        {kamera.length === 0 ? (
          <p className="mt-3 text-sm text-[#899187]">Belum ada data kamera.</p>
        ) : (
          <ul className="mt-3 divide-y divide-[#eef0e9]">
            {kamera.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-4 py-3">
                <p className="font-semibold text-[#344b3d]">{item.nama}</p>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${item.aktif ? "bg-[#eaf4ed] text-[#347655]" : "bg-[#f1f0e8] text-[#7b867b]"}`}>
                  {item.aktif ? "Aktif" : "Nonaktif"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

export default function KameraPage() {
  return <Suspense fallback={<p className="text-sm text-[#778078]">Memuat kamera...</p>}><Isi /></Suspense>;
}
