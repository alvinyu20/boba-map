import Fuse from "../vendor/fuse.min.mjs";
import { loadAll, openNow, mapsUrl, tastingIssueUrl, shopIssueUrl, esc, host, RATING_LABELS, REGION_LABELS, isStale } from "./data.js";

const RATING_COLORS = { "taste-verified": "#3f5f22", strong: "#7fa250", some: "#d99a3d", unknown: "#a89a8b" };
const GROUP_ORDER = ["drink", "topping", "tea", "quality", "option", "shop"];

const state = { q: "", tags: new Set(), ratings: new Set(), regions: new Set(), openNow: false, specialtyOnly: false, verifiedOnly: false, selected: null };
let D, fuse, map;

init().catch((e) => {
  document.getElementById("list").innerHTML = `<div class="empty">Couldn't load data: ${esc(e.message)}</div>`;
  console.error(e);
});

async function init() {
  D = await loadAll();
  fuse = new Fuse(D.shops.map((s) => ({
    id: s.id, name: s.name, name_zh: s.name_zh || "", neighborhood: s.neighborhood || "", chain: s.chain || "",
    signature: s.signature_drink?.name || "",
    tags: s.tags.map((t) => t.meta?.label || "").join(" "),
    keywords: s.tags.flatMap((t) => t.meta?.keywords || []).join(" "),
    evidence: s.tags.map((t) => t.evidence).join(" "),
  })), {
    keys: [{ name: "name", weight: 3 }, { name: "name_zh", weight: 2 }, { name: "signature", weight: 2 }, { name: "tags", weight: 2 },
      { name: "keywords", weight: 1 }, { name: "neighborhood", weight: 1 }, { name: "chain", weight: 1 }, { name: "evidence", weight: 0.5 }],
    threshold: 0.32, ignoreLocation: true, minMatchCharLength: 2,
  });
  buildControls();
  initMap();
  const m = location.hash.match(/shop=([\w-]+)/);
  if (m) state.selected = m[1];
  render();
  if (state.selected) focusShop(state.selected, true);
}

/* ---------- Controls ---------- */
function buildControls() {
  const quick = document.getElementById("quick");
  const toggles = [
    ["openNow", "Open now"],
    ["specialtyOnly", "★ Specialty only"],
    ["verifiedOnly", "Hide unverified"],
  ];
  quick.innerHTML = toggles.map(([k, l]) => `<button class="toggle" data-k="${k}" aria-pressed="false">${l}</button>`).join("")
    + Object.entries(REGION_LABELS).filter(([r]) => D.shops.some((s) => s.region === r))
      .map(([r, l]) => `<button class="toggle" data-region="${r}" aria-pressed="false">${l}</button>`).join("")
    + `<span class="count" id="count"></span>`;
  quick.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.k) state[b.dataset.k] = !state[b.dataset.k];
    if (b.dataset.region) toggleSet(state.regions, b.dataset.region);
    b.setAttribute("aria-pressed", b.dataset.k ? state[b.dataset.k] : state.regions.has(b.dataset.region));
    render();
    if (b.dataset.region) fitToShops(filtered());
  });

  // Tag filters: only tags that appear in the data, with counts.
  const counts = {};
  for (const s of D.shops) for (const t of new Set(s.tags.map((t) => t.tag))) counts[t] = (counts[t] || 0) + 1;
  const groups = [...D.taxonomy.groups].sort((a, b) => GROUP_ORDER.indexOf(a.id) - GROUP_ORDER.indexOf(b.id));
  let html = `<div class="fgroup"><h4>Tea quality</h4><div class="row">` +
    Object.entries(RATING_LABELS).map(([id, l]) => `<button class="chip" data-rating="${id}" aria-pressed="false">${l}<span class="n">${D.shops.filter((s) => s.rating === id).length}</span></button>`).join("") +
    `</div></div>`;
  for (const g of groups) {
    const present = g.tags.filter((t) => counts[`${g.id}:${t.id}`]);
    if (!present.length) continue;
    html += `<div class="fgroup"><h4>${esc(g.label)}</h4><div class="row">` +
      present.map((t) => `<button class="chip" data-tag="${g.id}:${t.id}" aria-pressed="false">${esc(t.label)}<span class="n">${counts[`${g.id}:${t.id}`]}</span></button>`).join("") +
      `</div></div>`;
  }
  html += `<button class="clear" id="clear">Clear all filters</button>`;
  const fg = document.getElementById("filterGroups");
  fg.innerHTML = html;
  fg.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.id === "clear") return clearAll();
    if (b.dataset.tag) { toggleSet(state.tags, b.dataset.tag); b.setAttribute("aria-pressed", state.tags.has(b.dataset.tag)); }
    if (b.dataset.rating) { toggleSet(state.ratings, b.dataset.rating); b.setAttribute("aria-pressed", state.ratings.has(b.dataset.rating)); }
    render();
  });
  let t;
  document.getElementById("q").addEventListener("input", (e) => { clearTimeout(t); t = setTimeout(() => { state.q = e.target.value.trim(); render(); }, 120); });
}

