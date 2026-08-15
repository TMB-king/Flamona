"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useVocab } from "@/lib/store";
export default function Guard({ children }: { children: React.ReactNode }) {
  const { ready, user } = useVocab();
  const router = useRouter();
  useEffect(() => { if (ready && !user) router.replace("/auth"); }, [ready, user, router]);
  if (!ready || !user)
    return (
      <div className="min-h-[60vh] grid place-items-center">
        <div className="label animate-pulse">Loading…</div>
      </div>
    );
  return <>{children}</>;
}
