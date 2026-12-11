import Link from "next/link";
import { site } from "@/data/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Privacy",
  "How muhammadtaha.app processes project inquiries and measures visits.",
  "/privacy",
);

export default function PrivacyPage() {
  return (
    <main id="main-content" className="page-wrap">
      <header className="page-intro">
        <p className="eyebrow">Site information</p>
        <h1>Privacy</h1>
        <p>
          How this portfolio handles inquiries and measures what visitors use.
        </p>
      </header>
      <div className="case-body">
        <section>
          <h2>Project inquiries</h2>
          <p>
            If you submit the form, your name, email, message, optional project
            category and any recognized campaign labels are sent to Web3Forms
            for email delivery. I use that email to respond and discuss your
            request. Please leave private footage, credentials and client
            records out of the first message.
          </p>
          <p>
            For questions about an inquiry or its deletion,{" "}
            <a className="text-link" href={`mailto:${site.email}`}>
              email Muhammad Taha
            </a>
            .
          </p>
        </section>
        <section>
          <h2>Site analytics</h2>
          <p>
            This site uses Vercel Web Analytics. Events record interactions such
            as opening a demo or sending an inquiry. Event details include the
            page and a limited set of public campaign labels. Form text and
            contact details are excluded from analytics. The browser can keep
            the first recognized campaign for the duration of its tab session.
          </p>
          <p>
            <Link className="text-link" href="/contact">
              Back to contact
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