function clearAll() {
  state.tags.clear(); state.ratings.clear(); state.regions.clear(); state.openNow = false; state.specialtyOnly = false; state.verifiedOnly = false; state.q = "";
  document.getElementById("q").value = "";
  document.querySelectorAll("[aria-pressed]").forEach((b) => b.setAttribute("aria-pressed", "false"));
  render();
}
const toggleSet = (set, v) => (set.has(v) ? set.delete(v) : set.add(v));

/* ---------- Filtering ---------- */
function filtered() {
  let shops = D.shops;
  if (state.q.length >= 2) {
    const order = fuse.search(state.q).map((r) => r.item.id);
    const byId = Object.fromEntries(shops.map((s) => [s.id, s]));
    shops = order.map((id) => byId[id]);
  }
  return shops.filter((s) => {
    if (state.regions.size && !state.regions.has(s.region)) return false;
    if (state.ratings.size && !state.ratings.has(s.rating)) return false;
    if (state.openNow && openNow(s) !== true) return false;
    if (state.verifiedOnly && s.status !== "open") return false;
    for (const tag of state.tags) {
      const hit = s.tags.find((t) => t.tag === tag);
      if (!hit) return false;
      if (state.specialtyOnly && hit.level !== "specialty") return false;
    }
    if (state.specialtyOnly && !state.tags.size && !s.tags.some((t) => t.level === "specialty")) return false;
    return true;
  });
}

/* ---------- Rendering ---------- */
function render() {
  const shops = filtered();
  document.getElementById("count").textContent = `${shops.length} of ${D.shops.length}`;
  const list = document.getElementById("list");
  list.innerHTML = shops.length ? shops.map(card).join("") :
    `<div class="empty">No shops match. ${state.openNow ? "“Open now” only includes shops whose hours we have. " : ""}Try removing a filter.</div>`;
  list.querySelectorAll(".card h3").forEach((h) => h.addEventListener("click", () => focusShop(h.closest(".card").dataset.id, false)));
  updateMap(shops);
}

