// Server only: signs the short-lived pass that lets a guest into the demo.
// Firebase calls this a "custom token". Format:
// https://firebase.google.com/docs/auth/admin/create-custom-tokens
import { createSign } from "node:crypto";

const AUDIENCE =
  "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit";
const LIFETIME_SECONDS = 5 * 60; // only needs to last for the sign-in itself

const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");

export function signCustomToken(uid: string, signerEmail: string, privateKey: string): string {
  const now = Math.floor(Date.now() / 1000);
  const unsigned = [
    encode({ alg: "RS256", typ: "JWT" }),
    encode({ iss: signerEmail, sub: signerEmail, aud: AUDIENCE, iat: now, exp: now + LIFETIME_SECONDS, uid }),
  ].join(".");
  const signature = createSign("RSA-SHA256").update(unsigned).sign(privateKey, "base64url");
  return `${unsigned}.${signature}`;
}
