// Builds data/archive.json from public GitHub + DEV data and data/curated.json.
// Run by hand: `npm run collect`. Needs `gh` logged in. Prints the archive's SHA-256.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, copyFileSync } from "node:fs";
import { createHash } from "node:crypto";

const YEAR = 2026;
const FROM = `${YEAR}-01-01T00:00:00Z`;
const TO = `${YEAR}-12-31T23:59:59Z`;
// DEV posts are omitted unless the account is explicitly verified.\nconst DEV_USER = "";

const gh = (args) => JSON.parse(execFileSync("gh", args, { encoding: "utf8", maxBuffer: 64 << 20 }));

const login = gh(["api", "user"]).login;

// Daily contribution totals (public + private), plus how many were private.
const cal = gh([
  "api", "graphql",
  "-f", `query=query($login:String!,$from:DateTime!,$to:DateTime!){user(login:$login){contributionsCollection(from:$from,to:$to){restrictedContributionsCount contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}`,
  "-f", `login=${login}`, "-f", `from=${FROM}`, "-f", `to=${TO}`,
]).data.user.contributionsCollection;

const days = cal.contributionCalendar.weeks
  .flatMap((w) => w.contributionDays)
  .filter((d) => d.date.startsWith(String(YEAR)))
  .map((d) => [d.date, d.contributionCount]);

// Public, non-fork repos owned by the user and pushed this year.
const repos = gh(["api", "--paginate", "--slurp", "/user/repos?visibility=public&affiliation=owner&per_page=100"])
  .flat()
  .filter((r) => !r.fork && r.pushed_at >= FROM)
  .map((r) => {
    const pages = gh([
      "api", "--paginate", "--slurp",
      `/repos/${r.full_name}/commits?author=${login}&since=${FROM}&until=${TO}&per_page=100`,
    ]);
    const dates = pages.flat().map((c) => c.commit.author.date).sort();
    return {
      name: r.name,
      url: r.html_url,
      description: r.description ?? "",
      language: r.language ?? "",
      stars: r.stargazers_count,
      homepage: r.homepage || "",
      commits: dates.length,
      first: dates[0]?.slice(0, 10) ?? "",
      last: dates.at(-1)?.slice(0, 10) ?? "",
    };
  })
  .filter((r) => r.commits > 0)
  .sort((a, b) => b.commits - a.commits || a.name.localeCompare(b.name));

// Public DEV posts published this year.
const res = await fetch(`https://dev.to/api/articles?username=${DEV_USER}&per_page=100`);
if (!res.ok) throw new Error(`DEV API ${res.status}`);
const posts = (await res.json())
  .filter((a) => a.published_at?.startsWith(String(YEAR)))
  .map((a) => ({ title: a.title, url: a.url, date: a.published_at.slice(0, 10) }))
  .sort((a, b) => a.date.localeCompare(b.date));

const curated = JSON.parse(readFileSync(new URL("../data/curated.json", import.meta.url), "utf8"));

const archive = {
  year: YEAR,
  github: login,
  contributions: {
    total: cal.contributionCalendar.totalContributions,
    private: cal.restrictedContributionsCount,
    days,
  },
  repos,
  posts,
  ...curated,
};

// Sorted keys + fixed formatting so the same data always gives the same hash.
const sortKeys = (v) =>
  Array.isArray(v) ? v.map(sortKeys)
  : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortKeys(v[k])]))
  : v;

const text = JSON.stringify(sortKeys(archive), null, 1) + "\n";
const out = new URL("../data/archive.json", import.meta.url);
writeFileSync(out, text);
copyFileSync(out, new URL("../public/archive.json", import.meta.url)); // served copy the Verify button hashes
console.log(`repos ${repos.length}, posts ${posts.length}, days ${days.length}`);
console.log(`sha256 ${createHash("sha256").update(text).digest("hex")}`);
