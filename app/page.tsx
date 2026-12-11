import ClientProof from "@/components/ClientProof";
import Hero from "@/components/Hero";
import SignatureStats from "@/components/SignatureStats";
import ProjectsList from "@/components/ProjectsList";
import ServicesPreview from "@/components/ServicesPreview";
import InsightsPreview from "@/components/InsightsPreview";
import Experience from "@/components/Experience";
import StackChips from "@/components/StackChips";
import Testimonials from "@/components/Testimonials";
import FAQ from "@/components/FAQ";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/data/site";
export const metadata = pageMetadata(
  `${site.name} | Computer Vision & Video Intelligence Engineer`,
  "Muhammad Taha builds video analytics, object detection, tracking, event detection, industrial inspection, and edge AI systems using Python and OpenCV.",
  "/",
);
export default function Home() {
  return (
    <main id="main-content" className="page-wrap">
      <Hero />
      <SignatureStats />
      <ClientProof />
      <ServicesPreview />
      <ProjectsList />
      <InsightsPreview />
      <StackChips />
      <Experience />
      <Testimonials />
      <FAQ />
      <aside className="case-cta">
        <h2>Have footage or documents you need to process?</h2>
        <p className="text-ink-soft my-4">
          Tell me what your team reviews today and what a useful output would
          look like.
        </p>
        <a
          href="/contact#inquiry"
          className="button solid"
          data-analytics-action="project_inquiry"
        >
          Discuss your project
        </a>
      </aside>
    </main>
  );
}
