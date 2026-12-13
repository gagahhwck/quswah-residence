import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "./prisma";

function getSessionKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET belum dikonfigurasi atau kurang dari 32 karakter.");
  }
  return new TextEncoder().encode(secret);
}

export async function createSession(userId: number) {
  const token = await new SignJWT({ userId })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(getSessionKey());
  (await cookies()).set("session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function requireUser() {
  const token = (await cookies()).get("session")?.value ?? "";
  const data = await jwtVerify(token, getSessionKey()).catch(() => null);
  if (!data) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: data.payload.userId as number },
    include: { role: { include: { permissions: true } } },
  });
  if (!user?.aktif) redirect("/login");
  return user;
}

type SessionUser = Awaited<ReturnType<typeof requireUser>>;

export function hasPermission(user: SessionUser, kode: string) {
  return user.role.nama === "super_admin" || user.role.permissions.some((permission) => permission.kode === kode);
}

export async function requirePermission(kode: string) {
  const user = await requireUser();
  if (!hasPermission(user, kode)) redirect("/dashboard");
  return user;
}

export async function requireSuperAdmin() {
  const user = await requireUser();
  if (user.role.nama !== "super_admin") redirect("/dashboard");
  return user;
}

export async function requireBendahara() {
  return requirePermission("pembayaran.verifikasi");
}