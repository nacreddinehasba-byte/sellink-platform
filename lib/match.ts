import type { Mission, User } from "./store";
// Comparaison tolérante : « cosmetiques » doit correspondre à « Cosmétiques ».
const norm = (v: string) => v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
// Score de correspondance transparent (démonstration) : critères définis, pas d'IA opaque.
// Secteur identique 40 · même ville 30 · compétences citées dans la mission 20 · langues renseignées 10.
export function matchScore(agent: User, mission: Mission): { score: number; reasons: string[] } {
  let score = 0; const reasons: string[] = [];
  if (norm(agent.sector) === norm(mission.sector)) { score += 40; reasons.push("Même secteur : " + mission.sector); }
  if (norm(agent.city) === norm(mission.city)) { score += 30; reasons.push("Même ville : " + mission.city); }
  const hay = norm(mission.title + " " + mission.description);
  const hits = agent.skills.split(",").map(s => s.trim()).filter(s => s && hay.includes(norm(s).split(" ")[0]));
  if (hits.length) { score += 20; reasons.push("Compétences utiles : " + hits.join(", ")); }
  if (agent.languages.trim()) { score += 10; reasons.push("Langues : " + agent.languages); }
  return { score, reasons };
}
export const MATCH_CRITERIA = "Score de démonstration, calculé ainsi : même secteur 40 points, même ville 30, compétences citées dans la mission 20, langues renseignées 10. Ce n'est pas une évaluation par IA.";
