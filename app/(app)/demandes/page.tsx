"use client";

import { Check, ClipboardList, RotateCcw, Wrench } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { PhotoGallery } from "@/components/Photos";
import { Alert, Badge, Button, EmptyState, Field, Input, PageHeader, Textarea } from "@/components/ui";
import { REQUEST_LABEL } from "@/lib/status";
import { useStore, useTermes } from "@/lib/store";
import type { ClientRequest } from "@/lib/types";
import { addDays, formatDate, formatDateTime, today } from "@/lib/utils";

export default function DemandesPage() {
  const t = useTermes();
  const { data, setRequestHandled } = useStore();
  const [voirTraitees, setVoirTraitees] = useState(false);
  const [transformer, setTransformer] = useState<string | null>(null);
  // Demandes que l'on vient de transformer : elles restent affichées le temps de voir le bordereau créé.
  const [recentes, setRecentes] = useState<string[]>([]);
  const interventionDe = new Map(data.interventions.filter((i) => i.demandeId).map((i) => [i.demandeId as string, i]));
  const moduleById = new Map(data.modules.map((m) => [m.id, m]));
  const ligneById = new Map(data.lignes.map((l) => [l.id, l]));
  const contratById = new Map(data.contrats.map((c) => [c.id, c]));

  const demandes = data.demandes.filter((d) => voirTraitees || !d.traitee || recentes.includes(d.id));

  return (
    <>
      <PageHeader
        title="Demandes clients"
        description="SAV, demandes de retour, réserves à la réception et demandes de devis, envoyées depuis le QR code du matériel ou saisies par le bureau."
        actions={
          <Button variant="secondary" onClick={() => setVoirTraitees(!voirTraitees)}>
            {voirTraitees ? "Masquer les demandes traitées" : "Afficher les demandes traitées"}
          </Button>
        }
      />
      {demandes.length === 0 ? (
        <EmptyState title="Aucune demande en attente" description="Les demandes envoyées par les clients depuis le QR code apparaîtront ici." />
      ) : (
        <ul className="space-y-3">
          {demandes.map((d) => {
            const m = moduleById.get(d.moduleId);
            const modules = (d.moduleIds?.length ? d.moduleIds : [d.moduleId]).map((id) => moduleById.get(id)).filter((x): x is NonNullable<typeof x> => !!x);
            const l = ligneById.get(d.ligneId);
            const c = l ? contratById.get(l.contratId) : undefined;
            return (
              <li key={d.id} className={`rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 ${d.traitee ? "opacity-60" : ""}`}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={REQUEST_LABEL[d.type].tone}>{REQUEST_LABEL[d.type].label}</Badge>
                      {d.type === "retour" || d.type === "devis" ? (
                        c && (
                          <Link href={`/contrats/${c.id}`} className="font-semibold text-slate-900 hover:text-brand-700">
                            Contrat {c.reference}
                            <span className="font-normal text-slate-500">
                              {" "}
                              · {c.client || "client non renseigné"} {c.ville && `(${c.ville})`}
                            </span>
                          </Link>
                        )
                      ) : (
                        <>
                          <span className="font-semibold text-slate-900">
                            {modules.length > 1 ? `${t.P} ` : `${t.S} `}
                            {modules.map((mm, i) => (
                              <span key={mm.id}>
                                {i > 0 && ", "}
                                <Link href={`/parc/${mm.id}`} className="hover:text-brand-700">
                                  {mm.numero}
                                </Link>
                              </span>
                            ))}
                          </span>
                          {c && (
                            <Link href={`/contrats/${c.id}`} className="text-sm text-slate-500 hover:text-brand-700">
                              · {c.reference} · {c.client} {c.ville && `(${c.ville})`}
                            </Link>
                          )}
                        </>
                      )}
                    </div>
                    {d.type === "retour" && (
                      <div className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-950 ring-1 ring-amber-200">
                        <p className="font-semibold">
                          {t.n(modules.length)} qui sortent le {formatDate(d.dateSouhaitee)}
                        </p>
                        <p className="mt-0.5 text-amber-900">
                          {modules.map((mm, i) => (
                            <span key={mm.id}>
                              {i > 0 && " · "}
                              <Link href={`/parc/${mm.id}`} className="hover:underline">
                                {mm.numero}
                              </Link>
                              {mm.type && <span className="text-amber-700"> ({mm.type})</span>}
                            </span>
                          ))}
                        </p>
                      </div>
                    )}
                    {d.type === "devis" && (
                      <p className="text-sm text-slate-800">
                        Offre : <strong>{d.offreTitre || "—"}</strong>
                        {m && <span className="text-slate-500"> · demandé depuis {t.le} {m.numero}</span>}
                      </p>
                    )}
                    {d.type === "devis" && d.contact && <p className="text-sm text-slate-800">Contact : {d.contact}</p>}
                    {d.type === "reserve" && <p className="text-sm text-slate-800">Réception signée par {d.signataire || "le client"}, avec ces remarques :</p>}
                    {d.message && (
                      <p className={d.type === "reserve" ? "rounded-lg bg-indigo-50 px-3 py-2 text-sm text-indigo-900" : "text-sm text-slate-700"}>{d.message}</p>
                    )}
                    <p className="text-xs text-slate-400">Reçue le {formatDateTime(d.creeeLe)}</p>
                    {d.photos.length > 0 && (
                      <div className="pt-2">
                        <PhotoGallery ids={d.photos} />
                      </div>
                    )}
                    {interventionDe.has(d.id) && (
                      <Link
                        href={`/atelier/intervention/${interventionDe.get(d.id)!.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-orange-50 px-3 py-1.5 text-sm font-medium text-orange-900 ring-1 ring-orange-200 hover:bg-orange-100"
                      >
                        <ClipboardList className="h-4 w-4" />
                        Intervention {interventionDe.get(d.id)!.numero} · {interventionDe.get(d.id)!.statut === "realisee" ? "réalisée" : `prévue le ${formatDate(interventionDe.get(d.id)!.datePrevue)}`}
                      </Link>
                    )}
                  </div>
                  <div className="flex flex-none flex-col gap-2 sm:items-end">
                    {(d.type === "sav" || d.type === "reserve") && !interventionDe.has(d.id) && transformer !== d.id && (
                      <Button size="sm" icon={<Wrench className="h-4 w-4" />} onClick={() => setTransformer(d.id)}>
                        Transformer en demande d&apos;intervention
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant={d.traitee ? "ghost" : "secondary"}
                      icon={d.traitee ? <RotateCcw className="h-4 w-4" /> : <Check className="h-4 w-4" />}
                      onClick={() => setRequestHandled(d.id, !d.traitee)}
                    >
                      {d.traitee ? "Rouvrir" : "Marquer comme traitée"}
                    </Button>
                  </div>
                </div>
                {transformer === d.id && (
                  <InterventionForm demande={d} onCreated={() => setRecentes([...recentes, d.id])} onClose={() => setTransformer(null)} />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

/** Transforme une demande client (SAV, réserve) en demande d'intervention pour l'atelier. */
function InterventionForm({ demande, onCreated, onClose }: { demande: ClientRequest; onCreated: () => void; onClose: () => void }) {
  const t = useTermes();
  const { data, createIntervention } = useStore();
  const ids = demande.moduleIds?.length ? demande.moduleIds : [demande.moduleId];
  const modules = ids.map((id) => data.modules.find((m) => m.id === id)).filter((x): x is NonNullable<typeof x> => !!x);
  const [choisis, setChoisis] = useState<string[]>(modules.map((m) => m.id));
  const [date, setDate] = useState(addDays(today(), 1));
  const [motif, setMotif] = useState(demande.message);
  const [erreur, setErreur] = useState("");
  const [cree, setCree] = useState<{ id: string; numero: string } | null>(null);

  const valider = () => {
    setErreur("");
    const res = createIntervention({ demandeId: demande.id, moduleIds: choisis, motif, datePrevue: date });
    if (!res.ok) return setErreur(res.error);
    setCree({ id: res.id as string, numero: res.numero as string });
    onCreated();
  };

  if (cree) {
    return (
      <div className="mt-4">
        <Alert tone="green">
          Bordereau n° <strong>{cree.numero}</strong> créé : l&apos;atelier est prévenu.{" "}
          <Link href={`/atelier/intervention/${cree.id}`} className="font-semibold underline">
            Voir le bordereau
          </Link>
        </Alert>
      </div>
    );
  }

  return (
    <div className="mt-4 space-y-3 rounded-lg bg-slate-50 p-4 ring-1 ring-slate-200">
      <p className="text-sm font-semibold text-slate-900">Demande d&apos;intervention pour l&apos;atelier</p>
      {modules.length > 1 && (
        <div>
          <p className="mb-1.5 text-sm font-medium text-slate-700">{`${t.P} concerné${t.e}s`}</p>
          <div className="flex flex-wrap gap-3">
            {modules.map((m) => (
              <label key={m.id} className="flex items-center gap-2 text-sm text-slate-800">
                <input
                  type="checkbox"
                  checked={choisis.includes(m.id)}
                  onChange={(e) => setChoisis(e.target.checked ? [...choisis, m.id] : choisis.filter((x) => x !== m.id))}
                />
                {m.numero}
              </label>
            ))}
          </div>
        </div>
      )}
      <Field label="Date d'intervention" required>
        <Input type="date" value={date} min={today()} onChange={(e) => setDate(e.target.value)} />
      </Field>
      <Field label="Ce qu'il faut faire" required>
        <Textarea value={motif} onChange={(e) => setMotif(e.target.value)} placeholder="Ex. : livrer la batterie manquante" />
      </Field>
      {erreur && <Alert tone="red">{erreur}</Alert>}
      <div className="flex gap-2">
        <Button size="sm" onClick={valider}>
          Créer le bordereau
        </Button>
        <Button size="sm" variant="ghost" onClick={onClose}>
          Annuler
        </Button>
      </div>
    </div>
  );
}
