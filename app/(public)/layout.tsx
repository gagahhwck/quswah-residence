import { Suspense } from "react";
import { connection } from "next/server";
import Navbar from "@/app/navbar";
import MobileNav from "@/app/mobile-nav";
import SiteFooter from "@/app/site-footer";
import { DEFAULT_SITE_PROFILE, getSiteProfile, type SiteProfile } from "@/lib/profile";

function PublicFrame({ children, profile }: { children: React.ReactNode; profile: SiteProfile }) {
  return (
    <>
      <Navbar profile={profile} />
      <div className="pb-20 md:pb-0">
        {children}
        <SiteFooter profile={profile} />
      </div>
      <MobileNav />
    </>
  );
}

async function DynamicPublicFrame({ children }: { children: React.ReactNode }) {
  await connection();
  const profile = await getSiteProfile();
  return <PublicFrame profile={profile}>{children}</PublicFrame>;
}

export default function PublikLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<PublicFrame profile={DEFAULT_SITE_PROFILE}>{children}</PublicFrame>}>
      <DynamicPublicFrame>{children}</DynamicPublicFrame>
    </Suspense>
  );
}