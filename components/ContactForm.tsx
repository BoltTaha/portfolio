"use client";
import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import { site } from "@/data/site";
import { trackEvent, type AnalyticsLocation } from "@/lib/analytics";

import {
  getCampaign,
  isProjectTopic,
  projectTopics,
  providerFields,
  topicForPath,
  validateInquiry,
  type ProjectTopic,
} from "@/lib/inquiry";

type Status =
  "idle" | "submitting" | "success" | "error" | "invalid" | "rate_limited";
function subscribeToHistory(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
}

function readTopic(): ProjectTopic | "" {
  const selected = new URLSearchParams(window.location.search).get("topic");
  return isProjectTopic(selected)
    ? selected
    : (topicForPath(window.location.pathname) ?? "");
}

function noTopic(): "" {
  return "";
}

export default function ContactForm({
  analyticsLocation = "contact_page",
}: {
  analyticsLocation?: Extract<
    AnalyticsLocation,
    "contact_page" | "contact_modal"
  >;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const successMessage = useRef<HTMLParagraphElement>(null);
  const id = useId();
  const [chosenTopic, setTopic] = useState<ProjectTopic | "" | null>(null);
  const suggestedTopic = useSyncExternalStore(
    subscribeToHistory,
    readTopic,
    noTopic,
  );
  const topic = chosenTopic ?? suggestedTopic;
  const started = useRef(false);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (status === "success") successMessage.current?.focus();
  }, [status]);
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (request.current) return;
    const fields = new FormData(event.currentTarget);
    const raw = {
      name: fields.get("name"),
      email: fields.get("email"),
      message: fields.get("message"),
      botcheck: fields.has("botcheck"),
      topic,
      campaign: getCampaign(),
    };
    const inquiry = validateInquiry(raw);
    if (!inquiry || raw.botcheck) {
      setStatus("invalid");
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    const timer = setTimeout(() => controller.abort(), 15000);
    setStatus("submitting");
    try {
      let response = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(raw),
        signal: controller.signal,
      });
      if (response.status === 429) {
        setStatus("rate_limited");
        return;
      }
      let result = await response.json();
      const legacyKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY;
      // Only fall back when the relay explicitly says it is unconfigured.
      if (response.status === 503 && result.configured === false && legacyKey) {
        response = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          body: providerFields(inquiry, legacyKey),
          signal: controller.signal,
        });
        if (response.status === 429) {
          setStatus("rate_limited");
          return;
        }
        result = await response.json();
      }
      if (!response.ok || result.success !== true)
        throw new Error("Submission not accepted");
      setStatus("success");
      trackEvent("submit_contact", analyticsLocation);
    } catch {
      setStatus("error");
    } finally {
      clearTimeout(timer);
      request.current = null;
    }
  }
  return (
    <div>
      <div role="status" aria-live="polite" aria-atomic="true">
        {status === "success" && (
          <p className="success-message" ref={successMessage} tabIndex={-1}>
            Message sent. Thank you for getting in touch.
          </p>
        )}
      </div>
      {status !== "success" && (
        <form
          method="post"
          action="/api/inquiry"
          onSubmit={handleSubmit}
          aria-busy={status === "submitting"}
          className="contact-form"
          onChange={() => {
            if (!started.current) {
              started.current = true;
              trackEvent("start_contact", analyticsLocation);
            }
          }}
        >
          <label htmlFor={`${id}-name`}>Your name</label>
          <input
            id={`${id}-name`}
            name="name"
            autoComplete="name"
            required
            maxLength={150}
            placeholder="Your name"
          />
          <label htmlFor={`${id}-email`}>Your email</label>
          <input
            id={`${id}-email`}
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            placeholder="you@example.com"
          />
          <label htmlFor={`${id}-topic`}>Project category (optional)</label>
          <select
            id={`${id}-topic`}
            name="topic"
            value={topic}
            onChange={(event) =>
              setTopic(
                isProjectTopic(event.target.value) ? event.target.value : "",
              )
            }
          >
            <option value="">Choose if useful</option>
            {Object.entries(projectTopics).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <label htmlFor={`${id}-message`}>How can I help?</label>
          <textarea
            id={`${id}-message`}
            name="message"
            required
            rows={5}
            maxLength={10000}
            aria-describedby={`${id}-help`}
            placeholder={
              topic === "basketball"
                ? "What happens in the footage and what clips or events do you need?"
                : "Tell me about the workflow or role."
            }
          />
          <input
            type="checkbox"
            name="botcheck"
            tabIndex={-1}
            autoComplete="off"
            className="hidden"
            aria-hidden="true"
          />
          <p id={`${id}-help`} className="text-sm text-ink-soft mb-4">
            A short description of your input, target output and timeline helps.
            Web3Forms delivers your message by email. Share only information you
            can disclose.{" "}
            <a className="text-link" href="/privacy">
              Privacy details
            </a>
            .
          </p>
          <button
            className="button solid"
            type="submit"
            disabled={status === "submitting"}
          >
            {status === "submitting" ? "Sending…" : "Send message"}
          </button>
          {(status === "error" ||
            status === "invalid" ||
            status === "rate_limited") && (
            <p role="alert" className="mt-4 text-clay-deep">
              {status === "invalid"
                ? "Please enter a name, a valid email and a message. You can also "
                : status === "rate_limited"
                  ? "The form received too many requests. Please wait before retrying or "
                  : "Your message could not be confirmed as sent. Please try again or "}
              <a className="text-link" href={`mailto:${site.email}`}>
                email me directly
              </a>
              .
            </p>
          )}
        </form>
      )}
    </div>
  );
}
