import { env } from "cloudflare:workers";

const allowedOrigins = new Set([
	"https://pablorobalino.com",
	"https://www.pablorobalino.com",
]);

const recentRequests = new Map<string, number[]>();
const windowMs = 10 * 60 * 1000;
const requestLimit = 4;

function json(data: object, status: number, origin: string) {
	return Response.json(data, {
		status,
		headers: responseHeaders(origin),
	});
}

function responseHeaders(origin: string) {
	return {
		"Access-Control-Allow-Origin": origin,
		"Access-Control-Allow-Methods": "POST, OPTIONS",
		"Access-Control-Allow-Headers": "Content-Type",
		"Access-Control-Max-Age": "86400",
		"Cache-Control": "no-store",
		"Vary": "Origin",
	};
}

function clean(value: unknown, maxLength: number) {
	return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function validEmail(value: string) {
	return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function allowRequest(ip: string, now: number) {
	if (recentRequests.size > 1_000) {
		for (const [key, values] of recentRequests) {
			if (!values.some((time) => now - time < windowMs)) recentRequests.delete(key);
		}
	}
	const recent = (recentRequests.get(ip) ?? []).filter((time) => now - time < windowMs);
	if (recent.length >= requestLimit) {
		recentRequests.set(ip, recent);
		return false;
	}
	recent.push(now);
	recentRequests.set(ip, recent);
	return true;
}

export default {
	async fetch(request: Request): Promise<Response> {
		const origin = request.headers.get("Origin") ?? "";
		if (!allowedOrigins.has(origin)) {
			return Response.json({ error: "This request is not allowed." }, { status: 403 });
		}

		if (request.method === "OPTIONS") {
			return new Response(null, { status: 204, headers: responseHeaders(origin) });
		}

		const url = new URL(request.url);
		if (url.pathname !== "/api/contact") {
			return json({ error: "Not found." }, 404, origin);
		}
		if (request.method !== "POST") {
			return json({ error: "Method not allowed." }, 405, origin);
		}
		if (!request.headers.get("Content-Type")?.includes("application/json")) {
			return json({ error: "Please send the form as JSON." }, 415, origin);
		}

		const contentLength = Number(request.headers.get("Content-Length") ?? 0);
		if (contentLength > 8_192) {
			return json({ error: "This message is too long." }, 413, origin);
		}

		const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
		if (!allowRequest(ip, Date.now())) {
			return json({ error: "Please wait a little before sending another message." }, 429, origin);
		}

		let payload: Record<string, unknown>;
		try {
			const body = await request.text();
			if (body.length > 8_192) return json({ error: "This message is too long." }, 413, origin);
			const parsed: unknown = JSON.parse(body);
			if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
				return json({ error: "The message could not be read. Please try again." }, 400, origin);
			}
			payload = parsed as Record<string, unknown>;
		} catch {
			return json({ error: "The message could not be read. Please try again." }, 400, origin);
		}

		// A filled honeypot or an impossibly fast submission is discarded quietly.
		const startedAt = Number(payload.startedAt);
		if (clean(payload.website, 200) || (startedAt > 0 && Date.now() - startedAt < 1_500)) {
			return json({ success: true }, 200, origin);
		}

		const turnstileToken = clean(payload.turnstileToken, 2_048);
		if (!turnstileToken) {
			return json({ error: "Complete the quick check and try again.", code: "turnstile-failed" }, 400, origin);
		}

		try {
			const verificationResponse = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					secret: env.TURNSTILE_SECRET,
					response: turnstileToken,
					remoteip: ip,
				}),
			});
			const verification = await verificationResponse.json() as {
				success?: boolean;
				hostname?: string;
				action?: string;
			};
			if (!verification.success || !["pablorobalino.com", "www.pablorobalino.com"].includes(verification.hostname ?? "") || verification.action !== "contact") {
				return json({ error: "Complete the quick check and try again.", code: "turnstile-failed" }, 400, origin);
			}
		} catch {
			return json({ error: "The quick check is temporarily unavailable. Please try again shortly.", code: "turnstile-failed" }, 503, origin);
		}

		const name = clean(payload.name, 100);
		const email = clean(payload.email, 254);
		const subject = clean(payload.subject, 120).replace(/[\r\n]+/g, " ");
		const message = clean(payload.message, 4_000);
		if (!validEmail(email) || message.length < 10) {
			return json({ error: "Check your email and message, then try again." }, 400, origin);
		}

		const text = [
			"A new message was sent through pablorobalino.com.",
			"",
			`Name: ${name || "Not provided"}`,
			`Reply to: ${email}`,
			`Topic: ${subject || "Not provided"}`,
			"",
			"Message:",
			message,
		].join("\n");

		try {
			await env.EMAIL.send({
				to: env.CONTACT_TO,
				from: "website@pablorobalino.com",
				replyTo: email,
				subject: `Website message${subject ? `: ${subject}` : ""}`,
				text,
			});
			return json({ success: true }, 200, origin);
		} catch {
			return json({ error: "The message could not be sent right now. Please try again later.", code: "send-failed" }, 502, origin);
		}
	},
} satisfies ExportedHandler;
