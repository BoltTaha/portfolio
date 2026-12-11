import { track } from "@vercel/analytics";
import { analyticsPath, getCampaign } from "@/lib/inquiry";
import { site } from "@/data/site";

export type AnalyticsEvent =
  | "click_github"
  | "click_resume"
  | "click_contact"
  | "submit_contact"
  | "start_contact"
  | "play_demo"
  | "click_case_study"
  | "click_booking"
  | "click_linkedin"
  | "click_upwork"
  | "click_threads";

export type AnalyticsLocation =
  | "nav"
  | "footer"
  | "dialog"
  | "main"
  | "contact_page"
  | "contact_modal"
  | "unknown";

export function trackEvent(
  name: AnalyticsEvent,
  location: AnalyticsLocation,
  action?: string,
  destination?: string,
) {
  if (typeof window === "undefined") return;

  const campaign = getCampaign();
  try {
    track(name, {
      page: analyticsPath(window.location.pathname),
      location,
      ...(campaign ?? {}),
      ...(action ? { action } : {}),
      ...(destination ? { destination: analyticsPath(destination) } : {}),
    });
  } catch {
    // Analytics failure must never affect navigation, playback or inquiry status.
  }
}

export function eventForHref(href: string): AnalyticsEvent | null {
  if (
    href.startsWith("mailto:") ||
    href.startsWith("/cdn-cgi/l/email-protection")
  )
    return "click_contact";

  let url: URL;
  try {
    url = new URL(href, site.url);
  } catch {
    return null;
  }

  const hostname = url.hostname.toLowerCase().replace(/^www\./, "");
  const pathname = url.pathname.replace(/\/$/, "") || "/";

  if (hostname === "github.com") return "click_github";
  if (hostname === "linkedin.com") return "click_linkedin";
  if (hostname === "upwork.com") return "click_upwork";
  if (hostname === "threads.com") return "click_threads";
  if (url.origin === site.url && pathname === "/resume.pdf")
    return "click_resume";
  if (url.origin === site.url && pathname === "/contact")
    return "click_contact";

  if (
    url.origin === site.url &&
    (/^\/client-work\/[^/]+$/.test(pathname) ||
      /^\/projects\/[^/]+$/.test(pathname))
  )
    return "click_case_study";
  return null;
}
