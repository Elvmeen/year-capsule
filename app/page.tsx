import archive from "@/data/archive.json";
import Heatmap from "@/components/Heatmap";

export default function Page() {
  const { profile, contributions, repos } = archive;
  const days = contributions.days as [string, number][];
  const total = contributions.total;
  return (
    <main>
      <header>
        <div className="eyebrow">Year Capsule · 2026</div>
        <div style={{ display: "flex", alignItems: "center", gap: 18, margin: "22px 0" }}>
          <img src={profile.avatar} alt="Aminu Muhammad's GitHub avatar" width="76" height="76" style={{ borderRadius: "50%", border: "1px solid var(--line)" }} />
          <div>
            <h1 style={{ margin: 0 }}>{profile.name}'s 2026 on GitHub.</h1>
            <p className="lede" style={{ margin: "6px 0 0" }}>
              <a href={profile.url}>@{profile.username}</a> · <a href={profile.website}>Personal website</a>
            </p>
          </div>
        </div>
        <p className="lede">
          A year-end snapshot of public work recorded under the GitHub account {profile.username}.
          Every displayed activity figure is based on retrieved public commit records from this account.
        </p>
        <div className="stats">
          <div className="card stat"><b>{total.toLocaleString()}+</b><span>public commits verified in the selected repositories</span></div>
          <div className="card stat"><b>{repos.length}</b><span>repositories with verified 2026 commits</span></div>
          <div className="card stat"><b>Excluded</b><span>private contribution totals not independently retrieved</span></div>
          <div className="card stat"><b>2026</b><span>year covered</span></div>
        </div>
      </header>
      <section>
        <h2>Public activity across the year</h2>
        <p className="lede">Daily counts are derived from the public commit records listed below. Days with no retrieved commits remain visible as zero. This is not GitHub's full contribution calendar.</p>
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
                {r.commits === 100 ? "At least 100" : r.commits} public commits authored by {profile.username} in 2026.
              </p>
              <p className="mono">{r.first} to {r.last}</p>
              <div className="links"><a href={r.url}>Repository</a></div>
            </article>
          ))}
        </div>
      </section>
      <section>
        <h2>Data coverage</h2>
        <ul className="proves">
          <li>GitHub identity: <a href={profile.url}>{profile.name} (@{profile.username})</a>.</li>
          <li>The source records are public commits whose author account matched {profile.username} and whose author date falls in 2026.</li>
          <li>The {repos.find((r) => r.name === "elvtechlab-website")?.name} query reached the 100-commit API page limit. Its displayed count is therefore a minimum.</li>
          <li>Private contributions, issues, pull requests, reviews, and activity in repositories not yet queried are not included.</li>
        </ul>
      </section>
      <footer>
        <span>Aminu Muhammad · Year Capsule 2026</span>
        <a href="https://github.com/Elvmeen/year-capsule">Source code</a>
        <a href={profile.url}>GitHub profile</a>
      </footer>
    </main>
  );
}
