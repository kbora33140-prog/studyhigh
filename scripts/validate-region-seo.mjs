import assert from "node:assert/strict";

const origin = process.argv[2] ?? "http://127.0.0.1:4181";
const baseline = process.argv.includes("--baseline");
const canonicalOrigin = "https://studyhigh.co.kr";
const routes = [
  "seoul/gangnam", "seoul/yangcheon", "seoul/yangcheon/목동", "seoul/nowon",
  "seoul/nowon/중계동", "gyeonggi/bundang-gu-seongnam-si", "daejeon", "sejong", "daegu",
].map(key => new URL("/regions/" + key, canonicalOrigin).pathname);
const load = async (path) => {
  const response = await fetch(new URL(path, origin), { redirect: "manual", signal: AbortSignal.timeout(60000) });
  assert.equal(response.status, 200, path);
  return response.text();
};
const text = (html) => html.replace(/<(script|style|nav|a|svg)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
  .replace(/<[^>]+>/g, "").replace(/&(?:#\d+|#x[0-9a-f]+|[a-z]+);/gi, " ").replace(/\s/g, "");
const extract = (html, re) => [...html.matchAll(re)].map(match => match[1]);
const titles = new Set(), descriptions = new Set();
const pages = await Promise.all(routes.map(async path => [path, await load(path)]));
let localSum = 0, totalSum = 0;
for (const [path, html] of pages) {
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? "";
  const sections = [...main.matchAll(/<section\b([^>]*)>([\s\S]*?)<\/section>/g)];
  const localSections = sections.filter(([, attrs]) => baseline
    ? /id="region-schools"|aria-labelledby="region-editorial-title"/.test(attrs)
    : /id="region-schools"|id="region-study-plan"|id="faq"/.test(attrs));
  const total = text(main).length;
  const intro = baseline ? "" : (sections[0]?.[2].match(/<p\b[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? "");
  const local = text(intro).length + localSections.reduce((count, [, , body]) => count + text(body).length, 0);
  localSum += local;
  totalSum += total;
  console.log(decodeURI(path), local + "/" + total, (local / total * 100).toFixed(1) + "%");
  if (baseline) continue;
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
  assert.ok(title && description && !titles.has(title) && !descriptions.has(description), path);
  titles.add(title); descriptions.add(description);
  assert.deepEqual(extract(html, /<link rel="canonical" href="([^"]*)"/g), [canonicalOrigin + path], path);
  assert.equal(extract(main, /(<h1\b)/g).length, 1, path);
  assert.doesNotMatch(html, /<meta name="robots" content="[^"]*noindex/);
  assert.doesNotMatch(main, /WHY STUDYHIGH|LEARNING STORIES|수업 변화 예시/);
  assert.equal(localSections.length, 3, path);
  assert.ok(local / total > 0.5, path);
  const schema = extract(main, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)
    .map(raw => JSON.parse(raw)).find(node => Array.isArray(node["@graph"]));
  const graph = schema["@graph"];
  const crumbs = graph.find(item => item["@type"] === "BreadcrumbList").itemListElement;
  assert.equal(crumbs.at(-1).item, canonicalOrigin + path, path);
  assert.ok(graph.some(item => item["@type"] === "Service") && !graph.some(item => item["@type"] === "LocalBusiness"), path);
  const faq = graph.find(item => item["@type"] === "FAQPage");
  assert.equal(faq.mainEntity.length, extract(localSections.find(([, attrs]) => attrs.includes('id="faq"'))[2], /<summary\b[^>]*>([\s\S]*?)<\/summary>/g).length);
  for (const item of faq.mainEntity) {
    assert.ok(text(main).includes(text(item.name)));
    assert.ok(text(main).includes(text(item.acceptedAnswer.text)));
  }
  if (path === "/regions/seoul/gangnam") assert.doesNotMatch(localSections.map(x => x[2]).join(" "), /대치[·・]목동|서울목운/);
}
console.log("Weighted local body share:", (localSum / totalSum * 100).toFixed(1) + "%");
const sitemap = extract(await load("/sitemap.xml"), /<loc>([^<]*)<\/loc>/g);
console.log("Root sitemap:", sitemap.length, "URLs,", sitemap.filter(url => new URL(url).pathname.startsWith("/regions/")).length, "regional URLs,", routes.filter(path => sitemap.includes(canonicalOrigin + path)).length, "pilot URLs");
if (!baseline) {
  for (const path of routes) assert.ok(sitemap.includes(canonicalOrigin + path), path);
  assert.equal(new Set(sitemap).size, sitemap.length);
  assert.ok(sitemap.length <= 50000);
  for (const path of ["/regions/daejeon/yuseong", "/regions/seoul/songpa", "/regions/seoul/nowon/상계동"]) {
    const page = await load(path);
    assert.doesNotMatch(page, /대치·목동에서 학원 교재가|둔산·탄방에서 과학에 관심이/);
  }
  for (const subject of ["math", "english", "science", "korean"]) {
    const page = await load("/subjects/" + subject);
    assert.match(page, /aria-label="주요 지역 과외 안내"/);
  }
  const graphLinks = new Set();
  for (const [, html] of pages) {
    const nav = html.match(/<nav aria-label="지역과 과목별 과외 안내"[^>]*>([\s\S]*?)<\/nav>/);
    for (const href of extract(nav?.[1] ?? "", /href="([^"]+)"/g)) graphLinks.add(href);
  }
  assert.ok(graphLinks.size >= 10);
  await Promise.all([...graphLinks].map(load));
  console.log("Verified local subject and neighboring area links:", graphLinks.size);
}
const national = extract(await load("/sitemap-national.xml"), /<loc>([^<]*)<\/loc>/g);
assert.ok(national.length > 0 && national.every(link => /\/sitemaps\/nationwide-\d+\.xml$/.test(link)));
const schoolUrls = extract(await load(new URL(national[0]).pathname), /<loc>([^<]*)<\/loc>/g);
assert.ok(schoolUrls.length > 0 && schoolUrls.every(url => new URL(url).pathname.startsWith("/tutoring/")));
console.log("National school sitemap:", national.length, "shards,", schoolUrls.length, "school URLs in first shard");
