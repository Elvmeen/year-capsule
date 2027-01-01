import archive from "@/data/archive.json";
import seal from "@/data/seal.json";
import Heatmap from "@/components/Heatmap";
import OhunChart from "@/components/OhunChart";
import Verify from "@/components/Verify";
import Ciniki from "@/components/Ciniki";

const fmt = (d: string) =>
  new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

export default function Page() {
  const { contributions: c, repos, posts, projects, milestones, ohun, privateWorkNote, ciniki } = archive;
  const { signature, rpc, cluster, sealer, slot, sealedAt, hash } = seal as {
    signature: string | null; rpc?: string; cluster?: string; sealer?: string; slot?: number; sealedAt?: string; hash?: string;
  };
  const mainnet = cluster === "mainnet-beta";
  const explorer = signature ? `https://explorer.solana.com/tx/${signature}${mainnet ? "" : "?cluster=devnet"}` : "";
  const sealedWhen = sealedAt
    ? new Date(sealedAt).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }) + " UTC"
    : "";
  const shortKey = (k: string) => `${k.slice(0, 4)}…${k.slice(-4)}`;
  // The seal itself is a Ciniki transaction too; seal.json sits outside the hashed archive.
  const cinikiTxs = signature ? [...ciniki.txs, { label: "Seal of this archive (memo)", signature }] : ciniki.txs;
  const cinikiCard = projects.find((p) => p.name === "Ciniki")!;
  const publicCommits = repos.reduce((n, r) => n + r.commits, 0);

  const timeline: { date: string; title: string; detail: string; url?: string }[] = [
    ...milestones,
    ...posts.map((p) => ({ date: p.date, title: `Wrote on DEV: ${p.title}`, detail: "", url: p.url })),
  ].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <main>
      <header>
        <div className="eyebrow">Year Capsule · {archive.year}</div>
        <h1>My 2026, sealed by my own agent.</h1>
        <p className="lede">
          Every project, release and commit count from my year, frozen into one file. I asked Ciniki, the Solana agent
          I built this year, to write its fingerprint on mainnet, and my own wallet signed it.
        </p>
        {signature ? (
          <div className="stamp">
            <span className="stamp-badge">SEALED ON SOLANA {mainnet ? "MAINNET" : "DEVNET"}</span>
            <p className="stamp-hash">sha256 {hash}</p>
            <p className="stamp-meta">
              {sealedWhen}{slot ? ` · slot ${slot.toLocaleString("en-US")}` : ""}{sealer ? ` · signed by ${shortKey(sealer)} through Ciniki` : ""}
            </p>
            <div className="links">
              <a href={explorer}>View on Explorer</a>
              <a href="#verify">Verify it now ↓</a>
            </div>
          </div>
        ) : (
          <p className="mono">Not sealed yet</p>
        )}
        <div className="stats">
          <div className="card stat"><b>{c.total.toLocaleString()}</b><span>contributions</span></div>
          <div className="card stat"><b>{c.private.toLocaleString()}</b><span>of them private: client work and Ohùn</span></div>
          <div className="card stat"><b>{repos.length}</b><span>public repos ({publicCommits} commits)</span></div>
          <div className="card stat"><b>{ohun.models.length}</b><span>voice AI models released</span></div>
        </div>
      </header>

      <Ciniki {...ciniki} txs={cinikiTxs} url={cinikiCard.url} repo={cinikiCard.repo} />

      <section>
        <h2>Every day of the year</h2>
        <p className="lede">{privateWorkNote}</p>
        <div className="card"><Heatmap days={c.days as [string, number][]} /></div>
      </section>

      <section>
        <h2>How the year went</h2>
        <p className="lede">The quiet first half was client work. Then I started shipping my own things.</p>
        <ol className="timeline">
          {timeline.map((m) => (
            <li key={m.date + m.title}>
              <time dateTime={m.date}>{fmt(m.date)}</time>
              <div><b>{m.url ? <a href={m.url}>{m.title}</a> : m.title}</b></div>
              {m.detail && <p>{m.detail}</p>}
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2>What I built</h2>
        <div className="grid">
          {projects.filter((p) => p !== cinikiCard).map((p) => (
            <article key={p.name} className="card">
              <span className="tag">{p.tag}</span>
              <h3 style={{ margin: "10px 0 6px" }}>{p.name}</h3>
              <p style={{ margin: 0, color: "var(--muted)" }}>{p.blurb}</p>
              <div className="links">
                {p.url && <a href={p.url}>Live</a>}
                {p.repo && <a href={p.repo}>Code</a>}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section>
        <h2>Ohùn: {ohun.models.length} released models</h2>
        <p className="lede">
          Error rate of each released fake-voice detector. Each one started from the last one&apos;s weights.
        </p>
        <OhunChart models={ohun.models} languages={ohun.languages as never} note={ohun.note} />
      </section>

      <section id="verify">
        <h2>Check the seal yourself</h2>
        <p className="lede">
          Your browser downloads <a href="/archive.json">archive.json</a>, hashes it with SHA-256 and reads the
          transaction through Ciniki&apos;s read-only RPC proxy. For a fully independent check, open the transaction on{" "}
          <a href={explorer}>Solana Explorer</a> and compare the memo with the hash of the file.
        </p>
        <div className="card">
          {signature ? (
            <>
              <p className="mono">
                Transaction:{" "}
                <a href={explorer}>{signature}</a>
              </p>
              <Verify signature={signature} rpc={rpc ?? "https://api.devnet.solana.com"} sealer={sealer ?? ""} sealedHash={hash ?? ""} />
            </>
          ) : (
            <p>Not sealed yet. Run <span className="mono">npm run seal</span>.</p>
          )}
        </div>
        <h3 style={{ margin: "22px 0 6px" }}>What this proves, and what it doesn&apos;t</h3>
        <ul className="proves">
          <li>This exact file existed by {slot ? `slot ${slot.toLocaleString("en-US")}` : "the seal"}, signed by that wallet.</li>
          <li>It doesn&apos;t prove the numbers are true: they come from the GitHub API, and the code is public.</li>
          <li>A re-seal would be a new transaction with a later time, visible to anyone.</li>
        </ul>
      </section>

      <footer>
        <span>Year Capsule · built for the DEV New Year Challenge</span>
        <a href="https://github.com/fohlarbee/year-capsule">Code</a>
        <a href={cinikiCard.url}>Ciniki</a>
        <a href="https://dev.to/devfolaranmi/year-capsule-my-2026-sealed-on-solana-mainnet-by-the-agent-i-built-this-year-4dg2">The DEV post</a>
        <span>Goals for 2027: coming soon</span>
      </footer>
    </main>
  );
}
