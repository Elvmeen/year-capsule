type Tx = { label: string; signature: string };
type Props = {
  tagline: string;
  story: string;
  stats: { v: string; k: string }[];
  txs: Tx[];
  url: string;
  repo: string;
};

const STEPS = ["You ask in chat", "Ciniki builds an unsigned transaction", "Your wallet signs", "Solana mainnet"];

// How a Ciniki action flows: the server never touches a private key.
function Flow() {
  return (
    <ol className="flow" aria-label="How Ciniki signs">
      {STEPS.map((s, i) => (
        <li key={s} className={i === 2 ? "flow-key" : undefined}>{s}</li>
      ))}
    </ol>
  );
}

export default function Ciniki({ tagline, story, stats, txs, url, repo }: Props) {
  return (
    <section>
      <div className="eyebrow">Featured · Solana</div>
      <h2>Ciniki: {tagline}</h2>
      <p className="lede">{story}</p>
      <div className="stats" style={{ marginTop: 0 }}>
        {stats.map((s) => (
          <div key={s.k} className="card stat"><b>{s.v}</b><span>{s.k}</span></div>
        ))}
      </div>
      <div className="card" style={{ marginTop: 14 }}>
        <Flow />
      </div>
      {txs.length > 0 && (
        <div className="card" style={{ marginTop: 14 }}>
          <b>Real mainnet transactions, signed through Ciniki</b>
          <table style={{ marginTop: 8 }}>
            <tbody>
              {txs.map((t) => (
                <tr key={t.signature}>
                  <td>{t.label}</td>
                  <td className="mono">
                    <a href={`https://explorer.solana.com/tx/${t.signature}`}>{t.signature.slice(0, 8)}…{t.signature.slice(-8)}</a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="links">
        <a href={url}>Try Ciniki</a>
        <a href={repo}>Code</a>
      </div>
    </section>
  );
}
