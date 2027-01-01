"use client";
import { useState } from "react";
import { Connection, PublicKey } from "@solana/web3.js";

const PREFIX = "year-capsule:2026:sha256:";
const MEMO_PROGRAM = new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr");

type Check = { label: string; ok: boolean };
type Result =
  | { kind: "verified"; ok: boolean; local: string; sealed: string; checks: Check[] }
  | { kind: "tampered"; local: string; sealed: string }
  | { kind: "error"; message: string };

async function sha256Hex(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const short = (s: string) => `${s.slice(0, 4)}…${s.slice(-4)}`;

// The simulated edit: one number in the archive, changed only in this browser.
const TAMPER = { from: '"total": 3635', to: '"total": 3636', label: "3,635 contributions to 3,636" };

export default function Verify({ signature, rpc, sealer, sealedHash }: { signature: string; rpc: string; sealer: string; sealedHash: string }) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const archiveText = async () => {
    const res = await fetch("/archive.json", { cache: "no-store" });
    if (!res.ok) throw new Error(`Couldn't load archive.json (${res.status}).`);
    return res.text();
  };

  async function verify() {
    setBusy(true);
    setResult(null);
    try {
      const local = await sha256Hex(await archiveText());
      const tx = await new Connection(rpc, "confirmed").getTransaction(signature, { maxSupportedTransactionVersion: 0 });
      if (!tx) throw new Error("Transaction not found.");
      const keys = tx.transaction.message.staticAccountKeys;
      // Read the memo from the Memo program's own instruction, not from log text.
      const memos = tx.transaction.message.compiledInstructions
        .filter((ix) => keys[ix.programIdIndex]?.equals(MEMO_PROGRAM))
        .map((ix) => new TextDecoder().decode(ix.data));
      const memo = memos.find((m) => m.startsWith(PREFIX)) ?? "";
      const sealed = memo.slice(PREFIX.length);
      const time = tx.blockTime ? new Date(tx.blockTime * 1000).toUTCString().replace("GMT", "UTC") : "unknown time";
      const checks: Check[] = [
        { label: "Transaction succeeded", ok: tx.meta?.err === null },
        { label: "Written by the Memo program", ok: memo !== "" },
        { label: `Signed by ${short(sealer)}`, ok: keys[0]?.toBase58() === sealer },
        { label: `Confirmed ${time}`, ok: tx.blockTime !== null && tx.blockTime !== undefined },
        { label: "Memo hash equals this page's archive", ok: sealed === local },
      ];
      setResult({ kind: "verified", ok: checks.every((c) => c.ok), local, sealed, checks });
    } catch (e) {
      setResult({ kind: "error", message: e instanceof Error ? e.message : String(e) });
    } finally {
      setBusy(false);
    }
  }

  async function tamper() {
    setBusy(true);
    setResult(null);
    try {
      const text = await archiveText();
      const edited = text.replace(TAMPER.from, TAMPER.to);
      if (edited === text) throw new Error("Couldn't find the number to change.");
      setResult({ kind: "tampered", local: await sha256Hex(edited), sealed: sealedHash });
    } catch (e) {
      setResult({ kind: "error", message: e instanceof Error ? e.message : String(e) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="actions">
        <button className="btn" onClick={verify} disabled={busy}>{busy ? "Checking Solana…" : "Verify the seal"}</button>
        <button className="btn ghost" onClick={tamper} disabled={busy}>Try tampering</button>
      </div>
      <div aria-live="polite">
        {result?.kind === "error" && <p className="bad">{result.message}</p>}
        {result?.kind === "verified" && (
          <div style={{ marginTop: 14 }}>
            <p className={result.ok ? "ok" : "bad"}>
              {result.ok ? "✓ Match. This archive is exactly what was sealed." : "✗ Mismatch. Something doesn't check out."}
            </p>
            <ul className="checks">
              {result.checks.map((c) => (
                <li key={c.label} className={c.ok ? "ok" : "bad"}>{c.ok ? "✓" : "✗"} {c.label}</li>
              ))}
            </ul>
            <p className="mono">This page: {result.local}</p>
            <p className="mono">On-chain:  {result.sealed}</p>
          </div>
        )}
        {result?.kind === "tampered" && (
          <div style={{ marginTop: 14 }}>
            <p className="bad">✗ Mismatch. I changed {TAMPER.label}, in your browser only.</p>
            <p className="mono">Edited copy: {result.local}</p>
            <p className="mono">Sealed hash: {result.sealed}</p>
            <p className="muted">One character changes the whole hash, so any edit to 2026 would show.</p>
          </div>
        )}
      </div>
    </div>
  );
}
