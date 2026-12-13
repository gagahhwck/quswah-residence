import Link from "next/link";
import type { SiteProfile } from "@/lib/profile";

const links = [
  { href: "/", label: "Beranda" },
  { href: "/tentang", label: "Tentang" },
  { href: "/kegiatan", label: "Kegiatan" },
  { href: "/galeri", label: "Galeri" },
];

export default function Navbar({ profile }: { profile: SiteProfile }) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#e9e6db] bg-[#fbfaf6]/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-4 sm:px-8 lg:px-10">
        <Link href="/" className="flex items-center gap-3" aria-label={`${profile.nama}, beranda`}>
          <span
            className={`flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#1d5743] text-[#f4d18b] shadow-sm ${profile.logoUrl ? "bg-contain bg-center bg-no-repeat" : ""}`}
            style={profile.logoUrl ? { backgroundImage: `url("${profile.logoUrl}")` } : undefined}
            role={profile.logoUrl ? "img" : undefined}
            aria-label={profile.logoUrl ? `${profile.nama} logo` : undefined}
          >
            {!profile.logoUrl && (
              <svg viewBox="0 0 24 24" fill="none" className="size-6" aria-hidden="true">
                <path d="m3.5 11 8.5-7 8.5 7v9h-6v-6h-5v6h-6v-9Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                <path d="M2.5 11.5 12 3.8l9.5 7.7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              </svg>
            )}
          </span>
          <span>
            <span className="block font-serif text-lg font-bold leading-tight tracking-tight text-[#183f34] sm:text-xl">
              {profile.nama}
            </span>
            <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#788276]">
              {profile.deskripsi}
            </span>
          </span>
        </Link>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-7 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-semibold text-[#566259] transition-colors hover:text-[#1d5743]"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
