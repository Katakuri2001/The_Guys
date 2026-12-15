import { getDb } from "@/lib/db";
import type {
  Campaign,
  CaseStudy,
  CaseStudyMetric,
  Category,
  DashboardOverview,
  Lead,
  Media,
  Package,
  Post,
  Service,
  SiteSetting,
  Status,
  Testimonial,
  User,
} from "@/lib/types";

type Row = Record<string, unknown>;

const toBoolean = (value: unknown): boolean => Number(value) === 1;
const toNumber = (value: unknown, fallback = 0): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};
const optionalString = (value: unknown): string | undefined =>
  typeof value === "string" && value.length > 0 ? value : undefined;

export function mapUser(row: Row): User {
  return {
    id: String(row.id),
    email: String(row.email),
    displayName: String(row.display_name),
    role: String(row.role) as User["role"],
    isActive: toBoolean(row.is_active),
    mustChangePassword: toBoolean(row.must_change_password),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function mapCategory(row: Row): Category {
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    description: String(row.description),
    sortOrder: toNumber(row.sort_order),
  };
}

export function mapService(row: Row): Service {
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    tagline: String(row.tagline),
    description: String(row.description),
    icon: String(row.icon),
    accent: String(row.accent),
    sortOrder: toNumber(row.sort_order),
    isActive: toBoolean(row.is_active),
  };
}

export function mapMedia(row: Row): Media {
  return {
    id: String(row.id),
    filename: String(row.filename),
    originalName: String(row.original_name),
    mimeType: String(row.mime_type),
    size: toNumber(row.size),
    r2Key: String(row.r2_key),
    url: String(row.url),
    altText: String(row.alt_text),
    createdAt: String(row.created_at),
  };
}

