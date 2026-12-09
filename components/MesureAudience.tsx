"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  MESURE_ACTIVE,
  demarrerMesure,
  effacerChoix,
  enregistrerChoix,
  lireChoix,
  pageExclue,
} from "@/lib/mesureAudience";

/** Bandeau de consentement + démarrage de Clarity et LinkedIn après accord. */
export function MesureAudience() {
  const chemin = usePathname() || "/";
  const [afficher, setAfficher] = useState(false);

  useEffect(() => {
    if (!MESURE_ACTIVE || pageExclue(chemin)) {
      setAfficher(false);
      return;
    }
    const choix = lireChoix();
    if (choix === "oui") demarrerMesure();
    setAfficher(choix === null);
  }, [chemin]);

  if (!afficher) return null;

  function choisir(choix: "oui" | "non") {
    enregistrerChoix(choix);
    if (choix === "oui") demarrerMesure();
    setAfficher(false);
  }

  return (
    <div className="no-print fixed inset-x-0 bottom-0 z-50 p-3 sm:p-4">
      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-4 shadow-lg ring-1 ring-slate-200">
        <p className="text-sm text-slate-700">
          Nous aimerions mesurer comment le site est utilisé (pages vues, clics, défilement) pour
          l&apos;améliorer avec Microsoft Clarity, et mesurer l&apos;efficacité de nos publicités LinkedIn.
          Les textes saisis et affichés sont masqués.
          Vous pouvez accepter ou refuser, et changer d&apos;avis à tout moment.{" "}
          <Link href="/confidentialite" className="text-brand-600 underline">
            En savoir plus
          </Link>
        </p>
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={() => choisir("non")}
            className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Refuser
          </button>
          <button
            type="button"
            onClick={() => choisir("oui")}
            className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Accepter
          </button>
        </div>
      </div>
    </div>
  );
}

/** Bouton pour revenir sur son choix (page Confidentialité). */
export function ChangerChoixCookies() {
  return (
    <button
      type="button"
      onClick={() => {
        effacerChoix();
        window.location.href = "/";
      }}
      className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
    >
      Changer mon choix
    </button>
  );
}
