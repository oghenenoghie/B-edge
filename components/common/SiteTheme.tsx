"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

/** Scopes the public look. The admin workspace keeps the original tokens and typefaces. */
export function SiteTheme({ children }: { children: ReactNode }) {
  const isAdmin = usePathname()?.startsWith("/admin") ?? false;
  return <div className={isAdmin ? "flex min-h-screen flex-col" : "site flex min-h-screen flex-col"}>{children}</div>;
}
