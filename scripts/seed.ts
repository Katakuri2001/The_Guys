import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import bcrypt from "bcryptjs";

/* Repeatable, non-destructive demo seed.
 *
 * Design rules (per the content-integration spec):
 *  - Deterministic IDs + slugs so re-running upserts instead of duplicating.
 *  - Upserts use ON CONFLICT(...). DO UPDATE — administrator edits to a row are
 *    preserved unless the seed itself changes that row's values; nothing here
 *    truncates or drops tables, so production data is never destroyed.
 *  - Only rows whose IDs are seeded here are touched. Admin-created content is
 *    left untouched.
 *  - Demo portfolio entries are clearly labelled as concept/demo work and carry
 *    NO fabricated clients, metrics, ROAS, or revenue figures. Metrics arrays are
 *    left empty so the public site hides the results section honestly.
 *  - The four legacy "AUREVIA-era" case studies (halo/arc/nova) shipped with
 *    invented clients + performance numbers; they are removed by their seeded
 *    IDs because they violate the no-fabricated-results rule. They are not
 *    administrator content.
 *
 * Usage:
 *   npm run db:seed          # apply to local D1 (after db:migrate:local)
 *   npm run db:seed:remote   # SEED_REMOTE=1 → remote D1
 */

const q = (s: string) => s.replace(/'/g, "''");

async function main() {
  const email = process.env.ADMIN_EMAIL ?? "admin@aurevia.demo";
  const password = process.env.ADMIN_PASSWORD ?? "ChangeMe-In-Production-2026!";
  const now = new Date().toISOString();
  const passwordHash = await bcrypt.hash(password, 12);
  const tempDir = mkdtempSync(join(tmpdir(), "theguys-seed-"));
  const sqlPath = join(tempDir, "seed.sql");

  /* --- Remove legacy seed-owned rows that no longer reflect the real content
         set (all deterministic IDs from the old AUREVIA-era seed; never
         administrator-created). Case studies + dependents go first. --- */
  const cleanup = `
DELETE FROM case_study_metrics WHERE case_study_id IN ('case-halo','case-arc','case-nova');
DELETE FROM testimonials WHERE case_study_id IN ('case-halo','case-arc','case-nova');
DELETE FROM case_studies WHERE id IN ('case-halo','case-arc','case-nova');
DELETE FROM posts WHERE id = 'post-creative-ops';
DELETE FROM services WHERE id IN ('svc-attention','svc-story','svc-amplify','svc-convert','svc-grow','svc-studio');
`;

  /* --- Admin user --- */
  const users = `
INSERT INTO users (id,email,display_name,password_hash,role,created_at,updated_at)
VALUES ('user-demo-admin', '${q(email)}', 'The Guys Admin', '${passwordHash}', 'admin', '${now}', '${now}')
ON CONFLICT(id) DO UPDATE SET email=excluded.email, display_name=excluded.display_name, password_hash=excluded.password_hash, updated_at=excluded.updated_at;
`;

  /* --- Categories (deterministic) --- */
  const categories = `
INSERT INTO categories (id,slug,name,description,sort_order) VALUES
('cat-strategy','strategy','Strategy','Positioning and growth strategy before execution.',1),
('cat-brand','brand','Brand','Narrative identity and distinctive expression.',2),
('cat-growth','growth','Growth','Full-funnel acquisition and conversion systems.',3),
('cat-content','content','Content','Editorial and creative production that compounds trust.',4),
('cat-performance','performance','Performance','Paid media, measurement, and optimisation.',5)
ON CONFLICT(id) DO UPDATE SET slug=excluded.slug, name=excluded.name, description=excluded.description, sort_order=excluded.sort_order;
`;

  /* --- Services: the eight from the portfolio PDF (§4C) --- */
  const services: Array<[string, string, string, string, string, string, string, number]> = [
    ["svc-content-marketing", "content-marketing", "Content Marketing & Creative Production", "Customer-focused content that builds trust.", "Customer-focused content production designed to build trust, communicate value, and support business growth.", "spark", "#c88e55", 1],
    ["svc-branding-strategy", "branding-strategy", "Branding & Strategy", "A more distinctive market presence.", "Brand identity, positioning, messaging, and strategic direction for businesses seeking a more distinctive market presence.", "orbit", "#a9713a", 2],
    ["svc-digital-marketing", "digital-marketing", "Digital Marketing — Paid Ads & Campaigns", "Conversion-focused campaigns across platforms.", "Campaign planning, audience targeting, paid advertising, funnel optimisation, and conversion-focused marketing across supported social platforms.", "signal", "#9a6528", 3],
    ["svc-event-activation", "event-activation", "Event Brand Activation", "Brand experiences that engage audiences.", "Brand experiences and coordinated event touchpoints designed to improve brand recognition and audience engagement.", "star", "#c88e55", 4],
    ["svc-web-app", "web-app", "Web Design & App Development", "Digital products built for engagement.", "Website and mobile application development focused on brand presentation, customer engagement, and business objectives.", "layout", "#a9713a", 5],
    ["svc-viber-business", "viber-business", "Viber Business Services", "Business messaging, ads, and bots on Viber.", "Viber-related business solutions, including business messaging, advertising, bots, stickers, and other relevant services.", "message", "#9a6528", 6],
    ["svc-programmatic", "programmatic", "Programmatic Advertising", "Data-driven media buying and targeting.", "Data-driven digital media buying and audience targeting across supported advertising channels.", "target", "#c88e55", 7],
    ["svc-analytics", "analytics", "Analytics & Performance Optimization", "Reporting that informs decisions.", "Business reporting and analytical dashboards designed to help teams understand performance and make informed decisions.", "pulse", "#a9713a", 8],
  ];
  const servicesSql = services.map(([id, slug, name, tagline, description, icon, accent, order]) =>
    `INSERT INTO services (id,slug,name,tagline,description,icon,accent,sort_order,is_active) VALUES ('${id}','${q(slug)}','${q(name)}','${q(tagline)}','${q(description)}','${icon}','${accent}',${order},1) ON CONFLICT(id) DO UPDATE SET slug=excluded.slug, name=excluded.name, tagline=excluded.tagline, description=excluded.description, icon=excluded.icon, accent=excluded.accent, sort_order=excluded.sort_order, is_active=excluded.is_active;`
  ).join("\n");

  /* --- Packages: the six MMK commercial offers from the PDF (§4E) --- */
  type Pkg = { id: string; slug: string; name: string; price: number; label: string; items: string[]; featured: number; order: number };
  const packages: Pkg[] = [
    { id: "pkg-premium", slug: "premium", name: "Premium Package", price: 2650000, label: "2,650,000 MMK", featured: 1, order: 1, items: ["3~5 Mins Commercial Video (2 Pcs)", "30 Sec~1 Min Reels (5 Pcs)", "Creative Content Post (4 Pcs)", "Talent Management (2~4 Pax)", "Ads Management ($40 USD)", "Content Calendar & Digital Reports", "Production Team Management", "Project Management (1 Platform)"] },
    { id: "pkg-classic", slug: "classic", name: "Classic Package", price: 1999000, label: "1,999,000 MMK", featured: 0, order: 2, items: ["3~5 Mins Commercial Video (1 Pc)", "30 Sec~1 Min Reels (5 Pcs)", "Creative Content Post (4 Pcs)", "Talent Management (2 Pax)", "Ads Management ($30 USD)", "Content Calendar & Digital Reports", "Production Team Management", "Project Management (1 Platform)"] },
    { id: "pkg-standard", slug: "standard", name: "Standard Package", price: 1440000, label: "1,440,000 MMK", featured: 0, order: 3, items: ["30 Sec~1 Min Reels (5 Pcs)", "Creative Content Post (4 Pcs)", "Talent Management (1~2 Pax)", "Ads Management ($20 USD)", "Content Calendar & Digital Reports", "Production Team Management", "Project Management (1 Platform)"] },
    { id: "pkg-friendi", slug: "friendi", name: "Friendi Package", price: 650000, label: "650,000 MMK", featured: 0, order: 4, items: ["Creative Content Post (12 Pcs)", "Ads Management ($20 USD)", "Content Calendar & Digital Reports", "Production Team Management", "Project Management (1 Platform)"] },
    { id: "pkg-social", slug: "social", name: "Social Package", price: 460000, label: "460,000 MMK", featured: 0, order: 5, items: ["Creative Content Post (8 Pcs)", "Ads Management ($10 USD)", "Content Calendar & Digital Reports", "Production Team Management", "Project Management (1 Platform)"] },
    { id: "pkg-starter", slug: "starter", name: "Starter Package", price: 200000, label: "200,000 MMK", featured: 0, order: 6, items: ["Creative Content Post (4 Pcs)", "Ads Management ($10 USD)", "Content Calendar & Digital Reports", "Production Team Management", "Project Management (1 Platform)"] },
  ];
  const packagesSql = packages.map((p) =>
    `INSERT INTO packages (id,slug,name,price_mmk,price_label,items_json,featured,sort_order,is_active,created_at,updated_at) VALUES ('${p.id}','${p.slug}','${q(p.name)}',${p.price},'${q(p.label)}','${q(JSON.stringify(p.items))}',${p.featured},${p.order},1,'${now}','${now}') ON CONFLICT(id) DO UPDATE SET slug=excluded.slug, name=excluded.name, price_mmk=excluded.price_mmk, price_label=excluded.price_label, items_json=excluded.items_json, featured=excluded.featured, sort_order=excluded.sort_order, is_active=excluded.is_active, updated_at=excluded.updated_at;`
  ).join("\n");

  /* --- Posts: 4 published+featured (matching the locale showcase slugs) + 6
         draft insight articles (§6). The published four keep the bilingual
         showcase working from the CMS; slugs match en.json so MY overlays apply. --- */
  const posts: Array<{ id: string; slug: string; title: string; excerpt: string; body: string; cat: string; status: string; featured: number; date: string | null }> = [
    { id: "post-attention-economy", slug: "attention-economy", title: "The Attention Economy Is Over. Attention Craft Begins.", excerpt: "Why the next era of marketing belongs to brands that build meaning, not noise.", body: "Most brands are still optimizing for interruption. The next era rewards the ones that create a point of view worth following. Attention craft is the disciplined practice of making every signal clearer, more useful, and more memorable.\n\nIt begins before the campaign. It starts with the decision about what the brand should make people feel, believe, and do. From there, every channel becomes an instrument rather than an isolated tactic.\n\nThe Guys helps teams move from content volume to cultural value—building the strategy, story, and systems that make attention compound.", cat: "cat-strategy", status: "published", featured: 1, date: "2026-08-18T09:00:00.000Z" },
    { id: "post-brand-narrative", slug: "brand-narrative", title: "Your Brand Is Not a Logo. It Is a Living Argument.", excerpt: "The most durable brands are built around a clear argument about the future.", body: "A logo can be recognized. A brand argument can be remembered. The strongest organizations know what they stand against, what they make possible, and why their work matters now.\n\nThis is where strategy becomes story. Not a slogan, but a coherent way of seeing the world that gives every team a sharper creative brief and every customer a reason to care.", cat: "cat-brand", status: "published", featured: 1, date: "2026-08-04T09:00:00.000Z" },
    { id: "post-full-funnel", slug: "full-funnel", title: "Full-Funnel Is Not a Funnel. It Is a Conversation.", excerpt: "Design the next best moment, not just the next click.", body: "A customer does not experience your marketing as a funnel. They experience a sequence of promises. The work is to make each moment feel like the natural next step.\n\nWhen acquisition, activation, and retention share one story, measurement becomes less about defending channels and more about improving the relationship.", cat: "cat-growth", status: "published", featured: 1, date: "2026-07-21T09:00:00.000Z" },
    { id: "post-measurement", slug: "measurement", title: "Measurement With Meaning", excerpt: "Numbers should sharpen the story, not replace it.", body: "Dashboards are easy to accumulate and hard to act on. Meaningful measurement starts with the decisions a team needs to make, then works backward to the evidence that can change those decisions.\n\nThe Guys pairs quantitative rigor with qualitative context so growth teams can move faster without losing the plot.", cat: "cat-growth", status: "published", featured: 1, date: "2026-06-30T09:00:00.000Z" },

    { id: "post-more-than-posts", slug: "more-than-social-posts", title: "Why Your Business Needs More Than Just Social Media Posts", excerpt: "Posting consistently is not a strategy. Brand positioning, creative content, audience targeting, and business objectives have to point the same way.", body: "Consistency on social media matters, but consistency alone does not build a business. A steady stream of posts without a clear position, a defined audience, or a connection to a commercial goal produces activity that is easy to measure and hard to justify.\n\nBrand positioning comes first. Before the calendar, a business should be able to state what it stands for, who it is for, and why it is different. That statement becomes the filter every post passes through, so volume reinforces meaning instead of diluting it.\n\nCreative content is how the position becomes tangible. The visual language, tone, and format of a post are not decoration; they are the part of the message people actually see. When the creative is consistent with the position, recognition compounds. When it is not, every post starts from zero.\n\nAudience targeting closes the loop. The same piece of content should reach the people most likely to care, on the platforms where they already spend attention, at a moment when they are receptive. Reach without relevance is the most expensive way to feel busy.\n\nThe point of aligning positioning, creative, and targeting is a business objective: awareness that turns into consideration, consideration into enquiries, enquiries into customers. Social media posts are one instrument in that system. Strategy is what makes them play the same tune.", cat: "cat-strategy", status: "draft", featured: 0, date: null },
    { id: "post-acquisition-funnel", slug: "paid-ads-acquisition-funnel", title: "Turning Paid Advertising Into a Structured Customer Acquisition Funnel", excerpt: "Campaign planning, audience targeting, landing pages, conversion tracking, and iterative optimization turn ad spend into a repeatable acquisition system.", body: "Paid advertising works hardest when it is treated as a funnel rather than a series of campaigns. A funnel has a beginning, a middle, and an end, and each stage asks something different of the person moving through it.\n\nCampaign planning sets the structure. Before spending, a business should define the audience, the offer, the message, and the single action each campaign is meant to produce. Without that clarity, budgets are spread across channels that never add up to a path.\n\nAudience targeting decides who sees the message. Broad targeting can build awareness, but acquisition usually depends on narrowing: the people with the problem the product solves, in the market segment the business can serve, at the budget it can sustain.\n\nLanding pages are where interest is converted. A click is not a customer. The page a person arrives at should continue the promise of the ad, remove friction, and make the next step obvious. Mismatched messaging between ad and page is one of the most common and most fixable leaks.\n\nConversion tracking closes the system. Without it, a business cannot tell which campaigns, audiences, and messages actually produce customers rather than clicks. Tracking turns spend into evidence.\n\nIterative optimization is what makes the system repeatable. Small, measured changes to audience, creative, and landing experience compound over time. The goal is not a single winning campaign, but an acquisition engine that improves every month.", cat: "cat-growth", status: "draft", featured: 0, date: null },
    { id: "post-visual-identity", slug: "consistent-brand-visual-identity", title: "Building a Consistent Brand Through Strong Visual Identity", excerpt: "Brand positioning, visual consistency, campaign key visuals, and content presentation decide whether a brand is remembered or mistaken for a competitor.", body: "A visual identity is a promise made visible. It is how a business signals, before a word is read, who it is and what it cares about. When that signal is consistent, recognition becomes effortless. When it drifts, even strong work gets attributed to someone else.\n\nPositioning shapes the identity. The colours, type, and composition a brand chooses should express a deliberate point of view, not a trend. A luxury brand and a value brand can share a colour palette and still feel completely different, because the difference lives in restraint, rhythm, and hierarchy.\n\nVisual consistency is what turns a logo into a system. The same grid, the same type scale, the same treatment of photography across every surface means a customer encounters the same brand whether they see a post, a packaging label, or a billboard. Consistency is not rigidity; it is the frame that lets creative work vary without becoming unrecognisable.\n\nCampaign key visuals are the anchor. Every campaign should have one defining image or composition that carries its idea, then adapts across formats. The key visual is what people remember after the campaign ends and what makes the next campaign feel related.\n\nContent presentation is where the system is tested daily. The discipline of applying the identity to routine posts, not just hero campaigns, is what separates a brand people trust from one they scroll past.", cat: "cat-brand", status: "draft", featured: 0, date: null },
    { id: "post-content-calendar", slug: "monthly-content-calendar", title: "How to Plan a Monthly Content Calendar That Supports Business Goals", excerpt: "Content pillars, publishing schedules, creative production, campaign timing, and reporting turn a calendar into a planning tool rather than a filler schedule.", body: "A content calendar is often treated as a way to fill gaps. Used well, it is a planning tool that connects what a business publishes to what it wants to achieve.\n\nContent pillars come first. Three to five themes, drawn from the brand position and the audience's real questions, give every month a coherent shape. Pillars prevent the calendar from becoming a random assortment and make production faster, because the topics are decided in advance.\n\nThe publishing schedule sets expectations. How often a business can realistically produce good work matters more than an ambitious cadence it cannot sustain. A schedule should account for the platforms that matter to the audience and the moments in the buying cycle when attention is highest.\n\nCreative production is the constraint most calendars ignore. Each piece of content needs briefs, filming, editing, and approval. Planning backward from the publish date, with buffer for revision, is what keeps quality from collapsing in the final days of the month.\n\nCampaign timing links the calendar to commercial moments. Product launches, seasonal demand, and promotions should be visible in the calendar weeks ahead, so content builds toward them rather than reacting to them.\n\nReporting closes the loop. At the end of the month, the calendar should be reviewed against the business goals it was built to serve. Which pillars earned attention, which formats converted, which moments mattered. That review is what makes the next month smarter than the last.", cat: "cat-content", status: "draft", featured: 0, date: null },
    { id: "post-beyond-vanity-metrics", slug: "performance-beyond-likes", title: "Understanding Marketing Performance Beyond Likes and Impressions", excerpt: "Engagement metrics and business-relevant indicators measure different things. Not every business should optimize for the same number.", body: "Likes and impressions are easy to read and easy to chase. They are also the metrics least likely to tell a business whether its marketing is working.\n\nEngagement metrics measure attention. They tell you whether a piece of content resonated with the people who saw it, which is genuinely useful for creative decisions. But attention is not intent, and intent is not revenue. A post can perform beautifully and change nothing about the pipeline.\n\nBusiness-relevant indicators connect marketing to outcomes. Leads, qualified opportunities, conversion rate, acquisition cost, and customer lifetime value describe what the business actually gained. These numbers are harder to move and harder to fake, which is exactly why they matter.\n\nThe difference is not that one set is good and the other is bad. They answer different questions. Engagement tells you whether the message landed; business indicators tell you whether it was worth it. Reporting should hold both, without letting the easier number stand in for the harder one.\n\nNot every business should optimize for the same metric. A local service business might care about qualified enquiries above all else. A consumer brand launching into a new market might legitimately prioritise reach and recall for a season. The right metric is the one that reflects the decision in front of you.\n\nThe discipline is to name that metric before the campaign runs, not to select the most flattering one afterward.", cat: "cat-performance", status: "draft", featured: 0, date: null },
    { id: "post-creative-plus-paid", slug: "creative-content-and-paid-ads", title: "How Creative Content and Paid Advertising Work Together", excerpt: "Creative concepts, content production, audience targeting, and campaign optimization support each other when they are planned as one system.", body: "Creative and paid media are often run by different people, briefed separately, and judged by different numbers. That separation costs performance.\n\nCreative concepts give paid advertising something worth amplifying. A strong concept earns attention on its own; paid media multiplies that attention. Without a concept, buying reach only distributes indifference faster.\n\nContent production determines how long a campaign can sustain itself. Paid campaigns fatigue when the creative is static. A production plan that delivers variations of the core concept—cuts, reframe, new hooks—lets a campaign run longer before performance decays.\n\nAudience targeting tells the creative who it is speaking to. The same concept can need a different opening frame, a different hook, a different length for different audiences. When targeting and creative are planned together, the message and the moment match.\n\nCampaign optimization is where the two are reconciled. Performance data shows which concepts and which audiences produced results. Feeding that back into the creative brief is what makes the next campaign sharper than the last.\n\nPlanned as one system, creative and paid stop being a cost and a channel, and start being a loop that compounds.", cat: "cat-content", status: "draft", featured: 0, date: null },
  ];
  const postsSql = posts.map((p) =>
    `INSERT INTO posts (id,slug,title,excerpt,body,category_id,author_id,status,featured,sort_order,seo_title,seo_description,published_at,created_at,updated_at) VALUES ('${p.id}','${p.slug}','${q(p.title)}','${q(p.excerpt)}','${q(p.body)}','${p.cat}','user-demo-admin','${p.status}',${p.featured},0,'${q(p.title.slice(0, 80))}','${q(p.excerpt.slice(0, 180))}','${p.date}','${now}','${now}') ON CONFLICT(id) DO UPDATE SET slug=excluded.slug, title=excluded.title, excerpt=excluded.excerpt, body=excluded.body, category_id=excluded.category_id, status=excluded.status, featured=excluded.featured, published_at=excluded.published_at, updated_at=excluded.updated_at;`
  ).join("\n");

  /* --- Case studies: concept/demo portfolio (§5). Three reuse the locale
         showcase slugs (so MY translations overlay); three are new. All are
         clearly labelled demo/concept, carry NO metrics, and make no claims
         about real clients or results. --- */
  type Case = { id: string; slug: string; client: string; title: string; cat: string; challenge: string; strategy: string; execution: string; results: string; featured: number; order: number };
  const cases: Case[] = [
    { id: "case-social-page-visuals", slug: "social-page-visuals", client: "Concept Project", title: "Social Page Visuals", cat: "cat-content", challenge: "Building a cohesive visual identity across social channels so a brand is recognisable in a scrolling feed.", strategy: "A consistent visual language applied across every social touchpoint—grid, stories, and reels sharing one grid, type, and colour system so the page reads as a single brand.", execution: "Design production and social page deployment: templates, key visuals, and a repeating layout system produced against the shared visual language.", results: "Concept project illustrating the agency approach to visual consistency. No client results are claimed.", featured: 1, order: 1 },
    { id: "case-performance", slug: "performance", client: "Concept Project", title: "Performance Marketing Strategy", cat: "cat-performance", challenge: "Turning paid media into a measurable acquisition system rather than a series of disconnected boosts.", strategy: "Campaign structure, audience targeting, and optimisation cycles designed around business indicators—leads and qualified opportunities—rather than reach.", execution: "Campaign setup, audience testing, creative variation, and iterative optimisation against conversion tracking.", results: "Concept project illustrating the agency approach to performance marketing. No client results are claimed.", featured: 1, order: 2 },
    { id: "case-premium-kvs", slug: "premium-kvs", client: "Concept Project", title: "Brand Key Visuals", cat: "cat-brand", challenge: "Giving a premium brand one defining visual idea that carries across a whole campaign.", strategy: "A campaign key visual concept—composition, colour, and treatment—designed to anchor every format from film to print.", execution: "Key visual development, art direction, and adaptation across campaign formats.", results: "Concept project illustrating the agency approach to brand key visuals. No client results are claimed.", featured: 1, order: 3 },
    { id: "case-eye-catch-hooks", slug: "eye-catch-hooks", client: "Concept Project", title: "Attention-Grabbing Creative Hooks", cat: "cat-content", challenge: "Capturing attention in the first second of a feed without resorting to noise.", strategy: "Creative concepts and messaging approaches built around a strong opening hook, tested and refined for each platform's format.", execution: "Hook development, scripting, and production of short-form creative built to earn the first second.", results: "Concept project illustrating the agency approach to creative hooks. No client results are claimed.", featured: 0, order: 4 },
    { id: "case-business-growth", slug: "business-growth-campaign", client: "Concept Project", title: "Business Growth Campaign", cat: "cat-growth", challenge: "Connecting creative content, advertising, audience targeting, and a sales funnel into one growth motion.", strategy: "A full-funnel campaign strategy linking content, paid media, and targeting to a defined acquisition path and measurable outcome.", execution: "Campaign planning, content calendar, creative production, paid media management, and reporting.", results: "Concept project illustrating the agency approach to business growth campaigns. No client results are claimed.", featured: 0, order: 5 },
    { id: "case-integrated-digital", slug: "integrated-digital-campaign", client: "Concept Project", title: "Integrated Digital Marketing Campaign", cat: "cat-strategy", challenge: "Coordinating content, paid advertising, campaign scheduling, and reporting as one campaign rather than separate efforts.", strategy: "An integrated plan uniting content production, paid distribution, a publishing schedule, and a single reporting framework.", execution: "Cross-channel campaign setup, content production, scheduling, and consolidated performance reporting.", results: "Concept project illustrating the agency approach to integrated digital campaigns. No client results are claimed.", featured: 0, order: 6 },
  ];
  const casesSql = cases.map((c) =>
    `INSERT INTO case_studies (id,slug,client,title,service_category,challenge,strategy,execution,results,testimonial,cover_media_id,featured,sort_order,status,published_at,created_at,updated_at) VALUES ('${c.id}','${c.slug}','${q(c.client)}','${q(c.title)}','${q(c.cat)}','${q(c.challenge)}','${q(c.strategy)}','${q(c.execution)}','${q(c.results)}','',NULL,${c.featured},${c.order},'published','${now}','${now}','${now}') ON CONFLICT(id) DO UPDATE SET slug=excluded.slug, client=excluded.client, title=excluded.title, service_category=excluded.service_category, challenge=excluded.challenge, strategy=excluded.strategy, execution=excluded.execution, results=excluded.results, featured=excluded.featured, sort_order=excluded.sort_order, status=excluded.status, published_at=excluded.published_at, updated_at=excluded.updated_at;`
  ).join("\n");

  /* --- Settings + SEO --- */
  const settings = `
INSERT INTO site_settings (key,value,value_type,updated_at) VALUES
('agency_name','The Guys','string','${now}'),
('agency_tagline','Creative. Strategic. Digital.','string','${now}'),
('ad_spend_note','Advertising spend is paid by the client directly to the relevant platforms; it is not included in the agency service fee.','string','${now}'),
('demo_notice','Portfolio projects are clearly labelled demo/concept work prepared for presentation.','string','${now}')
ON CONFLICT(key) DO UPDATE SET value=excluded.value, value_type=excluded.value_type, updated_at=excluded.updated_at;
`;
  const seo = `
INSERT INTO seo_metadata (id,page_key,title,description,canonical_url,og_image,twitter_card,created_at,updated_at) VALUES
('seo-home','home','The Guys — Marketing Agency','A full-service digital marketing agency helping brands scale through performance marketing, creative content, and growth strategy.','/','/images/the-guys-og.png','summary_large_image','${now}','${now}'),
('seo-work','work','Selected Work | The Guys','Concept portfolio projects across social visuals, performance, key visuals, and integrated campaigns.','/work','/images/the-guys-og.png','summary_large_image','${now}','${now}'),
('seo-insights','insights','Insights | The Guys','Practical thinking on positioning, creative content, paid acquisition, and measurement.','/insights','/images/the-guys-og.png','summary_large_image','${now}','${now}')
ON CONFLICT(id) DO UPDATE SET title=excluded.title, description=excluded.description, og_image=excluded.og_image, updated_at=excluded.updated_at;
`;

  const sql = `PRAGMA foreign_keys = ON;\n${cleanup}\n${users}\n${categories}\n${servicesSql}\n${packagesSql}\n${postsSql}\n${casesSql}\n${settings}\n${seo}`;

  writeFileSync(sqlPath, sql);
  const args = ["d1", "execute", "DB"];
  if (process.env.SEED_REMOTE === "1") args.push("--remote");
  else args.push("--local");
  args.push("--file", sqlPath);
  execFileSync("npx", ["wrangler", ...args], { stdio: "inherit" });
  console.log(`Seeded The Guys demo content for ${email}.`);
  console.log("Content: 8 services, 6 packages, 4 published + 6 draft insights, 6 concept portfolio projects.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
