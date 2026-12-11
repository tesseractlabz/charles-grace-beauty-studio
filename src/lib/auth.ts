import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "cg_owner_session";

export interface OwnerSession {
  userId: string;
  email: string;
  fullName: string;
  role: "owner" | "manager" | "staff";
}

function getSecretKey(): Uint8Array {
  const secret =
    process.env.AUTH_SECRET ||
    "charles-grace-dev-secret-change-in-production-colombo-6";
  return new TextEncoder().encode(secret);
}

export async function signOwnerToken(session: OwnerSession): Promise<string> {
  return new SignJWT({
    userId: session.userId,
    email: session.email,
    fullName: session.fullName,
    role: session.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

export async function verifyOwnerToken(
  token: string
): Promise<OwnerSession | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload.userId || !payload.email || !payload.role) return null;
    const role = String(payload.role);
    if (role !== "owner" && role !== "manager" && role !== "staff") return null;
    return {
      userId: String(payload.userId),
      email: String(payload.email),
      fullName: String(payload.fullName || "Studio Owner"),
      role,
    };
  } catch {
    return null;
  }
}

export async function getOwnerSession(): Promise<OwnerSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyOwnerToken(token);
}

export async function requireAdminSession(): Promise<OwnerSession | null> {
  const session = await getOwnerSession();
  if (!session) return null;
  if (session.role !== "owner" && session.role !== "manager") return null;
  return session;
}
