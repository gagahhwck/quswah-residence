import { prisma } from "./prisma";

export async function hitungTagihan(rumahId: number, jumlah: number) {
  const rumah = await prisma.rumah.findUniqueOrThrow({ where: { id: rumahId }, include: { iuran: true } });
  const tarif = await prisma.tarif.findMany({ orderBy: { berlakuMulai: "desc" } });
  const lunas = new Set(rumah.iuran.map((i) => i.periode.getTime()));
  const bulan: { periode: Date; nominal: number }[] = [];

  for (const d = new Date(rumah.mulaiIuran); bulan.length < jumlah; d.setUTCMonth(d.getUTCMonth() + 1)) {
    if (lunas.has(d.getTime())) continue;
    const t = tarif.find((t) => t.berlakuMulai <= d);
    if (!t) throw new Error("Tarif belum diatur");
    bulan.push({ periode: new Date(d), nominal: t.nominal });
  }
  return { bulan, total: bulan.reduce((s, b) => s + b.nominal, 0) };
}