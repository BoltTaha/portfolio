import Link from "next/link";
import { getService } from "@/data/services";

export default function ServicesPreview() {
  const featured = [
    "basketball-video-analytics",
    "computer-vision-engineer",
    "document-ai-engineer",
  ]
    .map(getService)
    .filter((service) => service !== undefined);
  return (
    <section id="services" className="section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Services</p>
          <h2>Where I can help.</h2>
        </div>
        <Link href="/services" className="text-link" prefetch={false}>
          All services →
        </Link>
      </div>
      <p className="section-intro">
        Find a starting point for your footage, camera workflow, or scanned
        documents.
      </p>
      <div className="note-grid">
        {featured.map((service) => (
          <article key={service.slug}>
            <h3>{service.title}</h3>
            <p>{service.directAnswer}</p>
            <Link
              className="text-link inline-block mt-4"
              href={`/services/${service.slug}`}
              prefetch={false}
              aria-label={`Explore service for ${service.shortTitle}`}
            >
              Explore service{" "}
              <span className="link-arrow" aria-hidden="true">
                →
              </span>
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
