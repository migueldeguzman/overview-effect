import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = join(new URL("..", import.meta.url).pathname, "public");
const failures = [];

const check = (ok, label) => {
  console.log(`${ok ? "PASS" : "FAIL"} ${label}`);
  if (!ok) failures.push(label);
};

const page = join(root, "index.html");
if (!existsSync(page)) {
  console.log("FAIL index.html exists");
  console.log(`\n${1} failure`);
  process.exit(1);
}

const html = readFileSync(page, "utf8");
const count = (re) => (html.match(re) || []).length;

check(existsSync(page), "index.html exists");
check(count(/<h1[\s>]/g) === 1, "exactly one h1");
check(count(/<title[\s>]/g) === 1, "exactly one title");
check(count(/name="description"/g) === 1, "exactly one meta description");
check(
  count(/rel="canonical"[^>]+href="https:\/\/[^"]+"/g) === 1,
  "one canonical with an absolute https URL"
);
check(
  count(/property="og:url"[^>]+content="https:\/\//g) === 1,
  "one og:url with an absolute https URL"
);

const body = html.slice(html.indexOf("<body"), html.indexOf("</body>"));
const words = body.replace(/<script[\s\S]*?<\/script>/g, " ")
  .replace(/<[^>]+>/g, " ")
  .split(/\s+/)
  .filter(Boolean).length;
check(words >= 150, `page carries its own words in the HTML (${words} words)`);

check(html.includes("stylesheet"), "page links its CSS");
check(
  /<script[^>]+src="js\/site\.js"[^>]*defer/.test(html),
  "JS loads deferred"
);

const robots = existsSync(join(root, "robots.txt"))
  ? readFileSync(join(root, "robots.txt"), "utf8")
  : "";
check(robots.includes("Sitemap:"), "robots.txt names the sitemap");
check(/^User-agent: \*\s*\nAllow: \//m.test(robots), "robots.txt allows all");

const sitemap = existsSync(join(root, "sitemap.xml"))
  ? readFileSync(join(root, "sitemap.xml"), "utf8")
  : "";
const canonical = (html.match(/rel="canonical"[^>]+href="([^"]+)"/) || [])[1] || "";
check(canonical && sitemap.includes(canonical), "sitemap lists the canonical URL");

const notFound = existsSync(join(root, "404.html"))
  ? readFileSync(join(root, "404.html"), "utf8")
  : "";
check(notFound.includes('name="robots" content="noindex"'), "404 page is noindexed");
check(!/googletagmanager|google-analytics|gtag\(/.test(html), "no trackers on the page");

console.log(`\n${failures.length} failure${failures.length === 1 ? "" : "s"}`);
process.exit(failures.length ? 1 : 0);
