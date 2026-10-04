"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { useI18n } from "@/lib/i18n";

export default function NotFound() {
  const { t } = useI18n();

  return (
    <main className="inner-page" style={{ textAlign: "center", paddingTop: "120px" }}>
      <Reveal as="h1" className="hero-title" style={{ marginBottom: "16px" }}>
        <span>404</span>
      </Reveal>
      <Reveal className="hero-deck" style={{ marginBottom: "32px" }}>
        {t("pages.notFound.deck")}
      </Reveal>
      <Reveal>
        <Link className="button button-primary" href="/">
          <ArrowLeft size={16} /> {t("pages.notFound.back")}
        </Link>
      </Reveal>
    </main>
  );
}