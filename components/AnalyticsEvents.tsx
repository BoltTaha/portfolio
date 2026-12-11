"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { Analytics } from "@vercel/analytics/next";
import { analyticsPath, getCampaign } from "@/lib/inquiry";
import {
  eventForHref,
  trackEvent,
  type AnalyticsEvent,
  type AnalyticsLocation,
} from "@/lib/analytics";

const validEvents = new Set<AnalyticsEvent>([
  "click_github",
  "click_resume",
  "click_contact",
  "click_booking",
  "click_linkedin",
  "click_upwork",
  "click_threads",
]);

function eventLocation(element: HTMLElement): AnalyticsLocation {
  const explicit = element.dataset.analyticsLocation;
  if (
    explicit === "nav" ||
    explicit === "footer" ||
    explicit === "dialog" ||
    explicit === "main" ||
    explicit === "contact_page" ||
    explicit === "contact_modal"
  )
    return explicit;

  if (element.closest("dialog")) return "dialog";
  if (element.closest("footer")) return "footer";
  if (element.closest("nav")) return "nav";
  if (element.closest("main")) return "main";
  return "unknown";
}

const actions = [
  "project_inquiry",
  "modal_open",
  "direct_email",
  "booking",
  "basketball_demo",
  "safety_demo",
  "road_demo",
];

export default function AnalyticsEvents({ hosted }: { hosted?: boolean }) {
  const path = usePathname();
  useEffect(() => {
    getCampaign();
  }, [path]);
  useEffect(() => {
    const played = new WeakSet<HTMLVideoElement>();
    function handlePlay(event: Event) {
      const video = event.target;
      if (!(video instanceof HTMLVideoElement) || played.has(video)) return;
      const action = video.dataset.analyticsDemo;
      if (!action || !actions.includes(action)) return;
      played.add(video);
      trackEvent("play_demo", "main", action);
    }
    function handleClick(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;

      const element = event.target.closest<HTMLElement>(
        "a[href], [data-analytics-event]",
      );
      if (!element) return;

      const explicit = element.dataset.analyticsEvent;
      const analyticsEvent =
        explicit && validEvents.has(explicit as AnalyticsEvent)
          ? (explicit as AnalyticsEvent)
          : element instanceof HTMLAnchorElement
            ? eventForHref(element.getAttribute("href") ?? element.href)
            : null;

      if (!analyticsEvent) return;
      const action = element.dataset.analyticsAction;
      const target =
        element instanceof HTMLAnchorElement
          ? element.getAttribute("href")
          : null;
      const channel =
        target?.startsWith("mailto:") ||
        target?.startsWith("/cdn-cgi/l/email-protection")
          ? "direct_email"
          : undefined;
      trackEvent(
        analyticsEvent,
        eventLocation(element),
        action && actions.includes(action) ? action : channel,
        analyticsEvent === "click_case_study" &&
          element instanceof HTMLAnchorElement
          ? element.pathname
          : undefined,
      );
    }

    document.addEventListener("click", handleClick);
    document.addEventListener("play", handlePlay, true);
    return () => {
      document.removeEventListener("click", handleClick);
      document.removeEventListener("play", handlePlay, true);
    };
  }, []);

  return hosted ? (
    <Analytics
      beforeSend={(event) => {
        const url = new URL(event.url, window.location.origin);
        url.search = "";
        url.hash = "";
        url.pathname = analyticsPath(url.pathname);
        return { ...event, url: url.href };
      }}
    />
  ) : null;
}
