import { Suspense } from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { hasPermission, requireUser } from "@/lib/session";
import {
  tambahPemasukan,
  ubahPemasukan,
  batalkanPemasukan,
  tambahPengeluaran,
  ubahPengeluaran,
  batalkanPengeluaran,
} from "./actions";

const formatRupiah = (nominal: number) => `Rp${nominal.toLocaleString("id-ID")}`;

function tanggalInput(value: Date) {
  return value.toISOString().slice(0, 10);
}

function hariIniJakarta() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

async function Isi() {
  const user = await requireUser();
  const canManageIncome = hasPermission(user, "pemasukan.kelola");
  const canManageExpenses = hasPermission(user, "pengeluaran.kelola");
  if (!canManageIncome && !canManageExpenses) redirect("/dashboard");

  const today = hariIniJakarta();
  const [pemasukan, pengeluaran] = await Promise.all([
    canManageIncome
      ? prisma.pemasukanLain.findMany({ orderBy: { tanggal: "desc" } })
      : Promise.resolve([]),
    canManageExpenses
      ? prisma.pengeluaran.findMany({ orderBy: { tanggal: "desc" } })
      : Promise.resolve([]),
  ]);

  return (
    <main className="space-y-7">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#a17f47]">Pengelolaan kas</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#244b3d]">Pemasukan & pengeluaran</h1>
        <p className="mt-2 text-sm text-[#778078]">Catat transaksi kas lain di luar pembayaran iuran warga.</p>
      </header>

      {canManageIncome && (
        <section className="space-y-4 rounded-3xl border border-[#e8e8dd] bg-white p-5 sm:p-7">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#244b3d]">Pemasukan lain</h2>
            <p className="mt-1 text-sm text-[#778078]">Contoh: donasi, saldo awal, atau pemasukan kegiatan.</p>
          </div>
          <form action={tambahPemasukan} className="grid gap-3 md:grid-cols-2">
            <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
              Tanggal
              <input name="tanggal" type="date" required defaultValue={today} className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal" />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
              Nominal (Rp)
              <input name="nominal" type="number" min="1" step="1" required className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal" />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-[#354b3e] md:col-span-2">
              Keterangan
              <textarea name="keterangan" rows={2} maxLength={10000} required className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal" />
            </label>
            <button className="w-fit rounded-xl bg-[#1d5743] px-5 py-3 text-sm font-bold text-white hover:bg-[#164331]">Catat pemasukan</button>
          </form>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[#52645a]">Riwayat pemasukan ({pemasukan.length})</h3>
            {pemasukan.length === 0 && <p className="rounded-2xl bg-[#f7f7f2] p-5 text-sm text-[#778078]">Belum ada pemasukan lain.</p>}
            {pemasukan.map((item) => (
              <article key={item.id} className={`rounded-2xl border p-4 ${item.dibatalkanAt ? "border-[#e8e8dd] bg-[#f7f7f2] opacity-70" : "border-[#e8e8dd] bg-white"}`}>
                {item.dibatalkanAt ? (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-[#344b3d]">{item.keterangan}</p>
                    <span className="text-xs font-semibold text-[#899187]">Dibatalkan · {formatRupiah(item.nominal)}</span>
                  </div>
                ) : (
                  <form action={ubahPemasukan} className="grid gap-3 md:grid-cols-[1fr_1fr_1.5fr_auto] md:items-end">
                    <input type="hidden" name="id" value={item.id} />
                    <label className="grid gap-2 text-xs font-semibold text-[#52645a]">
                      Tanggal
                      <input name="tanggal" type="date" required defaultValue={tanggalInput(item.tanggal)} className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-2.5 text-sm font-normal" />
                    </label>
                    <label className="grid gap-2 text-xs font-semibold text-[#52645a]">
                      Nominal (Rp)
                      <input name="nominal" type="number" min="1" step="1" required defaultValue={item.nominal} className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-2.5 text-sm font-normal" />
                    </label>
                    <label className="grid gap-2 text-xs font-semibold text-[#52645a]">
                      Keterangan
                      <input name="keterangan" required maxLength={10000} defaultValue={item.keterangan} className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-2.5 text-sm font-normal" />
                    </label>
                    <button className="rounded-xl border border-[#dce2d8] px-4 py-2.5 text-sm font-semibold text-[#345745] hover:bg-[#f4f5ef]">Simpan</button>
                    <p className="text-xs text-[#899187] md:col-span-4">{formatRupiah(item.nominal)} · Dicatat {tanggalInput(item.tanggal)}</p>
                  </form>
                )}
                {!item.dibatalkanAt && (
                  <form action={batalkanPemasukan} className="mt-3 text-right">
                    <input type="hidden" name="id" value={item.id} />
                    <button className="rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50">Batalkan</button>
                  </form>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {canManageExpenses && (
        <section className="space-y-4 rounded-3xl border border-[#e8e8dd] bg-white p-5 sm:p-7">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#244b3d]">Pengeluaran</h2>
            <p className="mt-1 text-sm text-[#778078]">Pengeluaran yang dibatalkan tetap tercatat untuk menjaga riwayat kas.</p>
          </div>
          <form action={tambahPengeluaran} className="grid gap-3 md:grid-cols-2">
            <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
              Tanggal
              <input name="tanggal" type="date" required defaultValue={today} className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal" />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
              Kategori
              <input name="kategori" required maxLength={191} placeholder="Contoh: perbaikan lampu" className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal" />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
              Nominal (Rp)
              <input name="nominal" type="number" min="1" step="1" required className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal" />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
              URL nota (opsional)
              <input name="notaUrl" type="url" maxLength={191} placeholder="https://..." className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal" />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-[#354b3e] md:col-span-2">
              Keterangan
              <textarea name="keterangan" rows={2} maxLength={10000} required className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal" />
            </label>
            <button className="w-fit rounded-xl bg-[#1d5743] px-5 py-3 text-sm font-bold text-white hover:bg-[#164331]">Catat pengeluaran</button>
          </form>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[#52645a]">Riwayat pengeluaran ({pengeluaran.length})</h3>
            {pengeluaran.length === 0 && <p className="rounded-2xl bg-[#f7f7f2] p-5 text-sm text-[#778078]">Belum ada pengeluaran.</p>}
            {pengeluaran.map((item) => (
              <article key={item.id} className={`rounded-2xl border p-4 ${item.dibatalkanAt ? "border-[#e8e8dd] bg-[#f7f7f2] opacity-70" : "border-[#e8e8dd] bg-white"}`}>
                {item.dibatalkanAt ? (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-[#344b3d]">{item.kategori} · {item.keterangan}</p>
                    <span className="text-xs font-semibold text-[#899187]">Dibatalkan · {formatRupiah(item.nominal)}</span>
                  </div>
                ) : (
                  <form action={ubahPengeluaran} className="grid gap-3 md:grid-cols-[1fr_1fr_1fr_1.5fr_auto] md:items-end">
                    <input type="hidden" name="id" value={item.id} />
                    <label className="grid gap-2 text-xs font-semibold text-[#52645a]">
                      Tanggal
                      <input name="tanggal" type="date" required defaultValue={tanggalInput(item.tanggal)} className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-2.5 text-sm font-normal" />
                    </label>
                    <label className="grid gap-2 text-xs font-semibold text-[#52645a]">
                      Kategori
                      <input name="kategori" required maxLength={191} defaultValue={item.kategori} className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-2.5 text-sm font-normal" />
                    </label>
                    <label className="grid gap-2 text-xs font-semibold text-[#52645a]">
                      Nominal (Rp)
                      <input name="nominal" type="number" min="1" step="1" required defaultValue={item.nominal} className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-2.5 text-sm font-normal" />
                    </label>
                    <label className="grid gap-2 text-xs font-semibold text-[#52645a]">
                      Keterangan
                      <input name="keterangan" required maxLength={10000} defaultValue={item.keterangan} className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-2.5 text-sm font-normal" />
                    </label>
                    <button className="rounded-xl border border-[#dce2d8] px-4 py-2.5 text-sm font-semibold text-[#345745] hover:bg-[#f4f5ef]">Simpan</button>
                    <label className="grid gap-2 text-xs font-semibold text-[#52645a] md:col-span-4">
                      URL nota (opsional)
                      <input name="notaUrl" type="url" maxLength={191} defaultValue={item.notaUrl ?? ""} className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-2.5 text-sm font-normal" />
                    </label>
                    <p className="text-xs text-[#899187] md:col-span-4">{formatRupiah(item.nominal)} · Dicatat {tanggalInput(item.tanggal)}</p>
                  </form>
                )}
                {!item.dibatalkanAt && (
                  <form action={batalkanPengeluaran} className="mt-3 text-right">
                    <input type="hidden" name="id" value={item.id} />
                    <button className="rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50">Batalkan</button>
                  </form>
                )}
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

export default function TransaksiKasPage() {
  return <Suspense fallback={<p className="text-sm text-[#778078]">Memuat transaksi kas...</p>}><Isi /></Suspense>;
}