export function mapPost(row: Row, extras: { category?: Category; author?: User; cover?: Media | null } = {}): Post {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    excerpt: String(row.excerpt),
    body: String(row.body),
    categoryId: String(row.category_id),
    category: extras.category,
    authorId: String(row.author_id),
    author: extras.author ? { id: extras.author.id, displayName: extras.author.displayName, email: extras.author.email } : undefined,
    coverMediaId: optionalString(row.cover_media_id),
    cover: extras.cover,
    status: String(row.status) as Status,
    featured: toBoolean(row.featured),
    sortOrder: toNumber(row.sort_order),
    seoTitle: String(row.seo_title),
    seoDescription: String(row.seo_description),
    publishedAt: optionalString(row.published_at),
    scheduledAt: optionalString(row.scheduled_at),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function mapMetric(row: Row): CaseStudyMetric {
  return {
    id: String(row.id),
    caseStudyId: String(row.case_study_id),
    label: String(row.label),
    value: String(row.value),
    sortOrder: toNumber(row.sort_order),
  };
}

export function mapCaseStudy(row: Row, extras: { metrics?: CaseStudyMetric[]; cover?: Media | null } = {}): CaseStudy {
  return {
    id: String(row.id),
    slug: String(row.slug),
    client: String(row.client),
    title: String(row.title),
    serviceCategory: String(row.service_category),
    challenge: String(row.challenge),
    strategy: String(row.strategy),
    execution: String(row.execution),
    results: String(row.results),
    testimonial: String(row.testimonial),
    coverMediaId: optionalString(row.cover_media_id),
    cover: extras.cover,
    featured: toBoolean(row.featured),
    sortOrder: toNumber(row.sort_order),
    status: String(row.status) as Status,
    metrics: extras.metrics ?? [],
    publishedAt: optionalString(row.published_at),
    scheduledAt: optionalString(row.scheduled_at),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function mapPackage(row: Row): Package {
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    priceMmk: toNumber(row.price_mmk),
    priceLabel: String(row.price_label),
    items: safeJsonArray(row.items_json),
    featured: toBoolean(row.featured),
    sortOrder: toNumber(row.sort_order),
    isActive: toBoolean(row.is_active),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function safeJsonArray(value: unknown): string[] {
  if (typeof value !== "string") return [];
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}

export function mapTestimonial(row: Row): Testimonial {
  return {
    id: String(row.id),
    name: String(row.name),
    role: String(row.role),
    company: String(row.company),
    quote: String(row.quote),
    caseStudyId: optionalString(row.case_study_id),
    featured: toBoolean(row.featured),
    sortOrder: toNumber(row.sort_order),
  };
}

export function mapLead(row: Row): Lead {
  return {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    company: String(row.company),
    service: String(row.service),
    message: String(row.message),
    status: String(row.status) as Lead["status"],
    internalNote: String(row.internal_note ?? ""),
    assigneeUserId: optionalString(row.assignee_user_id),
    assigneeName: optionalString(row.assignee_name),
    followUpAt: optionalString(row.follow_up_at),
    followUpOverdue: toBoolean(row.follow_up_overdue),
    createdAt: String(row.created_at),
  };
}

export function mapCampaign(row: Row): Campaign {
  return {
    id: String(row.id),
    name: String(row.name),
    service: String(row.service),
    status: String(row.status) as Campaign["status"],
    objective: String(row.objective),
    budgetCents: toNumber(row.budget_cents),
    startDate: optionalString(row.start_date),
    endDate: optionalString(row.end_date),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export function mapSetting(row: Row): SiteSetting {
  return {
    key: String(row.key),
    value: String(row.value),
    valueType: String(row.value_type) as SiteSetting["valueType"],
    updatedAt: String(row.updated_at),
  };
}

/* `activeOnly` narrows to rows an administrator marked public. The admin
   console must see every row (including hidden ones) to manage them, so only
   the public /api/services caller opts in. */
export async function getServices(options?: { activeOnly?: boolean }): Promise<Service[]> {
  const where = options?.activeOnly ? "WHERE is_active = 1" : "";
  const db = await getDb();
  const result = await db.prepare(`SELECT * FROM services ${where} ORDER BY sort_order ASC`).all<Row>();
  return result.results.map(mapService);
}

export async function getPackages(options?: { activeOnly?: boolean }): Promise<Package[]> {
  const where = options?.activeOnly ? "WHERE is_active = 1" : "";
  const db = await getDb();
  const result = await db.prepare(`SELECT * FROM packages ${where} ORDER BY sort_order ASC`).all<Row>();
  return result.results.map(mapPackage);
}

export async function getPackageBySlug(slug: string): Promise<Package | null> {
  const db = await getDb();
  const result = await db.prepare("SELECT * FROM packages WHERE slug = ?").bind(slug).first<Row>();
  return result ? mapPackage(result) : null;
}

export async function getCategories(): Promise<Category[]> {
  const db = await getDb();
  const result = await db.prepare("SELECT * FROM categories ORDER BY sort_order ASC").all<Row>();
  return result.results.map(mapCategory);
}

export async function getPosts(options?: { status?: Status; category?: string; search?: string; limit?: number; featured?: boolean }): Promise<Post[]> {
  const conditions: string[] = [];
  const params: Array<string | number> = [];
  if (options?.status) {
    conditions.push("p.status = ?");
    params.push(options.status);
    if (options.status === "published") {
      conditions.push("(p.published_at IS NULL OR p.published_at <= ?)");
      params.push(new Date().toISOString());
    }
  }
  if (options?.category) {
    conditions.push("c.slug = ?");
    params.push(options.category);
  }
  if (options?.featured !== undefined) {
    conditions.push("p.featured = ?");
    params.push(options.featured ? 1 : 0);
  }
  if (options?.search) {
    conditions.push("(p.title LIKE ? OR p.excerpt LIKE ? OR p.body LIKE ?)");
    const search = `%${options.search}%`;
    params.push(search, search, search);
  }
  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const limit = Math.min(Math.max(options?.limit ?? 50, 1), 100);
  const db = await getDb();
  const result = await db
    .prepare(`SELECT p.*, c.slug AS category_slug, c.name AS category_name FROM posts p JOIN categories c ON c.id = p.category_id ${where} ORDER BY COALESCE(p.published_at, p.created_at) DESC LIMIT ?`)
    .bind(...params, limit)
    .all<Row>();
  const categories = await getCategories();
  return result.results.map((row) => {
    const category = categories.find((item) => item.slug === row.category_slug);
    return mapPost(row, { category });
  });
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const db = await getDb();
  const result = await db
    .prepare(`SELECT p.*, c.slug AS category_slug, c.name AS category_name FROM posts p JOIN categories c ON c.id = p.category_id WHERE p.slug = ? AND p.status = 'published' AND (p.published_at IS NULL OR p.published_at <= ?)`)
    .bind(slug, new Date().toISOString())
    .first<Row>();
  if (!result) return null;
  const categories = await getCategories();
  const category = categories.find((item) => item.slug === result.category_slug);
  return mapPost(result, { category });
}

export async function getCaseStudies(options?: { status?: Status; featured?: boolean }): Promise<CaseStudy[]> {
  const conditions: string[] = [];
  const params: Array<string | number> = [];
  if (options?.status) {
    conditions.push("cs.status = ?");
    params.push(options.status);
    if (options.status === "published") {
      conditions.push("(cs.published_at IS NULL OR cs.published_at <= ?)");
      params.push(new Date().toISOString());
    }
  }
  if (options?.featured !== undefined) {
    conditions.push("cs.featured = ?");
    params.push(options.featured ? 1 : 0);
  }
  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const db = await getDb();
  const result = await db
    .prepare(`SELECT cs.* FROM case_studies cs ${where} ORDER BY COALESCE(cs.published_at, cs.created_at) DESC`)
    .bind(...params)
    .all<Row>();
  return Promise.all(result.results.map(async (row) => {
    const metrics = await getCaseStudyMetrics(String(row.id));
    return mapCaseStudy(row, { metrics });
  }));
}

async function getCaseStudyMetrics(caseStudyId: string): Promise<CaseStudyMetric[]> {
  const db = await getDb();
  const result = await db
    .prepare("SELECT * FROM case_study_metrics WHERE case_study_id = ? ORDER BY sort_order ASC")
    .bind(caseStudyId)
    .all<Row>();
  return result.results.map(mapMetric);
}

export async function getCaseStudyBySlug(slug: string): Promise<CaseStudy | null> {
  const db = await getDb();
  const result = await db.prepare("SELECT * FROM case_studies WHERE slug = ? AND status = 'published' AND (published_at IS NULL OR published_at <= ?)").bind(slug, new Date().toISOString()).first<Row>();
  if (!result) return null;
  const metrics = await getCaseStudyMetrics(String(result.id));
  return mapCaseStudy(result, { metrics });
}

export async function getTestimonials(featuredOnly = false): Promise<Testimonial[]> {
  const db = await getDb();
  const result = await db
    .prepare("SELECT * FROM testimonials WHERE featured = ? ORDER BY sort_order ASC")
    .bind(featuredOnly ? 1 : 0)
    .all<Row>();
  return result.results.map(mapTestimonial);
}

export async function getLeads(): Promise<Lead[]> {
  const db = await getDb();
  const result = await db.prepare(
    "SELECT l.*, u.display_name AS assignee_name, CASE WHEN l.follow_up_at IS NOT NULL AND l.follow_up_at < ? AND l.status != 'closed' THEN 1 ELSE 0 END AS follow_up_overdue FROM leads l LEFT JOIN users u ON u.id = l.assignee_user_id ORDER BY l.created_at DESC",
  ).bind(new Date().toISOString()).all<Row>();
  return result.results.map(mapLead);
}

export async function getCampaigns(): Promise<Campaign[]> {
  const db = await getDb();
  const result = await db.prepare("SELECT * FROM campaigns ORDER BY created_at DESC").all<Row>();
  return result.results.map(mapCampaign);
}

export async function getSettings(): Promise<Record<string, SiteSetting>> {
  const db = await getDb();
  const result = await db.prepare("SELECT * FROM site_settings ORDER BY key ASC").all<Row>();
  return Object.fromEntries(result.results.map((row) => {
    const setting = mapSetting(row);
    return [setting.key, setting];
  }));
}

export async function getDashboardOverview(days = 30): Promise<DashboardOverview> {
  const db = await getDb();
  const now = new Date();
  const currentStart = new Date(now.getTime() - days * 24 * 60 * 60 * 1000).toISOString();
  const previousStart = new Date(now.getTime() - 2 * days * 24 * 60 * 60 * 1000).toISOString();
  const nowIso = now.toISOString();
  const [publishedContent, drafts, caseStudies, leads, publishedCaseStudies, featuredPosts, featuredCases, activePackages, activeServices, newLeads, overdueFollowUps, scheduledContent, currentLeads, previousLeads, currentPublished, previousPublished, activity] = await Promise.all([
    db.prepare("SELECT COUNT(*) AS count FROM posts WHERE status = 'published' AND (published_at IS NULL OR published_at <= ?)").bind(nowIso).first<Row>(),
    db.prepare("SELECT COUNT(*) AS count FROM posts WHERE status = 'draft'").first<Row>(),
    db.prepare("SELECT COUNT(*) AS count FROM case_studies").first<Row>(),
    db.prepare("SELECT COUNT(*) AS count FROM leads").first<Row>(),
    db.prepare("SELECT COUNT(*) AS count FROM case_studies WHERE status = 'published' AND (published_at IS NULL OR published_at <= ?)").bind(nowIso).first<Row>(),
    db.prepare("SELECT COUNT(*) AS count FROM posts WHERE status = 'published' AND featured = 1 AND (published_at IS NULL OR published_at <= ?)").bind(nowIso).first<Row>(),
    db.prepare("SELECT COUNT(*) AS count FROM case_studies WHERE status = 'published' AND featured = 1 AND (published_at IS NULL OR published_at <= ?)").bind(nowIso).first<Row>(),
    db.prepare("SELECT COUNT(*) AS count FROM packages WHERE is_active = 1").first<Row>(),
    db.prepare("SELECT COUNT(*) AS count FROM services WHERE is_active = 1").first<Row>(),
    db.prepare("SELECT COUNT(*) AS count FROM leads WHERE status = 'new'").first<Row>(),
    db.prepare("SELECT COUNT(*) AS count FROM leads WHERE follow_up_at IS NOT NULL AND follow_up_at < ? AND status != 'closed'").bind(nowIso).first<Row>(),
    db.prepare("SELECT (SELECT COUNT(*) FROM posts WHERE status = 'draft' AND scheduled_at > ?) + (SELECT COUNT(*) FROM case_studies WHERE status = 'draft' AND scheduled_at > ?) AS count").bind(nowIso, nowIso).first<Row>(),
    db.prepare("SELECT COUNT(*) AS count FROM leads WHERE created_at >= ? AND created_at <= ?").bind(currentStart, nowIso).first<Row>(),
    db.prepare("SELECT COUNT(*) AS count FROM leads WHERE created_at >= ? AND created_at < ?").bind(previousStart, currentStart).first<Row>(),
    db.prepare("SELECT (SELECT COUNT(*) FROM posts WHERE status = 'published' AND published_at >= ? AND published_at <= ?) + (SELECT COUNT(*) FROM case_studies WHERE status = 'published' AND published_at >= ? AND published_at <= ?) AS count").bind(currentStart, nowIso, currentStart, nowIso).first<Row>(),
    db.prepare("SELECT (SELECT COUNT(*) FROM posts WHERE status = 'published' AND published_at >= ? AND published_at < ?) + (SELECT COUNT(*) FROM case_studies WHERE status = 'published' AND published_at >= ? AND published_at < ?) AS count").bind(previousStart, currentStart, previousStart, currentStart).first<Row>(),
    db.prepare("SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 8").all<Row>(),
  ]);
  return {
    publishedContent: toNumber(publishedContent?.count),
    drafts: toNumber(drafts?.count),
    caseStudies: toNumber(caseStudies?.count),
    leads: toNumber(leads?.count),
    publishedCaseStudies: toNumber(publishedCaseStudies?.count),
    featuredPosts: toNumber(featuredPosts?.count),
    featuredCases: toNumber(featuredCases?.count),
    activePackages: toNumber(activePackages?.count),
    activeServices: toNumber(activeServices?.count),
    newLeads: toNumber(newLeads?.count),
    overdueFollowUps: toNumber(overdueFollowUps?.count),
    scheduledContent: toNumber(scheduledContent?.count),
    period: {
      days,
      current: { leads: toNumber(currentLeads?.count), publishedContent: toNumber(currentPublished?.count) },
      previous: { leads: toNumber(previousLeads?.count), publishedContent: toNumber(previousPublished?.count) },
    },
    recentActivity: activity.results.map((row) => ({
      id: String(row.id),
      actorUserId: optionalString(row.actor_user_id),
      action: String(row.action),
      entityType: String(row.entity_type),
      entityId: optionalString(row.entity_id),
      metadata: safeJson(row.metadata_json),
      createdAt: String(row.created_at),
    })),
  };
}

function safeJson(value: unknown): Record<string, unknown> {
  if (typeof value !== "string") return {};
  try {
    const parsed: unknown = JSON.parse(value);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed as Record<string, unknown> : {};
  } catch {
    return {};
  }
}
