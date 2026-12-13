import { fetchJson } from "@juicebox/mcp/host";
import { readFileSync } from "node:fs";
import { html, raw } from "hono/html";
import type { Context, Hono } from "hono";
import { INSPECT_CHAINS, JUICESCAN_URL } from "./directory.js";

const ORIGIN = "https://juicebox.center";
export const CENTER_DESCRIPTION = "Apps, guides and tools for Juicebox V6.";
const EXPLORER_DESCRIPTION = "Explore projects on Juicebox V6.";
// The edge can reuse a browser redirect for crawlers even with Vary: User-Agent.
const navigationCache = "private, no-store";
const bots = /bot\b|bot[-_/]|crawler|spider|facebookexternalhit|meta-external|whatsapp|skypeuripreview|embedly|iframely|imessagepreview/i;
const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const MAX_CARD_BYTES = 2 * 1024 * 1024;
type ProjectIdentity = { name: string | null; projectTagline: string | null; description: string | null };
export type ReadShareProject = (chainId: number, projectId: number, signal: AbortSignal) => Promise<ProjectIdentity | null>;

export function shareTags(site: string, title: string, description: string, path: string, image: string) {
  return String(html`<meta property="og:type" content="website">
  <meta property="og:site_name" content="${site}"><meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}"><meta property="og:url" content="${ORIGIN + path}">
  <meta property="og:image" content="${ORIGIN + image}"><meta property="og:image:type" content="image/png">
  <meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${title}"><meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${description}">
  <meta name="twitter:image" content="${ORIGIN + image}"><meta name="twitter:image:alt" content="${title}">`);
}

function preview(c: Context, title: string, description: string, path: string, image: string, destination: string) {
  c.header("Content-Security-Policy", "default-src 'none'; base-uri 'none'; frame-ancestors 'none'");
  return c.html(String(html`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title}</title>
    <meta name="description" content="${description}"><link rel="canonical" href="${ORIGIN + path}">
    ${raw(shareTags("Juicescan", title, description, path, image))}</head><body><h1>${title}</h1><p>${description}</p><a href="${destination}">Open Juicescan</a></body></html>`));
}

function projectRef(c: Context) {
  const chain = c.req.param("chain"), project = c.req.param("project");
  if (!project || !/^[1-9]\d{0,15}$/.test(project) || !Number.isSafeInteger(Number(project))) return null;
  const entry = Object.entries(INSPECT_CHAINS).find(([id, info]) => id === chain || info.slug === chain);
  if (!entry) return null;
  const items = c.req.queries("item");
  const [key, collection, tier] = items?.[0]?.toLowerCase().match(/^(0x[0-9a-f]{40})-([1-9]\d{0,15})$/) ?? [];
  const item = key && collection && tier && items?.length === 1 && Number.isSafeInteger(Number(tier))
    ? { key, collection, tier } : null;
  if (items && !item) return null;
  // A shared feed row, `<chainId>:<txHash>` as Juicescan writes it; anything else is dropped.
  const activities = c.req.queries("activity");
  const [, rowChain, txHash] = !item && activities?.length === 1
    ? activities[0]?.match(/^([1-9]\d{0,9}):(0x[\da-f]{64})$/i) ?? [] : [];
  const activity = rowChain && txHash ? `${rowChain}:${txHash.toLowerCase()}` : null;
  return { chainId: Number(entry[0]), ...entry[1], projectId: Number(project), item, activity };
}

type ShareRef = NonNullable<ReturnType<typeof projectRef>>;
const invalid = (c: Context) => c.text("Use a supported chain, a positive project ID, and a valid shop item when specified.", 400);
const clean = (s: string | null | undefined, cap: number) => s?.replace(/\s+/gu, " ").trim().slice(0, cap);
const png = (bytes: Uint8Array, maxAge: number) => new Response(bytes as BodyInit, { headers: {
  "Content-Type": "image/png", "Cache-Control": `public, max-age=${maxAge}`, "X-Content-Type-Options": "nosniff",
} });

/** Only the known renderer can supply these bytes. It owns the bounded decoding of project artwork. */
function projectCardUrl({ chainId, projectId, item, activity }: ShareRef) {
  const query = new URLSearchParams({ site: "juicescan" });
  if (item) {
    query.set("item", item.tier);
    query.set("collection", item.collection);
  }
  if (activity) query.set("activity", activity);
  return `https://juicebox.money/api/project-og/${chainId}/${projectId}?${query}`;
}

