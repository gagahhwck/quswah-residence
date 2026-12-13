"use server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";
import type { JenisPengumuman } from "@/generated/prisma/enums";

function ambilPengumuman(form: FormData) {
  const judul = String(form.get("judul") ?? "").trim();
  const isi = String(form.get("isi") ?? "").trim();
  const jenisRaw = String(form.get("jenis") ?? "");
  const mulaiRaw = String(form.get("mulai") ?? "");

  if (!judul || judul.length > 191 || !isi || isi.length > 65_535) {
    throw new Error("Judul atau isi pengumuman tidak valid.");
  }
  if (jenisRaw !== "INFO" && jenisRaw !== "KEGIATAN") throw new Error("Jenis pengumuman tidak valid.");
  const jenis: JenisPengumuman = jenisRaw;

  let mulai: Date | null = null;
  if (mulaiRaw) {
    const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(mulaiRaw);
    if (!match) throw new Error("Waktu kegiatan tidak valid.");
    const [, year, month, day, hour, minute] = match.map(Number);
    const calendarDate = new Date(Date.UTC(year, month - 1, day));
    if (
      calendarDate.getUTCFullYear() !== year ||
      calendarDate.getUTCMonth() !== month - 1 ||
      calendarDate.getUTCDate() !== day ||
      hour > 23 ||
      minute > 59
    ) {
      throw new Error("Waktu kegiatan tidak valid.");
    }
    mulai = new Date(`${mulaiRaw}:00+07:00`);
  }

  return { judul, isi, jenis, mulai, publik: form.get("publik") === "on" };
}

export async function tambah(form: FormData) {
  const user = await requirePermission("pengumuman.kelola");
  const data = ambilPengumuman(form);
  await prisma.pengumuman.create({
    data: {
      ...data,
      penulisId: user.id,
    },
  });
  revalidatePath("/dashboard/mading");
}

export async function ubah(form: FormData) {
  await requirePermission("pengumuman.kelola");
  const id = Number(form.get("id"));
  if (!Number.isInteger(id) || id < 1) throw new Error("ID pengumuman tidak valid.");
  const data = ambilPengumuman(form);

  await prisma.pengumuman.update({
    where: { id },
    data,
  });
  revalidatePath("/dashboard/mading");
  revalidatePath("/");
  revalidatePath("/kegiatan");
}

export async function hapus(form: FormData) {
  await requirePermission("pengumuman.kelola");
  const id = Number(form.get("id"));
  if (!Number.isInteger(id) || id < 1) throw new Error("ID pengumuman tidak valid.");
  await prisma.pengumuman.delete({ where: { id } });
  revalidatePath("/dashboard/mading");
  revalidatePath("/");
  revalidatePath("/kegiatan");
}