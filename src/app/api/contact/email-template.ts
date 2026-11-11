/**
 * The "new project brief" notification email: an HTML part (table layout, inline styles, system fonts, so it holds up in
 * Gmail, Apple Mail and Outlook, light or dark) and the plain text part. Colors are the site's tokens, hardcoded
 * because email clients do not read CSS variables: cream #f7f3ea, paper #fbf9f4, burgundy #5c1a2e, ink #1c1417,
 * muted #6b6164, line #e4ddd0.
 */

export type Brief = { name: string; email: string; building: string; audience: string; timeline: string; budget: string };

const C = { cream: "#f7f3ea", paper: "#fbf9f4", burgundy: "#5c1a2e", ink: "#1c1417", muted: "#6b6164", line: "#e4ddd0" };
const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "Inter, Helvetica, Arial, sans-serif";

/** Escapes text for HTML, in element content and in quoted attributes alike. */
function esc(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Escaped text with its line breaks kept (escape first, then turn the newlines into <br>). */
function withBreaks(value: string) {
  return esc(value).replace(/\r\n|\r|\n/g, "<br>");
}

/** The plain text part: the layout this email has always had. */
export function briefText(brief: Brief) {
  return [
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
}

/** About 90 characters: the first sentence of the message, cut at a word if it runs long. */
function preheaderOf(building: string) {
  const flat = building.replace(/\s+/g, " ").trim();
  const sentence = flat.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? flat;
  if (sentence.length <= 90) return sentence;
  return `${sentence.slice(0, 90).replace(/\s+\S*$/, "")}...`;
}

/** "Wednesday 11 November 2026 at 15:42 WAT", in Lagos time. */
function receivedAt(date: Date) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Lagos",
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(date)
      .map((p) => [p.type, p.value]),
  );
  return `${parts.weekday} ${parts.day} ${parts.month} ${parts.year} at ${parts.hour}:${parts.minute} WAT`;
}

const label = `font-family:${SANS};font-size:11px;line-height:16px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:${C.burgundy};`;

/** One row of the compact grid: a small label and the answer, or "Not provided" in muted grey. */
function gridRow(name: string, value: string, last = false) {
  const answer = value
    ? `<span style="color:${C.ink};">${withBreaks(value)}</span>`
    : `<span style="color:${C.muted};">Not provided</span>`;
  const border = last ? "" : `border-bottom:1px solid ${C.line};`;
  return `<tr>
<td width="120" valign="top" bgcolor="${C.cream}" style="background-color:${C.cream};${border}padding:12px 12px 12px 0;font-family:${SANS};font-size:12px;line-height:20px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:${C.muted};">${esc(name)}</td>
<td valign="top" bgcolor="${C.cream}" style="background-color:${C.cream};${border}padding:12px 0;font-family:${SANS};font-size:15px;line-height:22px;">${answer}</td>
</tr>`;
}

export function briefHtml(brief: Brief, now = new Date()) {
  const firstName = brief.name.split(/\s+/)[0] || brief.name;
  const mailto = `mailto:${encodeURIComponent(brief.email).replace(/%40/g, "@")}?subject=${encodeURIComponent("Re: your project brief")}`;
  const cell = (extra: string) => `bgcolor="${C.cream}" style="background-color:${C.cream};${extra}"`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light only">
<title>New project brief</title>
</head>
<body style="margin:0;padding:0;background-color:${C.paper};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;font-size:1px;line-height:1px;color:${C.paper};">${esc(preheaderOf(brief.building))}${"&nbsp;&zwnj;".repeat(40)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.paper}" style="background-color:${C.paper};">
<tr>
<td align="center" bgcolor="${C.paper}" style="background-color:${C.paper};padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:560px;border:1px solid ${C.line};">
<tr>
<td ${cell("padding:32px 28px 8px 28px;")}>
<div style="${label}">New project brief</div>
<h1 style="margin:10px 0 0 0;font-family:${SERIF};font-size:28px;line-height:34px;font-weight:normal;color:${C.burgundy};">${esc(brief.name)} sent you a brief</h1>
</td>
</tr>
<tr>
<td ${cell("padding:20px 28px 0 28px;")}>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr>
<td bgcolor="${C.paper}" style="background-color:${C.paper};border:1px solid ${C.line};border-left:3px solid ${C.burgundy};padding:14px 16px;font-family:${SANS};font-size:15px;line-height:24px;color:${C.ink};">
<span style="color:${C.muted};">Name</span>&nbsp;&nbsp;<strong style="font-weight:600;color:${C.ink};">${esc(brief.name)}</strong><br>
<span style="color:${C.muted};">Email</span>&nbsp;&nbsp;<a href="${esc(mailto.split("?")[0])}" style="color:${C.burgundy};text-decoration:underline;">${esc(brief.email)}</a>
</td>
</tr>
</table>
</td>
</tr>
<tr>
<td ${cell("padding:28px 28px 0 28px;")}>
<div style="${label}">What are you building?</div>
<div style="margin-top:10px;font-family:${SANS};font-size:17px;line-height:27px;color:${C.ink};">${withBreaks(brief.building)}</div>
</td>
</tr>
<tr>
<td ${cell("padding:28px 28px 0 28px;")}>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.cream}" style="background-color:${C.cream};border-top:1px solid ${C.line};">
${gridRow("Who is it for?", brief.audience)}
${gridRow("Timeline", brief.timeline)}
${gridRow("Budget range", brief.budget, true)}
</table>
</td>
</tr>
<tr>
<td ${cell("padding:28px 28px 8px 28px;")}>
<table role="presentation" cellpadding="0" cellspacing="0" border="0">
<tr>
<td bgcolor="${C.burgundy}" style="background-color:${C.burgundy};border-radius:3px;">
<a href="${esc(mailto)}" style="display:inline-block;padding:13px 22px;font-family:${SANS};font-size:15px;line-height:20px;font-weight:600;color:${C.cream};text-decoration:none;">Reply to ${esc(firstName)}</a>
</td>
</tr>
</table>
</td>
</tr>
<tr>
<td ${cell("padding:24px 28px 28px 28px;")}>
<div style="border-top:1px solid ${C.line};padding-top:16px;font-family:${SANS};font-size:12px;line-height:18px;color:${C.muted};">Received ${esc(receivedAt(now))}<br>Sent from nifemiadetiba.com</div>
</td>
</tr>
</table>
</td>
</tr>
</table>
</body>
</html>`;
}
