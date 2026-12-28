"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";

let arrived = false;

/**
 * Fades each public page in as the visitor moves between them. Opacity only:
 * a transform here would break the sticky and fixed elements inside. The first
 * page of a visit is never held back, and the admin workspace is left alone.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin") ?? false;

  useEffect(() => {
    arrived = true;
  }, []);

  if (isAdmin) return <>{children}</>;

  return (
    <motion.div
      initial={arrived ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
