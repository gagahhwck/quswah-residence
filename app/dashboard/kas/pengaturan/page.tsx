import { Suspense } from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { hasPermission, requireUser } from "@/lib/session";
import { simpanRumah, simpanTarif, nonaktifkanRumah, hapusTarif } from "./actions";

async function Isi() {
  const user = await requireUser();
  const canManageHomes = hasPermission(user, "rumah.kelola");
  const canManageTariffs = hasPermission(user, "tarif.kelola");
  if (!canManageHomes && !canManageTariffs) redirect("/dashboard");

  const [rumah, tarif] = await Promise.all([
    canManageHomes
      ? prisma.rumah.findMany({ orderBy: [{ aktif: "desc" }, { nomor: "asc" }] })
      : Promise.resolve([]),
    canManageTariffs
      ? prisma.tarif.findMany({ orderBy: { berlakuMulai: "desc" } })
      : Promise.resolve([]),
  ]);

  return (
    <main className="space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#a17f47]">Pengelolaan kas</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#244b3d]">Rumah & tarif iuran</h1>
        <p className="mt-2 text-sm text-[#778078]">Kelola data rumah dan tarif bulanan yang digunakan untuk menghitung tagihan.</p>
      </header>

      {canManageHomes && (
        <section className="rounded-3xl border border-[#e8e8dd] bg-white p-5 sm:p-7">
          <h2 className="font-serif text-xl font-semibold text-[#244b3d]">Tambah atau aktifkan rumah</h2>
          <form action={simpanRumah} className="mt-5 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
              Nomor rumah
              <input name="nomor" placeholder="Contoh: A-01" required maxLength={191} className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal" />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
              Mulai iuran
              <input name="mulai" type="month" required className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal" />
            </label>
            <button className="self-end rounded-xl bg-[#1d5743] px-5 py-3 text-sm font-bold text-white hover:bg-[#164331]">Simpan rumah</button>
          </form>

          <div className="mt-6 divide-y divide-[#eef0e9]">
            <h3 className="pb-3 text-sm font-semibold text-[#52645a]">Daftar rumah ({rumah.length})</h3>
            {rumah.map((item) => (
              <div key={item.id} className="grid gap-3 py-4 sm:grid-cols-[1fr_auto] sm:items-end">
                <form action={simpanRumah} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
                  <input type="hidden" name="id" value={item.id} />
                  <label className="grid gap-2 text-xs font-semibold text-[#52645a]">
                    Nomor rumah
                    <input name="nomor" required defaultValue={item.nomor} maxLength={191} className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 text-sm font-normal" />
                  </label>
                  <label className="grid gap-2 text-xs font-semibold text-[#52645a]">
                    Mulai iuran
                    <input name="mulai" type="month" required defaultValue={item.mulaiIuran.toISOString().slice(0, 7)} className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 text-sm font-normal" />
                  </label>
                  <button className="self-end rounded-xl border border-[#dce2d8] px-4 py-3 text-sm font-semibold text-[#345745] hover:bg-[#f4f5ef]">
                    {item.aktif ? "Simpan perubahan" : "Simpan & aktifkan"}
                  </button>
                </form>
                <div className="flex items-center justify-between gap-3 sm:pb-3">
                  <span className={`text-xs font-semibold ${item.aktif ? "text-[#347655]" : "text-[#899187]"}`}>
                    {item.aktif ? "Aktif" : "Nonaktif"}
                  </span>
                  {item.aktif && (
                  <form action={nonaktifkanRumah}>
                    <input type="hidden" name="id" value={item.id} />
                    <button className="rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">Nonaktifkan</button>
                  </form>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {canManageTariffs && (
        <section className="rounded-3xl border border-[#e8e8dd] bg-white p-5 sm:p-7">
          <h2 className="font-serif text-xl font-semibold text-[#244b3d]">Tarif iuran per bulan</h2>
          <p className="mt-2 text-sm text-[#778078]">Tarif baru berlaku untuk tagihan yang dibuat setelah tanggal berlakunya.</p>
          <form action={simpanTarif} className="mt-5 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
              Berlaku mulai
              <input name="mulai" type="month" required className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal" />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-[#354b3e]">
              Nominal per bulan
              <input name="nominal" type="number" min="1" step="1" placeholder="50000" required className="rounded-xl border border-[#e1e4dc] bg-[#fbfaf6] p-3 font-normal" />
            </label>
            <button className="self-end rounded-xl bg-[#1d5743] px-5 py-3 text-sm font-bold text-white hover:bg-[#164331]">Simpan tarif</button>
          </form>

          <div className="mt-6 divide-y divide-[#eef0e9]">
            <h3 className="pb-3 text-sm font-semibold text-[#52645a]">Riwayat tarif ({tarif.length})</h3>
            {tarif.map((item) => (
              <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <p className="text-sm text-[#52645a]">
                  Mulai {item.berlakuMulai.toISOString().slice(0, 7)}: <strong className="text-[#244b3d]">Rp{item.nominal.toLocaleString("id-ID")}</strong>
                </p>
                <form action={hapusTarif}>
                  <input type="hidden" name="id" value={item.id} />
                  <button className="rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">Hapus tarif</button>
                </form>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

export default function Pengaturan() {
  return <Suspense fallback={<p className="text-sm text-[#778078]">Memuat pengaturan kas...</p>}><Isi /></Suspense>;
}
