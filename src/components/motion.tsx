"use client";

import { animate, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { formatMoney } from "@/lib/mock-data";

export function PageMotion({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  return <motion.div initial={reduced ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} >{children}</motion.div>;
}

export function AnimatedMoney({ value, className }: { value: number; className?: string }) {
  const reduced = useReducedMotion();
  const [current, setCurrent] = useState(value);
  useEffect(() => {
    if (reduced) return;
    const controls = animate(0, value, { duration: 0.6, ease: "easeOut", onUpdate: setCurrent });
    return () => controls.stop();
  }, [value, reduced]);
  return <span data-balance className={className}>{formatMoney(reduced ? value : current)}</span>;
}
