"use client";

import { useRef, useState, type FormEvent } from "react";
import { parseToMinorUnits } from "@/lib/money";
import type { ArtworkStatus } from "@/types";

type FormStatus = "idle" | "submitting" | "success" | "error";

const UNAVAILABLE: Record<Exclude<ArtworkStatus, "available">, string> = {
  reserved: "This work is reserved.",
  sold: "This work has been sold.",
};

export function EnquirySheet({
  work,
}: {
  work: { slug: string; title: string; artist: string; price: number | null; currency: string; status: ArtworkStatus };
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState<string | null>(null);
  const onRequest = work.price === null;
  const action = onRequest ? "Enquire about this work" : "Buy or enquire";

  if (work.status !== "available") return <p className="work-gone">{UNAVAILABLE[work.status]}</p>;

  function open() {
    if (status === "success") setStatus("idle");
    setErrors({});
    setFailure(null);
    dialog.current?.showModal();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (key: string) => String(data.get(key) ?? "").trim();
    const next: Record<string, string> = {};
    if (!value("name")) next.name = "Enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(value("email"))) next.email = "Enter an email address like name@example.com.";
    const offer = value("offer");
    if (offer && !(Number(offer) > 0)) next.offer = "Enter your offer as a number.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setStatus("submitting");
    setFailure(null);
    try {
      const response = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: onRequest ? "enquiry" : "purchase",
          artworkSlug: work.slug,
          name: value("name"),
          email: value("email"),
          message: value("message"),
          offer: offer ? parseToMinorUnits(offer, work.currency) : undefined,
        }),
      });
      if (response.ok) {
        setStatus("success");
        return;
      }
      const body = await response.json().catch(() => null);
      setFailure(body?.error ?? "The enquiry was not sent. Try again.");
    } catch {
      setFailure("The enquiry was not sent. Check your connection and try again.");
    }
    setStatus("error");
  }

  const error = (name: string) => (
    <p id={`enquiry-${name}-error`} className="field-error" role="alert">
      {errors[name]}
    </p>
  );
  const described = (name: string) => ({
    id: `enquiry-${name}`,
    name,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": `enquiry-${name}-error`,
  });

  return (
    <>
      <button type="button" className="button" onClick={open}>
        {action}
      </button>
      <dialog
        ref={dialog}
        className="sheet"
        aria-label={action}
        data-lenis-prevent
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current?.close();
        }}
      >
        <div className="sheet-body">
          <button type="button" className="sheet-close" onClick={() => dialog.current?.close()}>
            Close
          </button>
          {status === "success" ? (
            <div role="status">
              <h2>Enquiry sent</h2>
              <p>The B-Edge team will reply to you by email.</p>
            </div>
          ) : (
            <>
              <h2>{action}</h2>
              <p>
                <span className="work-title">{work.title}</span>, {work.artist}
              </p>
              <form noValidate onSubmit={submit}>
                <div className="field">
                  <label htmlFor="enquiry-name">Name</label>
                  <input {...described("name")} type="text" autoComplete="name" />
                  {error("name")}
                </div>
                <div className="field">
                  <label htmlFor="enquiry-email">Email</label>
                  <input {...described("email")} type="email" autoComplete="email" />
                  {error("email")}
                </div>
                {onRequest && (
                  <div className="field">
                    <label htmlFor="enquiry-offer">Your offer in {work.currency} (optional)</label>
                    <input {...described("offer")} type="number" inputMode="decimal" min="0" step="any" />
                    {error("offer")}
                  </div>
                )}
                <div className="field">
                  <label htmlFor="enquiry-message">Message (optional)</label>
                  <textarea id="enquiry-message" name="message" rows={5} />
                </div>
                {failure && (
                  <p className="field-error" role="alert">
                    {failure}
                  </p>
                )}
                <button className="button" type="submit" disabled={status === "submitting"}>
                  {status === "submitting" ? "Sending" : "Send enquiry"}
                </button>
              </form>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
