import Link from "next/link";
import type { SiteProfile } from "@/lib/profile";

export default function SiteFooter({ profile }: { profile: SiteProfile }) {
  return (
    <footer className="bg-[#173e33] text-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-7 px-5 py-10 sm:px-8 md:flex-row md:items-end md:justify-between lg:px-10">
        <div>
          <p className="font-serif text-xl font-bold">{profile.nama}</p>
          <p className="mt-2 max-w-md text-sm leading-6 text-white/65">
            {profile.deskripsi}
          </p>
        </div>
        <nav aria-label="Navigasi footer" className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/75">
          <Link className="transition-colors hover:text-white" href="/">Beranda</Link>
          <Link className="transition-colors hover:text-white" href="/tentang">Tentang</Link>
          <Link className="transition-colors hover:text-white" href="/kegiatan">Kegiatan</Link>
          <Link className="transition-colors hover:text-white" href="/galeri">Galeri</Link>
          <Link className="text-white/50 transition-colors hover:text-white" href="/login">Login Khusus Warga</Link>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-4 text-center text-xs text-white/50 sm:flex-row sm:px-8 sm:text-left lg:px-10">
          <p>© {profile.nama}</p>
          <p>
            Designed &amp; developed by{" "}
            <a
              href="https://www.linkedin.com/in/nur-alief-gagah-wicaksono/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-white/75 underline decoration-white/25 underline-offset-4 transition-colors hover:text-white hover:decoration-white"
            >
              Gagah Wicaksono
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
