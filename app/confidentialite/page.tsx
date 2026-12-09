import Link from "next/link";
import { ChangerChoixCookies } from "@/components/MesureAudience";

export const metadata = {
  title: "Cookies et mesure d'audience · Loc and Go",
};

export default function Confidentialite() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 text-slate-700 sm:px-6">
      <Link href="/" className="text-sm text-brand-600 hover:underline">
        ← Retour à l&apos;accueil
      </Link>
      <h1 className="mt-4 text-2xl font-bold text-slate-900">Cookies et mesure d&apos;audience</h1>

      <h2 className="mt-8 text-lg font-semibold text-slate-900">Ce que nous mesurons</h2>
      <p className="mt-2">
        Si vous l&apos;acceptez, nous utilisons Microsoft Clarity pour comprendre comment le site est
        utilisé : pages consultées, clics, défilement, et rediffusions anonymes des visites. Cela nous
        aide à repérer ce qui est difficile à comprendre ou à utiliser.
      </p>
      <p className="mt-2">
        Les textes affichés et saisis sont masqués dans les enregistrements. Clarity n&apos;est jamais
        chargé sur les pages ouvertes en scannant un QR code de matériel.
      </p>
      <p className="mt-2">
        Avec votre accord, nous utilisons aussi le LinkedIn Insight Tag pour mesurer les visites
        provenant de nos publicités LinkedIn et compter les visiteurs par grandes catégories
        (secteur, fonction, taille d&apos;entreprise). LinkedIn ne nous transmet aucune information
        nominative. Il n&apos;est pas chargé non plus sur les pages ouvertes en scannant un QR code.
      </p>

      <h2 className="mt-8 text-lg font-semibold text-slate-900">Votre choix</h2>
      <p className="mt-2">
        Sans votre accord, ni Clarity ni LinkedIn ne sont chargés, et aucun cookie de mesure n&apos;est déposé.
        Votre choix est conservé dans votre navigateur. Vous pouvez le modifier à tout moment :
      </p>
      <div className="mt-4">
        <ChangerChoixCookies />
      </div>

      <h2 className="mt-8 text-lg font-semibold text-slate-900">En savoir plus</h2>
      <p className="mt-2">
        Les données de mesure sont traitées par Microsoft, selon sa{" "}
        <a
          href="https://privacy.microsoft.com/fr-fr/privacystatement"
          className="text-brand-600 underline"
          target="_blank"
          rel="noreferrer"
        >
          déclaration de confidentialité
        </a>
        , et par LinkedIn, selon sa{" "}
        <a
          href="https://fr.linkedin.com/legal/privacy-policy"
          className="text-brand-600 underline"
          target="_blank"
          rel="noreferrer"
        >
          politique de confidentialité
        </a>
        .
      </p>
    </div>
  );
}
