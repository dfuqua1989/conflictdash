import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";

// Login for the restricted file in the dashboard footer.
// Uses three project secrets (Lovable: Settings, Secrets): RESTRICTED_USERNAME, RESTRICTED_PASSWORD
// and RESTRICTED_FILE_KEY, which decrypts the file. This repository is public: never commit their values.

const MAX_FAILS = 5;
const WINDOW_MS = 10 * 60 * 1000;
// Best effort only: each server instance keeps its own count.
const fails = new Map<string, { n: number; until: number }>();

const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-robots-tag": "noindex",
    },
  });

// Hash first so the comparison time does not depend on the length or content of the guess.
async function same(a: string, b: string) {
  const enc = new TextEncoder();
  const [x, y] = await Promise.all(
    [a, b].map(async (v) => new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(v)))),
  );
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

const bytes = (b64: string) =>
  Uint8Array.from(atob(b64.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

async function openFile(secret: string): Promise<{ photo: string; alt: string; caption: string }> {
  const { IV, DATA } = await import("@/data/restricted-file.server");
  const key = await crypto.subtle.importKey("raw", bytes(secret.trim()), "AES-GCM", false, ["decrypt"]);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes(IV) }, key, bytes(DATA));
  return JSON.parse(new TextDecoder().decode(plain));
}

export const Route = createFileRoute("/api/restricted")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const user = process.env.RESTRICTED_USERNAME;
        const pass = process.env.RESTRICTED_PASSWORD;
        const fileKey = process.env.RESTRICTED_FILE_KEY;
        if (!user || !pass || !fileKey) return reply(503, { error: "not_configured" });

        const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
        const now = Date.now();
        const seen = fails.get(ip);
        if (seen && seen.until <= now) fails.delete(ip);
        else if (seen && seen.n >= MAX_FAILS) return reply(429, { error: "too_many_attempts" });

        let body: { username?: unknown; password?: unknown } | null = null;
        try {
          const raw = await request.text();
          if (raw.length <= 2000) body = JSON.parse(raw);
        } catch {
          body = null;
        }
        if (typeof body?.username !== "string" || typeof body?.password !== "string")
          return reply(400, { error: "bad_request" });

        const [okUser, okPass] = await Promise.all([
          same(body.username.trim(), user),
          same(body.password, pass),
        ]);
        if (!okUser || !okPass) {
          if (fails.size > 5000) fails.clear();
          fails.set(ip, { n: (fails.get(ip)?.n ?? 0) + 1, until: now + WINDOW_MS });
          return reply(401, { error: "denied" });
        }
        fails.delete(ip);
        try {
          return reply(200, await openFile(fileKey));
        } catch {
          return reply(503, { error: "bad_file_key" });
        }
      },
    },
  },
});
