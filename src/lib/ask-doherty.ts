export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
};

export const GREETING: ChatMessage = {
  id: "greeting",
  role: "assistant",
  content:
    "Hi, I'm Doherty, Nifemi's assistant. Ask me about Nifemi's work, process, or how to book a call.",
};

const CANNED_REPLIES = [
  "Good question! I'm still being wired up, so I can't answer properly yet. In the meantime, the Selected Works section is the best place to see how Nifemi approaches problems.",
  "I'm running in preview mode right now. If you'd like to talk it through directly, the \"Book a call\" button is the fastest route to Nifemi.",
  "Thanks for asking. Real answers are coming soon. For now, Nifemi's resume and the About section cover background and experience.",
];

// TODO: replace with a real call (e.g. POST /api/ask-doherty) once a provider is chosen.
export async function getDohertyReply(history: ChatMessage[]): Promise<string> {
  const delay = 700 + Math.random() * 600;
  await new Promise((resolve) => setTimeout(resolve, delay));
  const userTurns = history.filter((m) => m.role === "user").length;
  return CANNED_REPLIES[(userTurns - 1) % CANNED_REPLIES.length];
}
