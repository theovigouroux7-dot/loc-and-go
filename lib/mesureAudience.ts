// Mesure d'audience Microsoft Clarity, chargée uniquement après accord du visiteur.
import Clarity from "@microsoft/clarity";

const CLE = "lg_consentement_mesure";
export const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID || "";

// Pages où Clarity ne se lance jamais : les pages ouvertes par les clients des loueurs
// en scannant un QR code (/m, /q) et l'administration.
const PAGES_EXCLUES = ["/m/", "/q/", "/admin"];

export type Choix = "oui" | "non" | null;

export function pageExclue(chemin: string): boolean {
  return PAGES_EXCLUES.some((debut) => chemin.startsWith(debut));
}

export function lireChoix(): Choix {
  try {
    const valeur = localStorage.getItem(CLE);
    return valeur === "oui" || valeur === "non" ? valeur : null;
  } catch {
    return null;
  }
}

export function enregistrerChoix(choix: "oui" | "non") {
  try {
    localStorage.setItem(CLE, choix);
  } catch {
    // Navigateur sans stockage : le bandeau reviendra à la prochaine visite.
  }
}

export function effacerChoix() {
  try {
    localStorage.removeItem(CLE);
  } catch {
    // rien à faire
  }
}

let demarre = false;

export function demarrerClarity() {
  if (demarre || !CLARITY_ID) return;
  demarre = true;
  Clarity.init(CLARITY_ID);
  Clarity.consentV2({ ad_Storage: "denied", analytics_Storage: "granted" });
}
