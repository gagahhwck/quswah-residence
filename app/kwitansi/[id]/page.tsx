import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSiteProfile } from "@/lib/profile";
import { hasPermission, requireUser } from "@/lib/session";
import PrintButton from "./print-button";

function rupiah(nominal: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(nominal);
}

function tanggal(date: Date) {
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });
}

function periode(date: Date) {
  return date.toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });
}

type KwitansiPageProps = { params: Promise<{ id: string }> };

export default function KwitansiPage({ params }: KwitansiPageProps) {
  return (
    <Suspense fallback={<main className="min-h-screen p-6 text-sm text-[#778078]">Memuat kwitansi...</main>}>
      <KwitansiContent params={params} />
    </Suspense>
  );
}

async function KwitansiContent({ params }: KwitansiPageProps) {
  const user = await requireUser();
  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id < 1) notFound();

  const pembayaran = await prisma.pembayaran.findUnique({
    where: { id },
    include: {
      rumah: { select: { nomor: true } },
      dibuatOleh: { select: { nama: true } },
      verifikator: { select: { nama: true } },
      iuran: { orderBy: { periode: "asc" } },
    },
  });
  if (
    !pembayaran ||
    pembayaran.status !== "TERVERIFIKASI" ||
    (!hasPermission(user, "pembayaran.verifikasi") && user.rumahId !== pembayaran.rumahId)
  ) {
    notFound();
  }

  const profile = await getSiteProfile();
  const diverifikasiAt = pembayaran.diverifikasiAt ?? pembayaran.createdAt;
  const nomorKwitansi = `KW-${diverifikasiAt.getFullYear()}-${String(pembayaran.id).padStart(6, "0")}`;
  const metode = {
    TUNAI: "Tunai",
    TRANSFER: "Transfer",
    QRIS: "QRIS",
    GATEWAY: "Gateway",
  }[pembayaran.metode];

  return (
    <main className="min-h-screen bg-[#f5f4ed] px-4 py-8 sm:px-6 print:min-h-0 print:bg-white print:p-0">
      <div className="mx-auto mb-5 flex max-w-3xl items-center justify-between gap-3 print:hidden">
        <Link href="/dashboard/kas/bayar" className="text-sm font-semibold text-[#244b3d] hover:underline">
          Kembali ke pembayaran
        </Link>
        <PrintButton />
      </div>

      <article className="mx-auto max-w-3xl rounded-3xl border border-[#e3e5da] bg-white p-6 shadow-sm sm:p-10 print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none">
        <header className="border-b-2 border-[#1d5743] pb-6">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#778078]">Kwitansi pembayaran iuran</p>
          <h1 className="mt-2 text-2xl font-bold text-[#1d5743]">{profile.nama}</h1>
          <p className="mt-1 text-sm text-[#778078]">{profile.deskripsi}</p>
        </header>

        <div className="grid gap-4 border-b border-[#e8e8dd] py-6 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs text-[#778078]">Nomor kwitansi</p>
            <p className="mt-1 font-semibold">{nomorKwitansi}</p>
          </div>
          <div>
            <p className="text-xs text-[#778078]">Tanggal verifikasi</p>
            <p className="mt-1 font-semibold">{tanggal(diverifikasiAt)}</p>
          </div>
          <div>
            <p className="text-xs text-[#778078]">Diterima dari</p>
            <p className="mt-1 font-semibold">{pembayaran.dibuatOleh.nama}</p>
          </div>
          <div>
            <p className="text-xs text-[#778078]">Rumah</p>
            <p className="mt-1 font-semibold">Rumah {pembayaran.rumah.nomor}</p>
          </div>
          <div>
            <p className="text-xs text-[#778078]">Metode pembayaran</p>
            <p className="mt-1 font-semibold">{metode}</p>
          </div>
          <div>
            <p className="text-xs text-[#778078]">Diverifikasi oleh</p>
            <p className="mt-1 font-semibold">{pembayaran.verifikator?.nama ?? "Pengurus"}</p>
          </div>
        </div>

        <section className="py-6">
          <h2 className="mb-3 text-sm font-semibold text-[#244b3d]">Rincian pembayaran</h2>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#e8e8dd] text-xs uppercase tracking-wide text-[#778078]">
                  <th scope="col" className="py-3 pr-4">Periode iuran</th>
                  <th scope="col" className="py-3 text-right">Nominal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef0e9]">
                {pembayaran.iuran.length > 0 ? (
                  pembayaran.iuran.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3 pr-4">{periode(item.periode)}</td>
                      <td className="py-3 text-right">{rupiah(item.nominal)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="py-3 pr-4">{pembayaran.jumlahBulan} bulan mulai {periode(pembayaran.bulanMulai)}</td>
                    <td className="py-3 text-right">{rupiah(pembayaran.nominal)}</td>
                  </tr>
                )}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-[#1d5743] font-bold">
                  <th scope="row" className="py-4 pr-4">Total diterima</th>
                  <td className="py-4 text-right text-[#1d5743]">{rupiah(pembayaran.nominal)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>

        <footer className="border-t border-dashed border-[#dce2d8] pt-5 text-xs leading-5 text-[#778078]">
          Kwitansi ini diterbitkan otomatis oleh {profile.nama} setelah pembayaran iuran terverifikasi.
          Simpan atau cetak halaman ini sebagai PDF untuk arsip.
        </footer>
      </article>
    </main>
  );
}
