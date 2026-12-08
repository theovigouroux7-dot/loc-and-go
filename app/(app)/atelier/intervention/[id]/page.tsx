"use client";

import { CheckCircle2, Printer, QrCode, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { PhotoGallery, PhotoPicker } from "@/components/Photos";
import { Scanner } from "@/components/Scanner";
import { SignaturePad } from "@/components/SignaturePad";
import { Alert, Badge, Button, ButtonLink, Card, EmptyState, Field, Input, PageHeader, Textarea } from "@/components/ui";
import { findModuleByNumero, useStore, useTermes } from "@/lib/store";
import { formatDate, formatDateTime, parseScan } from "@/lib/utils";

/** Bordereau d'intervention : à imprimer, puis à valider sur place (scan du QR code, photos, signature). */
export default function InterventionPage() {
  const t = useTermes();
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data, completeIntervention, deleteIntervention } = useStore();
  const intervention = data.interventions.find((i) => i.id === id);

  const [scanne, setScanne] = useState<string[]>([]);
  const [scanErreur, setScanErreur] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [commentaire, setCommentaire] = useState("");
  const [technicien, setTechnicien] = useState("");
  const [signature, setSignature] = useState("");
  const [erreur, setErreur] = useState("");

  if (!intervention) {
    return <EmptyState title="Intervention introuvable" action={<ButtonLink href="/atelier">Retour à l&apos;atelier</ButtonLink>} />;
  }

  const modules = intervention.moduleIds.map((mid) => data.modules.find((m) => m.id === mid)).filter((x): x is NonNullable<typeof x> => !!x);
  const contrat = intervention.contratId ? data.contrats.find((c) => c.id === intervention.contratId) : undefined;
  const demande = intervention.demandeId ? data.demandes.find((d) => d.id === intervention.demandeId) : undefined;
  const client = contrat?.client || intervention.client;
  const reference = contrat?.reference || intervention.contratRef;
  const lieu = [contrat?.adresse, contrat?.ville].filter(Boolean).join(", ") || intervention.lieu;
  const fait = intervention.realisation;

  const onScan = (text: string) => {
    setScanErreur("");
    const { moduleId, raw } = parseScan(text);
    const mod = moduleId ? data.modules.find((m) => m.id === moduleId) : findModuleByNumero(data, raw);
    if (!mod) return setScanErreur(`${t.Aucun} ${t.s} « ${raw} » dans le parc.`);
    if (!intervention.moduleIds.includes(mod.id)) {
      return setScanErreur(`${t.S} ${mod.numero} n'est pas concerné${t.e} par cette intervention. Vérifiez que vous êtes devant le bon matériel.`);
    }
    if (!scanne.includes(mod.id)) setScanne([...scanne, mod.id]);
  };

  const valider = () => {
    setErreur("");
    const res = completeIntervention(intervention.id, { technicien, signature, photos, commentaire, scanne });
    if (!res.ok) return setErreur(res.error);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const supprimer = () => {
    if (!window.confirm(`Supprimer le bordereau ${intervention.numero} ?`)) return;
    deleteIntervention(intervention.id);
    router.push("/atelier");
  };

  return (
    <>
      <PageHeader
        back={{ href: "/atelier", label: "Atelier" }}
        title={`Bordereau d'intervention n° ${intervention.numero}`}
        description={[client, reference && `contrat ${reference}`].filter(Boolean).join(" · ") || undefined}
        actions={
          <span className="no-print">
            <Button variant="secondary" icon={<Printer className="h-4 w-4" />} onClick={() => window.print()}>
              Imprimer
            </Button>
          </span>
        }
      />

      {fait && (
        <div className="mb-4">
          <Alert tone="green">
            Intervention réalisée le {formatDateTime(fait.faiteLe)} par <strong>{fait.technicien}</strong>.
          </Alert>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card title="Intervention demandée">
            <dl className="grid gap-4 sm:grid-cols-2">
              <Info label="N° de bordereau" value={intervention.numero} />
              <Info label="Date prévue" value={formatDate(intervention.datePrevue)} />
              <Info label="Client" value={client} />
              <Info label="Contrat" value={reference} />
              <Info label="Lieu" value={lieu} />
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{modules.length > 1 ? t.P : t.S}</dt>
                <dd className="mt-0.5 text-slate-900">
                  {modules.map((m, i) => (
                    <span key={m.id}>
                      {i > 0 && ", "}
                      <Link href={`/parc/${m.id}`} className="font-medium hover:text-brand-700">
                        {m.numero}
                      </Link>
                      {m.type && <span className="text-slate-500"> ({m.type})</span>}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
            <div className="mt-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">À faire</p>
              <p className="mt-1 whitespace-pre-line rounded-lg bg-orange-50 px-3 py-2 text-slate-900 ring-1 ring-orange-200">{intervention.motif}</p>
            </div>
            {demande && (
              <p className="mt-3 text-xs text-slate-500">
                Suite à la demande client du {formatDateTime(demande.creeeLe)}
                {demande.photos.length > 0 ? " (photos du client ci-dessous)." : "."}
              </p>
            )}
            {demande && demande.photos.length > 0 && (
              <div className="mt-2">
                <PhotoGallery ids={demande.photos} />
              </div>
            )}
          </Card>

          {fait ? (
            <Card title="Compte rendu">
              {fait.commentaire && <p className="mb-4 whitespace-pre-line text-slate-800">{fait.commentaire}</p>}
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Photos</p>
              <PhotoGallery ids={fait.photos} />
              <p className="mt-4 text-xs font-medium uppercase tracking-wide text-slate-500">QR code scanné sur place</p>
              <p className="mt-1 text-sm text-slate-800">
                {fait.scanne.map((mid) => data.modules.find((m) => m.id === mid)?.numero ?? "?").join(", ")}
              </p>
              <p className="mt-4 text-xs font-medium uppercase tracking-wide text-slate-500">Signature du technicien</p>
              <p className="mt-1 text-sm text-slate-800">
                {fait.technicien}, le {formatDateTime(fait.faiteLe)}
              </p>
              <img src={fait.signature} alt="Signature du technicien" className="mt-2 h-20 rounded bg-white ring-1 ring-slate-200" />
            </Card>
          ) : (
            <div className="no-print space-y-6">
              <Card title="1. Scanner le QR code sur place">
                <p className="mb-3 text-sm text-slate-600">
                  Devant le matériel, scannez son QR code avec ce bouton (ou saisissez son numéro de parc).
                </p>
                {scanne.length > 0 && (
                  <div className="mb-3 flex flex-wrap gap-2">
                    {scanne.map((mid) => (
                      <Badge key={mid} tone="green">
                        <CheckCircle2 className="mr-1 inline h-3.5 w-3.5" />
                        {data.modules.find((m) => m.id === mid)?.numero} scanné
                      </Badge>
                    ))}
                  </div>
                )}
                <Scanner onResult={onScan} />
                {scanErreur && (
                  <div className="mt-3">
                    <Alert tone="red">{scanErreur}</Alert>
                  </div>
                )}
              </Card>

              <Card title="2. Photos de l'intervention">
                <PhotoPicker value={photos} onChange={setPhotos} label="Prendre une photo" />
              </Card>

              <Card title="3. Compte rendu et signature">
                <div className="space-y-3">
                  <Field label="Ce qui a été fait (facultatif)">
                    <Textarea value={commentaire} onChange={(e) => setCommentaire(e.target.value)} placeholder="Ex. : batterie livrée et branchée, essai OK" />
                  </Field>
                  <Field label="Nom du technicien" required>
                    <Input value={technicien} onChange={(e) => setTechnicien(e.target.value)} placeholder="Prénom Nom" autoComplete="name" />
                  </Field>
                  {/* Pas de <label> autour : un clic sur la signature déclencherait le bouton « Effacer ». */}
                  <div>
                    <p className="mb-1.5 text-sm font-medium text-slate-700">
                      Signature <span className="text-rose-600">*</span>
                    </p>
                    <SignaturePad onChange={setSignature} />
                  </div>
                  {erreur && <Alert tone="red">{erreur}</Alert>}
                  <Button
                    size="lg"
                    variant="success"
                    icon={<QrCode className="h-5 w-5" />}
                    disabled={scanne.length === 0 || photos.length === 0 || !technicien.trim() || !signature}
                    onClick={valider}
                  >
                    Valider l&apos;intervention
                  </Button>
                  {(scanne.length === 0 || photos.length === 0) && (
                    <p className="text-xs text-slate-500">Le QR code scanné et au moins une photo sont obligatoires.</p>
                  )}
                </div>
              </Card>
            </div>
          )}
        </div>

        <aside className="no-print space-y-6">
          <Card title="Statut">
            <Badge tone={fait ? "green" : "amber"}>{fait ? "Réalisée" : "À faire"}</Badge>
            <p className="mt-2 text-xs text-slate-500">Créée le {formatDateTime(intervention.creeLe)}</p>
          </Card>
          {!fait && (
            <Card title="Supprimer le bordereau">
              <p className="mb-3 text-sm text-slate-600">Si l&apos;intervention n&apos;a plus lieu d&apos;être.</p>
              <Button variant="danger" icon={<Trash2 className="h-4 w-4" />} onClick={supprimer}>
                Supprimer
              </Button>
            </Card>
          )}
        </aside>
      </div>
    </>
  );
}

function Info({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-0.5 text-slate-900">{value || <span className="text-slate-300">—</span>}</dd>
    </div>
  );
}
