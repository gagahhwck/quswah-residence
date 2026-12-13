import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import Breadcrumb from "../breadcrumb";

const activityImages = [
  "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1517457373958-b7ed7a2f71cf?auto=format&fit=crop&w=1200&q=85",
  "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=85",
];

async function Daftar() {
  await connection();
  const data = await prisma.pengumuman.findMany({
    where: { publik: true, jenis: "KEGIATAN" },
    orderBy: { mulai: "asc" },
  });

  if (data.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-[#d8d8c8] bg-white/70 px-6 py-14 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#f1f0e8] text-2xl" aria-hidden="true">✦</span>
        <h2 className="mt-4 font-serif text-2xl font-semibold text-[#244b3d]">Kegiatan akan hadir di sini</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#778078]">
          Belum ada agenda yang dibagikan. Silakan berkunjung kembali untuk melihat kabar terbaru warga.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {data.map((kegiatan, index) => (
        <article key={kegiatan.id} className="overflow-hidden rounded-3xl border border-[#ebe8dc] bg-white shadow-[0_8px_28px_rgba(29,55,43,0.06)]">
          <div
            role="img"
            aria-label={`Suasana kegiatan warga: ${kegiatan.judul}`}
            className="h-52 bg-cover bg-center"
            style={{ backgroundImage: `linear-gradient(180deg, transparent, rgba(20,48,38,0.18)), url("${activityImages[index % activityImages.length]}")` }}
          />
          <div className="p-6">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#a17f47]">Agenda warga</p>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-[#244b3d]">{kegiatan.judul}</h2>
            {kegiatan.mulai && (
              <p className="mt-3 text-sm font-medium text-[#748075]">
                {kegiatan.mulai.toLocaleDateString("id-ID", { dateStyle: "full", timeZone: "Asia/Jakarta" })}
              </p>
            )}
            <p className="mt-3 whitespace-pre-line text-sm leading-6 text-[#70786f]">{kegiatan.isi}</p>
          </div>
        </article>
      ))}
    </div>
  );
}

export default function Kegiatan() {
  return (
    <main className="min-h-[65vh] bg-[#fbfaf6] px-5 py-10 sm:px-8 sm:py-14 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <Breadcrumb current="Kegiatan" />
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9a7941]">Bersama lebih bermakna</p>
          <h1 className="mt-3 font-serif text-5xl font-medium tracking-tight text-[#244b3d] sm:text-6xl">Kegiatan warga</h1>
          <p className="mt-4 text-base leading-7 text-[#70786f]">
            Dari pertemuan sederhana hingga momen spesial, selalu ada ruang untuk saling mengenal dan berbagi.
          </p>
        </div>
        <Suspense fallback={<p className="text-sm text-[#778078]">Memuat kegiatan...</p>}>
          <Daftar />
        </Suspense>
      </div>
    </main>
  );
}
