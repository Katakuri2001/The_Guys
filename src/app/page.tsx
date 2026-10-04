"use client";

import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { LeadForm } from "@/components/lead-form";
import { formatDate, useContent, useI18n } from "@/lib/i18n";

const CASE_SLUGS = ["halo-hospitality", "arc-finance", "nova-living"] as const;
const POST_SLUGS = ["attention-economy", "brand-narrative", "full-funnel"] as const;
const TONES = ["case-halo", "case-arc", "case-nova"] as const;

function Hero() {
  const { t } = useI18n();
  const { heroIndex } = useContent();
  return (
    <section className="hero-section" aria-labelledby="hero-heading">
      <div className="hero-background" aria-hidden="true">
        <div className="hero-gradient" />
        <div className="hero-grid" />
      </div>
      <div className="hero-container container">
        <div className="hero-content">
          <Reveal delay={0} className="hero-label">
            <span className="hero-label-dot" />
            {t("hero.label")}
          </Reveal>
          <Reveal delay={100} as="h1" id="hero-heading" className="hero-title">
            <span className="hero-title-line">{t("hero.title.1")}</span>
            <span className="hero-title-line">{t("hero.title.2")}</span>
            <span className="hero-title-line hero-title-accent">{t("hero.title.3")}</span>
          </Reveal>
          <Reveal delay={200} className="hero-description">
            {t("hero.description")}
          </Reveal>
          <Reveal delay={300} className="hero-actions">
            <Link className="btn btn-primary" href="/#contact">
              {t("hero.ctaPrimary")}
              <ArrowUpRight size={18} />
            </Link>
            <Link className="btn btn-text link-arrow" href="/work">
              {t("hero.ctaSecondary")}
              <ArrowUpRight size={16} />
            </Link>
          </Reveal>
        </div>
        <Reveal delay={400} className="hero-visual" aria-hidden="true">
          <div className="hero-stack">
            {heroIndex.map((word, index) => (
              <span className="hero-stack-word" key={word}>
                <i>0{index + 1}</i>
                {word}
              </span>
            ))}
          </div>
        </Reveal>
      </div>
      <Reveal delay={500} className="hero-scroll" aria-hidden="true">
        <span className="scroll-text">{t("hero.scroll")}</span>
        <ArrowDown size={20} className="scroll-arrow" />
      </Reveal>
    </section>
  );
}

function Manifesto() {
  const { t } = useI18n();
  return (
    <section className="section manifesto-section" aria-labelledby="manifesto-heading">
      <div className="container">
        <Reveal className="section-header">
          <span className="section-label">{t("manifesto.label")}</span>
          <h2 id="manifesto-heading" className="manifesto-title">
            <span className="reveal-text"><span>{t("manifesto.title.1")}</span></span>
            <span className="reveal-text"><span>{t("manifesto.title.2")}</span></span>
            <span className="reveal-text"><span>{t("manifesto.title.3")}</span></span>
          </h2>
        </Reveal>
        <Reveal delay={200} className="manifesto-body">
          <p className="manifesto-lede">{t("manifesto.lede")}</p>
          <p className="manifesto-note">{t("manifesto.note.1")}</p>
          <p className="manifesto-note">{t("manifesto.note.2")}</p>
        </Reveal>
      </div>
    </section>
  );
}

