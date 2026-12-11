export const projectTopics = {
  basketball: "Basketball video analytics",
  vision: "Computer vision and edge AI",
  documents: "Document processing and OCR",
  inspection: "Industrial inspection and safety",
  software: "AI applications and backend systems",
  hiring: "Engineering role",
} as const;

export type ProjectTopic = keyof typeof projectTopics;

export function isProjectTopic(value: unknown): value is ProjectTopic {
  return typeof value === "string" && Object.hasOwn(projectTopics, value);
}

export function contactHref(topic?: ProjectTopic) {
  return topic ? `/contact?topic=${topic}#inquiry` : "/contact#inquiry";
}

export function topicForPath(path: string): ProjectTopic | undefined {
  if (path.includes("basketball")) return "basketball";
  if (path.includes("boardlens") || path.includes("safesight"))
    return "inspection";
  if (path.includes("document") || path.includes("snaptex")) return "documents";
  if (path.includes("computer-vision") || path.includes("edge-perception"))
    return "vision";
  if (path.startsWith("/services/") || path.startsWith("/projects/"))
    return "software";
}

export const campaignSources = [
  "threads",
  "linkedin",
  "referral",
  "email",
] as const;
export const campaignMediums = [
  "organic_social",
  "outreach",
  "referral",
  "email",
] as const;
export const campaignNames = [
  "basketball_ai",
  "video_ai",
  "document_ai",
  "industrial_vision",
  "edge_ai",
] as const;
const knownLandings = [
  "/",
  "/services",
  "/projects",
  "/about",
  "/contact",
  "/services/basketball-video-analytics",
  "/services/computer-vision-engineer",
  "/services/document-ai-engineer",
  "/client-work/basketball-clip-finder",
  "/client-work/document-ocr-preprocessing-pipeline",
  "/projects/boardlens-pcb-aoi",
  "/projects/safesight-ppe-monitoring",
  "/projects/autonomous-driving-edge-perception",
  "/insights/basketball-highlight-detection",
  "/privacy",
  "/insights",
  "/services/rag-ai-engineer",
  "/services/ai-agent-developer",
  "/services/text-to-sql-fastapi",
  "/services/local-document-deidentification",
  "/projects/local-document-deid",
  "/projects/rabt-codebase-graphrag",
  "/projects/mcp-data-analyst",
  "/projects/qr-payment-verification",
  "/projects/context-window-compressor",
  "/projects/snaptex",
  "/projects/automated-color-grading",
  "/projects/distributed-data-systems",
  "/projects/crisis-intelligence",
  "/projects/eventora-planner",
  "/insights/scanned-document-preprocessing-pipeline",
  "/insights/safe-text-to-sql-ai-system",
  "/insights/codebase-context-graph-for-llm-agents",
  "/insights/payment-receipt-verification-workflow",
  "/insights/ai-assisted-flutter-firebase-app",
];

type Campaign = {
  source: string;
  medium: string;
  campaign: string;
  landing: string;
};

function allowed(value: unknown, values: readonly string[]) {
  return typeof value === "string" && values.includes(value) ? value : "";
}

export function normalizeCampaign(input: unknown): Campaign | undefined {
  if (!input || typeof input !== "object") return;
  const value = input as Record<string, unknown>;
  const source = allowed(value.source, campaignSources);
  const medium = allowed(value.medium, campaignMediums);
  const campaign = allowed(value.campaign, campaignNames);
  if (source && medium && campaign) {
    return {
      source,
      medium,
      campaign,
      landing: allowed(value.landing, knownLandings) || "/other",
    };
  }
}

const campaignKey = "portfolio-campaign-v1";
let memoryCampaign: Campaign | undefined;

export function getCampaign() {
  if (typeof window === "undefined") return;
  const query = new URLSearchParams(window.location.search);
  const current = normalizeCampaign({
    source: query.get("utm_source"),
    medium: query.get("utm_medium"),
    campaign: query.get("utm_campaign"),
    landing: window.location.pathname,
  });
  try {
    const stored = window.sessionStorage.getItem(campaignKey);
    if (stored)
      return normalizeCampaign(JSON.parse(stored)) ?? memoryCampaign ?? current;
    if (memoryCampaign ?? current)
      window.sessionStorage.setItem(
        campaignKey,
        JSON.stringify(memoryCampaign ?? current),
      );
  } catch {
    // Tracking remains optional if the browser blocks storage.
  }
  memoryCampaign ??= current;
  return memoryCampaign;
}

export function analyticsPath(path: string) {
  if (knownLandings.includes(path)) return path;
  const section = path.split("/")[1];
  if (["projects", "client-work", "services", "insights"].includes(section)) {
    return `/${section}/other`;
  }
  return "/other";
}

export function validateInquiry(raw: unknown) {
  if (!raw || typeof raw !== "object") return;
  const input = raw as Record<string, unknown>;
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const email = typeof input.email === "string" ? input.email.trim() : "";
  const message = typeof input.message === "string" ? input.message.trim() : "";
  if (
    !name ||
    name.length > 150 ||
    /[\r\n]/.test(name) ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !message ||
    message.length > 10000
  )
    return;
  const topic = isProjectTopic(input.topic)
    ? projectTopics[input.topic]
    : undefined;
  const campaign = normalizeCampaign(input.campaign);
  return { name, email, message, topic, campaign };
}

export function providerFields(
  inquiry: NonNullable<ReturnType<typeof validateInquiry>>,
  key: string,
) {
  const fields = new FormData();
  fields.set("access_key", key);
  fields.set("subject", "Portfolio inquiry — muhammadtaha.app");
  fields.set("name", inquiry.name);
  fields.set("email", inquiry.email);
  fields.set("message", inquiry.message);
  if (inquiry.topic) fields.set("project_category", inquiry.topic);
  if (inquiry.campaign) {
    fields.set("campaign_source", inquiry.campaign.source);
    fields.set("campaign_medium", inquiry.campaign.medium);
    fields.set("campaign_name", inquiry.campaign.campaign);
    fields.set("campaign_landing", inquiry.campaign.landing);
  }
  return fields;
}
