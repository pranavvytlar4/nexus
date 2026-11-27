import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const maxDuration = 30;
export const preferredRegion = ["fra1", "cdg1", "lhr1"];

function resolveBackendBase(): string {
  const raw = (process.env.BACKEND_INTERNAL_URL || process.env.BACKEND_URL || "")
    .trim()
    .replace(/\/+$/, "");
  if (!raw) return "";
  if (!/^https?:\/\//i.test(raw)) {
    return `http://${raw}`;
  }
  return raw;
}

async function proxyRequest(req: NextRequest) {
  const backendBase = resolveBackendBase();
  if (!backendBase) {
    return NextResponse.json(
      {
        detail:
          "BACKEND_INTERNAL_URL is not configured in Vercel Environment Variables. Set it to http://<ORIHOST_IP>:<PORT> and redeploy.",
      },
      { status: 503 }
    );
  }

  const rawUpstreamPath = req.nextUrl.pathname.replace(/^\/proxy-api/, "") || "/";
  const upstreamPath = rawUpstreamPath === "/api/guilds" ? "/api/guilds/" : rawUpstreamPath;
  const targetUrl = `${backendBase}${upstreamPath}${req.nextUrl.search}`;

  const forwardHeaders = new Headers();
  for (const key of ["authorization", "content-type", "accept"]) {
    const val = req.headers.get(key);
    if (val) forwardHeaders.set(key, val);
  }

  const method = req.method.toUpperCase();
  const hasBody = method !== "GET" && method !== "HEAD";
  const body = hasBody ? await req.arrayBuffer() : undefined;

  try {
    const upstream = await fetch(targetUrl, {
      method,
      headers: forwardHeaders,
      body: hasBody && body && body.byteLength > 0 ? body : undefined,
      redirect: "follow",
      signal: AbortSignal.timeout(22000),
    });

    const responseHeaders = new Headers();
    const contentType = upstream.headers.get("content-type");
    if (contentType) responseHeaders.set("content-type", contentType);
    const cacheControl = upstream.headers.get("cache-control");
    if (cacheControl) responseHeaders.set("cache-control", cacheControl);

    const payload = await upstream.arrayBuffer();
    return new NextResponse(payload, {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Network error";
    return NextResponse.json(
      {
        detail: `Cannot reach backend at ${backendBase} (${message}). Verify Orihost server is running and port matches.`,
      },
      { status: 502 }
    );
  }
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PUT = proxyRequest;
export const PATCH = proxyRequest;
export const DELETE = proxyRequest;
export const OPTIONS = proxyRequest;
export const HEAD = proxyRequest;
