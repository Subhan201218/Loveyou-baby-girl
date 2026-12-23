const encoder = new TextEncoder();
const COOKIE_NAME = "yz_private_session";
const SESSION_SECONDS = 60 * 60 * 24 * 7;

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

async function signature(value: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signed = await crypto.subtle.sign("HMAC", key, encoder.encode(value));
  return bytesToBase64Url(new Uint8Array(signed));
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function redirectToLogin(request: Request): Response {
  const url = new URL("/login.html", request.url);
  url.searchParams.set("next", new URL(request.url).pathname);
  return Response.redirect(url, 302);
}

export default async (request: Request, context: any) => {
  const url = new URL(request.url);
  const path = url.pathname;
  const username = Netlify.env.get("SITE_USERNAME");
  const password = Netlify.env.get("SITE_PASSWORD");
  const secret = Netlify.env.get("SESSION_SECRET");
  if (!username || !password || !secret || secret.length < 32) {
    return new Response(
      "Site authentication is not configured. Set SITE_USERNAME, SITE_PASSWORD and a SESSION_SECRET of at least 32 characters in Netlify environment variables.",
      { status: 503, headers: { "content-type": "text/plain; charset=utf-8" } },
    );
  }

  if (path === "/login.html") return context.next();

  if (path === "/_auth/login" && request.method === "POST") {
    let submitted: { username?: string; password?: string };
    try {
      submitted = await request.json();
    } catch {
      return new Response("Invalid request", { status: 400 });
    }
    if (
      !safeEqual(String(submitted.username ?? ""), username) ||
      !safeEqual(String(submitted.password ?? ""), password)
    ) {
      return new Response("Invalid username or password", {
        status: 401,
        headers: { "cache-control": "no-store" },
      });
    }
    const expires = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
    const payload = `v1.${expires}`;
    const sig = await signature(payload, secret);
    return new Response(null, {
      status: 204,
      headers: {
        "Set-Cookie": `${COOKIE_NAME}=${payload}.${sig}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_SECONDS}`,
        "Cache-Control": "no-store",
      },
    });
  }

  if (path === "/_auth/logout") {
    return new Response(null, {
      status: 302,
      headers: {
        Location: "/login.html",
        "Set-Cookie": `${COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`,
        "Cache-Control": "no-store",
      },
    });
  }

  const cookies = request.headers.get("cookie") ?? "";
  const match = cookies
    .split(";")
    .map((v) => v.trim())
    .find((v) => v.startsWith(`${COOKIE_NAME}=`));
  const token = match?.slice(COOKIE_NAME.length + 1) ?? "";
  const parts = token.split(".");
  let valid = false;
  if (parts.length === 3 && parts[0] === "v1") {
    const expires = Number(parts[1]);
    if (
      Number.isSafeInteger(expires) &&
      expires > Math.floor(Date.now() / 1000)
    ) {
      const expected = await signature(`${parts[0]}.${parts[1]}`, secret);
      valid = safeEqual(parts[2], expected);
    }
  }
  if (!valid) return redirectToLogin(request);
  const response = await context.next();
  const headers = new Headers(response.headers);
  headers.set("Cache-Control", "private, no-store");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
};
