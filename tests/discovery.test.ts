import { describe, expect, it } from "vitest";
import { projects, getProject, sourceUrl } from "@/data/projects";
import { evidence } from "@/data/sources";
import { site } from "@/data/site";
import { services, getService } from "@/data/services";
import { insights, getInsight } from "@/data/insights";
import { pageMetadata, personSchema } from "@/lib/metadata";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";
import { GET } from "@/app/llms.txt/route";
import { clientCaseStudies } from "@/data/client-work";
import { clientWorkDiscovery, projectDiscovery } from "@/data/discovery";
import { analyticsPath } from "@/lib/inquiry";
import { faqs } from "@/data/faq";
describe("public discovery contract", () => {
  it("gives every case study a unique canonical and sitemap entry", () => {
    expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length);
    expect(new Set(services.map((s) => s.slug)).size).toBe(services.length);
    expect(new Set(insights.map((i) => i.slug)).size).toBe(insights.length);
    const urls = sitemap().map((entry) => entry.url);
    expect(new Set(urls).size).toBe(urls.length);
    for (const url of urls) {
      const path = new URL(url).pathname;
      expect(analyticsPath(path)).toBe(path);
    }
    expect(urls.every((url) => url.startsWith(`${site.url}/`))).toBe(true);
    for (const project of projects) {
      const path = `/projects/${project.slug}`;
      expect(urls).toContain(site.url + path);
      expect(
        pageMetadata(project.title, project.summary, path).alternates
          ?.canonical,
      ).toBe(path);
      if (project.repo) {
        expect(sourceUrl(project.repo)).toContain(
          `/blob/${evidence[project.repo]}/README.md`,
        );
      } else {
        expect(project.sourceNote).toBeTruthy();
      }
    }
    for (const service of services) {
      const path = `/services/${service.slug}`;
      expect(urls).toContain(site.url + path);
      expect(
        pageMetadata(service.title, service.metaDescription, path).alternates
          ?.canonical,
      ).toBe(path);
    }
    for (const insight of insights) {
      const path = `/insights/${insight.slug}`;
      expect(urls).toContain(site.url + path);
      expect(
        pageMetadata(insight.title, insight.description, path).alternates
          ?.canonical,
      ).toBe(path);
    }
    for (const study of clientCaseStudies) {
      const path = `/client-work/${study.slug}`;
      expect(urls).toContain(site.url + path);
      expect(
        pageMetadata(study.title, study.summary, path).alternates?.canonical,
      ).toBe(path);
    }
    expect(getProject("does-not-exist")).toBeUndefined();
    expect(getService("does-not-exist")).toBeUndefined();
    expect(getInsight("does-not-exist")).toBeUndefined();
  });

  it("keeps priority search titles concise, distinct, and page-specific", () => {
    const priorityProjects = [
      "boardlens-pcb-aoi",
      "autonomous-driving-edge-perception",
      "rabt-codebase-graphrag",
      "qr-payment-verification",
    ].map((slug) => getProject(slug)!);

    for (const project of priorityProjects) {
      expect(project.metaTitle).toBeTruthy();
      expect(project.metaDescription).toBeTruthy();
      expect(`${project.metaTitle} | ${site.name}`.length).toBeLessThanOrEqual(
        70,
      );
    }

    expect(
      new Set(priorityProjects.map((project) => project.metaTitle)).size,
    ).toBe(priorityProjects.length);

    const basketballInsight = getInsight("basketball-highlight-detection")!;
    const basketballClientWork = clientCaseStudies.find(
      (study) => study.slug === "basketball-clip-finder",
    )!;
    expect(
      `${basketballInsight.metaTitle} | ${site.name}`.length,
    ).toBeLessThanOrEqual(70);
    expect(
      `${basketballClientWork.metaTitle} | ${site.name}`.length,
    ).toBeLessThanOrEqual(70);
  });
  it("keeps the optional discovery text aligned with the public cases", async () => {
    const text = await GET().text();
    projects.forEach((project) =>
      expect(text).toContain(`${site.url}/projects/${project.slug}`),
    );
    services.forEach((service) =>
      expect(text).toContain(`${site.url}/services/${service.slug}`),
    );
    insights.forEach((insight) =>
      expect(text).toContain(`${site.url}/insights/${insight.slug}`),
    );
    expect(text).toContain(`[Threads](${site.threads})`);
    expect(personSchema.sameAs).toContain(site.threads);
    expect(robots().sitemap).toBe(`${site.url}/sitemap.xml`);
  });
  it("uses the new portrait and does not label a current student as an alumnus", () => {
    expect(personSchema.image).toBe(`${site.url}/profile.jpeg`);
    expect(personSchema).not.toHaveProperty("alumniOf");
  });

  it("publishes a timezone-aware ISO datetime for structured data", () => {
    expect(site.updated).toMatch(
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/,
    );
    expect(Number.isNaN(Date.parse(site.updated))).toBe(false);
  });

  it("keeps topic-cluster links connected to real public routes", () => {
    const publicPaths = new Set(
      sitemap().map(
        (entry) => new URL(entry.url).pathname.replace(/\/$/, "") || "/",
      ),
    );
    const assertPublicPath = (href: string) => {
      if (href.startsWith("http") || href.startsWith("/resume.pdf")) return;
      const path = href.split("#")[0] || "/";
      expect(publicPaths.has(path), `Missing public route for ${href}`).toBe(
        true,
      );
    };

    projects.forEach((project) => {
      expect(projectDiscovery[project.slug]?.length).toBeGreaterThan(0);
      projectDiscovery[project.slug].forEach((item) =>
        assertPublicPath(item.href),
      );
    });
    clientCaseStudies.forEach((study) => {
      expect(clientWorkDiscovery[study.slug]?.length).toBeGreaterThan(0);
      clientWorkDiscovery[study.slug].forEach((item) =>
        assertPublicPath(item.href),
      );
    });
    services.forEach((service) => {
      expect(service.limitations.length).toBeGreaterThan(0);
      expect(service.relatedInsights.length).toBeGreaterThan(0);
      service.proof.forEach((item) => assertPublicPath(item.href));
      service.relatedInsights.forEach((item) => assertPublicPath(item.href));
    });
    insights.forEach((insight) =>
      insight.related.forEach((item) => assertPublicPath(item.href)),
    );
    faqs.forEach((faq) => assertPublicPath(faq.href));
  });
});