function card(s) {
  const open = openNow(s);
  const openBadge = open === null ? `<span class="badge">Hours unknown</span>` : open ? `<span class="badge open-yes">Open now</span>` : `<span class="badge open-no">Closed now</span>`;
  const spec = s.tags.filter((t) => t.level === "specialty" && !t.tag.startsWith("quality:"));
  const qual = s.tags.filter((t) => t.tag.startsWith("quality:") && t.confidence >= 0.7);
  const top = [...spec.map((t) => `<span class="tag spec" title="Specialty">★ ${esc(t.meta?.label || t.tag)}</span>`),
    ...qual.map((t) => `<span class="tag qual">✓ ${esc(t.meta?.label || t.tag)}</span>`)].join("");
  const sel = state.selected === s.id;
  return `<article class="card ${sel ? "selected open" : ""}" data-id="${s.id}" id="card-${s.id}">
    <h3>${esc(s.name)}${s.name_zh ? `<small>${esc(s.name_zh)}</small>` : ""}</h3>
    <div class="meta">${esc(s.neighborhood || "")} · ${esc(REGION_LABELS[s.region] || s.region)}${s.lat == null ? " · 📍 location pending" : ""}</div>
    <div class="badges">
      <span class="badge q-${s.rating}">${esc(RATING_LABELS[s.rating])}</span>
      ${openBadge}
      ${s.sweetness ? `<span class="badge">🍬 ${esc(s.sweetness.label)}</span>` : ""}
      ${s.status === "unverified" ? `<span class="badge" title="Only listed in OpenStreetMap so far; not yet confirmed open">Unverified</span>` : s.status !== "open" ? `<span class="badge open-no">${esc(s.status)}</span>` : ""}
      ${isStale(s) ? `<span class="badge">Needs rescan</span>` : ""}
    </div>
    ${s.signature_drink ? `<div class="sig">Order this: <b>${esc(s.signature_drink.name)}</b></div>` : ""}
    ${top ? `<div class="tags">${top}</div>` : ""}
    ${sel ? details(s) : `<div class="more"></div>`}
  </article>`;
}

function details(s) {
  const groups = {};
  for (const t of s.tags) (groups[t.meta?.groupLabel || "Other"] ||= []).push(t);
  const chips = Object.entries(groups).map(([g, ts]) => `<h5>${esc(g)}</h5><div class="tags">${ts.map((t) =>
    `<span class="tag ${t.level === "specialty" ? "spec" : t.tag.startsWith("quality:") ? "qual" : ""}" title="${esc(t.evidence)}">${t.level === "specialty" ? "★ " : ""}${esc(t.meta?.label || t.tag)}${t.confidence < 0.7 ? " ?" : ""}</span>`).join("")}</div>`).join("");
  const ev = s.tags.map((t) => `<tr><td>${esc(t.meta?.label || t.tag)}${t.level === "specialty" ? " ★" : ""}</td><td>${esc(t.evidence)} <a href="${esc(t.source_url)}" target="_blank" rel="noopener">${esc(host(t.source_url))}</a></td><td class="c">${Math.round(t.confidence * 100)}%</td></tr>`).join("");
  const tastings = s.tastings.length ? s.tastings.map((t) => `<tr><td>${esc(t.date)}</td><td>${esc(t.drink)} · ordered ${t.sugar_ordered_pct ?? "?"}% → tasted ~${t.sweetness_perceived_pct ?? "?"}%</td><td class="c">tea ${t.scores?.tea_flavor ?? "?"}/5</td></tr>`).join("") : "";
  return `<div class="more">
    <div class="note"><b>Address:</b> ${s.address ? esc(s.address) + (s.address_source ? " (approx.)" : "") : "pending"}</div>
    ${s.status === "unverified" ? `<div class="note">Only listed in OpenStreetMap so far, so it may have closed. Tap “Suggest a fix” if you know.</div>` : ""}
    ${s.signature_drink ? `<div class="note"><b>Why this pick:</b> ${esc(s.signature_drink.why)} (<a href="${esc(s.signature_drink.source_url)}" target="_blank" rel="noopener">${esc(host(s.signature_drink.source_url))}</a>)</div>` : ""}
    ${s.quality_notes ? `<div class="note"><b>Quality notes:</b> ${esc(s.quality_notes)}</div>` : ""}
    ${s.notes ? `<div class="note">${esc(s.notes)}</div>` : ""}
    ${chips}
    ${tastings ? `<h5>Taste tests</h5><table class="ev">${tastings}</table>` : ""}
    <details><summary class="note" style="cursor:pointer">Why these tags? (evidence)</summary><table class="ev">${ev}</table></details>
    <div class="actions">
      <a class="btn primary" href="${tastingIssueUrl(s)}" target="_blank" rel="noopener">＋ Log a tasting</a>
      <a class="btn" href="${mapsUrl(s)}" target="_blank" rel="noopener">Directions</a>
      ${s.website ? `<a class="btn" href="${esc(s.website)}" target="_blank" rel="noopener">Website</a>` : ""}
      <a class="btn" href="${shopIssueUrl(s)}" target="_blank" rel="noopener">Suggest a fix</a>
    </div>
    <div class="note">Menu last checked: ${esc(s.last_menu_scan || "never")}</div>
  </div>`;
}

