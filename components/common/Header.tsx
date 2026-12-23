"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/gallery", label: "Gallery" },
  { href: "/movements", label: "Movements" },
  { href: "/artists", label: "Artists" },
  { href: "/archive", label: "Archive" },
  { href: "/sell", label: "Sell your work" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const pathname = usePathname();
  const menu = useRef<HTMLDialogElement>(null);

  useEffect(() => menu.current?.close(), [pathname]);

  // The private workspace has its own navigation and should not inherit public-site chrome.
  if (pathname?.startsWith("/admin")) return null;

  const links = NAV.map(({ href, label }) => (
    <Link key={href} href={href} aria-current={pathname === href || pathname?.startsWith(href + "/") ? "page" : undefined} onClick={() => menu.current?.close()}>
      {label}
    </Link>
  ));
  const brand = (
    <Link href="/" className="wordmark" aria-label="B-Edge Artworks home" onClick={() => menu.current?.close()}>
      B-Edge
    </Link>
  );

  return (
    <header className="header">
      {brand}
      <nav aria-label="Main navigation">{links}</nav>
      <button type="button" className="menu-button" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
        Menu
      </button>
      <dialog ref={menu} className="menu" aria-label="Menu" data-lenis-prevent>
        <div>
          {brand}
          <button type="button" onClick={() => menu.current?.close()}>
            Close
          </button>
        </div>
        <nav aria-label="Mobile navigation">{links}</nav>
      </dialog>
    </header>
  );
}
