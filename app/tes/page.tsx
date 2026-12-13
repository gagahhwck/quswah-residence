import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";

async function JumlahRumah() {
  await connection(); // ambil data saat ada request, bukan saat build
  const jumlah = await prisma.rumah.count();
  return <p>Koneksi berhasil. Jumlah rumah: {jumlah}</p>;
}

export default function Tes() {
  return (
    <Suspense fallback={<p>Memuat...</p>}>
      <JumlahRumah />
    </Suspense>
  );
}