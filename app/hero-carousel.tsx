"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const slides = [
  {
    image: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=2000&q=85",
    eyebrow: "Portal informasi warga",
    title: "Kenal tetangga,\nkuatkan kebersamaan.",
    description: "Tempat berbagi kabar, mengenal kegiatan, dan merayakan cerita warga.",
    action: "Tentang lingkungan",
    href: "/tentang",
  },
  {
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=2000&q=85",
    eyebrow: "Cerita dari lingkungan",
    title: "Satu lingkungan,\nbanyak cerita.",
    description: "Lihat kembali momen kebersamaan dan keseharian warga.",
    action: "Lihat galeri warga",
    href: "/galeri",
  },
  {
    image: "https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=2000&q=85",
    eyebrow: "Mari terlibat",
    title: "Ayo bertemu\ndi kegiatan warga.",
    description: "Ikuti agenda bersama dan ikut membangun lingkungan yang guyub.",
    action: "Jelajahi kegiatan",
    href: "/kegiatan",
  },
];

export default function HeroCarousel() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  const goTo = (direction: number) => {
    setActive((current) => (current + direction + slides.length) % slides.length);
  };
  const slide = slides[active];

  return (
    <section
      aria-label="Sorotan portal warga"
      aria-roledescription="carousel"
      className="relative isolate min-h-[560px] overflow-hidden bg-[#183f34] sm:min-h-[590px]"
    >
      {slides.map((item, index) => (
        <div
          key={item.image}
          aria-hidden="true"
          className={`absolute inset-0 -z-20 bg-cover bg-center transition-opacity duration-700 ${active === index ? "opacity-100" : "opacity-0"}`}
          style={{ backgroundImage: `url("${item.image}")` }}
        />
      ))}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#102b25]/90 via-[#102b25]/65 to-[#102b25]/10" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#102b25]/45 via-transparent to-black/10" />

      <div className="mx-auto flex min-h-[560px] max-w-7xl items-center px-5 pb-24 pt-16 sm:min-h-[590px] sm:px-8 lg:px-10">
        <div className="max-w-2xl text-white">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wide text-white/90 backdrop-blur-sm sm:text-sm">
            <span className="size-2 rounded-full bg-[#f2c879]" />
            {slide.eyebrow}
          </p>
          <h1 className="whitespace-pre-line font-serif text-5xl font-medium leading-[1.06] tracking-tight sm:text-6xl lg:text-7xl">
            {slide.title}
          </h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-white/80 sm:text-lg sm:leading-8">
            {slide.description}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href={slide.href}
              className="inline-flex items-center gap-3 rounded-full bg-[#f2c879] px-6 py-3.5 text-sm font-bold text-[#233d30] transition-transform hover:-translate-y-0.5"
            >
              {slide.action}
              <span aria-hidden="true">→</span>
            </Link>
            <span className="text-sm font-medium text-white/70">Kabar dan kegiatan untuk seluruh warga</span>
          </div>
        </div>
      </div>

      <div className="absolute inset-x-5 bottom-7 mx-auto flex max-w-7xl items-center justify-between sm:inset-x-8 lg:inset-x-10">
        <div className="flex items-center gap-2" role="group" aria-label="Pilih slide">
          {slides.map((item, index) => (
            <button
              key={item.eyebrow}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Tampilkan slide ${index + 1}`}
              aria-current={active === index ? "true" : undefined}
              className={`h-1.5 rounded-full transition-all ${active === index ? "w-10 bg-[#f2c879]" : "w-5 bg-white/50 hover:bg-white/80"}`}
            />
          ))}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => goTo(-1)}
            aria-label="Slide sebelumnya"
            className="flex size-11 items-center justify-center rounded-full border border-white/35 text-xl text-white transition-colors hover:bg-white/15"
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => goTo(1)}
            aria-label="Slide berikutnya"
            className="flex size-11 items-center justify-center rounded-full border border-white/35 text-xl text-white transition-colors hover:bg-white/15"
          >
            →
          </button>
        </div>
      </div>
    </section>
  );
}
