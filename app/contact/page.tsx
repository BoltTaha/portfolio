import ContactForm from "@/components/ContactForm";
import { getBookingUrl } from "@/lib/booking";
import JsonLd from "@/components/JsonLd";
import { site } from "@/data/site";
import { pageMetadata } from "@/lib/metadata";
export const metadata = pageMetadata(
  "Contact",
  "Discuss a computer vision, sports video, industrial inspection, or document processing project with Muhammad Taha. Send a project inquiry or email directly.",
  "/contact",
);
export default function ContactPage() {
  const booking = getBookingUrl(process.env.PORTFOLIO_BOOKING_URL);
  return (
    <main id="main-content" className="page-wrap">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          url: `${site.url}/contact`,
          name: `Contact ${site.name}`,
          description:
            "Contact Muhammad Taha about AI engineering roles, contract work, or a production AI system.",
          mainEntity: { "@id": `${site.url}/#person` },
          isPartOf: { "@id": `${site.url}/#website` },
        }}
      />
      <header className="page-intro">
        <p className="eyebrow">Contact</p>
        <h1>
          What are you
          <br />
          <em>working on?</em>
        </h1>
        <p>
          Tell me about the role, the workflow, or the problem you want to
          solve. I am open to remote AI engineering roles and contract projects
          with international teams. A little context helps us start a useful
          conversation.
        </p>
      </header>
      <div className="contact-grid">
        <section
          aria-label="Send a message"
          className="contact-panel"
          id="inquiry"
        >
          <h2 className="font-serif text-2xl mb-3">Tell me what you need</h2>
          <p className="mb-5 text-ink-soft">
            I’ll review the workflow and suggest what a first milestone could
            prove.
          </p>
          <noscript>
            <p className="mb-5">
              Send your project inquiry by{" "}
              <a className="text-link" href={`mailto:${site.email}`}>
                email
              </a>
              .
            </p>
          </noscript>
          <ContactForm analyticsLocation="contact_page" />
        </section>
        <aside>
          <h2 className="font-serif text-2xl mb-4">
            Prefer a direct conversation?
          </h2>
          <div className="flex flex-col gap-4 items-start">
            <a className="text-link break-all" href={`mailto:${site.email}`}>
              {site.email}
            </a>
            {booking && (
              <a
                className="button"
                href={booking}
                data-analytics-event="click_booking"
                data-analytics-action="booking"
              >
                Book a discovery call
              </a>
            )}
            <a className="text-link" href={site.github} rel="me">
              GitHub ↗
            </a>
            <a className="text-link" href={site.linkedin} rel="me">
              LinkedIn ↗
            </a>
            <a className="text-link" href={site.upwork} rel="me">
              Upwork ↗
            </a>
            <a className="text-link" href="/resume.pdf">
              Resume ↗
            </a>
          </div>
        </aside>
      </div>
    </main>
  );
}
