import { jwtVerify } from "jose/jwt/verify";
import { SignJWT } from "jose/jwt/sign";

export const COOKIE_NAME = "salary_session";
function secret() {
  const value = process.env.AUTH_SECRET;
  if (!value || new TextEncoder().encode(value).length < 32) throw new Error("AUTH_SECRET должен содержать не менее 32 байт.");
  return new TextEncoder().encode(value);
}
export async function signSession(id: string) { return new SignJWT({}).setProtectedHeader({ alg: "HS256" }).setSubject(id).setIssuedAt().setExpirationTime("30d").sign(secret()); }
export async function verifySession(token: string) {
  try { const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"] }); return typeof payload.sub === "string" ? payload.sub : null; } catch { return null; }
}
