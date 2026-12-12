"use client";

import { FormEvent, useState } from "react";

type Status = { kind: "idle" | "loading" | "success" | "error"; message: string };

export function DemoForm() {
  const [status, setStatus] = useState<Status>({ kind: "idle", message: "Your details are sent securely through Web3Forms." });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    if (String(data.get("botcheck") || "").trim()) return;
    const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY;
    if (!accessKey) {
      setStatus({ kind: "error", message: "The demo form is not configured yet. Please email hello@oralyn.co.in." });
      return;
    }
    data.set("access_key", accessKey);
    data.set("subject", "New Oralyn demo enquiry");
    data.set("from_name", "Oralyn Website");
    setStatus({ kind: "loading", message: "Sending your enquiry…" });
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(Object.fromEntries(data)),
      });
      const result = await response.json() as { success?: boolean; message?: string; body?: { message?: string } };
      if (!response.ok || !result.success) throw new Error(result.message || result.body?.message || "We could not send your enquiry. Please try again.");
      form.reset();
      setStatus({ kind: "success", message: "Thank you. Your demo enquiry has been sent to the Oralyn team." });
    } catch (error) {
      setStatus({ kind: "error", message: error instanceof Error ? error.message : "Something went wrong. Please try again or email hello@oralyn.co.in." });
    }
  }

  return (
    <form className="demo-form" onSubmit={submit}>
      <div className="form-grid">
        <div className="form-field"><label htmlFor="demo-name">Your name *</label><input id="demo-name" name="name" autoComplete="name" required placeholder="Full name" /></div>
        <div className="form-field"><label htmlFor="demo-email">Work email *</label><input id="demo-email" name="email" type="email" autoComplete="email" required placeholder="name@clinic.com" /></div>
        <div className="form-field"><label htmlFor="demo-clinic">Clinic or organisation</label><input id="demo-clinic" name="clinic" autoComplete="organization" placeholder="Clinic name" /></div>
        <div className="form-field"><label htmlFor="demo-practice">Practice type</label><select id="demo-practice" name="practice"><option>Solo practice</option><option>Multi-chair clinic</option><option>Multi-doctor clinic</option><option>Multi-location group</option><option>Other</option></select></div>
        <div className="form-field form-field--wide"><label htmlFor="demo-message">What would you like to explore?</label><textarea id="demo-message" name="message" rows={3} placeholder="Patient access, doctor workflows, clinic operations…" /></div>
      </div>
      <div className="honeypot" aria-hidden="true"><label htmlFor="botcheck">Leave this field empty</label><input id="botcheck" name="botcheck" tabIndex={-1} autoComplete="off" /></div>
      <button className="btn btn-primary" type="submit" disabled={status.kind === "loading"}>{status.kind === "loading" ? "Sending…" : "Request a Demo →"}</button>
      <p className={`form-status${status.kind === "success" ? " form-status--success" : status.kind === "error" ? " form-status--error" : ""}`} role="status" aria-live="polite">{status.message}</p>
    </form>
  );
}
