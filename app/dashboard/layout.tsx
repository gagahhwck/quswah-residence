import type { ReactNode } from "react";
import Link from "next/link";
import { Suspense } from "react";
import { hasPermission, requireUser } from "@/lib/session";
import { getSiteProfile } from "@/lib/profile";
import { prisma } from "@/lib/prisma";
import { logout } from "./actions";

const menu = [
  { href: "/dashboard", label: "Ringkasan kas" },
  { href: "/dashboard/kas/bayar", label: "Iuran warga" },
  { href: "/dashboard/kas/rekap", label: "Rekap iuran tahunan" },
  { href: "/dashboard/kas/transaksi", label: "Pemasukan & pengeluaran", permissions: ["pemasukan.kelola", "pengeluaran.kelola"] },
  { href: "/dashboard/kas/pengaturan", label: "Rumah & tarif", permissions: ["rumah.kelola", "tarif.kelola"] },
  { href: "/dashboard/mading", label: "Pengumuman", permission: "pengumuman.kelola" },
  { href: "/dashboard/galeri", label: "Galeri", permission: "galeri.kelola" },
  { href: "/dashboard/pengguna", label: "Pengguna", permission: "user.kelola" },
  { href: "/dashboard/peran", label: "Role & permission", permission: "role.kelola" },
  { href: "/dashboard/kamera", label: "Kamera CCTV", permission: "kamera.kelola" },
  { href: "/dashboard/profil", label: "Profil situs", permission: "profil.kelola" },
];

async function DashboardShell({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const canVerifyPayments = hasPermission(user, "pembayaran.verifikasi");
  const [profile, pendingPaymentCount] = await Promise.all([
    getSiteProfile(),
    canVerifyPayments
      ? prisma.pembayaran.count({ where: { status: "MENUNGGU" } })
      : Promise.resolve(0),
  ]);
  const visibleMenu = menu.filter((item) => {
    if ("permission" in item && item.permission) return hasPermission(user, item.permission);
    if ("permissions" in item && item.permissions) return item.permissions.some((permission) => hasPermission(user, permission));
    return true;
  });

  return (
    <div className="min-h-screen bg-[#f5f4ed]">
      <header className="border-b border-[#e4e6dc] bg-[#fbfaf6]">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/dashboard" className="flex min-w-0 items-center gap-3" aria-label={`Dashboard ${profile.nama}`}>
            <span
              className={`flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#1d5743] text-[#f4d18b] ${profile.logoUrl ? "bg-contain bg-center bg-no-repeat" : ""}`}
              style={profile.logoUrl ? { backgroundImage: `url("${profile.logoUrl}")` } : undefined}
              aria-hidden="true"
            >
              {!profile.logoUrl && (
                <svg viewBox="0 0 24 24" fill="none" className="size-5" aria-hidden="true">
                  <path d="m3.5 11 8.5-7 8.5 7v9h-6v-6h-5v6h-6v-9Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                  <path d="M2.5 11.5 12 3.8l9.5 7.7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                </svg>
              )}
            </span>
            <span className="truncate font-serif text-lg font-bold text-[#183f34] sm:text-xl">{profile.nama}</span>
          </Link>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="max-w-48 truncate text-sm font-semibold text-[#354b3e]">{user.nama}</p>
              <p className="text-xs text-[#879087]">{user.role.nama.replaceAll("_", " ")}</p>
            </div>
            {canVerifyPayments && (
              <Link
                href="/dashboard/kas/bayar"
                aria-label={
                  pendingPaymentCount > 0
                    ? `${pendingPaymentCount} pembayaran iuran menunggu verifikasi`
                    : "Tidak ada pembayaran iuran yang menunggu verifikasi"
                }
                title="Lihat pembayaran iuran"
                className="relative inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-[#dce2d8] bg-white text-[#52645a] transition-colors hover:border-[#1d5743] hover:text-[#1d5743]"
              >
                <svg viewBox="0 0 24 24" fill="none" className="size-5" aria-hidden="true">
                  <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                  <path d="M10 21h4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                </svg>
                {pendingPaymentCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex min-w-5 items-center justify-center rounded-full bg-[#ae493f] px-1 text-[10px] font-bold leading-5 text-white">
                    {pendingPaymentCount > 99 ? "99+" : pendingPaymentCount}
                  </span>
                )}
              </Link>
            )}
            <form action={logout}>
              <button className="rounded-full border border-[#dce2d8] bg-white px-4 py-2 text-sm font-semibold text-[#52645a] transition-colors hover:border-[#1d5743] hover:text-[#1d5743]">
                Keluar
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1500px] flex-col gap-5 px-4 py-5 sm:px-6 md:flex-row md:gap-8 md:px-8 md:py-8">
        <nav aria-label="Navigasi dashboard" className="flex shrink-0 gap-2 overflow-x-auto pb-1 md:w-56 md:flex-col md:overflow-visible">
          {visibleMenu.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="shrink-0 rounded-xl border border-transparent bg-white px-4 py-3 text-sm font-semibold text-[#58675c] shadow-[0_3px_12px_rgba(29,55,43,0.03)] transition-colors hover:border-[#dce5da] hover:bg-[#edf3ec] hover:text-[#1d5743] md:w-full"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f5f4ed] p-6 text-sm text-[#778078]">Memuat dashboard...</div>}>
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
