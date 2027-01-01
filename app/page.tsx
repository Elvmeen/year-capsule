import archive from "@/data/archive.json";
import Heatmap from "@/components/Heatmap";

export default function Page() {
  const { contributions, repos } = archive;
  const days = contributions.days as [string, number][];
  const total = contributions.total;
  return (
    <main>
      <header>
        <div className="eyebrow">Year Capsule · 2026</div>
        <h1>My 2026 on GitHub.</h1>
        <p className="lede">
          A year-end snapshot of public work recorded under the GitHub account Elvmeen.
          This version uses repository commit records, not another developer's contribution calendar or projects.
        </p>
        <div className="stats">
          <div className="card stat"><b>{total.toLocaleString()}</b><span>verified public commits in selected repositories (minimum)</span></div>
          <div className="card stat"><b>{repos.length}</b><span>repositories with verified 2026 commits</span></div>
          <div className="card stat"><b>Not included</b><span>private contribution totals</span></div>
          <div className="card stat"><b>2026</b><span>year covered</span></div>
        </div>
      </header>
      <section>
        <h2>Public activity across the year</h2>
        <p className="lede">Daily counts below are based only on the public commit records retrieved for the repositories listed here. They are not GitHub's full contribution calendar.</p>
        <div className="card"><Heatmap days={days} /></div>
      </section>
      <section>
        <h2>Repositories with verified activity</h2>
        <div className="grid">
          {repos.map((r) => (
            <article key={r.name} className="card">
              <span className="tag">GitHub project</span>
              <h3 style={{ margin: "10px 0 6px" }}>{r.name}</h3>
              <p style={{ margin: 0, color: "var(--muted)" }}>
                {r.commits === 100 ? "At least 100" : r.commits} public commits authored in 2026.
              </p>
              <p className="mono">{r.first} to {r.last}</p>
              <div className="links"><a href={r.url}>Repository</a></div>
            </article>
          ))}
        </div>
      </section>
      <section>
        <h2>How to read these numbers</h2>
        <ul className="proves">
          <li>GitHub account: <a href="https://github.com/Elvmeen">Elvmeen</a>.</li>
          <li>The records were retrieved from the public commit history of the listed repositories and filtered to commits authored by this account in 2026.</li>
          <li>The GitHub API request was capped at 100 commits per repository. Therefore, the displayed total is a minimum, not a complete annual total.</li>
          <li>Private contributions, issues, pull requests, reviews, and activity in other repositories are not included.</li>
        </ul>
      </section>
      <footer>
        <span>Year Capsule · 2026</span>
        <a href="https://github.com/Elvmeen/year-capsule">Source code</a>
        <a href="https://github.com/Elvmeen">GitHub profile</a>
      </footer>
    </main>
  );
}
