'use client';
import { useState, useTransition } from 'react';
import { inviterFidele } from '@/app/(app)/fideles/actions';

/** Génère le lien d'invitation à l'espace fidèle et propose de l'envoyer par WhatsApp. */
export function InviterFidele({ id, prenom, telephone }: { id: string; prenom: string; telephone: string | null }) {
  const [res, setRes] = useState<{ lien?: string; erreur?: string }>({});
  const [enCours, demarrer] = useTransition();
  const [copie, setCopie] = useState(false);
  const message = res.lien ? `Bonjour ${prenom}, voici votre lien pour créer votre compte dans l'espace fidèle de l'EMCV (valable 7 jours) : ${res.lien}` : '';
  const wa = telephone ? `https://wa.me/${telephone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}` : `https://wa.me/?text=${encodeURIComponent(message)}`;
  if (!res.lien) return (
    <>
      <button type="button" className="btn" disabled={enCours} onClick={() => demarrer(async () => setRes(await inviterFidele(id)))}>{enCours ? 'Création du lien…' : 'Inviter dans l’espace fidèle'}</button>
      {res.erreur && <span className="err" role="alert">{res.erreur}</span>}
    </>
  );
  return (
    <span style={{ display: 'inline-flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
      <a className="btn primary" href={wa} target="_blank" rel="noopener">Envoyer par WhatsApp</a>
      <button type="button" className="btn" onClick={async () => { await navigator.clipboard.writeText(res.lien!); setCopie(true); }}>{copie ? 'Lien copié' : 'Copier le lien'}</button>
      <span className="muted" style={{ fontSize: 12.5 }}>Lien valable 7 jours, pour un seul compte.</span>
    </span>
  );
}
