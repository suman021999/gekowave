import { type NextRequest } from "next/server";

export const dynamic = "force-dynamic";

const ALLOWED_HOSTS = [
  "imgsrv5.com",
  "cdn.mangageko.com",
  "www.mangageko.com",
  "www.mgeko.cc",
  "mgeko.cc",
  "radioonlinehd.s3.amazonaws.com",
];

/**
 * Optional image relay. Covers and pages normally hot-link straight from the
 * source CDN (it allows it), but if a browser blocks them we can flip a page
 * to `/api/image-proxy?url=...` and stream the bytes through the server.
 */
export async function GET(req: NextRequest) {
  const target = req.nextUrl.searchParams.get("url");
  if (!target) return new Response("Missing url", { status: 400 });

  let parsed: URL;
  try {
    parsed = new URL(target);
  } catch {
    return new Response("Bad url", { status: 400 });
  }

  if (!/^https?:$/.test(parsed.protocol)) return new Response("Bad protocol", { status: 400 });

  const host = parsed.hostname.toLowerCase();
  const allowed = ALLOWED_HOSTS.some(
    (h) => host === h || host.endsWith(`.${h}`)
  );
  if (!allowed) return new Response("Host not allowed", { status: 403 });

  try {
    const upstream = await fetch(parsed.toString(), {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        Referer: "https://www.mgeko.cc/",
        Accept: "image/avif,image/webp,image/*,*/*;q=0.8",
      },
      cache: "no-store",
    });

    if (!upstream.ok || !upstream.body) {
      return new Response("Upstream image unavailable", { status: 502 });
    }

    return new Response(upstream.body, {
      headers: {
        "Content-Type":
          upstream.headers.get("content-type") ?? "application/octet-stream",
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch {
    return new Response("Failed to relay image", { status: 502 });
  }
}
