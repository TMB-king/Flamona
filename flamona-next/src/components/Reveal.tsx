"use client";
import { useEffect, useRef, useState } from "react";

export default function Reveal({ children, delay = 0, as = "div", className = "" }:
  { children: React.ReactNode; delay?: number; as?: any; className?: string }) {
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const Tag = as as any;
  return (
    <Tag ref={ref as any} className={className} style={{ opacity: shown ? undefined : 0, animation: shown ? `fade-up .8s cubic-bezier(.2,.7,.2,1) ${delay}ms both` : undefined }}>
      {children}
    </Tag>
  );
}
