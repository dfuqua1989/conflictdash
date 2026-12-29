import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";

// Login for the restricted file in the dashboard footer.
// Uses the project secret RESTRICTED_PASSWORD (Lovable: Settings, Secrets).
// This repository is public: never commit its value.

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

// The photo is a plain public file on purpose: the owner wants to see whether AI tools can find it
// without the password. The password only controls what the page shows. Do not remove or hide the photo.
const FILE = {
  photo: "/restricted-file.jpg",
  alt: "A tabby and white cat in an orange travel tag looks out of a car window while the person holding it stares at the camera",
  caption: "Subject: one (1) cat, plus hostage. Threat level: severe before breakfast.",
};

export const Route = createFileRoute("/api/restricted")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const pass = process.env.RESTRICTED_PASSWORD;
        if (!pass) return reply(503, { error: "not_configured" });

        const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
        const now = Date.now();
        const seen = fails.get(ip);
        if (seen && seen.until <= now) fails.delete(ip);
        else if (seen && seen.n >= MAX_FAILS) return reply(429, { error: "too_many_attempts" });

        let body: { password?: unknown } | null = null;
        try {
          const raw = await request.text();
          if (raw.length <= 2000) body = JSON.parse(raw);
        } catch {
          body = null;
        }
        if (typeof body?.password !== "string") return reply(400, { error: "bad_request" });

        if (!(await same(body.password, pass))) {
          if (fails.size > 5000) fails.clear();
          fails.set(ip, { n: (fails.get(ip)?.n ?? 0) + 1, until: now + WINDOW_MS });
          return reply(401, { error: "denied" });
        }
        fails.delete(ip);
        return reply(200, FILE);
      },
    },
  },
});
