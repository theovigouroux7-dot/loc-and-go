// Mesure d'audience Microsoft Clarity et LinkedIn Insight Tag, chargés uniquement après accord du visiteur.
import Clarity from "@microsoft/clarity";

// v2 : LinkedIn ajouté, on redemande l'accord à tout le monde.
const CLE = "lg_consentement_mesure_v2";
export const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID || "";
export const LINKEDIN_ID = process.env.NEXT_PUBLIC_LINKEDIN_PARTNER_ID || "10221170";
export const MESURE_ACTIVE = Boolean(CLARITY_ID || LINKEDIN_ID);

// Pages où la mesure ne se lance jamais : les pages ouvertes par les clients des loueurs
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

type FenetreLinkedIn = Window & {
  _linkedin_partner_id?: string;
  _linkedin_data_partner_ids?: string[];
  lintrk?: ((a: unknown, b: unknown) => void) & { q?: unknown[][] };
};

let linkedinDemarre = false;

/** LinkedIn Insight Tag : mesure des visiteurs venant des publicités LinkedIn. */
export function demarrerLinkedIn() {
  if (linkedinDemarre || !LINKEDIN_ID || typeof window === "undefined") return;
  linkedinDemarre = true;
  const w = window as FenetreLinkedIn;
  w._linkedin_partner_id = LINKEDIN_ID;
  w._linkedin_data_partner_ids = w._linkedin_data_partner_ids || [];
  w._linkedin_data_partner_ids.push(LINKEDIN_ID);
  if (!w.lintrk) {
    const file: unknown[][] = [];
    const lintrk = ((a: unknown, b: unknown) => {
      file.push([a, b]);
    }) as NonNullable<FenetreLinkedIn["lintrk"]>;
    lintrk.q = file;
    w.lintrk = lintrk;
  }
  const script = document.createElement("script");
  script.type = "text/javascript";
  script.async = true;
  script.src = "https://snap.licdn.com/li.lms-analytics/insight.min.js";
  document.head.appendChild(script);
}

/** Lance tous les outils de mesure acceptés par le visiteur. */
export function demarrerMesure() {
  demarrerClarity();
  demarrerLinkedIn();
}
