// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/inquiry/route";
import { normalizeCampaign } from "@/lib/inquiry";

const origin = "https://muhammadtaha.app";
const sample = {
  name: "Test Visitor",
  email: "visitor@example.com",
  message: "Sample inquiry",
  topic: "basketball",
};
function request(body: unknown, sender = origin) {
  return new Request(origin + "/api/inquiry", {
    method: "POST",
    headers: { "content-type": "application/json", origin: sender },
    body: JSON.stringify(body),
  });
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("inquiry relay", () => {
  it("rejects cross-origin, honeypot and oversized input before provider calls", async () => {
    vi.stubEnv("WEB3FORMS_ACCESS_KEY", "test-key");
    const provider = vi.fn();
    vi.stubGlobal("fetch", provider);
    expect((await POST(request(sample, "https://other.example"))).status).toBe(
      403,
    );
    expect((await POST(request({ ...sample, botcheck: true }))).status).toBe(
      400,
    );
    expect(
      (await POST(request({ ...sample, message: "x".repeat(48001) }))).status,
    ).toBe(400);
    expect((await POST(request({ ...sample, message: "  " }))).status).toBe(
      400,
    );
    expect(provider).not.toHaveBeenCalled();
  });

  it("accepts the public origin even when a proxy changes the internal request URL", async () => {
    vi.stubEnv("WEB3FORMS_ACCESS_KEY", "test-key");
    const provider = vi
      .fn()
      .mockResolvedValue(Response.json({ success: true }));
    vi.stubGlobal("fetch", provider);
    const proxied = new Request(
      "http://localhost:3000/api/inquiry",
      request(sample),
    );
    expect((await POST(proxied)).status).toBe(200);
    expect(provider).toHaveBeenCalledOnce();
  });

  it("forwards only approved fields, and never echoes provider details", async () => {
    vi.stubEnv("WEB3FORMS_ACCESS_KEY", "test-key");
    const provider = vi
      .fn()
      .mockResolvedValue(Response.json({ success: true, data: sample }));
    vi.stubGlobal("fetch", provider);
    const reply = await POST(
      request({
        ...sample,
        subject: "spoofed",
        redirect: "https://other.example",
        campaign: {
          source: "threads",
          medium: "outreach",
          campaign: "basketball_ai",
          landing: "/services/basketball-video-analytics",
        },
      }),
    );
    expect(await reply.json()).toEqual({ success: true });
    expect(reply.headers.get("cache-control")).toBe("no-store");
    const form = provider.mock.calls[0][1].body as FormData;
    expect(form.get("subject")).toBe("Portfolio inquiry — muhammadtaha.app");
    expect(form.get("redirect")).toBeNull();
    expect(form.get("project_category")).toBe("Basketball video analytics");
    expect(form.get("campaign_source")).toBe("threads");
  });

  it("reports provider rate limits without exposing response content", async () => {
    vi.stubEnv("WEB3FORMS_ACCESS_KEY", "test-key");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("private", { status: 429 })),
    );
    const reply = await POST(request(sample));
    expect(reply.status).toBe(429);
    expect(await reply.json()).toEqual({ success: false });
  });

  it("rejects arbitrary user text as attribution data", () => {
    expect(
      normalizeCampaign({
        source: "threads",
        medium: "outreach",
        campaign: "visitor@example.com",
      }),
    ).toBeUndefined();
    expect(
      normalizeCampaign({
        source: "threads",
        medium: "outreach",
        campaign: "basketball_ai",
        landing: "/private/person@example.com",
      })?.landing,
    ).toBe("/other");
  });
});
