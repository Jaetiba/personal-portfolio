"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { freelanceCta } from "@/content/freelance";
import { emailAddress, links } from "@/content/site";
import { buttonClass } from "./ui";

type Variant = "outline" | "outline-cream";
type Status = "idle" | "submitting" | "success" | "error";
type Errors = Partial<Record<"name" | "email" | "building", string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const label = "block text-sm font-medium text-ink";
const control =
  "mt-1.5 w-full rounded-[3px] border border-line bg-paper px-3 py-2.5 text-base text-ink placeholder:text-muted/70 aria-[invalid=true]:border-burgundy";

/** "Send a project brief": a button that opens the brief form in a modal. The dialog only exists while it is open. */
export function BriefButton({ variant = "outline" }: { variant?: Variant }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <>
      <button
        ref={trigger}
        type="button"
        data-cursor={variant === "outline-cream" ? "on-dark" : "on-light"}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className={buttonClass(variant, "cursor-pointer")}
      >
        {freelanceCta.secondary}
      </button>
      {open && (
        <BriefDialog
          onClose={() => {
            setOpen(false);
            // Back to the button that opened it.
            trigger.current?.focus({ preventScroll: true });
          }}
        />
      )}
    </>
  );
}

function BriefDialog({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const message = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const pressedBackdrop = useRef(false);
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});

  // showModal() gives the focus trap, Esc, the top layer and an inert page behind it. The page scroll is locked
  // without shifting the layout: the scrollbar's gutter stays reserved.
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const root = document.documentElement;
    const saved = { overflow: root.style.overflow, gutter: root.style.scrollbarGutter };
    root.style.scrollbarGutter = "stable";
    root.style.overflow = "hidden";
    if (!el.open) el.showModal();
    title.current?.focus({ preventScroll: true });
    return () => {
      root.style.overflow = saved.overflow;
      root.style.scrollbarGutter = saved.gutter;
    };
  }, []);

  // After a successful send the form is gone, so focus moves to the thank-you message.
  useEffect(() => {
    if (status === "success") message.current?.focus({ preventScroll: true });
  }, [status]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "submitting") return;
    const data = new FormData(e.currentTarget);
    const get = (key: string) => String(data.get(key) ?? "").trim();
    const values = {
      name: get("name"),
      email: get("email"),
      building: get("building"),
      audience: get("audience"),
      timeline: get("timeline"),
      budget: get("budget"),
      website: get("website"),
    };

    const next: Errors = {};
    if (!values.name) next.name = "Please enter your name.";
    if (!EMAIL.test(values.email)) next.email = "Please enter a valid email address.";
    if (!values.building) next.building = "Please tell me a little about what you are building.";
    setErrors(next);
    const firstInvalid = (["name", "email", "building"] as const).find((k) => next[k]);
    if (firstInvalid) {
      form.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    setStatus("submitting");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      setStatus(res.ok ? "success" : "error");
    } catch {
      setStatus("error");
    }
  };

  const fieldError = (key: keyof Errors) =>
    errors[key] ? (
      <p id={`brief-${key}-error`} className="mt-1.5 text-sm text-burgundy">
        {errors[key]}
      </p>
    ) : null;
  const describe = (key: keyof Errors) => (errors[key] ? `brief-${key}-error` : undefined);

  return (
    <dialog
      ref={dialog}
      aria-modal="true"
      aria-labelledby="brief-title"
      // The backdrop is dark, so the cursor is cream there; the cream modal body below says on-light.
      data-cursor="on-dark"
      onClose={onClose}
      // A click that starts and ends on the backdrop closes it; a text selection dragged out of a field does not.
      onPointerDown={(e) => (pressedBackdrop.current = e.target === e.currentTarget)}
      onClick={(e) => {
        if (pressedBackdrop.current && e.target === e.currentTarget) e.currentTarget.close();
      }}
      className="brief-dialog m-auto max-h-[calc(100dvh-2.5rem)] w-[calc(100%-2.5rem)] max-w-xl overflow-y-auto overscroll-contain rounded-[3px] border border-burgundy bg-cream p-0 text-ink backdrop:bg-burgundy-deep/85"
    >
      <div data-cursor="on-light" className="p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <h2
            id="brief-title"
            ref={title}
            tabIndex={-1}
            className="font-serif text-3xl font-light leading-tight tracking-[-0.01em] text-burgundy focus:outline-none sm:text-4xl"
          >
            {freelanceCta.secondary}
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={() => dialog.current?.close()}
            className="-mt-1 -mr-2 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-[3px] text-muted transition-colors hover:text-burgundy"
          >
            <X aria-hidden className="size-5" strokeWidth={1.5} />
          </button>
        </div>
        {status !== "success" && <p className="mt-2 text-muted">{freelanceCta.expectation}</p>}

        {status === "success" ? (
          <div ref={message} tabIndex={-1} role="status" className="mt-8 focus:outline-none">
            <p className="text-[1.0625rem] leading-relaxed text-ink">{"Thank you! I'll reply within two working days."}</p>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className={buttonClass("burgundy", "mt-6 cursor-pointer")}
            >
              Close
            </button>
          </div>
        ) : (
          <form ref={form} onSubmit={submit} noValidate className="mt-6 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="brief-name" className={label}>
                  Name
                </label>
                <input
                  id="brief-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  maxLength={100}
                  required
                  aria-required="true"
                  aria-invalid={errors.name ? true : undefined}
                  aria-describedby={describe("name")}
                  className={control}
                />
                {fieldError("name")}
              </div>
              <div>
                <label htmlFor="brief-email" className={label}>
                  Email
                </label>
                <input
                  id="brief-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={200}
                  required
                  aria-required="true"
                  aria-invalid={errors.email ? true : undefined}
                  aria-describedby={describe("email")}
                  className={control}
                />
                {fieldError("email")}
              </div>
            </div>

            <div>
              <label htmlFor="brief-building" className={label}>
                What are you building?
              </label>
              <textarea
                id="brief-building"
                name="building"
                rows={4}
                maxLength={3000}
                required
                aria-required="true"
                aria-invalid={errors.building ? true : undefined}
                aria-describedby={describe("building")}
                className={`${control} resize-y`}
              />
              {fieldError("building")}
            </div>

            <div>
              <label htmlFor="brief-audience" className={label}>
                Who is it for? <span className="font-normal text-muted">(optional)</span>
              </label>
              <input id="brief-audience" name="audience" type="text" maxLength={1000} className={control} />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="brief-timeline" className={label}>
                  Timeline <span className="font-normal text-muted">(optional)</span>
                </label>
                <input id="brief-timeline" name="timeline" type="text" maxLength={200} className={control} />
              </div>
              <div>
                <label htmlFor="brief-budget" className={label}>
                  Budget range <span className="font-normal text-muted">(optional)</span>
                </label>
                <input id="brief-budget" name="budget" type="text" maxLength={200} className={control} />
              </div>
            </div>

            {/* Honeypot: invisible to people, tempting to bots. The server quietly drops anything that fills it. */}
            <div aria-hidden className="sr-only">
              <label>
                Leave this empty
                <input type="text" name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>

            {status === "error" && (
              <p role="alert" className="text-sm leading-relaxed text-burgundy">
                Something went wrong. You can email me directly at{" "}
                <a href={links.email} className="link-draw cursor-pointer font-medium">
                  {emailAddress}
                </a>
                .
              </p>
            )}

            <button
              type="submit"
              disabled={status === "submitting"}
              className={buttonClass("burgundy", "w-full cursor-pointer disabled:cursor-default disabled:opacity-60 sm:w-auto")}
            >
              {status === "submitting" ? "Sending..." : "Send brief"}
            </button>
          </form>
        )}
      </div>
    </dialog>
  );
}
