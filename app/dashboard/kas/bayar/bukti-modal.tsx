"use client";

import Image from "next/image";
import { useRef } from "react";

export default function BuktiModal({ paymentId }: { paymentId: number }) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (!dialogRef.current?.open) dialogRef.current?.showModal();
        }}
        className="rounded-lg border border-[#dce2d8] px-3 py-2 text-xs font-semibold text-[#244b3d] hover:bg-[#f4f5ef]"
      >
        Lihat bukti
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby={`bukti-title-${paymentId}`}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="fixed inset-0 m-auto max-h-[92vh] w-[min(96vw,900px)] max-w-none overflow-hidden rounded-2xl bg-white p-0 text-[#244b3d] shadow-2xl backdrop:bg-black/70"
      >
        <div className="flex items-center justify-between border-b border-[#e8e8dd] px-5 py-4">
          <h2 id={`bukti-title-${paymentId}`} className="font-semibold">Bukti pembayaran</h2>
          <form method="dialog">
            <button
              aria-label="Tutup bukti pembayaran"
              className="rounded-lg px-3 py-1 text-2xl leading-6 text-[#778078] hover:bg-[#f4f5ef]"
            >
              ×
            </button>
          </form>
        </div>
        <div className="relative h-[70vh] w-full bg-[#f5f4ed]">
          <Image
            src={`/api/pembayaran/${paymentId}/bukti`}
            alt={`Bukti pembayaran ${paymentId}`}
            fill
            unoptimized
            sizes="96vw"
            className="object-contain"
          />
        </div>
      </dialog>
    </>
  );
}
