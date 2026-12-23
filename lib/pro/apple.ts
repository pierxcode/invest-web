// Verifies a StoreKit 2 signed transaction (a JWS) without calling Apple.
//
// The JWS header carries the signing certificate chain (x5c). The transaction
// is trusted only if that chain ends in Apple's root, each certificate signed
// the next, the certificates carry Apple's App Store marker extensions, and the
// leaf certificate's key signed the payload.

import { X509Certificate } from "node:crypto"
import jwt from "jsonwebtoken"

// SHA-256 fingerprint of "Apple Root CA - G3", from Apple's published list of
// root certificates (support.apple.com, "Available root certificates").
export const APPLE_ROOT_G3_SHA256 = "63343ABFB89A6A03EBB57E9B3F5FA7BE7C4F5C756F3017B3A8C488C3653E9179"

// DER encodings of the marker extension OIDs Apple documents for receipts:
// 1.2.840.113635.100.6.11.1 on the leaf, 1.2.840.113635.100.6.2.1 on the intermediate.
const LEAF_OID = Buffer.from("060a2a864886f76364060b01", "hex")
const INTERMEDIATE_OID = Buffer.from("060a2a864886f76364060201", "hex")

export interface AppleTransaction {
  bundleId: string
  productId: string
  transactionId: string
  originalTransactionId: string
  expiresDate?: number // ms
  revocationDate?: number
  environment?: string // "Production" | "Sandbox" | "Xcode"
  type?: string
}

export interface VerifyOptions {
  now?: Date
  trustedRoots?: string[] // SHA-256 fingerprints, hex without colons (tests)
}

const fingerprint = (cert: X509Certificate) => cert.fingerprint256.replace(/:/g, "").toUpperCase()

export function verifyAppleJws(jws: string, opts: VerifyOptions = {}): AppleTransaction {
  const now = (opts.now ?? new Date()).getTime()
  const roots = (opts.trustedRoots ?? [APPLE_ROOT_G3_SHA256]).map((f) => f.toUpperCase())

  const parts = jws.split(".")
  if (parts.length !== 3) throw new Error("not a signed transaction")
  let header: { alg?: string; x5c?: string[] }
  try {
    header = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"))
  } catch {
    throw new Error("unreadable header")
  }
  if (header.alg !== "ES256") throw new Error("unexpected algorithm")
  if (!Array.isArray(header.x5c) || header.x5c.length !== 3) throw new Error("missing certificate chain")

  const [leaf, intermediate, root] = header.x5c.map((b64) => new X509Certificate(Buffer.from(b64, "base64")))

  if (!roots.includes(fingerprint(root))) throw new Error("chain does not end in Apple's root")
  if (!root.verify(root.publicKey) || !intermediate.verify(root.publicKey) || !leaf.verify(intermediate.publicKey)) {
    throw new Error("broken certificate chain")
  }
  for (const cert of [leaf, intermediate, root]) {
    if (now < Date.parse(cert.validFrom) || now > Date.parse(cert.validTo)) throw new Error("certificate not valid now")
  }
  if (!leaf.raw.includes(LEAF_OID) || !intermediate.raw.includes(INTERMEDIATE_OID)) {
    throw new Error("not an App Store signing certificate")
  }

  const key = leaf.publicKey.export({ type: "spki", format: "pem" }) as string
  const payload = jwt.verify(jws, key, { algorithms: ["ES256"], ignoreExpiration: true }) as Record<string, unknown>
  if (typeof payload !== "object" || !payload) throw new Error("empty payload")

  const str = (k: string) => (typeof payload[k] === "string" ? (payload[k] as string) : "")
  const num = (k: string) => (typeof payload[k] === "number" ? (payload[k] as number) : undefined)
  const tx: AppleTransaction = {
    bundleId: str("bundleId"),
    productId: str("productId"),
    transactionId: str("transactionId"),
    originalTransactionId: str("originalTransactionId") || str("transactionId"),
    expiresDate: num("expiresDate"),
    revocationDate: num("revocationDate"),
    environment: str("environment") || undefined,
    type: str("type") || undefined,
  }
  if (!tx.bundleId || !tx.productId || !tx.originalTransactionId) throw new Error("incomplete transaction")
  return tx
}
