# Year Capsule

![Year Capsule: the seal stamp, sealed on Solana mainnet](docs/hero.png)

My 2026 in code: one archive file, sealed on **Solana mainnet** by [Ciniki](https://useciniki.com), the Solana agent I
built this year, and signed by my own wallet. Anyone can check that it hasn't been edited since.

- **DEV post:** https://dev.to/devfolaranmi/year-capsule-my-2026-sealed-on-solana-mainnet-by-the-agent-i-built-this-year-4dg2
- **Live:** https://year-capsule.vercel.app (press **Verify the seal** at the bottom)
- **Seal transaction (mainnet):** [48vnwDhM…RgvnjbFN](https://explorer.solana.com/tx/48vnwDhMr9pDsf1Bnm8g149dcDWiKosxm6FZ9mk3HpZJK4RPyQKFJUkz5uQQQxmVyVgreEFqxYFMaBnYgRvnjbFN)
- **Sealed hash:** `9cc7a052972f9140db6ed5fd58d7ac5e1aee8d371c36722e9fd9ab3897637069` (SHA-256 of [`data/archive.json`](data/archive.json))
- **A real Ciniki action from the same wallet:** [liquid stake, 0.002 SOL → JitoSOL](https://explorer.solana.com/tx/2y462b1pSeMfYbCPwF5Nmy1C5Uwt5xcQwjtzFA3NoTSHdqgqsW9xvdWQS8zCUtZkE3dang4P4KGL8QihYVs5qLDY)

Built for the [DEV New Year Challenge](https://dev.to/challenges/new-year-2026-12-30) (Build Your 2026 Archive, Best use
of Solana).

## How it works

```
 collect.mjs ──► archive.json ──sha256──► "seal my 2026 capsule <hash>"  (typed into Ciniki)
 (GitHub API,         │                          │
  DEV API,            │                    Ciniki builds an unsigned
  curated notes)      │                    Memo tx (seal_memo tool)
                      │                          │
                      ▼                    my wallet signs ──► Solana mainnet
               static Next.js site                                 │
                      │                                            │
                Verify button: sha256(archive.json) == memo in tx ◄┘
```

1. **Collect.** [`scripts/collect.mjs`](scripts/collect.mjs) pulls my 2026 contribution calendar (daily totals only)
   and public repos with `gh`, plus my DEV posts, then merges in [`data/curated.json`](data/curated.json) (milestones,
   projects, Ohùn benchmark numbers). It writes the result with sorted keys and fixed formatting, so the same data
   always gives the same hash.
2. **Seal.** In Ciniki, I asked it to seal the hash. Its `seal_memo` tool
   ([source](https://github.com/fohlarbee/ciniki/blob/main/lib/tools.ts)) accepts only a 64-character hex hash and
   builds one Memo-program instruction with the fixed text `year-capsule:2026:sha256:<hash>`. The server never holds
   keys: my wallet signed the transaction in the browser. [`scripts/seal.mjs`](scripts/seal.mjs) `--record <sig>`
   checks that the transaction succeeded and that its memo equals the current archive's hash, then writes
   [`data/seal.json`](data/seal.json).
3. **Verify.** [`components/Verify.tsx`](components/Verify.tsx) runs in your browser. It hashes `/archive.json` with
   Web Crypto, fetches the transaction with `@solana/web3.js`, and checks that the transaction succeeded, that the
   Memo program wrote the memo, that my wallet paid for it, its block time, and that the memo's hash equals the file's. **Try tampering** edits one
   number in memory to show the mismatch. The public mainnet RPC blocks browsers, so it reads through Ciniki's RPC
   proxy, which allows only this site, only `getTransaction` and only one call per request. Since that proxy is mine,
   the fully independent check is the command below plus Solana Explorer.

   It proves this exact file existed by slot 488,299,892, signed by my wallet. It doesn't prove the numbers are true;
   they come from the GitHub API, and the code is public.

### Check it without the site

```sh
curl -s https://year-capsule.vercel.app/archive.json | shasum -a 256
# → 9cc7a052972f9140db6ed5fd58d7ac5e1aee8d371c36722e9fd9ab3897637069
```

Then open the seal transaction on Explorer: the memo reads `year-capsule:2026:sha256:9cc7a052…37069`.

## Privacy

Most of my year was private client work. The archive keeps it only as an aggregate count, with no repo names, commit
messages or data. Ohùn's code is private, so only its released benchmark numbers appear.

## Run it

```sh
npm install
npm run dev        # http://localhost:3000
npm run build      # static export in out/
```

`npm run collect` rebuilds the archive from live data. That changes the hash, so the existing seal will then show a
mismatch, which is the point.

Stack: Next.js 15 (static export), React 19, TypeScript, `@solana/web3.js`, hand-written inline SVG. MIT licensed.
