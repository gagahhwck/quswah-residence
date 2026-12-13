"use client";

import { useActionState, useState } from "react";
import { ajukan } from "./actions";

type RumahOption = { id: number; nomor: string };
type PengajuanState = { type: "error" | "success"; message: string } | null;

export default function PengajuanForm({
  canManagePayments,
  rumah,
}: {
  canManagePayments: boolean;
  rumah: RumahOption[];
}) {
  const [state, formAction, pending] = useActionState<PengajuanState, FormData>(ajukan, null);
  const [dismissedState, setDismissedState] = useState<PengajuanState>(null);
  const [metode, setMetode] = useState<"TUNAI" | "TRANSFER" | "QRIS">("TUNAI");
  const showToast = state && state !== dismissedState;

  return (
    <>
      <form action={formAction} className="flex flex-col gap-3">
        {canManagePayments && (
          <label className="grid gap-1.5 text-sm font-medium">
            Rumah
            <select name="rumahId" required className="rounded border p-2">
              {rumah.map((item) => <option key={item.id} value={item.id}>Rumah {item.nomor}</option>)}
            </select>
          </label>
        )}
        <label className="grid gap-1.5 text-sm font-medium">
          Jumlah bulan yang dibayar sekaligus
          <input name="jumlah" type="number" min="1" max="60" defaultValue="1" aria-describedby="jumlah-iuran-hint" className="rounded border p-2" />
        </label>
        <p id="jumlah-iuran-hint" className="text-xs leading-5 text-[#778078]">
          Contoh: 1 berarti satu bulan, 3 berarti tiga bulan sekaligus. Periode diambil berurutan dari iuran rumah yang belum lunas; nominal dihitung otomatis sesuai tarif tiap bulan (maksimal 60 bulan).
        </p>
        <label className="grid gap-1.5 text-sm font-medium">
          Metode pembayaran
          <select
            name="metode"
            value={metode}
            onChange={(event) => {
              const value = event.target.value;
              if (value === "TUNAI" || value === "TRANSFER" || value === "QRIS") setMetode(value);
            }}
            className="rounded border p-2"
          >
            <option value="TUNAI">Tunai</option>
            <option value="TRANSFER">Transfer</option>
            <option value="QRIS">QRIS</option>
          </select>
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Bukti pembayaran{metode !== "TUNAI" ? " (wajib)" : " (opsional)"}
          <input
            name="bukti"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            required={metode !== "TUNAI"}
            className="rounded border p-2 text-sm"
          />
          <span className="text-xs font-normal text-[#778078]">JPG, PNG, atau WebP; maksimal 2 MB. Bukti hanya dapat dilihat Bendahara.</span>
        </label>
        <button disabled={pending} className="rounded border p-2 disabled:cursor-wait disabled:opacity-60">
          {pending ? "Mengirim pengajuan..." : "Ajukan pembayaran iuran"}
        </button>
      </form>

      {showToast && (
        <div
          role={state.type === "error" ? "alert" : "status"}
          aria-live={state.type === "error" ? "assertive" : "polite"}
          className={`fixed right-4 top-4 z-50 flex max-w-sm items-start gap-4 rounded-2xl px-5 py-4 text-sm shadow-xl ${
            state.type === "error" ? "bg-[#8f342d] text-white" : "bg-[#1d5743] text-white"
          }`}
        >
          <p className="flex-1 leading-6">{state.message}</p>
          <button
            type="button"
            aria-label="Tutup notifikasi"
            onClick={() => setDismissedState(state)}
            className="rounded px-1 text-lg leading-5 text-white/80 hover:text-white"
          >
            ×
          </button>
        </div>
      )}
    </>
  );
}
