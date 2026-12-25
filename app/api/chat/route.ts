import { z } from "zod";
import { answerChat } from "@/lib/chatbot";
import { rateLimited, crossOrigin } from "@/lib/server";

// Assistant Sellink côté serveur : même moteur déterministe que le widget.
// Utile aux clients mobiles, aux tests et à l'indexation des réponses.
// Aucune question n'est stockée : rien de personnel ne sort de la requête.
const S = z.object({ q: z.string().trim().min(1).max(300) });

export async function POST(req: Request) {
  if (crossOrigin(req)) return Response.json({ error: "Origine non autorisée." }, { status: 403 });
  if (rateLimited(req, "chat", 40, 60_000)) return Response.json({ error: "Trop de questions. Réessayez dans une minute." }, { status: 429 });
  const body = await req.json().catch(() => null);
  const p = S.safeParse(body);
  if (!p.success) return Response.json({ error: "Question invalide (300 caractères maximum)." }, { status: 400 });
  const a = answerChat(p.data.q);
  return Response.json({ question: p.data.q, intent: a.intent, confidence: a.confidence ?? 0, answer: a.text, links: a.links, suggestions: a.suggestions ?? [] });
}

export function GET() {
  return Response.json({ error: "Utilisez POST { q: \"votre question\" }." }, { status: 405, headers: { Allow: "POST" } });
}
