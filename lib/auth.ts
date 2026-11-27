import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const secret = process.env.JWT_SECRET;

if (!secret) {
  throw new Error("JWT_SECRET is missing in .env.local");
}

const secretKey = new TextEncoder().encode(secret);

export type UserRole = "job_seeker" | "employer";

export type AuthUser = {
  id: number;
  full_name: string;
  email: string;
  role: UserRole;
};

export async function createToken(user: AuthUser) {
  return await new SignJWT({
    id: user.id,
    full_name: user.full_name,
    email: user.email,
    role: user.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secretKey);
}

export async function verifyToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, secretKey);

    return payload as AuthUser;
  } catch {
    return null;
  }
}

export async function getCurrentUser() {
  const cookieStore = await cookies();

  const token = cookieStore.get("auth_token")?.value;

  if (!token) {
    return null;
  }

  return await verifyToken(token);
}

export async function requireRole(
  requiredRole: UserRole
) {
  const user = await getCurrentUser();

  if (!user) {
    return null;
  }

  if (user.role !== requiredRole) {
    return null;
  }

  return user;
}