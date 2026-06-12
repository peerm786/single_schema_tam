import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { introspectToken } from "./lib/api/introspect.api";

export async function proxy(request: NextRequest) {
  const { nextUrl } = request;

  const token = request.cookies.get("token")?.value;

  const isAuthRoute = (nextUrl.pathname.startsWith('/ct') || nextUrl.pathname.startsWith('/tt')) && nextUrl.pathname.split('/').length === 2

  const tenantCode = nextUrl.pathname.split("/")[1];

  const isValidTenantCode = !tenantCode ? false : tenantCode.startsWith("ct") || tenantCode.startsWith("tt");

  const torusUrl = `/${tenantCode}`;

  if (!isValidTenantCode) {
    return NextResponse.json({ message: 'Tenant not found or Invalid tenant' }, { status: 404 })
  }

  if (!token) {
    if (!isAuthRoute) {
      return NextResponse.redirect(new URL(torusUrl, request.url));
    }
    return NextResponse.next();
  }

  try {
    const val = await introspectToken(token, tenantCode);

    if (val?.authenticated) {
      const response = NextResponse.next();

      if (val.updatedToken) {
        response.cookies.set("token", val.updatedToken, {
          path: "/",
        });
      }

      if (isAuthRoute) {
        return NextResponse.redirect(
          new URL(`/${tenantCode}/manager`, nextUrl),
        );
      }

      return response;
    }

    const response = NextResponse.redirect(new URL(torusUrl, nextUrl));

    response.cookies.set("token", "", {
      path: "/",
      expires: new Date(0),
    });

    return response;
  } catch {
    const response = NextResponse.redirect(new URL(torusUrl, nextUrl));

    response.cookies.set("token", "", {
      path: "/",
      expires: new Date(0),
    });

    return response;
  }
}

export const config = {
  matcher: ["/", "/((?!api|_next/static|_next/image|.*\\..*).*)"],
};
