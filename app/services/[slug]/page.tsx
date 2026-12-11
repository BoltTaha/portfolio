import { contactHref } from "@/lib/inquiry";
import { socialImage } from "@/data/social";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import { getService, services } from "@/data/services";
import { site } from "@/data/site";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return services.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const service = getService((await params).slug);
  return service
    ? pageMetadata(
        service.metaTitle,
        service.metaDescription,
        `/services/${service.slug}`,
        { image: socialImage(service.slug) },
      )
    : {};
}

export default async function ServicePage({ params }: Props) {
  const service = getService((await params).slug);
  if (!service) notFound();
  const inquiry = contactHref(service.topic ?? "software");
  const basketball = service.slug === "basketball-video-analytics";
  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    url: `${site.url}/services/${service.slug}`,
    description: service.directAnswer,
    provider: { "@id": `${site.url}/#person` },
    mainEntityOfPage: `${site.url}/services/${service.slug}`,
    isPartOf: { "@id": `${site.url}/#website` },
    areaServed: "Worldwide",
    serviceType: service.shortTitle,
    keywords: service.keywords.join(", "),
  };
  return (
    <main id="main-content" className="page-wrap">
      <JsonLd data={schema} />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
          { name: service.shortTitle, path: `/services/${service.slug}` },
        ]}
      />
      <header className="page-intro">
        <Link className="text-link mb-8 inline-block" href="/services">
          ← All services
        </Link>
        <p className="eyebrow">Hire Muhammad Taha / {service.shortTitle}</p>
        <h1>{service.title}</h1>
        <p>{service.directAnswer}</p>
        <div className="flex flex-wrap gap-2 mt-6">
          {service.stack.map((item) => (
            <span className="tag" key={item}>
              {item}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap gap-3 mt-8">
          <Link
            className="button solid"
            href={inquiry}
            data-analytics-action="project_inquiry"
          >
            Discuss your project
          </Link>
          <Link
            className="button"
            href={
              basketball
                ? "/client-work/basketball-clip-finder#demo"
                : "#evidence"
            }
          >
            {basketball ? "See the demo" : "See relevant work"}
          </Link>
        </div>
      </header>
      <div className="case-summary">
        <h2>Who this helps</h2>
        <p>{service.whoItHelps}</p>
        {service.engagement && (
          <>
            <h2 className="mt-5">A practical first milestone</h2>
            <p>{service.engagement}</p>
          </>
        )}
      </div>
      <div className="case-body">
        <section>
          <p className="eyebrow">01 / Client problems</p>
          <h2>Problems this solves.</h2>
          <ul>
            {service.problems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <section>
          <p className="eyebrow">02 / Deliverables</p>
          <h2>What I can build.</h2>
          <ul>
            {service.deliverables.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <section id="evidence">
          <p className="eyebrow">03 / Evidence</p>
          <h2>Relevant work.</h2>
          <ul className="source-list">
            {service.proof.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label} →</Link>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <p className="eyebrow">04 / Engineering limits</p>
          <h2>What has to be validated.</h2>
          <ul>
            {service.limitations.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <section>
          <p className="eyebrow">05 / Technical guidance</p>
          <h2>Read the related engineering notes.</h2>
          <ul className="source-list">
            {service.relatedInsights.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label} →</Link>
              </li>
            ))}
          </ul>
        </section>
        {service.questions && (
          <section>
            <h2>Before we start</h2>
            {service.questions.map(({ question, answer }) => (
              <div key={question}>
                <h3>{question}</h3>
                <p>{answer}</p>
              </div>
            ))}
          </section>
        )}
      </div>
      <aside className="case-cta">
        <h2>Have a similar workflow?</h2>
        <p className="text-ink-soft my-4">
          Send the input type, current process, target output, and any examples
          you can share. I will suggest a practical first milestone.
        </p>
        <Link
          className="button"
          href={inquiry}
          data-analytics-action="project_inquiry"
        >
          Get in touch →
        </Link>
      </aside>
    </main>
  );
}
