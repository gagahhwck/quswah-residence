import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import Breadcrumb from "../breadcrumb";

async function Isi() {
  await connection();
  const halaman = await prisma.halaman.findUnique({ where: { slug: "about" } });
  const isi = halaman?.isi ?? "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus vitae justo ac neque blandit tincidunt. Sed euismod, erat vel posuere consequat, sapien augue varius lorem, vitae luctus nisl justo non nibh. Curabitur vitae nibh sed justo interdum tincidunt. Nulla facilisi. Praesent euismod, neque id commodo consequat, erat sem posuere erat, vitae luctus nisl justo non nibh.";

  return <p className="whitespace-pre-line text-base leading-8 text-[#68746a] sm:text-lg sm:leading-9">{isi}</p>;
}

export default function Tentang() {
  return (
    <main className="min-h-[65vh] bg-[#fbfaf6] px-5 py-10 sm:px-8 sm:py-14 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <Breadcrumb current="Tentang" />
        <section className="grid gap-10 lg:grid-cols-[1fr_0.85fr] lg:items-center">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9a7941]">Tentang lingkungan</p>
            <h1 className="mt-3 font-serif text-5xl font-medium leading-tight tracking-tight text-[#244b3d] sm:text-6xl">
              Tentang lingkungan kami.
            </h1>
            <div className="mt-6">
              <Suspense fallback={<p className="text-sm text-[#778078]">Memuat informasi...</p>}>
                <Isi />
              </Suspense>
            </div>
          </div>
          <div className="relative min-h-[360px] overflow-hidden rounded-[2rem] bg-[#dfe5d6] shadow-[0_16px_44px_rgba(29,55,43,0.12)] sm:min-h-[450px]">
            <div
              role="img"
              aria-label="Warga berkumpul dalam sebuah kegiatan bersama"
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1400&q=85")' }}
            />
            <div className="absolute inset-x-5 bottom-5 rounded-2xl bg-white/90 p-5 backdrop-blur-sm sm:inset-x-7 sm:bottom-7">
              <p className="font-serif text-xl font-semibold text-[#244b3d]">Tumbuh bersama warga.</p>
              <p className="mt-1 text-sm text-[#70786f]">Berbagi kabar, waktu, dan kepedulian.</p>
            </div>
          </div>
        </section>

        <section className="mt-16 grid gap-5 border-t border-[#e8e5d9] pt-10 sm:grid-cols-3">
          {[
            { title: "Rasa memiliki", detail: "Lingkungan menjadi lebih berarti saat dirawat bersama." },
            { title: "Kehangatan", detail: "Sapa sederhana bisa membuat tetangga terasa dekat." },
            { title: "Kebersamaan", detail: "Momen kecil bersama warga adalah cerita yang berharga." },
          ].map((item) => (
            <article key={item.title}>
              <h2 className="font-serif text-xl font-semibold text-[#244b3d]">{item.title}</h2>
              <p className="mt-2 text-sm leading-6 text-[#778078]">{item.detail}</p>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
