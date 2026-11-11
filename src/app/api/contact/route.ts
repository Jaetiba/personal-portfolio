import { Resend } from "resend";

// The sender. Swap in a verified domain here once there is one, for example "Nifemi <hello@yourdomain.com>".
const FROM = "Portfolio <onboarding@resend.dev>";

const LIMITS = { name: 100, email: 200, building: 3000, audience: 1000, timeline: 200, budget: 200 };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Brief = { name: string; email: string; building: string; audience: string; timeline: string; budget: string };

function reply(status: number, message: string) {
  return Response.json({ ok: status < 400, message }, { status });
}

/** A trimmed string, or "" for anything that is not a string. */
function field(body: Record<string, unknown>, key: string) {
  const v = body[key];
  return typeof v === "string" ? v.trim() : "";
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return reply(400, "Invalid request.");
    body = parsed as Record<string, unknown>;
  } catch {
    return reply(400, "Invalid request.");
  }

  // Honeypot: real visitors never see this field. Pretend it worked so bots learn nothing.
  if (field(body, "website")) return reply(200, "Sent.");

  const brief: Brief = {
    name: field(body, "name"),
    email: field(body, "email"),
    building: field(body, "building"),
    audience: field(body, "audience"),
    timeline: field(body, "timeline"),
    budget: field(body, "budget"),
  };

  if (!brief.name || !brief.email || !brief.building) return reply(400, "Name, email and what you are building are required.");
  if (!EMAIL.test(brief.email)) return reply(400, "Please enter a valid email address.");
  for (const key of Object.keys(LIMITS) as (keyof Brief)[]) {
    if (brief[key].length > LIMITS[key]) return reply(400, "One of the answers is too long.");
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !to) {
    console.error("[contact] RESEND_API_KEY or CONTACT_TO_EMAIL is not set");
    return reply(500, "Something went wrong.");
  }

  // Names go into the subject line: keep it to one line so it cannot carry extra headers.
  const subjectName = brief.name.replace(/[\r\n]+/g, " ");
  const text = [
    `Name: ${brief.name}`,
    `Email: ${brief.email}`,
    "",
    "What are you building?",
    brief.building,
    "",
    "Who is it for?",
    brief.audience || "(not given)",
    "",
    `Timeline: ${brief.timeline || "(not given)"}`,
    `Budget range: ${brief.budget || "(not given)"}`,
  ].join("\n");

  try {
    const { error } = await new Resend(apiKey).emails.send({
      from: FROM,
      to,
      replyTo: brief.email,
      subject: `New project brief from ${subjectName}`,
      text,
    });
    if (error) {
      // Only the error's name: never the visitor's answers.
      console.error("[contact] Resend rejected the email:", error.name);
      return reply(502, "Something went wrong.");
    }
  } catch {
    console.error("[contact] sending failed");
    return reply(502, "Something went wrong.");
  }

  return reply(200, "Sent.");
}
