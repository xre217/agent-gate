"use client";

import { useEffect, useState } from "react";

const SEGMENTS = [
  "eval pack: support-v1",
  "threshold: 80%",
  "kill switch: off",
] as const;

export function GateAmbient() {
  const [index, setIndex] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const handler = () => setReduced(mq.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    if (reduced) return;
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % SEGMENTS.length);
    }, 4000);
    return () => clearInterval(id);
  }, [reduced]);

  return (
    <p
      className="mono text-xs text-[#6b6560] mt-6 animate-in animate-in-delay-3"
      aria-live="polite"
    >
      gate: active · {SEGMENTS[index]} · ledger: append-only
    </p>
  );
}
