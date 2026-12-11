import type { MetadataRoute } from "next";
import { clientCaseStudies } from "@/data/client-work";
import { projects } from "@/data/projects";
import { services } from "@/data/services";
import { insights } from "@/data/insights";
import { site } from "@/data/site";
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    "/",
    "/about",
    "/contact",
    "/privacy",
    "/projects",
    "/services",
    "/insights",
  ];
  return [
    ...pages.map((path) => ({
      url: `${site.url}${path}`,
      ...(path === "/about" ? { lastModified: site.updated } : {}),
    })),
    ...services.map((service) => ({
      url: `${site.url}/services/${service.slug}`,
    })),
    ...clientCaseStudies.map((study) => ({
      url: `${site.url}/client-work/${study.slug}`,
      lastModified: study.updated,
    })),
    ...projects.map((project) => ({
      url: `${site.url}/projects/${project.slug}`,
      lastModified: project.updated,
    })),
    ...insights.map((insight) => ({
      url: `${site.url}/insights/${insight.slug}`,
      lastModified: insight.updated,
    })),
  ];
}
