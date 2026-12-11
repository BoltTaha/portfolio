import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
const base = process.argv[2] ?? "http://127.0.0.1:3000";
const canonicalBase = "https://muhammadtaha.app";
const threads = "https://www.threads.com/@bolttaha";
const normalizeUrl = (value) => new URL(value).href;
const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(
  (match) => match[1],
);
assert.equal(new Set(urls).size, urls.length, "unique sitemap URLs");
const required = [
  "/",
  "/about",
  "/contact",
  "/privacy",
  "/projects",
  "/services",
  "/insights",
  "/services/basketball-video-analytics",
  "/services/computer-vision-engineer",
  "/services/document-ai-engineer",
  "/client-work/basketball-clip-finder",
];
for (const path of required)
  assert.ok(
    urls.includes(canonicalBase + path),
    `missing sitemap route ${path}`,
  );
const titles = new Set();
const descriptions = new Set();
const socialImages = new Set();
const demoAssets = new Map();
const documents = new Map();
const sitewideSchema = new Set();
for (const url of urls) {
  const path = new URL(url).pathname;
  const response = await fetch(base + path);
  assert.equal(response.status, 200, path);
  const doc = new JSDOM(await response.text()).window.document;
  assert.equal(
    doc.querySelectorAll("h1").length,
    1,
    `${path}: one main heading`,
  );
  const headings = [
    ...doc.querySelectorAll("main :is(h1, h2, h3, h4, h5, h6)"),
  ].map((heading) => Number(heading.tagName[1]));
  assert.ok(
    headings.every(
      (level, index) => index === 0 || level <= headings[index - 1] + 1,
    ),
    `${path}: heading order`,
  );
  assert.ok(
    !doc.querySelector("img:not([alt])"),
    `${path}: image alt attributes`,
  );
  assert.equal(
    normalizeUrl(doc.querySelector('link[rel="canonical"]')?.href),
    normalizeUrl(url),
    `${path}: canonical`,
  );
  const description = doc.querySelector('meta[name="description"]')?.content;
  assert.ok(description, `${path}: description`);
  assert.ok(!descriptions.has(description), `${path}: unique description`);
  descriptions.add(description);
  assert.ok(!titles.has(doc.title), `${path}: unique title`);
  titles.add(doc.title);
  assert.ok(
    !doc.querySelector('meta[name="robots"]')?.content.includes("noindex") &&
      !response.headers.get("x-robots-tag")?.includes("noindex"),
    `${path}: indexing allowed`,
  );
  const ids = [...doc.querySelectorAll("[id]")].map((el) => el.id);
  assert.equal(ids.length, new Set(ids).size, `${path}: unique IDs`);
  for (const script of doc.querySelectorAll(
    'script[type="application/ld+json"]',
  )) {
    const schema = JSON.parse(script.textContent);
    assert.equal(schema["@context"], "https://schema.org");
    for (const node of schema["@graph"] ?? [schema]) {
      sitewideSchema.add(node["@type"]);
      for (const field of ["datePublished", "dateModified"]) {
        if (node[field] === undefined) continue;
        assert.match(
          node[field],
          /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2}))?$/,
          `${path}: ${field}`,
        );
        assert.ok(
          Number.isFinite(Date.parse(node[field])),
          `${path}: valid ${field}`,
        );
      }
      if (node["@type"] === "ProfilePage") {
        assert.equal(node.mainEntity["@id"], `${canonicalBase}/#person`);
        assert.match(node.dateModified, /T.*(?:Z|[+-]\d{2}:\d{2})$/);
      }
      if (node["@type"] === "Person") {
        assert.equal(node["@id"], `${canonicalBase}/#person`);
        assert.ok(node.sameAs.includes(threads), `${path}: Threads identity`);
      }
      if (node["@type"] === "Service")
        assert.equal(node.provider["@id"], `${canonicalBase}/#person`);
      if (node["@type"] === "Article" || node["@type"] === "BlogPosting") {
        assert.ok(node.headline);
        assert.equal(node.author["@id"], `${canonicalBase}/#person`);
      }
      if (node.about?.["@type"] === "SoftwareSourceCode") {
        sitewideSchema.add("SoftwareSourceCode");
        if (node.about.codeRepository)
          assert.ok(
            doc.querySelector(`a[href="${node.about.codeRepository}"]`),
          );
      }
    }
  }
  for (const key of ["og:title", "og:description", "og:image"])
    assert.ok(
      doc.querySelector(`meta[property="${key}"]`)?.content,
      `${path}: ${key}`,
    );
  assert.ok(
    doc.querySelector('meta[name="twitter:card"]')?.content,
    `${path}: Twitter card`,
  );
  assert.ok(
    doc.querySelector('meta[property="og:image:alt"]')?.content,
    `${path}: social image alt text`,
  );
  assert.equal(
    doc.querySelector('meta[name="twitter:image"]')?.content,
    doc.querySelector('meta[property="og:image"]')?.content,
    `${path}: common share image`,
  );
  assert.equal(
    normalizeUrl(doc.querySelector('meta[property="og:url"]')?.content),
    normalizeUrl(canonicalBase + (path === "/" ? "/" : path)),
  );
  socialImages.add(
    new URL(doc.querySelector('meta[property="og:image"]').content).pathname,
  );
  for (const video of doc.querySelectorAll("video")) {
    assert.ok(
      video.controls && video.getAttribute("aria-label"),
      `${path}: named video controls`,
    );
    assert.equal(
      video.getAttribute("preload"),
      "none",
      `${path}: media preloading`,
    );
    const source = video.querySelector('source[type="video/mp4"]');
    assert.ok(source?.getAttribute("src"), `${path}: playable source`);
    demoAssets.set(video.getAttribute("poster"), "image/");
    demoAssets.set(source.getAttribute("src"), "video/mp4");
  }
  documents.set(path, doc);
  console.log(`PASS ${path}: status, headings, metadata, JSON-LD, unique IDs`);
}
for (const type of [
  "Person",
  "ProfilePage",
  "WebSite",
  "BreadcrumbList",
  "Service",
  "Article",
  "BlogPosting",
  "SoftwareSourceCode",
]) {
  assert.ok(sitewideSchema.has(type), `expected structured data type ${type}`);
}
const linksByPage = new Map();
for (const [path, doc] of documents) {
  const linkedPages = new Set();
  for (const anchor of doc.querySelectorAll("a[href]")) {
    const href = anchor.getAttribute("href");
    const url = new URL(href, canonicalBase + path);
    if (url.origin !== canonicalBase) continue;
    // Cloudflare replaces public mailto links with this runtime-only route.
    if (url.pathname === "/cdn-cgi/l/email-protection") continue;
    if (url.pathname === "/resume.pdf") {
      const response = await fetch(base + url.pathname);
      assert.equal(response.status, 200, `${path}: internal link ${href}`);
      assert.ok(
        response.headers.get("content-type")?.includes("application/pdf"),
        `${path}: resume content type`,
      );
      continue;
    }
    const target = documents.get(url.pathname);
    assert.ok(target, `${path}: internal link ${href}`);
    linkedPages.add(url.pathname);
    if (url.hash)
      assert.ok(
        target.getElementById(decodeURIComponent(url.hash.slice(1))),
        `${path}: anchor ${href}`,
      );
  }
  linksByPage.set(path, linkedPages);
}
const reachable = new Set(["/"]);
for (const path of reachable) {
  for (const target of linksByPage.get(path)) reachable.add(target);
}
for (const path of documents.keys())
  assert.ok(reachable.has(path), `${path}: linked from site`);
