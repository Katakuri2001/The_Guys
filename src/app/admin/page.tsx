"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export const dynamic = "force-dynamic";

interface DashboardStats {
  publishedContent: number;
  drafts: number;
  caseStudies: number;
  leads: number;
  publishedCaseStudies: number;
  featuredPosts: number;
  featuredCases: number;
  activePackages: number;
  activeServices: number;
  newLeads: number;
  overdueFollowUps: number;
  scheduledContent: number;
  period: {
    days: number;
    current: { leads: number; publishedContent: number };
    previous: { leads: number; publishedContent: number };
  };
  recentActivity: Array<{
    id: string;
    actorUserId: string | undefined;
    action: string;
    entityType: string;
    entityId: string | undefined;
    metadata: Record<string, unknown>;
    createdAt: string;
  }>;
}

/* Featured homepage rows, fetched in full so a toggle can send the complete
   record the admin PUT route expects (it replaces rather than merges). */
interface FeaturedPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body?: string;
  status: string;
  featured: boolean;
  sortOrder?: number;
  categoryId?: string;
  coverMediaId?: string;
  category?: string | { id: string; name?: string } | null;
  seoTitle?: string;
  seoDescription?: string;
  publishedAt: string | null;
}

interface FeaturedCase {
  id: string;
  slug: string;
  client: string;
  title: string;
  serviceCategory: string;
  status: string;
  featured: boolean;
  sortOrder?: number;
  coverMediaId?: string;
  challenge?: string;
  strategy?: string;
  execution?: string;
  results?: string;
  testimonial?: string;
  metrics?: Array<{ label: string; value: string }>;
  publishedAt: string | null;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [posts, setPosts] = useState<FeaturedPost[]>([]);
  const [cases, setCases] = useState<FeaturedCase[]>([]);
  const [busy, setBusy] = useState(false);
  /* Bumped after a successful toggle so the effect below re-reads both the
     overview and the homepage rows without calling setState from a handler. */
  const [refreshKey, setRefreshKey] = useState(0);
  const [days, setDays] = useState("30");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch(`/api/admin/overview?days=${days}`, {
          headers: { "Content-Type": "application/json" },
        });
        if (response.status === 401) {
          window.location.href = "/admin/login";
          return;
        }
        if (!response.ok) throw new Error("Failed to load dashboard");
        const body = (await response.json()) as { ok: boolean; data: DashboardStats };
        if (!body.ok) throw new Error("Failed to load dashboard");
        if (!cancelled) setStats(body.data);
      } catch {
        if (!cancelled) setError("Unable to load dashboard overview.");
      } finally {
        if (!cancelled) setLoading(false);
      }

      try {
        const [postRes, caseRes] = await Promise.all([
          fetch("/api/admin/posts", { headers: { "Content-Type": "application/json" } }),
          fetch("/api/admin/case-studies", { headers: { "Content-Type": "application/json" } }),
        ]);
        if (cancelled) return;
        if (!postRes.ok || !caseRes.ok) throw new Error("Unable to load homepage content.");
        const [postBody, caseBody] = await Promise.all([
          postRes.json() as Promise<{ data?: FeaturedPost[] }>,
          caseRes.json() as Promise<{ data?: FeaturedCase[] }>,
        ]);
        if (!cancelled) {
          setPosts(postBody.data ?? []);
          setCases(caseBody.data ?? []);
        }
      } catch {
        if (!cancelled) setError("Unable to load homepage content.");
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [refreshKey, days]);

  /* Both admin PUT routes validate and write the whole record, so a toggle
     spreads the current row and overrides only `featured`. */
  async function togglePost(post: FeaturedPost) {
    setBusy(true);
    setError("");
    try {
      const categoryId =
        post.categoryId ??
        (typeof post.category === "object" && post.category ? post.category.id : (post.category as string) ?? "");
      const response = await fetch(`/api/admin/posts/${post.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: post.slug,
          title: post.title,
          excerpt: post.excerpt,
          body: post.body ?? "",
          categoryId,
          coverMediaId: post.coverMediaId ?? "",
          status: post.status,
          featured: !post.featured,
          sortOrder: post.sortOrder ?? 0,
          seoTitle: post.seoTitle ?? post.title,
          seoDescription: post.seoDescription ?? post.excerpt,
          publishedAt: post.publishedAt ?? "",
        }),
      });
      if (!response.ok) throw new Error("Failed to update post.");
      setRefreshKey((key) => key + 1);
    } catch {
      setError("Unable to update featured post. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function toggleCase(c: FeaturedCase) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/case-studies/${c.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: c.slug,
          client: c.client,
          title: c.title,
          serviceCategory: c.serviceCategory,
          challenge: c.challenge ?? "",
          strategy: c.strategy ?? "",
          execution: c.execution ?? "",
          results: c.results ?? "",
          testimonial: c.testimonial ?? "",
          coverMediaId: c.coverMediaId ?? "",
          status: c.status,
          featured: !c.featured,
          sortOrder: c.sortOrder ?? 0,
          publishedAt: c.publishedAt ?? "",
          metrics: c.metrics ?? [],
        }),
      });
      if (!response.ok) throw new Error("Failed to update case study.");
      setRefreshKey((key) => key + 1);
    } catch {
      setError("Unable to update featured case study. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="admin-page">
        <div className="admin-skeleton-screen">
          <div className="admin-skeleton-line" />
          <div className="admin-skeleton-line" />
          <div className="admin-skeleton-line" />
        </div>
      </div>
    );
  }

  const publishedCases = cases.filter((c) => c.status === "published");
  const publishedPosts = posts.filter((p) => p.status === "published");
  const featuredCases = publishedCases.filter((c) => c.featured);
  const featuredPosts = publishedPosts.filter((p) => p.featured);

  return (
    <div className="admin-page">
      <div className="admin-dashboard-shell">
        <aside className="admin-sidebar-placeholder" />
        <div className="admin-main">
          <header className="admin-page-header">
            <div className="admin-page-header-content">
              <h1 className="admin-page-title">Dashboard</h1>
              <p className="admin-page-subtitle">
                Overview of content, leads, and case studies.
              </p>
            </div>
            <label className="admin-field">
              <span>Compare period</span>
              <select value={days} onChange={(event) => setDays(event.target.value)} aria-label="Dashboard comparison period">
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 90 days</option>
              </select>
            </label>
          </header>

          {error && <div className="admin-error" role="alert">{error}</div>}

          <section className="admin-recent-activity" aria-labelledby="admin-quick-actions">
            <h2 className="admin-section-title" id="admin-quick-actions">Quick Actions</h2>
            <div className="admin-activity-list glass-surface">
              <div className="admin-activity-item">
                <Link className="admin-cell-link" href="/admin/content">Create or review posts</Link>
                <span className="admin-activity-entity">{stats?.drafts ?? 0} drafts</span>
              </div>
              <div className="admin-activity-item">
                <Link className="admin-cell-link" href="/admin/leads">Review lead inbox</Link>
                <span className="admin-activity-entity">{stats?.newLeads ?? 0} new · {stats?.overdueFollowUps ?? 0} overdue follow-ups</span>
              </div>
              <div className="admin-activity-item">
                <Link className="admin-cell-link" href="/admin/content">Review scheduled content</Link>
                <span className="admin-activity-entity">{stats?.scheduledContent ?? 0} scheduled items</span>
              </div>
              <div className="admin-activity-item">
                <Link className="admin-cell-link" href="/admin/activity">View activity log</Link>
                <span className="admin-activity-entity">Recent admin changes</span>
              </div>
            </div>
          </section>

          <section className="admin-recent-activity" aria-labelledby="admin-trends">
            <h2 className="admin-section-title" id="admin-trends">Recent Trends · {stats?.period.days ?? days} days vs previous period</h2>
            <div className="admin-stats-grid admin-stats-grid-secondary">
              <div className="admin-stat-card glass-surface">
                <div className="admin-stat-label">New Leads</div>
                <div className="admin-stat-value">{stats?.period.current.leads ?? 0}</div>
                <div className="admin-cell-muted">Previous: {stats?.period.previous.leads ?? 0}</div>
              </div>
              <div className="admin-stat-card glass-surface">
                <div className="admin-stat-label">Published Content</div>
                <div className="admin-stat-value">{stats?.period.current.publishedContent ?? 0}</div>
                <div className="admin-cell-muted">Previous: {stats?.period.previous.publishedContent ?? 0}</div>
              </div>
            </div>
          </section>

          <div className="admin-stats-grid admin-stats-grid-primary">
            <div className="admin-stat-card glass-surface">
              <div className="admin-stat-label">Published Posts</div>
              <div className="admin-stat-value">{stats?.publishedContent ?? 0}</div>
            </div>
            <div className="admin-stat-card glass-surface">
              <div className="admin-stat-label">Drafts</div>
              <div className="admin-stat-value">{stats?.drafts ?? 0}</div>
            </div>
            <div className="admin-stat-card glass-surface">
              <div className="admin-stat-label">Case Studies</div>
              <div className="admin-stat-value">{stats?.caseStudies ?? 0}</div>
            </div>
            <div className="admin-stat-card glass-surface">
              <div className="admin-stat-label">Leads</div>
              <div className="admin-stat-value">{stats?.leads ?? 0}</div>
            </div>
          </div>

          <div className="admin-stats-grid admin-stats-grid-secondary">
            <div className="admin-stat-card glass-surface">
              <div className="admin-stat-label">Published Case Studies</div>
              <div className="admin-stat-value">{stats?.publishedCaseStudies ?? 0}</div>
            </div>
            <div className="admin-stat-card glass-surface">
              <div className="admin-stat-label">Active Packages</div>
              <div className="admin-stat-value">{stats?.activePackages ?? 0}</div>
            </div>
            <div className="admin-stat-card glass-surface">
              <div className="admin-stat-label">Active Services</div>
              <div className="admin-stat-value">{stats?.activeServices ?? 0}</div>
            </div>
            <div className="admin-stat-card glass-surface">
              <div className="admin-stat-label">Featured Work</div>
              <div className="admin-stat-value">{stats?.featuredCases ?? 0}</div>
            </div>
            <div className="admin-stat-card glass-surface">
              <div className="admin-stat-label">Featured Insights</div>
              <div className="admin-stat-value">{stats?.featuredPosts ?? 0}</div>
            </div>
          </div>

          {/* Homepage curation — the rows below drive what the public home
              page shows in Featured Work and Featured Insights. Published
              rows stay in one stable list (API order) so toggling never
              reorders the rows under the cursor; the switch itself signals
              whether a row is on the homepage. */}
          <div className="admin-recent-activity">
            <h2 className="admin-section-title">Homepage</h2>
            <div className="admin-activity-list glass-surface">
              <div className="admin-homegroup">
                <div className="admin-homegroup-title">
                  Work on Homepage ({featuredCases.length}/{publishedCases.length} featured)
                </div>
                {publishedCases.length === 0 ? (
                  <p className="admin-empty-text">No published case studies yet.</p>
                ) : (
                  publishedCases.map((c) => (
                    <div key={c.id} className="admin-activity-item">
                      <div className={`admin-activity-action ${c.featured ? "" : "admin-cell-muted"}`}>
                        {c.title}
                      </div>
                      <div className="admin-activity-entity">{c.slug}</div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={c.featured}
                        disabled={busy}
                        onClick={() => toggleCase(c)}
                        className={`admin-badge admin-badge-featured ${c.featured ? "is-on" : "is-off"}`}
                        title={c.featured ? "Remove from the homepage" : "Show on the homepage"}
                      >
                        {c.featured ? "Featured" : "—"}
                      </button>
                    </div>
                  ))
                )}
              </div>

              <div className="admin-homegroup">
                <div className="admin-homegroup-title">
                  Insights on Homepage ({featuredPosts.length}/{publishedPosts.length} featured)
                </div>
                {publishedPosts.length === 0 ? (
                  <p className="admin-empty-text">No published posts yet.</p>
                ) : (
                  publishedPosts.map((p) => (
                    <div key={p.id} className="admin-activity-item">
                      <div className={`admin-activity-action ${p.featured ? "" : "admin-cell-muted"}`}>
                        {p.title}
                      </div>
                      <div className="admin-activity-entity">{p.slug}</div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={p.featured}
                        disabled={busy}
                        onClick={() => togglePost(p)}
                        className={`admin-badge admin-badge-featured ${p.featured ? "is-on" : "is-off"}`}
                        title={p.featured ? "Remove from the homepage" : "Show on the homepage"}
                      >
                        {p.featured ? "Featured" : "—"}
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="admin-recent-activity">
            <h2 className="admin-section-title">Recent Activity</h2>
            <div className="admin-activity-list glass-surface">
              {stats?.recentActivity?.length ? (
                stats.recentActivity.map((activity) => (
                  <div key={activity.id} className="admin-activity-item">
                    <div className="admin-activity-action">{activity.action}</div>
                    <div className="admin-activity-entity">{activity.entityType}</div>
                    <div className="admin-activity-time">
                      {new Date(activity.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                ))
              ) : (
                <div className="admin-empty">
                  <p>No recent activity.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
