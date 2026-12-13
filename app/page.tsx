import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSiteProfile } from "@/lib/profile";
import HeroCarousel from "./hero-carousel";
import Navbar from "./navbar";
import MobileNav from "./mobile-nav";
import SiteFooter from "./site-footer";

async function Mading() {
  await connection();
  const daftar = await prisma.pengumuman.findMany({
    where: { publik: true },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  if (daftar.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-[#d8d8c8] bg-white/70 px-6 py-12 text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-[#f2f0e5] text-2xl" aria-hidden="true">✦</span>
        <p className="mt-4 font-semibold text-[#29483b]">Belum ada pengumuman</p>
        <p className="mt-1 text-sm text-[#778078]">Kabar terbaru warga akan tampil di sini.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {daftar.map((p) => (
        <article key={p.id} className="rounded-2xl border border-[#ebe8dc] bg-white p-5 transition-transform hover:-translate-y-1">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#9a7941]">Kabar warga</p>
          <h3 className="font-serif text-xl font-semibold text-[#244b3d]">{p.judul}</h3>
          <p className="mt-2 whitespace-pre-line text-sm leading-6 text-[#70786f]">{p.isi}</p>
        </article>
      ))}
    </div>
  );
}

async function IsiHome() {
  await connection();
  const profile = await getSiteProfile();
  return (
    <>
      <Navbar profile={profile} />
      <div className="pb-20 md:pb-0">
        <main>
          <HeroCarousel />

          <section className="bg-[#fbfaf6] px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
            <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9a7941]">Ruang informasi untuk warga</p>
                <h2 className="mt-4 max-w-xl font-serif text-4xl font-medium leading-tight text-[#244b3d] sm:text-5xl">
                  Tetap terhubung dengan lingkungan sekitar.
                </h2>
              </div>
              <p className="max-w-2xl text-base leading-8 text-[#6d766d]">
                Selamat datang di ruang informasi warga. Temukan pengumuman, agenda kegiatan, dan cerita kebersamaan dalam keseharian lingkungan kita.
              </p>
            </div>
            <div className="mx-auto mt-12 grid max-w-7xl gap-4 md:grid-cols-3">
              {[
                { number: "01", title: "Kabar lingkungan", text: "Baca informasi dan pengumuman terbaru untuk warga." },
                { number: "02", title: "Agenda bersama", text: "Cari tahu kegiatan dan waktu untuk berkumpul." },
                { number: "03", title: "Cerita warga", text: "Lihat kembali momen sederhana dari lingkungan kita." },
              ].map((item) => (
                <article key={item.number} className="rounded-3xl border border-[#ebe8dc] bg-white p-7">
                  <span className="text-xs font-bold tracking-[0.18em] text-[#b58d4c]">{item.number}</span>
                  <h3 className="mt-5 font-serif text-2xl font-semibold text-[#244b3d]">{item.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-[#778078]">{item.text}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="bg-[#f1f0e8] px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
            <div className="mx-auto max-w-7xl">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9a7941]">Informasi terbaru</p>
                  <h2 className="mt-3 font-serif text-4xl font-medium text-[#244b3d]">Kabar warga</h2>
                </div>
                <Link href="/kegiatan" className="text-sm font-semibold text-[#1d5743] hover:underline">Lihat kegiatan <span aria-hidden="true">→</span></Link>
              </div>
              <Suspense fallback={<p className="text-sm text-[#778078]">Memuat kabar warga...</p>}>
                <Mading />
              </Suspense>
            </div>
          </section>

          <section className="bg-[#fbfaf6] px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
            <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 rounded-[2rem] bg-[#1d5743] p-8 text-white sm:p-12 lg:flex-row lg:items-center">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f2c879]">Ruang kebersamaan</p>
                <h2 className="mt-3 max-w-2xl font-serif text-3xl font-medium leading-tight sm:text-4xl">Mari saling terhubung dan ramaikan kegiatan warga.</h2>
              </div>
              <Link href="/galeri" className="shrink-0 rounded-full bg-[#f2c879] px-6 py-3.5 text-sm font-bold text-[#233d30] transition-transform hover:-translate-y-0.5">
                Jelajahi galeri <span aria-hidden="true">→</span>
              </Link>
            </div>
          </section>
        </main>
        <SiteFooter profile={profile} />
      </div>
      <MobileNav />
    </>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#fbfaf6] p-6 text-sm text-[#778078]">Memuat portal warga...</main>}>
      <IsiHome />
    </Suspense>
  );
}