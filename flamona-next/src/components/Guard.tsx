"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useVocab } from "@/lib/store";
import Loader from "./Loader";
import { SlowAuth } from "./GuestGuard";
export default function Guard({ children }: { children: React.ReactNode }) {
  const { ready, authKnown, authSlow, user } = useVocab();
  const router = useRouter();
  /* never send anyone to /auth before the session is actually known */
  useEffect(() => { if (authKnown && !user) router.replace("/auth?next=" + encodeURIComponent(typeof location !== "undefined" ? location.pathname : "/dashboard")); }, [authKnown, user, router]);
  if (!user && !authKnown && authSlow) return <SlowAuth />;
  if (!ready || !user)
    return <Loader />;
  return <>{children}</>;
}
