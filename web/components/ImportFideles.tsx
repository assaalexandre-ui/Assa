'use client';
import { useMemo, useState, useTransition } from 'react';
import { analyser } from '@/lib/import';
import type { Resultat } from '@/lib/erreurs';

const LIBELLES: Record<string, string> = { nom: 'Nom', prenoms: 'Prénoms', complet: 'Nom et prénoms', sexe: 'Sexe', date_naissance: 'Date de naissance', telephone: 'Téléphone', commune: 'Commune', quartier: 'Quartier', statut: 'Statut', notes: 'Notes' };

/** Import d'une liste : fichier CSV ou lignes collées depuis Excel, aperçu ligne par ligne, puis création des fiches valides. */
export function ImportFideles({ existants, importer }: {
  existants: { nom: string; prenoms: string | null; telephone: string | null }[];
  importer: (texte: string) => Promise<Resultat & { crees?: number }>;
}) {
  const [texte, setTexte] = useState('');
  const [etat, setEtat] = useState<Resultat & { crees?: number }>({});
  const [enCours, start] = useTransition();
  const a = useMemo(() => (texte.trim() ? analyser(texte, existants) : null), [texte, existants]);
  const valides = a?.verdicts.filter(v => !v.erreurs.length && !v.doublon).length ?? 0;
  const lireFichier = async (f: File | undefined) => {
    if (!f) return;
    const buf = await f.arrayBuffer();
    // Excel enregistre souvent le CSV en Windows-1252 : on le détecte si l'UTF-8 échoue.
    let t: string;
    try { t = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch { t = new TextDecoder('windows-1252').decode(buf); }
    setTexte(t); setEtat({});
  };

  return (
    <div style={{ display: 'grid', gap: 14, padding: 14 }}>
      <p className="muted" style={{ margin: 0 }}>
        Première ligne : les titres des colonnes (par exemple Nom, Prénoms, Sexe, Téléphone, Date de naissance, Commune, Quartier, Statut, Notes).
        Dans Excel, sélectionnez le tableau, copiez-le et collez-le ci-dessous, ou choisissez un fichier enregistré au format CSV.
      </p>
      <label className="btn" style={{ justifySelf: 'start' }}>
        Choisir un fichier CSV
        <input type="file" accept=".csv,.txt,text/csv,text/plain" hidden onChange={e => lireFichier(e.target.files?.[0])} />
      </label>
      <label>
        <span className="sr-only">Lignes à importer</span>
        <textarea rows={6} value={texte} onChange={e => { setTexte(e.target.value); setEtat({}); }} placeholder="Collez ici les lignes copiées depuis Excel" style={{ width: '100%', fontFamily: 'inherit' }} />
      </label>

      {a && (
        <>
          <p style={{ margin: 0 }}>
            Colonnes reconnues : {a.entetes.map((e, i) => (
              <span key={i} className={a.colonnes[i] ? 'pill a' : 'pill n'} style={{ marginRight: 6 }} title={a.colonnes[i] ? LIBELLES[a.colonnes[i]!] : 'Colonne ignorée'}>{e || '(vide)'}{a.colonnes[i] ? '' : ' · ignorée'}</span>
            ))}
          </p>
          <div className="tw"><table>
            <thead><tr><th>Ligne</th><th>Nom et prénoms</th><th>Téléphone</th><th>Résultat</th></tr></thead>
            <tbody>{a.verdicts.slice(0, 300).map(v => (
              <tr key={v.ligne}>
                <td className="mono">{v.ligne}</td>
                <td>{[v.fiche.nom, v.fiche.prenoms].filter(Boolean).join(' ') || '—'}</td>
                <td className="mono">{v.fiche.telephone || '—'}</td>
                <td>{v.erreurs.length ? <span className="pill b" style={{ whiteSpace: 'normal' }}>{v.erreurs.join(' ; ')}</span> : v.doublon ? <span className="pill w">Doublon : {v.doublon}</span> : <span className="pill g">Prête</span>}</td>
              </tr>
            ))}</tbody>
          </table></div>
          {a.verdicts.length > 300 && <p className="muted" style={{ margin: 0 }}>Aperçu limité aux 300 premières lignes ; toutes seront traitées.</p>}
          <div className="actions" style={{ alignItems: 'center', gap: 12 }}>
            <button className="btn primary" disabled={!valides || enCours} onClick={() => start(async () => { const r = await importer(texte); setEtat(r); if (r.ok) setTexte(''); })}>
              {enCours ? 'Import en cours…' : `Importer ${valides} fiche${valides > 1 ? 's' : ''}`}
            </button>
            <span className="muted">{a.verdicts.length - valides} ligne(s) ignorée(s) : erreurs ou doublons.</span>
          </div>
        </>
      )}
      {etat.erreur && <p className="err" role="alert">{etat.erreur}</p>}
      {etat.ok && <p role="status">{etat.crees} fiche(s) créée(s). Elles sont dans le fichier des fidèles, avec l&apos;origine « Import ».</p>}
    </div>
  );
}
