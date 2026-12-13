import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { hasPermission, requireUser } from "@/lib/session";

type Transaksi = {
  id: string;
  tanggal: Date;
  tipe: "pemasukan" | "pengeluaran";
  judul: string;
  keterangan: string;
  nominal: number;
};

const formatRupiah = (nominal: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(nominal);

async function Isi() {
  const user = await requireUser();
  const pengurusKas = hasPermission(user, "rumah.kelola") || hasPermission(user, "tarif.kelola");
  const kelolaTransaksi = hasPermission(user, "pemasukan.kelola") || hasPermission(user, "pengeluaran.kelola");
  const adminMading = hasPermission(user, "pengumuman.kelola");

  const [
    totalIuran,
    totalPemasukanLain,
    totalPengeluaran,
    iuranTerbaru,
    pemasukanLainTerbaru,
    pengeluaranTerbaru,
  ] = await Promise.all([
    prisma.iuran.aggregate({ _sum: { nominal: true } }),
    prisma.pemasukanLain.aggregate({
      where: { dibatalkanAt: null },
      _sum: { nominal: true },
    }),
    prisma.pengeluaran.aggregate({
      where: { dibatalkanAt: null },
      _sum: { nominal: true },
    }),
    prisma.iuran.findMany({
      select: {
        id: true,
        periode: true,
        nominal: true,
        rumah: { select: { nomor: true } },
      },
      orderBy: { periode: "desc" },
      take: 8,
    }),
    prisma.pemasukanLain.findMany({
      where: { dibatalkanAt: null },
      select: { id: true, tanggal: true, nominal: true, keterangan: true },
      orderBy: { tanggal: "desc" },
      take: 8,
    }),
    prisma.pengeluaran.findMany({
      where: { dibatalkanAt: null },
      select: { id: true, tanggal: true, nominal: true, kategori: true, keterangan: true },
      orderBy: { tanggal: "desc" },
      take: 8,
    }),
  ]);

  const pemasukan = (totalIuran._sum.nominal ?? 0) + (totalPemasukanLain._sum.nominal ?? 0);
  const pengeluaran = totalPengeluaran._sum.nominal ?? 0;
  const saldo = pemasukan - pengeluaran;
  const transaksi: Transaksi[] = [
    ...iuranTerbaru.map((item) => ({
      id: `iuran-${item.id}`,
      tanggal: item.periode,
      tipe: "pemasukan" as const,
      judul: `Iuran rumah ${item.rumah.nomor}`,
      keterangan: item.periode.toLocaleDateString("id-ID", {
        month: "long",
        year: "numeric",
        timeZone: "Asia/Jakarta",
      }),
      nominal: item.nominal,
    })),
    ...pemasukanLainTerbaru.map((item) => ({
      id: `pemasukan-${item.id}`,
      tanggal: item.tanggal,
      tipe: "pemasukan" as const,
      judul: "Pemasukan lain",
      keterangan: item.keterangan,
      nominal: item.nominal,
    })),
    ...pengeluaranTerbaru.map((item) => ({
      id: `pengeluaran-${item.id}`,
      tanggal: item.tanggal,
      tipe: "pengeluaran" as const,
      judul: item.kategori,
      keterangan: item.keterangan,
      nominal: item.nominal,
    })),
  ]
    .sort((a, b) => b.tanggal.getTime() - a.tanggal.getTime())
    .slice(0, 8);

  const namaRole: Record<string, string> = {
    super_admin: "Super Admin",
    admin: "Admin",
    bendahara: "Bendahara",
    warga: "Warga",
  };

  return (
    <main className="space-y-6">
      <div className="mx-auto max-w-7xl">
        <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#1d5743] via-[#174b3a] to-[#123b32] px-6 py-8 text-white sm:px-10 sm:py-10">
          <div className="absolute -right-10 -top-20 size-64 rounded-full border border-white/10" aria-hidden="true" />
          <div className="absolute -right-2 -top-12 size-48 rounded-full border border-white/10" aria-hidden="true" />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-medium text-white/70">Halo, {user.nama}</p>
              <h1 className="mt-2 font-serif text-3xl font-medium sm:text-4xl">Ringkasan kas warga</h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-white/75">
                Ringkasan pemasukan dan pengeluaran berdasarkan transaksi kas yang tercatat.
              </p>
            </div>
            <span className="w-fit rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white/90">
              {namaRole[user.role.nama] ?? user.role.nama}
            </span>
          </div>
        </section>

        <section aria-label="Ringkasan saldo kas" className="mt-6 grid gap-4 md:grid-cols-3">
          <article className="rounded-3xl border border-[#e8e8dd] bg-white p-6 shadow-[0_8px_24px_rgba(29,55,43,0.04)] sm:p-7">
            <p className="text-sm font-semibold text-[#758075]">Total uang kas</p>
            <p className="mt-3 break-words font-serif text-3xl font-semibold text-[#1d5743] sm:text-4xl">{formatRupiah(saldo)}</p>
            <p className="mt-2 text-xs text-[#8b938a]">Pemasukan dikurangi pengeluaran</p>
          </article>
          <article className="rounded-3xl border border-[#e8e8dd] bg-white p-6 shadow-[0_8px_24px_rgba(29,55,43,0.04)] sm:p-7">
            <p className="text-sm font-semibold text-[#758075]">Total pemasukan</p>
            <p className="mt-3 break-words font-serif text-3xl font-semibold text-[#347655] sm:text-4xl">{formatRupiah(pemasukan)}</p>
            <p className="mt-2 text-xs text-[#8b938a]">Iuran warga dan pemasukan lain</p>
          </article>
          <article className="rounded-3xl border border-[#e8e8dd] bg-white p-6 shadow-[0_8px_24px_rgba(29,55,43,0.04)] sm:p-7">
            <p className="text-sm font-semibold text-[#758075]">Total pengeluaran</p>
            <p className="mt-3 break-words font-serif text-3xl font-semibold text-[#ae684e] sm:text-4xl">{formatRupiah(pengeluaran)}</p>
            <p className="mt-2 text-xs text-[#8b938a]">Pengeluaran yang belum dibatalkan</p>
          </article>
        </section>

        <section className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
          <div className="rounded-3xl border border-[#e8e8dd] bg-white p-5 shadow-[0_8px_24px_rgba(29,55,43,0.04)] sm:p-7">
            <div className="mb-2 flex items-end justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#a17f47]">Aktivitas kas</p>
                <h2 className="mt-2 font-serif text-2xl font-semibold text-[#244b3d]">Transaksi terbaru</h2>
              </div>
              <span className="text-xs text-[#929990]">Maks. 8 transaksi</span>
            </div>
            {transaksi.length > 0 ? (
              <ul className="divide-y divide-[#eef0e9]">
                {transaksi.map((item) => (
                  <li key={item.id} className="flex items-center gap-3 py-4 sm:gap-4">
                    <span
                      className={`flex size-10 shrink-0 items-center justify-center rounded-2xl text-lg ${
                        item.tipe === "pemasukan" ? "bg-[#eaf4ed] text-[#347655]" : "bg-[#f8eee9] text-[#ae684e]"
                      }`}
                      aria-hidden="true"
                    >
                      {item.tipe === "pemasukan" ? "↙" : "↗"}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#344b3d]">{item.judul}</p>
                      <p className="mt-1 truncate text-xs text-[#899187]">
                        {item.tanggal.toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          timeZone: "Asia/Jakarta",
                        })}
                        {item.keterangan ? ` · ${item.keterangan}` : ""}
                      </p>
                    </div>
                    <p className={`shrink-0 text-right text-sm font-bold ${item.tipe === "pemasukan" ? "text-[#347655]" : "text-[#ae684e]"}`}>
                      {item.tipe === "pemasukan" ? "+" : "-"}{formatRupiah(item.nominal)}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#dce2d8] px-5 py-10 text-center">
                <p className="font-semibold text-[#52645a]">Belum ada transaksi kas</p>
                <p className="mt-1 text-sm text-[#929990]">Transaksi yang tercatat akan muncul di sini.</p>
              </div>
            )}
          </div>

          <aside className="rounded-3xl border border-[#e8e8dd] bg-white p-5 shadow-[0_8px_24px_rgba(29,55,43,0.04)] sm:p-7">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#a17f47]">Navigasi</p>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-[#244b3d]">Akses cepat</h2>
            <div className="mt-5 grid gap-3">
              <Link href="/dashboard/kas/bayar" className="flex items-center justify-between rounded-2xl bg-[#f4f5ef] px-4 py-4 text-sm font-semibold text-[#345745] transition-colors hover:bg-[#eaf1e9]">
                Iuran warga <span aria-hidden="true">→</span>
              </Link>
              {pengurusKas && (
                <Link href="/dashboard/kas/pengaturan" className="flex items-center justify-between rounded-2xl bg-[#f4f5ef] px-4 py-4 text-sm font-semibold text-[#345745] transition-colors hover:bg-[#eaf1e9]">
                  Pengaturan kas <span aria-hidden="true">→</span>
                </Link>
              )}
              {kelolaTransaksi && (
                <Link href="/dashboard/kas/transaksi" className="flex items-center justify-between rounded-2xl bg-[#f4f5ef] px-4 py-4 text-sm font-semibold text-[#345745] transition-colors hover:bg-[#eaf1e9]">
                  Pemasukan & pengeluaran <span aria-hidden="true">→</span>
                </Link>
              )}
              {adminMading && (
                <Link href="/dashboard/mading" className="flex items-center justify-between rounded-2xl bg-[#f4f5ef] px-4 py-4 text-sm font-semibold text-[#345745] transition-colors hover:bg-[#eaf1e9]">
                  Kelola mading <span aria-hidden="true">→</span>
                </Link>
              )}
            </div>
            <p className="mt-5 text-xs leading-5 text-[#929990]">
              Data ringkasan menghitung seluruh transaksi kas yang masih aktif.
            </p>
          </aside>
        </section>
      </div>
    </main>
  );
}

export default function Dashboard() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#f5f4ed] p-6 text-sm text-[#778078]">Memuat dashboard kas...</main>}>
      <Isi />
    </Suspense>
  );
}
