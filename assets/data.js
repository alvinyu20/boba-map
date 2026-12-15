// Shared data helpers for all pages.
export const REPO = "alvinyu20/boba-map";
export const TZ = { seattle: "America/Los_Angeles", eastside: "America/Los_Angeles", southside: "America/Los_Angeles", taipei: "Asia/Taipei", taichung: "Asia/Taipei", tainan: "Asia/Taipei", chiayi: "Asia/Taipei", kaohsiung: "Asia/Taipei" };
export const REGION_LABELS = { seattle: "Seattle", eastside: "Eastside", southside: "Southside", taipei: "Taipei", taichung: "Taichung", tainan: "Tainan", chiayi: "Chiayi", kaohsiung: "Kaohsiung" };
export const RATING_LABELS = {
  "taste-verified": "Taste-verified",
  strong: "Strong quality signals",
  some: "Some quality signals",
  unknown: "Quality unknown",
};
export const STALE_DAYS = 90;
export const REVIEW_CONFIDENCE = 0.7;

export async function loadAll() {
  const get = (p) => fetch(p, { cache: "no-cache" }).then((r) => {
    if (!r.ok) throw new Error(`${p}: ${r.status}`);
    return r.json();
  });
  const [taxonomy, shopsDoc, tastingsDoc, changelog] = await Promise.all([
    get("data/taxonomy.json"), get("data/shops.json"), get("data/tastings.json"), get("data/changelog.json"),
  ]);
  const tagIndex = {};
  for (const g of taxonomy.groups) for (const t of g.tags) tagIndex[`${g.id}:${t.id}`] = { ...t, group: g.id, groupLabel: g.label };
  const tastingsByShop = {};
  for (const e of tastingsDoc.entries) (tastingsByShop[e.shop_id] ||= []).push(e);
  const shops = shopsDoc.shops.map((s) => enrich(s, tagIndex, tastingsByShop[s.id] || []));
  return { taxonomy, tagIndex, shops, tastings: tastingsDoc.entries, changelog: changelog.entries, updated: shopsDoc.updated };
}

function enrich(s, tagIndex, tastings) {
  const tags = s.tags.map((t) => ({ ...t, meta: tagIndex[t.tag] || null }));
  return { ...s, tags, tastings, rating: qualityRating(tags, tastings), sweetness: sweetnessCalibration(tastings) };
}

export function qualityRating(tags, tastings) {
  if (tastings.some((t) => (t.scores?.tea_flavor ?? 0) >= 4)) return "taste-verified";
  const n = tags.filter((t) => t.tag.startsWith("quality:") && t.tag !== "quality:taste-verified" && t.confidence >= REVIEW_CONFIDENCE).length;
  return n >= 2 ? "strong" : n === 1 ? "some" : "unknown";
}

// Average gap between what the drink tasted like and the sugar level ordered.
export function sweetnessCalibration(tastings) {
  const pts = tastings.filter((t) => Number.isFinite(t.sugar_ordered_pct) && Number.isFinite(t.sweetness_perceived_pct));
  if (!pts.length) return null;
  const gap = pts.reduce((a, t) => a + (t.sweetness_perceived_pct - t.sugar_ordered_pct), 0) / pts.length;
  const r = Math.round(gap);
  const label = Math.abs(r) <= 10 ? "True to level" : r > 0 ? `Runs sweet (+${r}%)` : `Runs light (${r}%)`;
  return { gap: r, n: pts.length, label };
}

const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
// Returns true/false, or null when hours are unknown.
export function openNow(shop, now = new Date()) {
  const h = shop.hours;
  if (!h) return null;
  const tz = TZ[shop.region] || "America/Los_Angeles";
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .formatToParts(now).map((p) => [p.type, p.value]));
  const day = parts.weekday.slice(0, 3).toLowerCase();
  const mins = parseInt(parts.hour, 10) * 60 + parseInt(parts.minute, 10);
  const toM = (s) => { const [a, b] = s.split(":").map(Number); return a * 60 + b; };
  const prev = DAYS[(DAYS.indexOf(day) + 6) % 7];
  for (const [o, c] of h[day] || []) {
    const om = toM(o), cm = toM(c);
    if (cm > om ? mins >= om && mins < cm : mins >= om) return true; // closing after midnight handled below
  }
  for (const [o, c] of h[prev] || []) {
    const om = toM(o), cm = toM(c);
    if (cm <= om && mins < cm) return true; // yesterday's late-night window spilling into today
  }
  return false;
}

export function needsReview(t) {
  if (t.reviewed) return false;
  return t.level === "specialty" || t.tag.startsWith("quality:") || t.confidence < REVIEW_CONFIDENCE;
}

export function daysSince(iso, now = new Date()) {
  if (!iso) return Infinity;
  return Math.floor((now - new Date(iso + "T00:00:00")) / 86400000);
}
export const isStale = (s) => daysSince(s.last_menu_scan) > STALE_DAYS;

export function mapsUrl(s) {
  const q = encodeURIComponent(s.address ? `${s.name}, ${s.address}` : (s.lat != null ? `${s.lat},${s.lng}` : s.name));
  return `https://www.google.com/maps/search/?api=1&query=${q}` + (s.ids?.google_place_id ? `&query_place_id=${s.ids.google_place_id}` : "");
}

export function tastingIssueUrl(s) {
  const p = new URLSearchParams({ template: "tasting.yml", title: `Tasting: ${s.name}`, shop_id: s.id, labels: "tasting" });
  return `https://github.com/${REPO}/issues/new?${p}`;
}

export function shopIssueUrl(s) {
  const p = new URLSearchParams({ template: "correction.yml", title: `Correction: ${s.name}`, shop_id: s.id });
  return `https://github.com/${REPO}/issues/new?${p}`;
}

export const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };
