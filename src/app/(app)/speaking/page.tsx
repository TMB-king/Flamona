"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import SpeakingScreen from "@/components/speaking/SpeakingScreen";
import Loader from "@/components/Loader";

function Inner() {
  const q = useSearchParams();
  return <SpeakingScreen coachId={q.get("coach")} discussId={q.get("discuss")} autoMock={q.get("start") === "mock"} mockSetId={q.get("set")} />;
}

export default function SpeakingPage() {
  return (
    <Suspense
      fallback={<Loader />}
    >
      <Inner />
    </Suspense>
  );
}
