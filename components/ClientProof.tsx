import Link from "next/link";
import { clientCaseStudies } from "@/data/client-work";

export default function ClientProof() {
  return (
    <section className="section" aria-labelledby="client-proof">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Commercial delivery</p>
          <h2 id="client-proof">Client projects and results.</h2>
        </div>
        <Link
          className="text-link"
          href="/projects#client-work"
          prefetch={false}
        >
          All client work →
        </Link>
      </div>
      <div className="project-grid">
        {clientCaseStudies.map((study) => (
          <article className="project-card" key={study.slug}>
            <p className="eyebrow">{study.category}</p>
            <h3 className="font-serif text-[27px] leading-tight">
              {study.title}
            </h3>
            <p className="text-ink-soft mt-3">{study.summary}</p>
            {study.slug === "basketball-clip-finder" && (
              <figure className="mt-4 mb-2 border-l-2 border-line-strong pl-3">
                <blockquote className="italic">
                  “Muhammad was great. Fast, very smart and flexible. Would love
                  to keep working with him on upgrades.”
                </blockquote>
                <figcaption className="font-mono text-xs text-ink-soft mt-2">
                  Upwork client · April 21, 2026
                </figcaption>
              </figure>
            )}
            <div className="mt-auto pt-5 flex flex-wrap gap-x-5 gap-y-3">
              <Link
                className="text-link"
                href={`/client-work/${study.slug}`}
                prefetch={false}
                aria-label={`Read client case for ${study.title}`}
              >
                Read client case{" "}
                <span className="link-arrow" aria-hidden="true">
                  →
                </span>
              </Link>
              <Link
                className="text-link secondary"
                prefetch={false}
                href={
                  study.slug === "basketball-clip-finder"
                    ? "/services/basketball-video-analytics"
                    : "/services/document-ai-engineer"
                }
                aria-label={`Explore service for ${study.shortTitle}`}
              >
                Explore service
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
