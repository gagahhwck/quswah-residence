import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { hasPermission, requireUser } from "@/lib/session";
import { putuskan } from "./actions";
import PengajuanForm from "./pengajuan-form";
import BuktiModal from "./bukti-modal";

function statusPembayaran(status: string) {
  switch (status) {
    case "MENUNGGU":
      return { label: "Menunggu verifikasi", className: "bg-amber-50 text-amber-800" };
    case "TERVERIFIKASI":
      return { label: "Terverifikasi", className: "bg-emerald-50 text-emerald-800" };
    case "DITOLAK":
      return { label: "Ditolak", className: "bg-red-50 text-red-700" };
    case "DIBATALKAN":
      return { label: "Dibatalkan", className: "bg-gray-100 text-gray-600" };
    default:
      return { label: status, className: "bg-gray-100 text-gray-600" };
  }
}

async function Isi() {
  const user = await requireUser();
  const canManagePayments = hasPermission(user, "pembayaran.verifikasi");
  if (!canManagePayments && !user.rumahId) return <p>Akunmu belum terhubung ke rumah.</p>;

  const [rumah, data, rumahPengguna] = await Promise.all([
    canManagePayments ? prisma.rumah.findMany({ where: { aktif: true }, orderBy: { nomor: "asc" } }) : Promise.resolve([]),
    prisma.pembayaran.findMany({
      where: canManagePayments ? {} : { rumahId: user.rumahId! },
      include: { rumah: true, dibuatOleh: { select: { nama: true } } },
      orderBy: { createdAt: "desc" },
    }),
    !canManagePayments && user.rumahId
      ? prisma.rumah.findUnique({ where: { id: user.rumahId }, select: { aktif: true } })
      : Promise.resolve(null),
  ]);
  const canSubmit = canManagePayments ? rumah.length > 0 : rumahPengguna?.aktif === true;

  return (
    <div className="w-full min-w-0 space-y-6">
      {canSubmit ? (
        <section className="rounded-3xl border border-[#e8e8dd] bg-white p-5 sm:p-7">
          <div className="max-w-3xl">
            <h2 className="mb-4 text-lg font-semibold text-[#244b3d]">Ajukan pembayaran iuran</h2>
            <PengajuanForm canManagePayments={canManagePayments} rumah={rumah} />
          </div>
        </section>
      ) : (
        <p className="rounded-2xl border border-[#e8e8dd] bg-white p-5 text-sm text-[#778078]">
          {canManagePayments ? "Belum ada rumah aktif untuk mencatat pembayaran." : "Rumah akunmu belum aktif."}
        </p>
      )}

      <section className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[#244b3d]">Riwayat pembayaran</h2>
            <p className="text-sm text-[#778078]">Pengajuan terbaru ditampilkan lebih dahulu.</p>
          </div>
          <span className="text-xs text-[#899187]">{data.length} transaksi</span>
        </div>
        <div className="overflow-x-auto rounded-xl border border-[#dce2d8] bg-white">
          <table className="w-full min-w-[1150px] border-collapse text-left text-sm">
            <caption className="sr-only">Riwayat pembayaran iuran warga</caption>
            <thead className="bg-[#f4f5ef] text-xs uppercase tracking-wide text-[#52645a]">
              <tr>
                <th scope="col" className="px-4 py-3">Nama pengguna</th>
                <th scope="col" className="px-4 py-3">Rumah</th>
                <th scope="col" className="px-4 py-3">Jumlah bulan</th>
                <th scope="col" className="px-4 py-3">Metode</th>
                <th scope="col" className="px-4 py-3">Nominal</th>
                <th scope="col" className="px-4 py-3">Tanggal pengajuan</th>
                <th scope="col" className="px-4 py-3">Status</th>
                <th scope="col" className="px-4 py-3">Kwitansi</th>
                {canManagePayments && <th scope="col" className="px-4 py-3">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef0e9] text-[#344b3d]">
              {data.length === 0 ? (
                <tr>
                  <td colSpan={canManagePayments ? 9 : 8} className="px-4 py-8 text-center text-[#899187]">
                    Belum ada pembayaran iuran.
                  </td>
                </tr>
              ) : (
                data.map((p) => {
                  const status = statusPembayaran(p.status);
                  return (
                    <tr key={p.id} className="hover:bg-[#fbfaf6]">
                      <td className="px-4 py-3 font-medium">{p.dibuatOleh.nama}</td>
                      <td className="px-4 py-3">Rumah {p.rumah.nomor}</td>
                      <td className="px-4 py-3">{p.jumlahBulan} bulan</td>
                      <td className="px-4 py-3">{p.metode === "TUNAI" ? "Tunai" : p.metode === "TRANSFER" ? "Transfer" : p.metode}</td>
                      <td className="whitespace-nowrap px-4 py-3 font-semibold">Rp{p.nominal.toLocaleString("id-ID")}</td>
                      <td className="whitespace-nowrap px-4 py-3">
                        {p.createdAt.toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          timeZone: "Asia/Jakarta",
                        })}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}>
                          {status.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {p.status === "TERVERIFIKASI" ? (
                          <Link
                            href={`/kwitansi/${p.id}`}
                            target="_blank"
                            rel="noreferrer"
                            className="whitespace-nowrap rounded-lg border border-[#dce2d8] px-3 py-2 text-xs font-semibold text-[#244b3d] hover:bg-[#f4f5ef]"
                          >
                            Lihat kwitansi
                          </Link>
                        ) : (
                          <span className="text-xs text-[#899187]">Belum tersedia</span>
                        )}
                      </td>
                      {canManagePayments && (
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            {p.buktiAssetId ? (
                              <BuktiModal paymentId={p.id} />
                            ) : (
                              <span className="text-xs text-[#899187]">Tanpa bukti</span>
                            )}
                            {p.status === "MENUNGGU" ? (
                              <>
                                <form action={putuskan}>
                                  <input type="hidden" name="id" value={p.id} />
                                  <button name="aksi" value="setuju" className="rounded-lg bg-[#1d5743] px-3 py-2 text-xs font-semibold text-white hover:bg-[#164331]">
                                    Verifikasi
                                  </button>
                                </form>
                                <form action={putuskan}>
                                  <input type="hidden" name="id" value={p.id} />
                                  <button name="aksi" value="tolak" className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50">
                                    Tolak
                                  </button>
                                </form>
                              </>
                            ) : (
                              <span className="text-xs text-[#899187]">-</span>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default function Bayar() {
  return (
    <main className="w-full min-w-0 space-y-5 p-2 sm:p-4">
      <h1 className="text-3xl font-semibold text-[#244b3d]">Iuran warga</h1>
      <Suspense fallback={<p>Memuat...</p>}><Isi /></Suspense>
    </main>
  );
}