function focusShop(id, fromHash) {
  state.selected = state.selected === id && !fromHash ? null : id;
  history.replaceState(null, "", state.selected ? `#shop=${state.selected}` : location.pathname);
  render();
  const el = document.getElementById(`card-${id}`);
  if (el && state.selected) el.scrollIntoView({ behavior: "smooth", block: "nearest" });
  const s = D.shops.find((x) => x.id === id);
  if (map && s && s.lat != null && state.selected) map.flyTo({ center: [s.lng, s.lat], zoom: Math.max(map.getZoom(), 13) });
}

/* ---------- Map ---------- */
function initMap() {
  if (!window.maplibregl) return;
  map = new maplibregl.Map({
    container: "map", style: "https://tiles.openfreemap.org/styles/liberty",
    center: [-122.24, 47.58], zoom: 9.6, attributionControl: { compact: true },
  });
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
  map.addControl(new maplibregl.GeolocateControl({ positionOptions: { enableHighAccuracy: true } }), "top-right");
  map.on("load", () => {
    map.addSource("shops", { type: "geojson", data: geo([]) });
    map.addLayer({ id: "shops", type: "circle", source: "shops", paint: {
      "circle-radius": ["interpolate", ["linear"], ["zoom"], 9, 5, 14, 9],
      "circle-color": ["match", ["get", "rating"], "taste-verified", RATING_COLORS["taste-verified"], "strong", RATING_COLORS.strong, "some", RATING_COLORS.some, RATING_COLORS.unknown],
      "circle-stroke-color": ["case", ["get", "selected"], "#2b2118", "#ffffff"],
      "circle-stroke-width": ["case", ["get", "selected"], 3, 1.5],
    } });
    map.addLayer({ id: "shop-labels", type: "symbol", source: "shops", minzoom: 12.5, layout: {
      "text-field": ["get", "name"], "text-size": 12, "text-offset": [0, 1.2], "text-anchor": "top", "text-font": ["Noto Sans Regular"],
    }, paint: { "text-color": "#2b2118", "text-halo-color": "#fff", "text-halo-width": 1.5 } });
    map.on("click", "shops", (e) => focusShop(e.features[0].properties.id, false));
    map.on("mouseenter", "shops", () => (map.getCanvas().style.cursor = "pointer"));
    map.on("mouseleave", "shops", () => (map.getCanvas().style.cursor = ""));
    updateMap(filtered());
  });
}

// Move the map to the shops on screen, e.g. from Seattle to Taipei when that region is picked.
function fitToShops(shops) {
  if (!map) return;
  const pts = shops.filter((s) => s.lat != null && s.lng != null);
  if (!pts.length) return;
  const b = new maplibregl.LngLatBounds([pts[0].lng, pts[0].lat], [pts[0].lng, pts[0].lat]);
  for (const s of pts) b.extend([s.lng, s.lat]);
  map.fitBounds(b, { padding: 50, maxZoom: 14, duration: 800 });
}

function geo(shops) {
  return { type: "FeatureCollection", features: shops.filter((s) => s.lat != null && s.lng != null).map((s) => ({
    type: "Feature", geometry: { type: "Point", coordinates: [s.lng, s.lat] },
    properties: { id: s.id, name: s.name, rating: s.rating, selected: s.id === state.selected },
  })) };
}

function updateMap(shops) {
  const pending = shops.filter((s) => s.lat == null).length;
  const note = document.getElementById("mapNote");
  note.hidden = !pending;
  note.textContent = pending ? `${pending} shop${pending > 1 ? "s" : ""} not on the map yet. Their coordinates are still being looked up.` : "";
  const src = map?.getSource?.("shops");
  if (src) src.setData(geo(shops));
}
