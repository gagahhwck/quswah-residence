import { prisma } from "./prisma";

export type SiteProfile = {
  nama: string;
  deskripsi: string;
  logoUrl: string | null;
};

export const DEFAULT_SITE_PROFILE: SiteProfile = {
  nama: "Quswah Residence",
  deskripsi: "Portal informasi warga",
  logoUrl: null,
};

export async function getSiteProfile(): Promise<SiteProfile> {
  const profile = await prisma.profilSitus.findUnique({
    where: { id: 1 },
    select: { nama: true, deskripsi: true, logoUrl: true },
  });
  return profile ?? DEFAULT_SITE_PROFILE;
}
