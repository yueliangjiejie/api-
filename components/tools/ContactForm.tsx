"use client";

import { useState } from "react";
import { siteStringsFor } from "../../lib/site-strings";

type State = "idle" | "sending" | "sent" | "error";

export function ContactForm({ language = "zh" }: { language?: string }) {
  const s = siteStringsFor(language).contact;
  const [state, setState] = useState<State>("idle");
  const [status, setStatus] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const topic = String(data.get("topic") ?? "wrong-price");

    if (!email || !message) {
      setState("error");
      setStatus(s.required);
      const first = !email ? form.querySelector<HTMLInputElement>('input[name="email"]') : form.querySelector<HTMLTextAreaElement>('textarea[name="message"]');
      first?.focus();
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setState("error");
      setStatus(s.badEmail);
      form.querySelector<HTMLInputElement>('input[name="email"]')?.focus();
      return;
    }

    setState("sending");
    setStatus(s.sending);
    try {
      const res = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, message, topic }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setState("sent");
      setStatus(s.sent);
      form.reset();
    } catch {
      setState("error");
      setStatus(s.failed);
    }
  }

  return (
    <form data-capability="contact-message" data-operation="tool-spec" data-state={state === "sent" ? "success" : state} className="contact-form" data-shipsite-contact onSubmit={onSubmit} noValidate>
      <div className="field">
        <label htmlFor="contact-email">{s.email}</label>
        <input id="contact-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" aria-describedby="contact-email-hint" required />
        <p className="field__hint" id="contact-email-hint">
          {s.emailHint}
        </p>
      </div>

      <div className="field">
        <label htmlFor="contact-topic">{s.topic}</label>
        <div className="select-wrap">
          <select id="contact-topic" name="topic" defaultValue="wrong-price">
            <option value="wrong-price">{s.topics["wrong-price"]}</option>
            <option value="changed">{s.topics.changed}</option>
            <option value="listing">{s.topics.listing}</option>
            <option value="order">{s.topics.order}</option>
            <option value="privacy">{s.topics.privacy}</option>
          </select>
        </div>
      </div>

      <div className="field">
        <label htmlFor="contact-message">{s.message}</label>
        <textarea id="contact-message" name="message" rows={6} aria-describedby="contact-message-hint" required />
        <p className="field__hint" id="contact-message-hint">
          {s.messageHint}
        </p>
      </div>

      <button className="btn btn--primary btn--wide" data-jtbd-action type="submit" aria-busy={state === "sending"}>
        {state === "sending" ? s.sending : s.submit}
      </button>
      <p className="form-status" data-tool-output="contact-status" data-shipsite-status role="status" aria-live="polite" data-state={state}>
        {status}
      </p>
      <p className="form-note">{s.privacy}</p>
    </form>
  );
}
