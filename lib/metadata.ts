import type { Metadata } from "next";
import { professionalProfiles, site } from "@/data/site";

export function pageMetadata(
  title: string,
  description: string,
  path: string,
  options?: {
    type?: "website" | "article";
    image?: { url: string; width: number; height: number; alt: string };
  },
): Metadata {
  const fullTitle = path === "/" ? title : `${title} | ${site.name}`;
  const url = path === "/" ? `${site.url}/` : `${site.url}${path}`;
  const image = options?.image ?? {
    url: "/opengraph-image",
    width: 1200,
    height: 630,
    alt: `${site.name} — ${site.role}`,
  };
  return {
    title: fullTitle,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: `${site.name} Portfolio`,
      type: options?.type ?? "website",
      locale: "en_US",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image],
    },
  };
}
export const personSchema = {
  "@type": "Person",
  "@id": `${site.url}/#person`,
  name: site.name,
  alternateName: site.handle,
  url: site.url,
  jobTitle: site.role,
  description: site.description,
  image: `${site.url}${site.image}`,
  email: site.email,
  homeLocation: {
    "@type": "Country",
    name: "Pakistan",
  },
  sameAs: professionalProfiles.map(({ url }) => url),
  knowsAbout: [
    "Computer vision",
    "Video intelligence",
    "Video analytics",
    "Object detection and tracking",
    "Sports video analysis",
    "Edge AI deployment",
    "Industrial visual inspection",
    "AI engineering",
    "OCR and document preprocessing",
    "Document de-identification workflows",
    "Local document privacy tooling",
    "Large language model applications",
    "Retrieval augmented generation",
    "Graph-RAG",
    "Model Context Protocol integrations",
    "Backend development",
    "Data pipelines",
    "Workflow automation",
  ],
};
