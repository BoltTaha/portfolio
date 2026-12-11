import { contactHref } from "@/lib/inquiry";
import { socialImage } from "@/data/social";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import ClientWorkVisual from "@/components/ClientWorkVisual";
import RelatedDiscovery from "@/components/RelatedDiscovery";
import { clientCaseStudies, getClientCaseStudy } from "@/data/client-work";
import { clientWorkDiscovery } from "@/data/discovery";
import { site } from "@/data/site";
import { pageMetadata } from "@/lib/metadata";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return clientCaseStudies.map((study) => ({ slug: study.slug }));
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const study = getClientCaseStudy(slug);
  if (!study) return {};
  return pageMetadata(
    study.metaTitle ?? `${study.title} client case study`,
    study.metaDescription ?? study.summary,
    `/client-work/${study.slug}`,
    { image: socialImage(study.slug), type: "article" },
  );
}

export const dynamicParams = false;

export default async function ClientWorkPage({ params }: PageProps) {
  const { slug } = await params;
  const study = getClientCaseStudy(slug);
  if (!study) notFound();
  const basketball = study.slug === "basketball-clip-finder";
  const inquiry = contactHref(basketball ? "basketball" : "documents");
  const preview = socialImage(study.slug);

  return (
    <main id="main-content" className="page-wrap">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: `${study.title} client case study`,
          description: study.directAnswer,
          author: { "@id": `${site.url}/#person` },
          publisher: { "@id": `${site.url}/#person` },
          about: study.stack,
          mainEntityOfPage: `${site.url}/client-work/${study.slug}`,
          dateModified: study.updated,
          image: `${site.url}${preview?.url ?? "/opengraph-image"}`,
          isPartOf: { "@id": `${site.url}/#website` },
        }}
      />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", path: "/" },
          { name: "Projects", path: "/projects" },
          {
            name: study.title,
            path: `/client-work/${study.slug}`,
          },
        ]}
      />
      <header className="page-intro">
        <Link
          className="text-link mb-8 inline-block"
          href="/projects#client-work"
        >
          ← All client work
        </Link>
        <p className="eyebrow">{study.category}</p>
        <h1>
          {study.title}
          <br />
          <em>{study.clientContext}</em>
        </h1>
        <p>{study.directAnswer}</p>
        <div className="flex flex-wrap gap-3 mt-6">
          <Link
            className="button solid"
            href={inquiry}
            data-analytics-action="project_inquiry"
          >
            Discuss a similar project
          </Link>
          {basketball && (
            <Link className="button" href="#demo">
              See the demo
            </Link>
          )}
        </div>
      </header>

      <dl className="case-facts">
        <div>
          <dt>Engagement</dt>
          <dd>{study.dateRange}</dd>
        </div>
        <div>
          <dt>Evidence</dt>
          <dd>{study.commercialEvidence}</dd>
        </div>
        <div>
          <dt>Stack</dt>
          <dd>{study.stack.join(" · ")}</dd>
        </div>
      </dl>

      <section className="case-summary" aria-labelledby="delivery-workflow">
        <h2 id="delivery-workflow">From input to delivery</h2>
        <ol className="workflow-steps">
          {study.workflow.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <p>{study.outcomes[0]}</p>
        {basketball && (
          <a className="text-link inline-block mt-3" href="#demo">
            Watch the diagnostic clip{" "}
            <span className="link-arrow" aria-hidden="true">
              →
            </span>
          </a>
        )}
      </section>
      <ClientWorkVisual slug={study.slug} />

      <article className="case-body">
        <section>
          <h2>Problem</h2>
          <p>{study.problem}</p>
        </section>

        <section>
          <h2>Production constraints</h2>
          <ul>
            {study.constraints.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section>
          <h2>What I built</h2>
          <ul>
            {study.implementation.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Outcome</h2>
          <ul>
            {study.outcomes.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Proof points</h2>
          <ul>
            {study.proofPoints.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Limitations</h2>
          <ul>
            {study.limitations.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Practical questions</h2>
          {study.questions.map(({ question, answer }) => (
            <div key={question}>
              <h3>{question}</h3>
              <p>{answer}</p>
            </div>
          ))}
        </section>

        <RelatedDiscovery links={clientWorkDiscovery[study.slug] ?? []} />
      </article>

      <div className="case-cta">
        <h2>Need a similar AI system?</h2>
        <p className="text-ink-soft mt-3 max-w-[620px]">
          Share an input example you have permission to disclose, the result you
          need, and who will review it.
        </p>
        <div className="flex flex-wrap gap-3 mt-5">
          <Link
            className="button solid"
            href={inquiry}
            data-analytics-action="project_inquiry"
          >
            Contact Muhammad Taha
          </Link>
          <Link
            className="button"
            href={
              basketball
                ? "/services/basketball-video-analytics"
                : "/services/document-ai-engineer"
            }
          >
            Explore the service
          </Link>
        </div>
      </div>
    </main>
  );
}
