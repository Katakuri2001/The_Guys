"use client";

import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { LeadForm } from "@/components/lead-form";
import LogoIntro from "@/components/logo-intro";
import { formatDate, useContent, useI18n } from "@/lib/i18n";
import { usePublishedCases, usePublishedPosts, usePublishedPackages, useActiveServices } from "@/lib/use-cms";
import packagesData from "@/locales/en.json";

function Hero() {
  const { t, d } = useI18n();
  const title = d.hero.title;
  const index = d.hero.index;
  return (
    <section className="hero-section" id="hero" aria-labelledby="hero-heading">
      <div className="hero-background" aria-hidden="true">
        <div className="hero-gradient" />
        <div className="hero-grid" />
      </div>
      <div className="hero-container container">
        <div className="hero-content">
          <span className="hero-label">
            <span className="hero-label-dot" aria-hidden="true" />
            {t("hero.label")}
          </span>
          <h1 id="hero-heading" className="hero-title text-wrap-balance">
            <span className="hero-title-line">{title["1"]}</span>
            <span className="hero-title-line">{title["2"]}</span>
            <span className="hero-title-line hero-title-accent">{title["3"]}</span>
          </h1>
          <p className="hero-description">{t("hero.description")}</p>
          <div className="hero-actions">
            <Link className="btn btn-primary" href="/#contact">
              {t("hero.ctaPrimary")}
              <ArrowUpRight size={18} />
            </Link>
            <Link className="btn btn-text link-arrow" href="/work">
              {t("hero.ctaSecondary")}
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <div className="hero-stack">
            <LogoIntro size={160} variant="light" />
            <ul className="hero-index">
              {index.map((word) => (
                <li key={word} className="hero-stack-word">
                  <span>{word}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <div className="hero-scroll">
        <span className="scroll-text">{t("hero.scroll")}</span>
        <ArrowDown size={20} className="scroll-arrow" />
      </div>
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
  const { services: cmsServices, loaded } = useActiveServices();
  /* Prefer admin-managed services from the CMS; fall back to the locale
     dictionary until the CMS responds (or if it is empty) so the section is
     never blank. Both sources share {id, number, title, tag, description}. */
  const items = loaded && cmsServices.length > 0 ? cmsServices : serviceItems;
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
        <div className="services-grid">
          {items.map((service, index) => (
            <Reveal
              key={service.id}
              delay={index * 70 + 120}
              className={`service-card${index === 0 ? " service-card--featured" : ""} service-card--tone-${index % 3}`}
            >
              <div className="service-card-content">
                <span className="service-tag">{service.tag}</span>
                <h3 className="service-title">{service.title}</h3>
                <p className="service-text">{service.description}</p>
                <Link href="/#contact" className="service-link link-arrow">
                  {t("services.link")}
                  <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </div>
              {index === 0 && (
                <div className="service-card-art" aria-hidden="true">
                  <span className="service-art-plane" />
                  <span className="service-art-block" />
                  <span className="service-art-line service-art-line--one" />
                  <span className="service-art-line service-art-line--two" />
                </div>
              )}
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Packages() {
  const { t } = useI18n();
  const { packages: cmsPackages, loaded } = usePublishedPackages();
  /* Prefer admin-managed packages from the CMS; fall back to the locale
     dictionary until the CMS responds (or if it is empty) so the section is
     never blank. */
  const fallbackPkg = packagesData.packages;
  const FALLBACK_KEYS = ["premium", "classic", "standard", "friendi", "social", "starter"] as const;
  type FallbackKey = (typeof FALLBACK_KEYS)[number];
  const packages = loaded && cmsPackages.length > 0
    ? cmsPackages.map((p) => ({ key: p.slug, name: p.name, price: p.priceLabel, items: p.items }))
    : FALLBACK_KEYS.map((key) => {
        const entry = fallbackPkg[key as FallbackKey];
        return { key, name: entry.name, price: entry.price, items: entry.items };
      });

  return (
    <section className="section section-alt packages-section" id="packages" aria-labelledby="packages-heading">
      <div className="container">
        <Reveal className="section-header">
          <span className="section-label">{t("packages.label")}</span>
          <h2 id="packages-heading">{t("packages.heading")}</h2>
        </Reveal>
        <Reveal delay={100} className="packages-description">
          {t("packages.intro")}
        </Reveal>
        <div className="packages-grid">
          {packages.map((pkg, index) => (
            <Reveal
              key={pkg.key}
              delay={index * 70 + 150}
              className={`offer-card${pkg.key === "premium" ? " offer-card--featured" : ""}`}
            >
              <div className="offer-card-summary">
                {pkg.key === "premium" && <span className="offer-card-badge">{t("packages.signatureOffer")}</span>}
                <h3 className="offer-card-name">{pkg.name}</h3>
                <p className="offer-card-price">{pkg.price}</p>
                <Link href="/#contact" className="offer-card-action link-arrow">
                  {t("services.link")}
                  <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </div>
              <ul className="offer-card-features" aria-label={`${pkg.name} deliverables`}>
                {pkg.items.map((item: string) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
        <Reveal delay={packages.length * 80 + 400} className="manifesto-note">
          {t("footer.disclaimer")}
        </Reveal>
      </div>
    </section>
  );
}

function Work() {
  const { t } = useI18n();
  const { cases, loaded } = usePublishedCases(true);
  /* Featured Work shows admin-featured, published projects. Falls back to the
     locale showcase until the CMS responds (or if nothing is featured yet). */
  const showcase = loaded && cases.length > 0
    ? cases.slice(0, 3)
    : (["social-page-visuals", "performance", "premium-kvs"] as const).map((slug) => {
        const item = (packagesData.cases as Record<string, { client: string; title: string; metric: string; label: string }>)[slug];
        return { slug, client: item.client, title: item.title, metric: item.metric, label: item.label, hasMetrics: item.metric !== "—" };
      });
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
          {showcase.map((item, index) => (
            <Reveal
              key={item.slug}
              delay={index * 100 + 150}
              className={`work-card ${index === 0 ? "work-card--featured" : "work-card--supporting"} work-card--project-${index + 1}`}
            >
              <Link href={`/work/${item.slug}`} className="work-card-link" aria-label={t("a11y.readCase", { client: item.client })}>
                <div className="work-card-visual">
                  <div className="work-card-shape" />
                </div>
                <div className="work-card-content">
                  <div className="work-card-meta">
                    {item.metric !== "—" && <span className="work-card-metric">{item.metric}</span>}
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
          ))}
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
        <div className="about-layout">
          <div className="about-story">
            <Reveal className="section-header about-heading">
              <span className="section-label">{t("about.label")}</span>
              <h2 id="about-heading">{t("about.title.1")}<br /><em>{t("about.title.2")}</em></h2>
            </Reveal>
            <Reveal delay={100} className="about-copy">
              <p className="about-lede">{t("about.lede")}</p>
              <p className="about-note">{t("about.note")}</p>
            </Reveal>
          </div>
          <Reveal delay={180} className="about-capabilities">
            <h3 className="about-capabilities-title">{t("about.capabilities")}</h3>
            <ul className="about-roles" aria-label={t("about.capabilities")}>
              {roles.map((role) => (
                <li key={role}>{role}</li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Engine() {
  const { t, d } = useI18n();
  const { engineStats } = useContent();
  return (
    <section className="section engine-section" id="engine" aria-labelledby="engine-heading">
      <div className="container">
        <div className="engine-layout">
          <div className="engine-content">
            <Reveal className="section-header">
              <span className="section-label">{t("engine.label")}</span>
              <h2 id="engine-heading">{t("engine.title.1")}<br /><em>{t("engine.title.2")}</em></h2>
            </Reveal>
            <Reveal delay={100} className="engine-text">
              {t("engine.text")}
            </Reveal>
            <Reveal delay={160} className="engine-process">
              <ol>
                {d.engine.steps.map((step) => (
                  <li key={step} className="engine-process-step">{step}</li>
                ))}
              </ol>
            </Reveal>
            <Reveal delay={220} className="engine-disclaimer">
              <span>{t("engine.disclaimer.label")}</span>
              <p>{t("engine.disclaimer.text")}</p>
            </Reveal>
          </div>
          <Reveal delay={150} className="engine-visual">
            <div className="engine-art" aria-hidden="true">
              <div className="engine-art-grid" />
              <div className="engine-art-frame">
                <span className="engine-art-caption">{t("brand")}</span>
                <span className="engine-art-glyph">G</span>
                <div className="engine-art-slab">
                  <span className="engine-art-slab-line" />
                  <span className="engine-art-slab-line" />
                  <span className="engine-art-slab-line" />
                </div>
                <div className="engine-art-accent" />
              </div>
            </div>
          </Reveal>
        </div>
        <Reveal delay={250} className="engine-stats">
          {engineStats.map((stat) => (
            <div key={stat.label} className="engine-stat">
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

function Insights() {
  const { t, lang } = useI18n();
  const { posts } = usePublishedPosts(true);
  /* Featured Insights shows admin-featured, published articles, newest first.
     Falls back to the locale showcase until the CMS responds. */
  const showcase = posts.length > 0
    ? posts.slice(0, 4)
    : (["attention-economy", "brand-narrative", "full-funnel", "measurement"] as const).map((slug) => {
        const item = (packagesData.posts as Record<string, { date: string; title: string; category: string }>)[slug];
        return { slug, title: item.title, date: item.date, category: item.category.replace("categories.", "") };
      });
  return (
    <section className="section insights-section" aria-labelledby="insights-heading">
      <div className="container">
        <Reveal className="section-header">
          <span className="section-label">{t("insights.label")}</span>
          <h2 id="insights-heading">{t("insights.title")}</h2>
        </Reveal>
        <div className="insights-list">
          {showcase.map((post, index) => (
            <Reveal key={post.slug} delay={index * 80 + 100} className="insight-item">
              <span className="insight-date">{formatDate(post.date, lang)}</span>
              <div className="insight-content">
                <small className="insight-category">{post.category}</small>
                <h3>{post.title}</h3>
              </div>
              <Link href={`/insights/${post.slug}`} className="insight-arrow link-arrow" aria-label={t("a11y.readArticle", { title: post.title })}>
                {t("insights.read")}
                <ArrowUpRight size={18} />
              </Link>
            </Reveal>
          ))}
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
        <div className="contact-info">
          <Reveal className="contact-card glass-surface">
            <div className="contact-item">
              <span className="contact-label">{t("contact.callLabel")}</span>
              <a href="tel:09670806672" className="contact-value">{t("contact.phone")}</a>
            </div>
            <div className="contact-item">
              <span className="contact-label">{t("contact.emailLabel")}</span>
              <a href="mailto:hello@theguys.studio" className="contact-value">{t("contact.email")}</a>
            </div>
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
      <Packages />
      <Work />
      <About />
      <Engine />
      <Insights />
      <Contact />
    </>
  );
}
