"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import ContactModal from "@/components/ContactModal";
const links = [
  { href: "/projects", label: "Work" },
  { href: "/services", label: "Services" },
  { href: "/insights", label: "Insights" },
  { href: "/#stack", label: "Skills" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];
export default function Nav() {
  const pathname = usePathname();
  const current = (href: string) => {
    if (pathname === href) return "page";
    if (
      pathname.startsWith(`${href}/`) ||
      (href === "/projects" && pathname.startsWith("/client-work/"))
    ) {
      return "location";
    }
  };
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  return (
    <nav
      aria-label="Main navigation"
      className="site-nav"
      onKeyDown={(event) => {
        if (
          event.key === "Escape" &&
          open &&
          !event.defaultPrevented &&
          !(event.target as HTMLElement).closest("dialog")
        ) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <div className="page-wrap nav-inner">
        <Link
          href="/"
          prefetch={false}
          className="wordmark"
          aria-label="bolttaha — Muhammad Taha home"
          onClick={() => setOpen(false)}
        >
          bolt<span>taha</span>
        </Link>
        <div className="desktop-links">
          {links.map((link) => (
            <Link
              href={link.href}
              prefetch={false}
              key={link.href}
              aria-current={current(link.href)}
            >
              {link.label}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <button
            ref={toggle}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-controls="mobile-navigation"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="menu-toggle"
          >
            {open ? "×" : "☰"}
          </button>
          <ContactModal onOpen={() => setOpen(false)} />
        </div>
      </div>
      <div
        id="mobile-navigation"
        hidden={!open}
        className="mobile-links page-wrap"
      >
        {links.map((link) => (
          <Link
            href={link.href}
            prefetch={false}
            key={link.href}
            aria-current={current(link.href)}
            onClick={() => setOpen(false)}
          >
            {link.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
