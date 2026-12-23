import type { Mission, User } from "./store";
// Score de correspondance transparent (démonstration) : critères définis, pas d'IA opaque.
// Secteur identique 40 · même ville 30 · compétences citées dans la mission 20 · langues renseignées 10.
export function matchScore(agent: User, mission: Mission): { score: number; reasons: string[] } {
  let score = 0; const reasons: string[] = [];
  if (agent.sector.toLowerCase() === mission.sector.toLowerCase()) { score += 40; reasons.push("Même secteur : " + mission.sector); }
  if (agent.city.toLowerCase() === mission.city.toLowerCase()) { score += 30; reasons.push("Même ville : " + mission.city); }
  const hay = (mission.title + " " + mission.description).toLowerCase();
  const hits = agent.skills.split(",").map(s => s.trim()).filter(s => s && hay.includes(s.toLowerCase().split(" ")[0]));
  if (hits.length) { score += 20; reasons.push("Compétences utiles : " + hits.join(", ")); }
  if (agent.languages.trim()) { score += 10; reasons.push("Langues : " + agent.languages); }
  return { score, reasons };
}
export const MATCH_CRITERIA = "Score de démonstration, calculé ainsi : même secteur 40 points, même ville 30, compétences citées dans la mission 20, langues renseignées 10. Ce n'est pas une évaluation par IA.";
