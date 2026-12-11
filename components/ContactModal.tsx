"use client";
import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";
const ContactForm = dynamic(() => import("@/components/ContactForm"), {
  loading: ({ error }) =>
    error ? (
      <p role="alert" className="text-ink-soft">
        The form couldn&apos;t load here.{" "}
        <a className="text-link" href="/contact#inquiry">
          Open the contact page
        </a>
        .
      </p>
    ) : (
      <p role="status">Loading the inquiry form…</p>
    ),
});
export default function ContactModal({ onOpen }: { onOpen: () => void }) {
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLAnchorElement>(null);
  const titleId = useId();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);
  function close() {
    dialog.current?.close();
  }
  return (
    <>
      <a
        ref={trigger}
        href="/contact#inquiry"
        aria-haspopup="dialog"
        onClick={(event) => {
          if (
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey ||
            typeof HTMLDialogElement === "undefined" ||
            typeof HTMLDialogElement.prototype.showModal !== "function"
          )
            return;
          event.preventDefault();
          onOpen();
          setOpen(true);
        }}
        className="button nav-contact"
        data-analytics-event="click_contact"
        data-analytics-location="nav"
        data-analytics-action="modal_open"
      >
        Get in touch
      </a>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="contact-dialog"
        onKeyDown={(event) => {
          if (event.key !== "Tab") return;
          const controls = Array.from(
            event.currentTarget.querySelectorAll<HTMLElement>(
              'button:not(:disabled), input:not(:disabled):not([tabindex="-1"]), textarea:not(:disabled), select:not(:disabled), a[href]',
            ),
          );
          const first = controls[0];
          const last = controls.at(-1);
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last?.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first?.focus();
          }
        }}
        onClose={() => {
          setOpen(false);
          trigger.current?.focus();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            const rect = event.currentTarget.getBoundingClientRect();
            if (
              event.clientX < rect.left ||
              event.clientX > rect.right ||
              event.clientY < rect.top ||
              event.clientY > rect.bottom
            )
              close();
          }
        }}
      >
        {open && (
          <>
            <div className="flex items-center justify-between gap-4 mb-5">
              <h2 id={titleId} className="font-serif text-2xl">
                Let’s talk.
              </h2>
              <button
                autoFocus
                onClick={close}
                className="close-button"
                aria-label="Close contact form"
              >
                ×
              </button>
            </div>
            <ContactForm key={path} analyticsLocation="contact_modal" />
          </>
        )}
      </dialog>
    </>
  );
}
