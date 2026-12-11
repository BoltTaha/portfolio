import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { insights } from "@/data/insights";
import { site } from "@/data/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "AI engineering insights",
  "Technical articles by Muhammad Taha on computer vision, code intelligence, document AI, RAG, AI agents, payment review, mobile AI, and safer text-to-SQL systems.",
  "/insights",
);

export default function InsightsPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Muhammad Taha AI engineering insights",
    url: `${site.url}/insights`,
    description:
      "Practical technical writing on computer vision, code intelligence, document AI, RAG, mobile AI, risk workflows, and data systems.",
    author: { "@id": `${site.url}/#person` },
    hasPart: insights.map((insight) => ({
      "@type": "BlogPosting",
      headline: insight.title,
      url: `${site.url}/insights/${insight.slug}`,
      datePublished: insight.published,
      dateModified: insight.updated,
    })),
  };

  return (
    <main id="main-content" className="page-wrap">
      <JsonLd data={schema} />
      <header className="page-intro">
        <p className="eyebrow">Insights / practical AI engineering</p>
        <h1>
          Technical decisions,
          <br />
          <em>explained with evidence.</em>
        </h1>
        <p>
          Detailed articles on building computer vision, code-intelligence,
          document-processing, mobile, and AI data systems around real
          constraints, review workflows, and production failure modes.
        </p>
      </header>
      <section className="project-grid" aria-label="AI engineering articles">
        {insights.map((insight) => (
          <article className="project-card" key={insight.slug}>
            <p className="eyebrow">{insight.category}</p>
            <h2 className="font-serif text-[27px] leading-tight">
              <Link
                className="card-title-link"
                prefetch={false}
                href={`/insights/${insight.slug}`}
              >
                {insight.title}
              </Link>
            </h2>
            <p className="text-ink-soft mt-4 mb-5">{insight.description}</p>
            <p className="mt-auto font-mono text-xs text-ink-mute">
              {insight.readingTime} · Published{" "}
              <time dateTime={insight.published}>{insight.published}</time>
            </p>
          </article>
        ))}
      </section>
    </main>
  );
}
