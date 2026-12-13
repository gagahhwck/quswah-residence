import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizeGalleryImageUrl } from "@/lib/gallery-image-url";
import Breadcrumb from "../breadcrumb";

const dummyPhotos = [
  {
    id: "dummy-1",
    title: "Kumpul bersama warga",
    category: "Kebersamaan",
    image: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: "dummy-2",
    title: "Cerita di akhir pekan",
    category: "Momen warga",
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: "dummy-3",
    title: "Saling bantu, saling jaga",
    category: "Gotong royong",
    image: "https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: "dummy-4",
    title: "Ruang berbagi cerita",
    category: "Pertemuan warga",
    image: "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: "dummy-5",
    title: "Tawa dan kebersamaan",
    category: "Kegiatan warga",
    image: "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: "dummy-6",
    title: "Satu lingkungan, satu cerita",
    category: "Keseharian",
    image: "https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=1200&q=85",
  },
];

async function Foto() {
  await connection();
  const data = await prisma.galeri.findMany({ orderBy: { createdAt: "desc" } });
  const photos = data.length > 0
    ? data.map((photo) => ({
        id: String(photo.id),
        title: photo.keterangan || "Momen kegiatan warga",
        category: "Galeri warga",
        image: normalizeGalleryImageUrl(photo.fotoUrl),
      }))
    : dummyPhotos;

  return (
    <>
      {data.length === 0 && (
        <p className="mb-5 inline-flex rounded-full bg-[#f1f0e8] px-4 py-2 text-xs font-semibold text-[#6d766d]">
          Foto contoh ditampilkan — galeri warga akan hadir di sini.
        </p>
      )}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((photo, index) => (
          <article
            key={photo.id}
            className={`group overflow-hidden rounded-3xl bg-white shadow-[0_8px_28px_rgba(29,55,43,0.07)] ${index === 0 ? "sm:row-span-2" : ""}`}
          >
            <div
              role="img"
              aria-label={photo.title}
              className={`min-h-64 bg-cover bg-center transition-transform duration-500 group-hover:scale-[1.03] ${index === 0 ? "sm:min-h-[33rem]" : "sm:min-h-64"}`}
              style={{ backgroundImage: `url("${photo.image}")` }}
            />
            <div className="relative bg-white px-5 py-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#a17f47]">{photo.category}</p>
              <h2 className="mt-2 font-serif text-xl font-semibold text-[#244b3d]">{photo.title}</h2>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

export default function Galeri() {
  return (
    <main className="min-h-[65vh] bg-[#fbfaf6] px-5 py-10 sm:px-8 sm:py-14 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <Breadcrumb current="Galeri" />
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9a7941]">Potret keseharian</p>
          <h1 className="mt-3 font-serif text-5xl font-medium tracking-tight text-[#244b3d] sm:text-6xl">Galeri warga</h1>
          <p className="mt-4 text-base leading-7 text-[#70786f]">
            Momen kegiatan, gotong royong, dan kebersamaan warga di lingkungan kita.
          </p>
        </div>
        <Suspense fallback={<p className="text-sm text-[#778078]">Memuat galeri...</p>}>
          <Foto />
        </Suspense>
      </div>
    </main>
  );
}
