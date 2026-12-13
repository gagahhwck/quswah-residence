"use client";

export default function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-xl bg-[#1d5743] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#164331] print:hidden"
    >
      Cetak / Simpan PDF
    </button>
  );
}
