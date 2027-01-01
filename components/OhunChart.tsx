"use client";
import { useState } from "react";

type Model = { name: string; released: string; clean: number; phone: number };
type Lang = { lang: string; [model: string]: [number, number] | string };

export default function OhunChart({ models, languages, note }: { models: Model[]; languages: Lang[]; note: string }) {
  const [view, setView] = useState<"overall" | "language">("overall");
  const max = Math.max(...models.flatMap((m) => [m.clean, m.phone]));

  return (
    <div className="card">
      <div className="toggle" role="group" aria-label="Chart view">
        <button aria-pressed={view === "overall"} onClick={() => setView("overall")}>Overall</button>
        <button aria-pressed={view === "language"} onClick={() => setView("language")}>By language</button>
      </div>

      {view === "overall" ? (
        <>
          <div aria-label="Error rate by Ohùn model, clean and phone audio">
            {models.map((m) => (
              <div key={m.name} className="bar-row">
                <div className="bar-label">{m.name}</div>
                {(["clean", "phone"] as const).map((k, j) => (
                  <div key={k} className="bar-line">
                    <div className="bar" style={{ width: `${(m[k] / max) * 85}%`, background: j ? "var(--accent-2)" : "var(--accent)" }} />
                    <span>{m[k]}% <span className="sr-only">{k} audio</span></span>
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div className="legend">
            <span><i style={{ background: "var(--accent)" }} />Clean audio</span>
            <span><i style={{ background: "var(--accent-2)" }} />Phone and WhatsApp audio</span>
          </div>
        </>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr><th>Language (clean / phone)</th>{models.map((m) => <th key={m.name}>{m.name}</th>)}</tr>
            </thead>
            <tbody>
              {languages.map((l) => (
                <tr key={l.lang}>
                  <td>{l.lang}</td>
                  {models.map((m) => {
                    const [c, p] = l[m.name] as [number, number];
                    return <td key={m.name}>{c}% / {p}%</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="lede" style={{ marginTop: 12, fontSize: "0.85rem" }}>{note}</p>
    </div>
  );
}
