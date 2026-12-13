import { Hono } from "hono";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Buffer } from "node:buffer";
import { JUICESCAN_URL } from "../src/directory.js";
import { HOMEPAGE_HTML } from "../src/homepage.js";
import { mountShare } from "../src/share.js";

const readProject = vi.fn(async () => ({ name: 'Pool <"4">', projectTagline: 'Support & build', description: null }));
const app = new Hono();
mountShare(app, readProject);
const bot = { headers: { "User-Agent": "Twitterbot/1.0" } };
beforeEach(() => { vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status: 503 }))); });
afterEach(() => { vi.unstubAllGlobals(); readProject.mockClear(); });

async function checkPng(response: Response) {
  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toBe("image/png");
  expect(response.headers.get("cache-control")).toMatch(/^public, max-age=\d+$/);
  const bytes = Buffer.from(await response.arrayBuffer());
  expect(bytes.subarray(1, 4).toString()).toBe("PNG");
  expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([1200, 630]);
  return bytes;
}

describe("public social previews", () => {
  it("exposes the branded 1200 by 630 home images and browser destinations", async () => {
    const center = await checkPng(await app.request("/share/center.png"));
    const explorer = await checkPng(await app.request("/inspect/card.png"));
    expect(center.equals(explorer)).toBe(false);
    expect(HOMEPAGE_HTML).toContain('property="og:image" content="https://juicebox.center/share/center.png"');
    expect(HOMEPAGE_HTML).toContain('content="summary_large_image"');
    expect(HOMEPAGE_HTML).toContain('href="https://juicebox.center/inspect"');
    const human = await app.request("/inspect");
    const twitter = await app.request("/inspect", bot);
    expect(human.headers.get("location")).toBe(JUICESCAN_URL);
    expect(human.headers.get("vary")).toBe("User-Agent");
    expect(human.headers.get("cache-control")).toBe("private, no-store");
    expect(twitter.headers.get("vary")).toBe("User-Agent");
    expect(twitter.headers.get("cache-control")).toBe("private, no-store");
    expect(await twitter.text()).toContain('property="og:image" content="https://juicebox.center/inspect/card.png"');
  });

  it.each(["base", "8453"])("serves escaped chain-local previews and navigates the same %s URL for humans", async chain => {
    const path = `/inspect/${chain}/4`;
    const human = await app.request(path);
    expect(human.status).toBe(302);
    expect(human.headers.get("location")).toBe(JUICESCAN_URL + "#base:4");
    expect(human.headers.get("vary")).toBe("User-Agent");
    expect(human.headers.get("cache-control")).toBe("private, no-store");
    expect(readProject).not.toHaveBeenCalled();
    const twitter = await app.request(path, bot);
    expect(twitter.status).toBe(200);
    expect(twitter.headers.get("vary")).toBe("User-Agent");
    expect(twitter.headers.get("cache-control")).toBe("private, no-store");
    expect(twitter.headers.get("location")).toBeNull();
    expect(readProject).toHaveBeenCalledWith(8453, 4, expect.any(AbortSignal));
    const html = await twitter.text();
    expect(html).toContain("Pool &lt;&quot;4&quot;&gt; | Juicescan");
    expect(html).toContain("Support &amp; build");
    expect(html).toContain('property="og:image" content="https://juicebox.center/inspect/8453/4/card.png"');
  });

  it("uses the renderer’s resolved project metadata when the indexer has no project name", async () => {
    const fetcher = vi.fn(async () => Response.json({ name: "Banny Network", tagline: "There are Bannys among us." }));
    vi.stubGlobal("fetch", fetcher);
    const html = await (await app.request("/inspect/base/4", bot)).text();
    expect(html).toContain('property="og:title" content="Banny Network | Juicescan"');
    expect(html).toContain('name="twitter:description" content="There are Bannys among us."');
    expect(fetcher).toHaveBeenCalledWith(new URL("https://juicebox.money/api/project-og/8453/4?site=juicescan&format=json"),
      expect.objectContaining({ redirect: "manual" }));
    expect(readProject).not.toHaveBeenCalled();
  });

  it("opens the exact shop item and unfurls its verified name and card", async () => {
    const collection = "0x" + "ab".repeat(20);
    const item = collection + "-31";
    const path = "/inspect/base/4?item=" + item.toUpperCase();
    const destination = JUICESCAN_URL + "#base:4/shop/item-" + item;
    const human = await app.request(path);
    expect(human.headers.get("location")).toBe(destination);
    expect(fetch).not.toHaveBeenCalled();

    const branded = await (await app.request("/share/center.png")).arrayBuffer();
    const upstream = vi.fn(async (url: string | URL) => String(url).includes("format=json")
      ? Response.json({ name: "Limited <Print>", tagline: "Shop at Pool" })
      : new Response(branded, { headers: { "Content-Type": "image/png" } }));
    vi.stubGlobal("fetch", upstream);
    const preview = await app.request(path, bot);
    expect(preview.headers.get("cache-control")).toBe("private, no-store");
    const html = await preview.text();
    expect(html).toContain('property="og:title" content="Limited &lt;Print&gt; | Juicescan"');
    expect(html).toContain('name="twitter:description" content="Shop at Pool"');
    expect(html).toContain(`href="${destination}"`);
    const card = `/inspect/8453/4/card.png?item=${item}`;
    expect(html).toContain(`property="og:url" content="https://juicebox.center/inspect/8453/4?item=${item}"`);
    expect(html).toContain(`property="og:image" content="https://juicebox.center${card}"`);
    expect((await checkPng(await app.request(card))).equals(Buffer.from(branded))).toBe(true);
    const renderer = `https://juicebox.money/api/project-og/8453/4?site=juicescan&item=31&collection=${collection}`;
    expect(upstream.mock.calls.map(([url]) => String(url))).toEqual([renderer + "&format=json", renderer]);
    expect(readProject).not.toHaveBeenCalled();
  });

  it("opens a shared feed row and unfurls its activity card", async () => {
    const tx = "0x" + "cd".repeat(32);
    const activity = "8453:" + tx;
    const path = "/inspect/base/4?activity=8453:" + tx.toUpperCase().replace("0X", "0x");
    const destination = JUICESCAN_URL + "?activity=" + activity + "#base:4";
    expect((await app.request(path)).headers.get("location")).toBe(destination);

    const branded = await (await app.request("/share/center.png")).arrayBuffer();
    const upstream = vi.fn(async (url: string | URL) => String(url).includes("format=json")
      ? Response.json({ name: "Bought Hat", tagline: "By payer.eth for 0.01 ETH on Pool" })
      : new Response(branded, { headers: { "Content-Type": "image/png" } }));
    vi.stubGlobal("fetch", upstream);
    const html = await (await app.request(path, bot)).text();
    expect(html).toContain('property="og:title" content="Bought Hat | Juicescan"');
    expect(html).toContain('name="twitter:description" content="By payer.eth for 0.01 ETH on Pool"');
    expect(html).toContain(`href="${destination}"`);
    const card = `/inspect/8453/4/card.png?activity=${activity}`;
    expect(html).toContain(`property="og:url" content="https://juicebox.center/inspect/8453/4?activity=${activity}"`);
    expect(html).toContain(`property="og:image" content="https://juicebox.center${card}"`);
    expect((await checkPng(await app.request(card))).equals(Buffer.from(branded))).toBe(true);
    const renderer = `https://juicebox.money/api/project-og/8453/4?site=juicescan&activity=${encodeURIComponent(activity)}`;
    expect(upstream.mock.calls.map(([url]) => String(url))).toEqual([renderer + "&format=json", renderer]);
    expect(readProject).not.toHaveBeenCalled();
  });

  it("drops a malformed or ambiguous activity and keeps the plain project link", async () => {
    const tx = "0x" + "cd".repeat(32);
    for (const bad of ["", "8453", "0:" + tx, "8453:" + tx.slice(0, -1), "8453:" + tx + "0", "x:" + tx, "8453:" + tx + "&activity=10:" + tx]) {
      const human = await app.request("/inspect/base/4?activity=" + bad);
      expect(human.status).toBe(302);
      expect(human.headers.get("location")).toBe(JUICESCAN_URL + "#base:4");
    }
    const html = await (await app.request("/inspect/base/4?activity=bad", bot)).text();
    expect(html).toContain('property="og:image" content="https://juicebox.center/inspect/8453/4/card.png"');
    const item = "0x" + "ab".repeat(20) + "-3";
    expect((await app.request(`/inspect/base/4?item=${item}&activity=8453:${tx}`)).headers.get("location"))
      .toBe(JUICESCAN_URL + "#base:4/shop/item-" + item);
  });

  it("retains a cold shop name that takes longer to resolve than a plain project's budget", async () => {
    vi.stubGlobal("fetch", async (_url: URL, init: RequestInit) => {
      await new Promise<void>((resolve, reject) => {
        const timer = setTimeout(resolve, 3100);
        init.signal?.addEventListener("abort", () => { clearTimeout(timer); reject(init.signal?.reason); }, { once: true });
      });
      return Response.json({ name: "Work Station" });
    });
    const item = "0x" + "ab".repeat(20) + "-5";
    const html = await (await app.request("/inspect/base/4?item=" + item, bot)).text();
    expect(html).toContain('property="og:title" content="Work Station | Juicescan"');
  });

  it("falls back to the requested item number and rejects malformed or ambiguous links", async () => {
    const collection = "0x" + "12".repeat(20);
    const html = await (await app.request(`/inspect/base/4?item=${collection}-2`, bot)).text();
    expect(html).toContain("Shop item #2 | Project #4 on Base");
    expect(readProject).not.toHaveBeenCalled();
    for (const suffix of ["", "-1", collection + "-0", collection + "-01", collection + "-10000000000000000",
      collection + "-1&item=" + collection + "-2"]) {
      for (const path of ["/inspect/base/4", "/inspect/base/4/card.png"]) {
        expect((await app.request(path + "?item=" + suffix)).status).toBe(400);
      }
    }
  });

  it("keeps the correct project link and identity when the indexer is unavailable", async () => {
    readProject.mockRejectedValueOnce(new Error("offline"));
    const fallback = await app.request("/inspect/arb/1", bot);
    expect(fallback.headers.get("cache-control")).toBe("private, no-store");
    expect(await fallback.text()).toContain("Project #1 on Arbitrum");
    expect((await app.request("/inspect/base/01/card.png", bot)).status).toBe(400);
    expect((await app.request("/inspect/404/1", bot)).status).toBe(400);
  });

  it("bounds and shares index reads while direct navigation remains immediate", async () => {
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    const slow = vi.fn(async () => { await gate; return null; });
    const local = new Hono();
    mountShare(local, slow);
    const pending = Array.from({ length: 8 }, (_, i) => local.request(`/inspect/base/${i + 1}`, bot));
    const duplicate = local.request("/inspect/8453/1", bot);
    const extra = await local.request("/inspect/8453/9", bot);
    expect(await extra.text()).toContain("Project #9 on Base");
    expect((await local.request("/inspect/8453/9")).status).toBe(302);
    expect(slow).toHaveBeenCalledTimes(8);
    release();
    await Promise.all([...pending, duplicate]);
  });

  it("returns raster bytes only and serves a briefly cached local fallback when the renderer fails", async () => {
    const branded = await (await app.request("/share/center.png")).arrayBuffer();
    const fallback = await (await app.request("/inspect/card.png")).arrayBuffer();
    const upstream = vi.fn(async () => new Response(branded, { headers: { "Content-Type": "image/png" } }));
    vi.stubGlobal("fetch", upstream);
    const url = "/inspect/base/4/card.png";
    expect((await checkPng(await app.request(url))).equals(Buffer.from(branded))).toBe(true);
    expect(upstream).toHaveBeenCalledWith("https://juicebox.money/api/project-og/8453/4?site=juicescan", expect.objectContaining({ redirect: "error" }));
    for (const response of [
      new Response("<svg/>", { headers: { "Content-Type": "image/png" } }),
      new Response("denied", { status: 403 }),
      new Response(branded, { headers: { "Content-Type": "image/png", "Content-Length": "9999999" } }),
    ]) {
      upstream.mockResolvedValueOnce(response);
      const result = await app.request(url);
      expect(result.headers.get("cache-control")).toContain("max-age=30");
      expect((await checkPng(result)).equals(Buffer.from(fallback))).toBe(true);
    }
  });
});