async function projectCard(ref: ShareRef): Promise<Buffer | null> {
  const response = await fetch(projectCardUrl(ref), {
    redirect: "error", signal: AbortSignal.timeout(8_000),
  });
  const reader = response.body?.getReader();
  if (!reader) return null;
  try {
    if (!response.ok || response.headers.get("content-type")?.split(";")[0] !== "image/png" ||
      Number(response.headers.get("content-length")) > MAX_CARD_BYTES) return null;
    const chunks: Uint8Array[] = [];
    let total = 0;
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      total += chunk.value.length;
      if (total > MAX_CARD_BYTES) return null;
      chunks.push(chunk.value);
    }
    const bytes = Buffer.concat(chunks);
    return bytes.length > 32 && bytes.subarray(0, 8).equals(PNG_SIGNATURE) &&
      bytes.readUInt32BE(16) === 1200 && bytes.readUInt32BE(20) === 630 ? bytes : null;
  } finally { await reader.cancel().catch(() => {}); }
}

export function mountShare(app: Hono<any>, readProject?: ReadShareProject) {
  const center = readFileSync(new URL("./share-assets/center.png", import.meta.url));
  const explorer = readFileSync(new URL("./share-assets/juicescan.png", import.meta.url));
  app.get("/share/center.png", () => png(center, 86400));
  app.get("/inspect/card.png", () => png(explorer, 86400));
  // A slow image service must never hold navigation or accumulate unbounded work.
  let rendering = 0;
  const reading = new Map<string, Promise<ProjectIdentity | null>>();
  function identity(ref: ShareRef) {
    const key = projectCardUrl(ref);
    const pending = reading.get(key);
    if (pending) return pending;
    if (reading.size >= 8) return null;
    // A cold shop or activity card resolves its live inventory, transaction and IPFS metadata before returning a name.
    const slow = ref.item || ref.activity;
    const timeoutMs = slow ? 5000 : 2000;
    const signal = AbortSignal.timeout(slow ? timeoutMs : 3000);
    const result = (async () => {
      // The PNG and JSON share the same exact-chain resolver, including metadata whose indexed name is empty.
      const data = await fetchJson(key + "&format=json",
        { signal, timeoutMs, maxBytes: 16_384 }).catch(() => null);
      if (data && typeof data === "object" && "name" in data && typeof data.name === "string" && data.name.trim()) {
        return { name: data.name, projectTagline: "tagline" in data && typeof data.tagline === "string" ? data.tagline : null, description: null };
      }
      return readProject && !slow ? await readProject(ref.chainId, ref.projectId, signal).catch(() => null) : null;
    })().finally(() => reading.delete(key));
    reading.set(key, result);
    return result;
  }
  app.get("/inspect/:chain/:project/card.png", async c => {
    const ref = projectRef(c);
    if (!ref) return invalid(c);
    if (rendering >= 8) return png(explorer, 30);
    rendering++;
    try {
      const bytes = await projectCard(ref).catch(() => null);
      return bytes ? png(bytes, 900) : png(explorer, 30);
    } finally { rendering--; }
  });
  app.get("/inspect", c => {
    c.header("Vary", "User-Agent");
    c.header("Cache-Control", navigationCache);
    return bots.test(c.req.header("User-Agent") ?? "")
      ? preview(c, "Juicescan", EXPLORER_DESCRIPTION, "/inspect", "/inspect/card.png", JUICESCAN_URL)
      : c.redirect(JUICESCAN_URL, 302);
  });
  app.get("/inspect/:chain/:project", async c => {
    const ref = projectRef(c);
    if (!ref) return invalid(c);
    c.header("Vary", "User-Agent");
    c.header("Cache-Control", navigationCache);
    const itemKey = ref.item?.key;
    const destination = `${JUICESCAN_URL}${ref.activity ? `?activity=${ref.activity}` : ""}#${ref.slug}:${ref.projectId}`
      + (itemKey ? `/shop/item-${itemKey}` : "");
    if (!bots.test(c.req.header("User-Agent") ?? "")) return c.redirect(destination, 302);
    const data = await identity(ref);
    const project = `Project #${ref.projectId} on ${ref.name}`;
    const label = ref.item ? `Shop item #${ref.item.tier} | ${project}` : ref.activity ? `Activity | ${project}` : project;
    const name = clean(data?.name, 100);
    const description = clean(data?.projectTagline, 220) || clean(data?.description, 220) || `${label}. ${EXPLORER_DESCRIPTION}`;
    const path = `/inspect/${ref.chainId}/${ref.projectId}`;
    const query = itemKey ? `?item=${itemKey}` : ref.activity ? `?activity=${ref.activity}` : "";
    return preview(c, `${name || label} | Juicescan`, description, path + query, path + "/card.png" + query, destination);
  });
}
