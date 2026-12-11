import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ContactForm from "@/components/ContactForm";

const { track } = vi.hoisted(() => ({ track: vi.fn() }));

vi.mock("@vercel/analytics", () => ({ track }));
function submit() {
  fireEvent.change(screen.getByLabelText("Your name"), {
    target: { value: "Test Visitor" },
  });
  fireEvent.change(screen.getByLabelText("Your email"), {
    target: { value: "visitor@example.com" },
  });
  fireEvent.change(screen.getByLabelText("How can I help?"), {
    target: { value: "A test inquiry" },
  });
  fireEvent.submit(
    screen.getByRole("button", { name: "Send message" }).closest("form")!,
  );
}
describe("contact submissions", () => {
  beforeEach(() => {
    track.mockReset();
    vi.stubEnv("NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY", "test-public-key");
  });
  it("keeps labels unique with two forms on the page", () => {
    render(
      <>
        <ContactForm />
        <ContactForm />
      </>,
    );
    const fields = screen.getAllByLabelText("Your name");
    expect(fields[0].id).not.toBe(fields[1].id);
  });
  it("announces success only after provider acceptance", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValue({ ok: true, json: async () => ({ success: true }) });
    vi.stubGlobal("fetch", fetch);
    render(<ContactForm />);
    submit();
    expect(await screen.findByText(/Message sent/)).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Message sent");
    expect(fetch.mock.calls[0][0]).toBe("/api/inquiry");
    const body = JSON.parse(fetch.mock.calls[0][1].body);
    expect(body.email).toBe("visitor@example.com");
    expect(body.access_key).toBeUndefined();
    expect(
      track.mock.calls.filter(([event]) => event === "start_contact"),
    ).toHaveLength(1);
    expect(track).toHaveBeenCalledWith("submit_contact", {
      page: "/",
      location: "contact_page",
    });
    expect(JSON.stringify(track.mock.calls)).not.toContain(
      "visitor@example.com",
    );
    expect(JSON.stringify(track.mock.calls)).not.toContain("A test inquiry");
  });
  it.each([
    { ok: true, success: false },
    { ok: false, success: true },
  ])("retains input after a rejected response: %j", async (response) => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: response.ok,
        json: async () => ({ success: response.success }),
      }),
    );
    render(<ContactForm />);
    submit();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "could not be confirmed",
    );
    expect(screen.getByLabelText("How can I help?")).toHaveValue(
      "A test inquiry",
    );
    expect(screen.getByRole("button", { name: "Send message" })).toBeEnabled();
    expect(track.mock.calls.some(([event]) => event === "submit_contact")).toBe(
      false,
    );
  });
  it("offers email fallback without a configured key", async () => {
    vi.stubEnv("NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY", "");
    const fetch = vi.fn().mockResolvedValue({
      status: 503,
      ok: false,
      json: async () => ({ success: false, configured: false }),
    });
    vi.stubGlobal("fetch", fetch);
    render(<ContactForm />);
    submit();
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(track.mock.calls.some(([event]) => event === "submit_contact")).toBe(
      false,
    );
  });
  it("preserves the configured legacy flow only when the relay is unconfigured", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce({
        status: 503,
        ok: false,
        json: async () => ({ success: false, configured: false }),
      })
      .mockResolvedValueOnce({
        status: 200,
        ok: true,
        json: async () => ({ success: true }),
      });
    vi.stubGlobal("fetch", fetch);
    render(<ContactForm />);
    submit();
    expect(await screen.findByText(/Message sent/)).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(fetch.mock.calls[1][0]).toBe("https://api.web3forms.com/submit");
    expect(fetch.mock.calls[1][1].body.get("access_key")).toBe(
      "test-public-key",
    );
  });

  it("aborts a stalled request and permits retry", async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      "fetch",
      vi.fn(
        (_url, options) =>
          new Promise((_resolve, reject) =>
            options.signal.addEventListener("abort", () =>
              reject(new DOMException("Aborted", "AbortError")),
            ),
          ),
      ),
    );
    render(<ContactForm />);
    submit();
    expect(screen.getByRole("button", { name: "Sending…" })).toBeDisabled();
    const { act } = await import("@testing-library/react");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(15000);
    });
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Send message" })).toBeEnabled();
  });
  it("handles network errors without a success message", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    render(<ContactForm />);
    submit();
    await waitFor(() => expect(screen.getByRole("alert")).toBeInTheDocument());
    expect(screen.queryByText(/Message sent/)).not.toBeInTheDocument();
    expect(track.mock.calls.some(([event]) => event === "submit_contact")).toBe(
      false,
    );
  });

  it("handles an edge rate-limit response even when it is not JSON", async () => {
    const json = vi.fn().mockRejectedValue(new SyntaxError("HTML response"));
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ status: 429, ok: false, json }),
    );
    render(<ContactForm />);
    submit();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "too many requests",
    );
    expect(json).not.toHaveBeenCalled();
    expect(track).not.toHaveBeenCalledWith("submit_contact", expect.anything());
  });

  it("keeps the confirmed state when analytics is unavailable", async () => {
    track.mockImplementation((event) => {
      if (event === "submit_contact") throw new Error("Analytics unavailable");
    });
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue({ ok: true, json: async () => ({ success: true }) }),
    );
    render(<ContactForm />);
    submit();
    expect(await screen.findByText(/Message sent/)).toHaveFocus();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
