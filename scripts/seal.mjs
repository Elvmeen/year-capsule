// Seals the SHA-256 of data/archive.json on Solana and saves data/seal.json.
//   npm run seal                      sends the memo on devnet with a local keypair
//                                     (~/.config/year-capsule/devnet.json, created on first run).
//   npm run seal -- --record <sig>    records a mainnet seal already signed elsewhere (through Ciniki),
//                                     after checking its memo matches the current archive. Sends nothing.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { homedir } from "node:os";
import { join, dirname } from "node:path";
import {
  Connection, Keypair, LAMPORTS_PER_SOL, PublicKey, TransactionInstruction,
  TransactionMessage, VersionedTransaction,
} from "@solana/web3.js";

const RPC = "https://api.devnet.solana.com";
const MEMO_PROGRAM = new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr");
const KEY_PATH = join(homedir(), ".config/year-capsule/devnet.json");

const MAINNET_RPC = "https://api.mainnet-beta.solana.com";
// Browsers can't call the public mainnet RPC, so the page verifies through Ciniki's proxy.
const MAINNET_BROWSER_RPC = "https://useciniki.com/api/rpc";
const SEAL_PATH = new URL("../data/seal.json", import.meta.url);

const text = readFileSync(new URL("../data/archive.json", import.meta.url), "utf8");
const hash = createHash("sha256").update(text).digest("hex");
const memo = `year-capsule:2026:sha256:${hash}`;

const recordAt = process.argv.indexOf("--record");
if (recordAt > -1) {
  const signature = process.argv[recordAt + 1];
  if (!signature) throw new Error("usage: npm run seal -- --record <signature>");
  const tx = await new Connection(MAINNET_RPC, "confirmed").getTransaction(signature, { maxSupportedTransactionVersion: 0 });
  if (!tx) throw new Error("transaction not found on mainnet");
  if (tx.meta?.err) throw new Error(`that transaction failed: ${JSON.stringify(tx.meta.err)}`);
  const msg = tx.transaction.message;
  const keys = msg.staticAccountKeys;
  const memos = msg.compiledInstructions
    .filter((ix) => keys[ix.programIdIndex]?.equals(MEMO_PROGRAM))
    .map((ix) => Buffer.from(ix.data).toString("utf8"));
  if (!memos.includes(memo)) throw new Error(`no Memo instruction equal to ${memo} (found: ${JSON.stringify(memos)})`);
  const sealedAt = tx.blockTime ? new Date(tx.blockTime * 1000).toISOString() : new Date().toISOString();
  const seal = { signature, slot: tx.slot, hash, sealer: keys[0].toBase58(), cluster: "mainnet-beta", rpc: MAINNET_BROWSER_RPC, sealedAt };
  writeFileSync(SEAL_PATH, JSON.stringify(seal, null, 1) + "\n");
  console.log(`recorded mainnet seal ${signature}`);
  process.exit(0);
}

let payer;
if (existsSync(KEY_PATH)) {
  payer = Keypair.fromSecretKey(Uint8Array.from(JSON.parse(readFileSync(KEY_PATH, "utf8"))));
} else {
  payer = Keypair.generate();
  mkdirSync(dirname(KEY_PATH), { recursive: true });
  writeFileSync(KEY_PATH, JSON.stringify([...payer.secretKey]), { mode: 0o600 });
  console.log(`new devnet keypair saved to ${KEY_PATH}`);
}
console.log(`sealer ${payer.publicKey.toBase58()}`);

const conn = new Connection(RPC, "confirmed");

if ((await conn.getBalance(payer.publicKey)) < 0.001 * LAMPORTS_PER_SOL) {
  // The devnet RPC airdrop is closed; fund the sealer by hand from the web faucet.
  console.error(`No devnet SOL. Paste ${payer.publicKey.toBase58()} into https://faucet.solana.com (Devnet), then rerun.`);
  process.exit(1);
}

const { blockhash, lastValidBlockHeight } = await conn.getLatestBlockhash();
const ix = new TransactionInstruction({
  programId: MEMO_PROGRAM,
  keys: [{ pubkey: payer.publicKey, isSigner: true, isWritable: false }],
  data: Buffer.from(memo, "utf8"),
});
const tx = new VersionedTransaction(
  new TransactionMessage({ payerKey: payer.publicKey, recentBlockhash: blockhash, instructions: [ix] })
    .compileToV0Message(),
);
tx.sign([payer]);

const signature = await conn.sendRawTransaction(tx.serialize(), { maxRetries: 3 });
const { value } = await conn.confirmTransaction({ signature, blockhash, lastValidBlockHeight });
if (value.err) throw new Error(`seal failed: ${JSON.stringify(value.err)}`);
const slot = (await conn.getSignatureStatus(signature)).value?.slot ?? null;

const seal = { signature, slot, hash, sealer: payer.publicKey.toBase58(), cluster: "devnet", rpc: RPC, sealedAt: new Date().toISOString() };
writeFileSync(SEAL_PATH, JSON.stringify(seal, null, 1) + "\n");
console.log(`sealed ${hash}`);
console.log(`https://explorer.solana.com/tx/${signature}?cluster=devnet`);
