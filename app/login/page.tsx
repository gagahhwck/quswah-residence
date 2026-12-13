import { Suspense } from "react";
import { connection } from "next/server";
import { DEFAULT_SITE_PROFILE, getSiteProfile } from "@/lib/profile";
import LoginForm from "./login-form";

async function IsiLogin() {
  await connection();
  const profile = await getSiteProfile();
  return <LoginForm profile={profile} />;
}

export default function Login() {
  return (
    <Suspense fallback={<LoginForm profile={DEFAULT_SITE_PROFILE} />}>
      <IsiLogin />
    </Suspense>
  );
}
