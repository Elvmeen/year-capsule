# Aminu Muhammad's Year Capsule · 2026

A personal recap of my 2026 public GitHub work.

- **GitHub:** https://github.com/Elvmeen
- **Website:** https://elvmeen-year-capsule.vercel.app
- **Source:** https://github.com/Elvmeen/year-capsule

## What this archive contains

The archive is built around public GitHub commit records authored by the GitHub account `Elvmeen` during 2026. It includes a daily activity calendar and repositories for which matching public commit records were retrieved.

The current dataset is a verified partial snapshot, not a complete GitHub annual contribution report. One repository query reached the 100-commit API page limit. Private contribution counts, issues, pull requests, reviews, programming-language totals, followers, stars across the account, and activity outside the queried repositories are not claimed unless separately retrieved and verified.

## Data files

- `data/archive.json`: source data used by the page.
- `public/archive.json`: identical public copy served by the website.
- `data/curated.json`: optional personal milestones and project notes. Empty until verified information is added.

## Run locally

```sh
npm install
npm run dev
npm run build
```

The collection script requires GitHub CLI authentication as the account being collected. It reads the authenticated GitHub login and queries that user's 2026 contribution calendar and owned public repositories. Do not commit access tokens or private credentials.

## Attribution

The page layout was adapted from the MIT-licensed Year Capsule project. Its original author's personal data, social posts, projects, wallet, transactions, and seal are not part of this personal archive. See [LICENSE](LICENSE) for the original licence terms.
