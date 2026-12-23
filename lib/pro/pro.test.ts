// Run with: npm test (needs the openssl command to build a throwaway certificate chain)
import { test } from "node:test"
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { X509Certificate } from "node:crypto"
import jwt from "jsonwebtoken"
import { MemoryStore } from "../market/store"
import { verifyAppleJws } from "./apple"
import { claimPro, countUsage, getPro } from "./entitlements"

let haveOpenssl = true
try {
  execFileSync("openssl", ["version"], { stdio: "ignore" })
} catch {
  haveOpenssl = false
}

/** A stand-in for Apple's chain: root -> intermediate -> leaf, with the same marker extensions. */
function makeChain(opts: { leafMarker?: boolean } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "pro-test-"))
  const run = (...args: string[]) => execFileSync("openssl", args, { cwd: dir, stdio: "pipe" })
  run("ecparam", "-name", "secp384r1", "-genkey", "-noout", "-out", "root.key")
  run("req", "-x509", "-new", "-key", "root.key", "-sha384", "-days", "3650", "-subj", "/CN=Test Root", "-out", "root.pem")
  run("ecparam", "-name", "secp384r1", "-genkey", "-noout", "-out", "int.key")
  run("req", "-new", "-key", "int.key", "-subj", "/CN=Test Intermediate", "-out", "int.csr")
  writeFileSync(join(dir, "int.ext"), "basicConstraints=critical,CA:TRUE\n1.2.840.113635.100.6.2.1=DER:0500\n")
  run("x509", "-req", "-in", "int.csr", "-CA", "root.pem", "-CAkey", "root.key", "-CAcreateserial", "-days", "3650", "-sha384", "-extfile", "int.ext", "-out", "int.pem")
  run("ecparam", "-name", "prime256v1", "-genkey", "-noout", "-out", "leaf.key")
  run("req", "-new", "-key", "leaf.key", "-subj", "/CN=Test Leaf", "-out", "leaf.csr")
  writeFileSync(join(dir, "leaf.ext"), opts.leafMarker === false ? "keyUsage=digitalSignature\n" : "1.2.840.113635.100.6.11.1=DER:0500\n")
  run("x509", "-req", "-in", "leaf.csr", "-CA", "int.pem", "-CAkey", "int.key", "-CAcreateserial", "-days", "3650", "-sha256", "-extfile", "leaf.ext", "-out", "leaf.pem")
  const certs = ["leaf.pem", "int.pem", "root.pem"].map((f) => new X509Certificate(readFileSync(join(dir, f))))
  return {
    x5c: certs.map((c) => c.raw.toString("base64")),
    leafKey: readFileSync(join(dir, "leaf.key"), "utf8"),
    root: certs[2].fingerprint256.replace(/:/g, ""),
  }
}

const NOW = new Date("2026-12-23T10:00:00Z")
const YEAR = 365 * 86_400_000

function sign(chain: ReturnType<typeof makeChain>, payload: Record<string, unknown>) {
  return jwt.sign(payload, chain.leafKey, { algorithm: "ES256", header: { alg: "ES256", x5c: chain.x5c }, noTimestamp: true })
}
const tx = (over: Record<string, unknown> = {}) => ({
  bundleId: "com.pierstein.simon",
  productId: "com.pierstein.simon.pro.yearly",
  transactionId: "2000000000000001",
  originalTransactionId: "2000000000000001",
  expiresDate: NOW.getTime() + YEAR,
  environment: "Production",
  type: "Auto-Renewable Subscription",
  ...over,
})

test("a genuine signed transaction grants Pro until it expires", { skip: !haveOpenssl }, async () => {
  const chain = makeChain()
  const store = new MemoryStore()
  const res = await claimPro("user-a", sign(chain, tx()), { store, now: NOW, trustedRoots: [chain.root] })
  assert.equal(res.ok, true)
  assert.ok(await getPro("user-a", NOW.getTime(), store))
  assert.equal(await getPro("user-a", NOW.getTime() + YEAR + 1, store), null, "runs out when the subscription does")
  assert.equal(await getPro("user-b", NOW.getTime(), store), null)
})

test("forged, tampered or foreign transactions are refused", { skip: !haveOpenssl }, async () => {
  const chain = makeChain()
  const store = new MemoryStore()
  const opts = { store, now: NOW, trustedRoots: [chain.root] }
  const good = sign(chain, tx())

  // Signed by a chain that does not end in the trusted root (here: the real Apple root is expected).
  const untrusted = await claimPro("u", good, { store, now: NOW })
  assert.equal(untrusted.ok, false)

  // Payload edited after signing.
  const [h, , s] = good.split(".")
  const edited = Buffer.from(JSON.stringify(tx({ expiresDate: NOW.getTime() + 50 * YEAR }))).toString("base64url")
  assert.equal((await claimPro("u", `${h}.${edited}.${s}`, opts)).ok, false)

  // Header says "no signature".
  const none = Buffer.from(JSON.stringify({ alg: "none", x5c: chain.x5c })).toString("base64url")
  assert.equal((await claimPro("u", `${none}.${edited}.`, opts)).ok, false)

  // Right chain, wrong leaf certificate type.
  const plain = makeChain({ leafMarker: false })
  assert.throws(() => verifyAppleJws(sign(plain, tx()), { now: NOW, trustedRoots: [plain.root] }), /App Store signing/)

  assert.equal((await claimPro("u", sign(chain, tx({ bundleId: "com.other.app" })), opts)).ok, false)
  assert.equal((await claimPro("u", sign(chain, tx({ productId: "com.pierstein.simon.coins" })), opts)).ok, false)
  assert.equal((await claimPro("u", sign(chain, tx({ expiresDate: NOW.getTime() - 1 })), opts)).ok, false)
  assert.equal((await claimPro("u", sign(chain, tx({ revocationDate: NOW.getTime() - 1 })), opts)).ok, false)
  assert.equal((await claimPro("u", "not-a-jws", opts)).ok, false)
  assert.equal(await getPro("u", NOW.getTime(), store), null)
})

test("one subscription unlocks one account at a time", { skip: !haveOpenssl }, async () => {
  const chain = makeChain()
  const store = new MemoryStore()
  const opts = { store, now: NOW, trustedRoots: [chain.root] }
  const jws = sign(chain, tx())
  assert.equal((await claimPro("user-a", jws, opts)).ok, true)
  assert.equal((await claimPro("user-b", jws, opts)).ok, true)
  assert.equal(await getPro("user-a", NOW.getTime(), store), null)
  assert.ok(await getPro("user-b", NOW.getTime(), store))
})

test("daily AI cap counts per user and resets the next day", async () => {
  const store = new MemoryStore()
  for (let i = 0; i < 3; i++) assert.equal(await countUsage("ai", "u1", 3, NOW, store), true)
  assert.equal(await countUsage("ai", "u1", 3, NOW, store), false)
  assert.equal(await countUsage("ai", "u2", 3, NOW, store), true)
  assert.equal(await countUsage("ai", "u1", 3, new Date(NOW.getTime() + 86_400_000), store), true)
})
