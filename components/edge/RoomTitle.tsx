"use client";

import { motion, useReducedMotion } from "motion/react";

/** A page title that opens from its narrowest letterforms to full width, once. */
export function RoomTitle({ children }: { children: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.h1
      initial={{ fontVariationSettings: '"wdth" 62' }}
      animate={{ fontVariationSettings: '"wdth" 100' }}
      transition={{ duration: reduced ? 0 : 1, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.h1>
  );
}