const missing = await fetch(`${base}/projects/does-not-exist`);
assert.equal(missing.status, 404);
assert.equal((await fetch(`${base}/does-not-exist`)).status, 404);
assert.equal((await fetch(`${base}/profile.jpeg`)).status, 200);
const favicon = await fetch(`${base}/favicon.ico`);
assert.equal(favicon.status, 200);
assert.ok(favicon.headers.get("content-type")?.includes("image"));
const icon = await fetch(`${base}/icon.png`);
assert.equal(icon.status, 200);
assert.ok(icon.headers.get("content-type")?.includes("image/png"));
const resume = await fetch(`${base}/resume.pdf`);
assert.equal(resume.status, 200);
assert.ok(resume.headers.get("content-type")?.includes("application/pdf"));
for (const image of socialImages) demoAssets.set(image, "image/");
for (const [asset, contentType] of demoAssets) {
  assert.ok(asset?.startsWith("/"), "local media and share assets");
  const response = await fetch(base + asset, { method: "HEAD" });
  assert.equal(response.status, 200, asset);
  assert.ok(
    response.headers.get("content-type")?.startsWith(contentType),
    asset,
  );
}
const campaign = await fetch(
  base +
    "/services/basketball-video-analytics?utm_source=threads&utm_medium=outreach&utm_campaign=basketball_ai",
);
const campaignPage = new JSDOM(await campaign.text()).window.document;
assert.equal(
  campaignPage.querySelector('link[rel="canonical"]')?.href,
  canonicalBase + "/services/basketball-video-analytics",
);
const slash = await fetch(base + "/projects/", { redirect: "manual" });
assert.ok(
  [301, 308].includes(slash.status),
  "permanent trailing slash redirect",
);
assert.equal(
  new URL(slash.headers.get("location"), base).pathname,
  "/projects",
);
const robots = await (await fetch(`${base}/robots.txt`)).text();
assert.ok(robots.includes("Allow: /"));
assert.ok(robots.includes(`${canonicalBase}/sitemap.xml`));
const llms = await (await fetch(`${base}/llms.txt`)).text();
assert.ok(llms.includes(`[Threads](${threads})`));
for (const path of ["/", "/about", "/contact"]) {
  const doc = documents.get(path);
  const region = path === "/" ? "footer" : "main";
  const anchor = doc.querySelector(`${region} a[href="${threads}"][rel="me"]`);
  assert.equal(anchor?.textContent?.trim(), "Threads", `${path}: Threads link`);
}
for (const url of urls.filter((url) => url.includes("/projects/")))
  assert.ok(llms.includes(url));
for (const url of urls.filter((url) => url.includes("/client-work/")))
  assert.ok(llms.includes(url));
for (const url of urls.filter((url) => url.includes("/services/")))
  assert.ok(llms.includes(url));
for (const url of urls.filter((url) => url.includes("/insights/")))
  assert.ok(llms.includes(url));
console.log(
  "PASS all internal links, anchors and page reachability, 404 responses, icons, resume PDF, portrait, social images, robots, llms.txt",
);
