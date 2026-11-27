import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const secret = new TextEncoder().encode(process.env.JWT_SECRET ?? "");

async function getUserRole(token: string) {
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload.role;
  } catch {
    return null;
  }
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  const token = request.cookies.get("auth_token")?.value;

  // Protect employer pages and APIs
  const isEmployerPage =
    pathname.startsWith("/employer");

  const isEmployerAPI =
    pathname.startsWith("/api/jobs") && request.method !== "GET";

  // Applying requires a logged-in session (role is re-checked in the API)
  const isApplyPage = /^\/jobs\/[^/]+\/apply/.test(pathname);

  if (isApplyPage) {
    if (!token || !(await getUserRole(token))) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  if (isEmployerPage || isEmployerAPI) {
    if (!token) {
      if (isEmployerAPI) {
        return NextResponse.json(
          { message: "Authentication required." },
          { status: 401 }
        );
      }

      return NextResponse.redirect(
        new URL("/login", request.url)
      );
    }

    const role = await getUserRole(token);

    if (!role) {
      if (isEmployerAPI) {
        return NextResponse.json(
          { message: "Invalid or expired token." },
          { status: 401 }
        );
      }

      return NextResponse.redirect(
        new URL("/login", request.url)
      );
    }

    // Only employers can access employer routes
    if (role !== "employer") {
      if (isEmployerAPI) {
        return NextResponse.json(
          { message: "Employer access required." },
          { status: 403 }
        );
      }

      return NextResponse.redirect(
        new URL("/jobs", request.url)
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/employer/:path*",
    "/api/jobs/:path*",
    "/jobs/:id/apply",
  ],
};