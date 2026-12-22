import { readFile } from "node:fs/promises";

const HOST = "studyhigh.co.kr";
const SITE_URL = `https://${HOST}`;
const INDEXNOW_ENDPOINT = "https://searchadvisor.naver.com/indexnow";
const KEY = "8b1e4f37a6c942d0b573e91f24ad680c";
const KEY_LOCATION = `${SITE_URL}/${KEY}.txt`;

async function collectUrls() {
  const explicitUrls = process.argv.slice(2);

  if (explicitUrls.length === 1 && explicitUrls[0] === "--sheet") {
    const paths = JSON.parse(await readFile(new URL("../data/manifests/sheet-published-paths.json", import.meta.url), "utf8"));
    const sitemapResponse = await fetch(`${SITE_URL}/sitemap.xml`);
    if (!sitemapResponse.ok) throw new Error(`Unable to fetch sitemap: HTTP ${sitemapResponse.status}`);
    const document = await sitemapResponse.text();
    const sitemapUrls = new Set([...document.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1], SITE_URL).href));
    const urls = paths.map(path => new URL(path, SITE_URL).href);
    const missing = urls.filter(url => !sitemapUrls.has(url));
    if (missing.length) throw new Error(`${missing.length} approved pages are missing from the deployed sitemap. Example: ${missing[0]}`);
    return urls;
  }

  if (explicitUrls.length > 0) {
    return explicitUrls.map((url) => new URL(url, SITE_URL).href);
  }

  const response = await fetch(`${SITE_URL}/sitemap.xml`);
  if (!response.ok) {
    throw new Error(`Unable to fetch sitemap: HTTP ${response.status}`);
  }

  const sitemap = await response.text();
  return [...sitemap.matchAll(/<loc>(https:\/\/studyhigh\.co\.kr\/tutoring\/[^<]+)<\/loc>/g)]
    .map((match) => match[1]);
}

const urls = [...new Set(await collectUrls())];

if (urls.length === 0) {
  throw new Error("No tutoring URLs found for IndexNow submission.");
}

const keyResponse = await fetch(KEY_LOCATION);
if (!keyResponse.ok || (await keyResponse.text()).trim() !== KEY) throw new Error("IndexNow ownership file could not be verified.");

for (let start = 0; start < urls.length; start += 10000) {
  const urlList = urls.slice(start, start + 10000);
  const response = await fetch(INDEXNOW_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList }),
  });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`IndexNow batch ${start + 1}: HTTP ${response.status} ${body}`.trim());
  }
  console.log(`IndexNow accepted: HTTP ${response.status}, URLs ${start + 1}-${start + urlList.length} of ${urls.length}`);
}