function Method() {
  const { t } = useI18n();
  const { methodSteps } = useContent();
  return (
    <section className="section method-section" id="method" aria-labelledby="method-heading">
      <div className="container">
        <Reveal className="section-header">
          <span className="section-label">{t("method.label")}</span>
          <h2 id="method-heading">{t("method.title.1")}<br /><em>{t("method.title.2")}</em></h2>
        </Reveal>
        <Reveal delay={100} className="method-description">
          {t("method.description")}
        </Reveal>
        <div className="method-list">
          {methodSteps.map((step, index) => (
            <Reveal key={step.number} delay={index * 80 + 200} className="method-row">
              <span className="method-number">{step.number}</span>
              <div className="method-content">
                <h3>{step.title}</h3>
                <p className="method-statement">{step.statement}</p>
              </div>
              <p className="method-row-text">{step.description}</p>
              <ArrowUpRight className="method-arrow" size={20} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Services() {
  const { t } = useI18n();
  const { serviceItems } = useContent();
  return (
    <section className="section services-section" id="services" aria-labelledby="services-heading">
      <div className="container">
        <Reveal className="section-header">
          <span className="section-label">{t("services.label")}</span>
          <h2 id="services-heading">{t("services.title")}</h2>
        </Reveal>
        <Reveal delay={100} className="services-description">
          {t("services.description")}
        </Reveal>
        <div className="services-list">
          {serviceItems.map((service, index) => (
            <Reveal key={service.id} delay={index * 80 + 200} className="service-item">
              <div className="service-header">
                <span className="service-number">{service.number}</span>
                <span className="service-tag">{service.tag}</span>
              </div>
              <h3 className="service-title">{service.title}</h3>
              <p className="service-text">{service.description}</p>
              <Link href="/#contact" className="service-link link-arrow">
                {t("services.link")}
                <ArrowUpRight size={16} />
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Work() {
  const { t } = useI18n();
  const { cases } = useContent();
  return (
    <section className="section work-section" aria-labelledby="work-heading">
      <div className="container">
        <Reveal className="section-header">
          <span className="section-label">{t("work.label")}</span>
          <h2 id="work-heading">{t("work.title")}</h2>
        </Reveal>
        <Reveal delay={100} className="work-description">
          {t("work.description")}
        </Reveal>
        <div className="work-grid">
          {CASE_SLUGS.map((slug, index) => {
            const item = cases[slug];
            return (
              <Reveal key={slug} delay={index * 100 + 200} className="work-card">
                <Link href={`/work/${slug}`} className="work-card-link" aria-label={t("a11y.readCase", { client: item.client })}>
                  <div className="work-card-visual">
                    <span className="work-card-number">0{index + 1}</span>
                    <div className={`work-card-shape ${TONES[index]}`} />
                  </div>
                  <div className="work-card-content">
                    <div className="work-card-meta">
                      <span className="work-card-metric">{item.metric}</span>
                      <span className="work-card-label">{item.label}</span>
                    </div>
                    <h3 className="work-card-title">{item.title}</h3>
                    <span className="work-card-arrow link-arrow">
                      {t("work.view")}
                      <ArrowUpRight size={16} />
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
        <Reveal delay={500} className="work-cta">
          <Link className="btn btn-outline" href="/work">
            {t("work.all")}
            <ArrowUpRight size={16} />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

function About() {
  const { t } = useI18n();
  const { roles } = useContent();
  return (
    <section className="section about-section" id="about" aria-labelledby="about-heading">
      <div className="container">
        <Reveal className="section-header">
          <span className="section-label">{t("about.label")}</span>
          <h2 id="about-heading">{t("about.title.1")}<br /><em>{t("about.title.2")}</em></h2>
        </Reveal>
        <Reveal delay={150} className="about-body">
          <p className="about-lede">{t("about.lede")}</p>
          <p className="about-note">{t("about.note")}</p>
          <ul className="about-roles" aria-label={t("a11y.teamRoles")}>
            {roles.map((role) => (
              <li key={role}>{role}</li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

function Engine() {
  const { t } = useI18n();
  const { engineNodes, engineStats } = useContent();
  const nodeClasses = ["node-attention", "node-story", "node-amplify", "node-convert", "node-grow"];
  return (
    <section className="section engine-section" aria-labelledby="engine-heading">
      <div className="container">
        <div className="engine-layout">
          <Reveal className="engine-content">
            <div className="section-header">
              <span className="section-label">{t("engine.label")}</span>
              <h2 id="engine-heading">{t("engine.title.1")}<br /><em>{t("engine.title.2")}</em></h2>
            </div>
            <Reveal delay={100} className="engine-text">
              {t("engine.text")}
            </Reveal>
            <Reveal delay={200} className="engine-stats">
              {engineStats.map((stat) => (
                <div className="engine-stat" key={stat.label}>
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </div>
              ))}
            </Reveal>
          </Reveal>
          <Reveal delay={100} className="engine-visual" aria-hidden="true">
            <div className="engine-canvas">
              <div className="engine-ring engine-ring-1" />
              <div className="engine-ring engine-ring-2" />
              <div className="engine-ring engine-ring-3" />
              {engineNodes.map((node, index) => (
                <div className={`engine-node ${nodeClasses[index]}`} key={node}>{node}</div>
              ))}
              <div className="engine-center">
                <span className="center-label">TG</span>
                <span className="center-sub">{t("engine.center")}</span>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Insights() {
  const { t, r } = useI18n();
  const { posts, lang } = useContent();
  return (
    <section className="section insights-section" aria-labelledby="insights-heading">
      <div className="container">
        <Reveal className="section-header">
          <span className="section-label">{t("insights.label")}</span>
          <h2 id="insights-heading">{t("insights.title")}</h2>
        </Reveal>
        <div className="insights-list">
          {POST_SLUGS.map((slug, index) => {
            const post = posts[slug];
            return (
              <Reveal key={slug} delay={index * 80 + 100} className="insight-item">
                <span className="insight-date">{formatDate(post.date, lang)}</span>
                <div className="insight-content">
                  <small className="insight-category">{r(post.category)}</small>
                  <h3>{post.title}</h3>
                </div>
                <Link href={`/insights/${slug}`} className="insight-arrow link-arrow" aria-label={t("a11y.readArticle", { title: post.title })}>
                  {t("insights.read")}
                  <ArrowUpRight size={18} />
                </Link>
              </Reveal>
            );
          })}
        </div>
        <Reveal delay={300} className="insights-cta">
          <Link className="btn btn-text link-arrow" href="/insights">
            {t("insights.all")}
            <ArrowUpRight size={16} />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

function Contact() {
  const { t } = useI18n();
  return (
    <section className="section contact-section" id="contact" aria-labelledby="contact-heading">
      <div className="container">
        <div className="contact-layout">
          <Reveal className="contact-content">
            <div className="section-header">
              <span className="section-label">{t("contact.label")}</span>
              <h2 id="contact-heading">{t("contact.title.1")}<br /><em>{t("contact.title.2")}</em><br />{t("contact.title.3")}</h2>
            </div>
            <Reveal delay={100} className="contact-text">
              {t("contact.text")}
            </Reveal>
          </Reveal>
          <Reveal delay={200} className="contact-form-wrapper">
            <LeadForm />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <>
      <Hero />
      <Manifesto />
      <Method />
      <Services />
      <Work />
      <About />
      <Engine />
      <Insights />
      <Contact />
    </>
  );
}