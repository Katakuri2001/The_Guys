"use client";

import { FormEvent, useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { useContent, useI18n } from "@/lib/i18n";
import { useActiveServices } from "@/lib/use-cms";

type FieldErrors = Partial<Record<"name" | "email" | "company" | "service" | "message", string>>;

export function LeadForm() {
  const { t } = useI18n();
  const { serviceItems } = useContent();
  const { services: cmsServices, loaded } = useActiveServices();
  /* Offer the same services the homepage shows: CMS first, locale dictionary
     as fallback. Option values are the service slug, which for seeded rows is
     identical to the locale id, so existing lead records stay comparable. */
  const items = loaded && cmsServices.length > 0 ? cmsServices : serviceItems;
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});

  function validate(form: FormData): FieldErrors {
    const next: FieldErrors = {};
    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const company = String(form.get("company") ?? "").trim();
    const service = String(form.get("service") ?? "").trim();
    const msg = String(form.get("message") ?? "").trim();
    if (!name) next.name = t("form.error");
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = t("form.error");
    if (!company) next.company = t("form.error");
    if (!service) next.service = t("form.error");
    if (!msg) next.message = t("form.error");
    return next;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const fieldErrors = validate(form);
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    setStatus("sending");
    try {
      const response = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(form.entries())) });
      if (!response.ok) throw new Error("Request failed");
      setStatus("sent");
    } catch {
      setStatus("error");
      setMessage(t("form.error"));
    }
  }

  function reset() {
    setStatus("idle");
    setMessage("");
    setErrors({});
  }

  if (status === "sent")
    return (
      <div className="form-success">
        <CheckCircle2 size={25} />
        <div>
          <strong>{t("form.sentTitle")}</strong>
          <span>{t("form.sentBody")}</span>
        </div>
        <button type="button" className="button button-outline" onClick={reset}>
          {t("form.sendAnother")}
        </button>
      </div>
    );

  return (
    <form className="lead-form" onSubmit={handleSubmit} aria-busy={status === "sending"} noValidate>
      <div className="form-grid">
        <label>
          {t("form.name")}
          <input required name="name" placeholder={t("form.namePlaceholder")} autoComplete="name" aria-invalid={!!errors.name} aria-describedby={errors.name ? "err-name" : undefined} />
          {errors.name && <span id="err-name" className="field-error" role="alert">{errors.name}</span>}
        </label>
        <label>
          {t("form.email")}
          <input required type="email" name="email" placeholder={t("form.emailPlaceholder")} autoComplete="email" spellCheck={false} aria-invalid={!!errors.email} aria-describedby={errors.email ? "err-email" : undefined} />
          {errors.email && <span id="err-email" className="field-error" role="alert">{errors.email}</span>}
        </label>
        <label>
          {t("form.company")}
          <input required name="company" placeholder={t("form.companyPlaceholder")} autoComplete="organization" aria-invalid={!!errors.company} aria-describedby={errors.company ? "err-company" : undefined} />
          {errors.company && <span id="err-company" className="field-error" role="alert">{errors.company}</span>}
        </label>
        <label>
          {t("form.need")}
          <select required name="service" defaultValue="" autoComplete="off" aria-invalid={!!errors.service} aria-describedby={errors.service ? "err-service" : undefined}>
            <option value="" disabled>{t("form.needDefault")}</option>
            {items.map((item) => (
              <option key={item.id} value={item.id}>{item.title}</option>
            ))}
          </select>
          {errors.service && <span id="err-service" className="field-error" role="alert">{errors.service}</span>}
        </label>
      </div>
      <label className="full-field">
        {t("form.message")}
        <textarea required name="message" rows={4} placeholder={t("form.messagePlaceholder")} autoComplete="off" aria-invalid={!!errors.message} aria-describedby={errors.message ? "err-message" : undefined} />
        {errors.message && <span id="err-message" className="field-error" role="alert">{errors.message}</span>}
      </label>
      <input className="honeypot" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button className="button button-primary form-submit" disabled={status === "sending"} aria-busy={status === "sending"} type="submit">
        {status === "sending" ? t("form.sending") : t("form.submit")} <Send size={16} aria-hidden="true" />
      </button>
      {status === "error" && <p className="form-error" role="alert">{message}</p>}
    </form>
  );
}