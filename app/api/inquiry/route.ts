import { providerFields, validateInquiry } from "@/lib/inquiry";
import { site } from "@/data/site";

const maxBytes = 48_000;
const windowMs = 60_000;
const maxForwardsPerWindow = 12;
let windowStart = 0;
let forwardCount = 0;

function inquiryResponse(
  body: { success: boolean; configured?: boolean },
  status = 200,
  headers: Record<string, string> = {},
) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });
}

// Cap work per running process. A deployment-wide edge rule is still needed.
function reserveForward(now: number) {
  if (now - windowStart >= windowMs) {
    windowStart = now;
    forwardCount = 0;
  }
  if (forwardCount >= maxForwardsPerWindow) return false;
  forwardCount++;
  return true;
}

async function readInquiry(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return;
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let json = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        return;
      }
      json += decoder.decode(value, { stream: true });
    }
    return JSON.parse(json + decoder.decode()) as unknown;
  } catch {
    return undefined;
  } finally {
    reader.releaseLock();
  }
}

function isAllowedOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const allowed = [site.url, process.env.INQUIRY_ALLOWED_ORIGIN];
  for (const host of [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL]) {
    if (host) allowed.push(`https://${host}`);
  }
  if (allowed.includes(origin)) return true;

  if (process.env.VERCEL === "1") return false;
  try {
    const url = new URL(origin);
    return (
      url.origin === origin &&
      url.protocol === "http:" &&
      ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) &&
      url.host === request.headers.get("host")
    );
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (
    !isAllowedOrigin(request) ||
    !/^application\/json(?:\s*;|$)/i.test(
      request.headers.get("content-type") ?? "",
    )
  ) {
    return inquiryResponse({ success: false }, 403);
  }

  const key = process.env.WEB3FORMS_ACCESS_KEY;
  if (!key) {
    return inquiryResponse({ success: false, configured: false }, 503);
  }

  try {
    const raw = await readInquiry(request);
    const inquiry = validateInquiry(raw);
    if (
      !inquiry ||
      !raw ||
      typeof raw !== "object" ||
      ("botcheck" in raw && raw.botcheck)
    ) {
      return inquiryResponse({ success: false }, 400);
    }

    if (!reserveForward(Date.now())) {
      return inquiryResponse({ success: false }, 429, { "Retry-After": "60" });
    }

    const response = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      body: providerFields(inquiry, key),
      redirect: "error",
      signal: AbortSignal.timeout(12_000),
    });
    if (response.status === 429) {
      return inquiryResponse({ success: false }, 429);
    }
    const result = await response.json();
    if (response.ok && result.success === true) {
      return inquiryResponse({ success: true });
    }
  } catch {
    // Avoid disclosing service responses or logging inquiry contents.
  }
  return inquiryResponse({ success: false }, 502);
}
