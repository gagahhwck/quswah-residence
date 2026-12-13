"use server";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/session";

export async function login(_: string, form: FormData) {
  const noWa = String(form.get("noWa"));
  const user = await prisma.user.findUnique({ where: { noWa } });
  const cocok =
    user?.aktif &&
    (await bcrypt.compare(String(form.get("password")), user.passwordHash));
  if (!user || !cocok) return "Nomor WA atau password salah.";

  await createSession(user.id);
  redirect("/dashboard");
}