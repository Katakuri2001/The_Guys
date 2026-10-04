"use client";

import { FormEvent, useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export function LeadForm() {
  const { t } = useI18n();
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(form.entries())) });
      if (!response.ok) throw new Error("Request failed");
      setStatus("sent");
    } catch {
      setStatus("error");
      setMessage(t("form.error"));
    }
  }

  if (status === "sent") return <div className="form-success"><CheckCircle2 size={25} /><div><strong>{t("form.sent.title")}</strong><span>{t("form.sent.body")}</span></div></div>;
  return <form className="lead-form" onSubmit={handleSubmit}><div className="form-grid"><label>{t("form.name")}<input required name="name" placeholder={t("form.name.ph")} /></label><label>{t("form.email")}<input required type="email" name="email" placeholder="you@company.com" /></label><label>{t("form.company")}<input required name="company" placeholder={t("form.company.ph")} /></label><label>{t("form.need")}<select required name="service" defaultValue=""><option value="" disabled>{t("form.need.default")}</option><option>Attention Architecture</option><option>Story & Brand Worlds</option><option>Amplification Systems</option><option>Conversion Experience</option><option>Growth Intelligence</option><option>Creative Studio</option></select></label></div><label className="full-field">{t("form.message")}<textarea required name="message" rows={4} placeholder={t("form.message.ph")} /></label><input className="honeypot" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" /><button className="button button-primary form-submit" disabled={status === "sending"} type="submit">{status === "sending" ? t("form.sending") : t("form.submit")} <Send size={16} /></button>{status === "error" && <p className="form-error" role="alert">{message}</p>}</form>;
}
