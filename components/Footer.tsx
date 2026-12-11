import Link from "next/link";
import { site } from "@/data/site";
export default function Footer() {
  return (
    <footer className="site-footer page-wrap">
      <p className="font-mono text-xs text-ink-soft">
        © {new Date().getFullYear()} {site.name}
      </p>
      <nav aria-label="Footer navigation">
        <Link prefetch={false} href="/projects">
          Work
        </Link>
        <Link prefetch={false} href="/services">
          Services
        </Link>
        <Link prefetch={false} href="/insights">
          Insights
        </Link>
        <Link prefetch={false} href="/about">
          About
        </Link>
        <Link prefetch={false} href="/contact">
          Contact
        </Link>
        <Link prefetch={false} href="/privacy">
          Privacy
        </Link>
        <a href="/resume.pdf">Resume</a>
        <a href={`mailto:${site.email}`}>Email</a>
        <a href={site.github} rel="me">
          GitHub
        </a>
        <a href={site.linkedin} rel="me">
          LinkedIn
        </a>
        <a href={site.upwork} rel="me">
          Upwork
        </a>
      </nav>
    </footer>
  );
}
