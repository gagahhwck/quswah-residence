import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

function keyBulan(year: number, month: number) {
  return `${year}-${String(month).padStart(2, "0")}`;
}

function keyTanggal(date: Date) {
  return keyBulan(date.getUTCFullYear(), date.getUTCMonth() + 1);
}

function waktuJakarta() {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "numeric",
  }).formatToParts(new Date());
  return {
    year: Number(parts.find((part) => part.type === "year")?.value),
    month: Number(parts.find((part) => part.type === "month")?.value),
  };
}

function statusBulan(
  key: string,
  mulaiIuran: string,
  bulanLunas: Set<string>,
  currentYear: number,
  currentMonth: number,
) {
  if (key < mulaiIuran) {
    return { label: "Belum wajib iuran", simbol: "—", className: "bg-gray-100 text-gray-500" };
  }
  const [year, month] = key.split("-").map(Number);
  if (year > currentYear || (year === currentYear && month > currentMonth)) {
    return { label: "Belum jatuh tempo", simbol: "—", className: "bg-gray-100 text-gray-500" };
  }
  if (bulanLunas.has(key)) {
    return { label: "Lunas", simbol: "✓", className: "bg-emerald-100 text-emerald-800" };
  }
  return { label: "Belum lunas", simbol: "•", className: "bg-amber-100 text-amber-800" };
}

async function IsiRekap({ searchParams }: { searchParams: Promise<{ tahun?: string | string[] }> }) {
  await requireUser();
  const params = await searchParams;
  const { year: currentYear, month: currentMonth } = waktuJakarta();
  const rawYear = params.tahun;
  const requestedYear = typeof rawYear === "string" ? Number(rawYear) : currentYear;
  const validYear = Number.isInteger(requestedYear) && requestedYear >= 2000 && requestedYear <= currentYear;
  const year = validYear ? requestedYear : currentYear;
  const startOfYear = new Date(Date.UTC(year, 0, 1));
  const startOfNextYear = new Date(Date.UTC(year + 1, 0, 1));

  const rumah = await prisma.rumah.findMany({
    orderBy: { nomor: "asc" },
    select: {
      id: true,
      nomor: true,
      aktif: true,
      mulaiIuran: true,
      iuran: {
        where: { periode: { gte: startOfYear, lt: startOfNextYear } },
        select: { periode: true },
      },
    },
  });

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-4 rounded-2xl border border-[#e8e8dd] bg-white p-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-[#244b3d]">Rekap per rumah</h2>
          <p className="mt-1 max-w-3xl text-sm leading-6 text-[#778078]">
            Lunas hanya dihitung setelah Bendahara memverifikasi pembayaran. Pengajuan yang masih menunggu verifikasi belum dihitung lunas.
          </p>
        </div>
        <form method="get" className="flex items-end gap-2">
          <label className="grid gap-1 text-sm font-medium text-[#52645a]">
            Tahun
            <input
              name="tahun"
              type="number"
              min="2000"
              max={currentYear}
              required
              defaultValue={year}
              className="w-28 rounded-lg border border-[#dce2d8] bg-[#fbfaf6] px-3 py-2"
            />
          </label>
          <button className="rounded-lg bg-[#1d5743] px-4 py-2 text-sm font-semibold text-white hover:bg-[#164331]">
            Tampilkan
          </button>
        </form>
      </div>

      {rawYear !== undefined && !validYear && (
        <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Tahun tidak valid. Menampilkan rekap tahun {currentYear}.
        </p>
      )}

      <div className="overflow-x-auto rounded-2xl border border-[#dce2d8] bg-white">
        <table className="w-full min-w-[1120px] border-collapse text-center text-sm">
          <caption className="sr-only">Rekap status pembayaran iuran per rumah tahun {year}</caption>
          <thead className="bg-[#f4f5ef] text-xs uppercase tracking-wide text-[#52645a]">
            <tr>
              <th scope="col" className="sticky left-0 z-10 bg-[#f4f5ef] px-4 py-3 text-left">Rumah</th>
              {BULAN.map((bulan) => <th key={bulan} scope="col" className="px-2 py-3">{bulan}</th>)}
              <th scope="col" className="px-4 py-3 text-right">Rekap</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eef0e9] text-[#344b3d]">
            {rumah.length === 0 ? (
              <tr>
                <td colSpan={14} className="px-4 py-10 text-center text-[#899187]">Belum ada data rumah.</td>
              </tr>
            ) : (
              rumah.map((item) => {
                const bulanLunas = new Set(item.iuran.map((iuran) => keyTanggal(iuran.periode)));
                const mulaiIuran = keyTanggal(item.mulaiIuran);
                let jumlahPeriodeWajib = 0;
                let jumlahLunas = 0;

                const statuses = BULAN.map((_, index) => {
                  const key = keyBulan(year, index + 1);
                  const status = statusBulan(key, mulaiIuran, bulanLunas, currentYear, currentMonth);
                  if (status.label === "Lunas" || status.label === "Belum lunas") {
                    jumlahPeriodeWajib += 1;
                    if (status.label === "Lunas") jumlahLunas += 1;
                  }
                  return status;
                });

                return (
                  <tr key={item.id} className="hover:bg-[#fbfaf6]">
                    <th scope="row" className="sticky left-0 bg-white px-4 py-3 text-left font-semibold">
                      <span className="whitespace-nowrap">Rumah {item.nomor}</span>
                      {!item.aktif && (
                        <span className="ml-2 inline-flex rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-600">
                          Nonaktif
                        </span>
                      )}
                    </th>
                    {statuses.map((status, index) => (
                      <td key={BULAN[index]} className="px-2 py-3">
                        <span
                          aria-label={`${BULAN[index]}: ${status.label}`}
                          title={status.label}
                          className={`inline-flex size-7 items-center justify-center rounded-full text-sm font-bold ${status.className}`}
                        >
                          {status.simbol}
                        </span>
                      </td>
                    ))}
                    <td className="whitespace-nowrap px-4 py-3 text-right text-xs font-semibold">
                      {jumlahPeriodeWajib > 0
                        ? `${jumlahLunas}/${jumlahPeriodeWajib} bulan lunas`
                        : "Belum wajib iuran"}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap gap-x-5 gap-y-2 rounded-xl border border-[#e8e8dd] bg-white px-4 py-3 text-xs text-[#52645a]">
        <span><span aria-hidden="true" className="mr-1 font-bold text-emerald-700">✓</span>Lunas</span>
        <span><span aria-hidden="true" className="mr-1 font-bold text-amber-700">•</span>Belum lunas</span>
        <span><span aria-hidden="true" className="mr-1 font-bold text-gray-500">—</span>Belum wajib atau belum jatuh tempo</span>
        <span>Status ditampilkan per nomor rumah; rincian dan bukti pembayaran tetap privat.</span>
      </div>
    </section>
  );
}

export default function RekapIuranPage({
  searchParams,
}: {
  searchParams: Promise<{ tahun?: string | string[] }>;
}) {
  return (
    <main className="w-full min-w-0 space-y-5 p-2 sm:p-4">
      <h1 className="text-3xl font-semibold text-[#244b3d]">Rekap iuran tahunan</h1>
      <Suspense fallback={<p className="text-sm text-[#778078]">Memuat rekap iuran...</p>}>
        <IsiRekap searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
