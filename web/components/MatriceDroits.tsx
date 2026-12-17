'use client';
import { useState, useTransition } from 'react';
import type { Resultat } from '@/lib/erreurs';

type Acces = '' | 'r' | 'w';
type Droits = Record<string, Record<string, 'r' | 'w'>>;
const SUIVANT: Record<Acces, Acces> = { '': 'r', r: 'w', w: '' };
const NOM: Record<Acces, string> = { '': 'Aucun accès', r: 'Lecture', w: 'Modification' };

/** Tableau des droits : chaque clic sur une case passe Aucun → Lecture → Modification. Le rôle Administrateur est figé. */
export function MatriceDroits({ roles, menus, initial, ro, enregistrer }: {
  roles: { code: string; libelle: string }[]; menus: { id: string; t: string }[]; initial: Droits; ro: boolean;
  enregistrer: (d: Droits) => Promise<Resultat>;
}) {
  const [droits, setDroits] = useState<Droits>(initial);
  const [modifie, setModifie] = useState(false);
  const [etat, setEtat] = useState<Resultat>({});
  const [enCours, start] = useTransition();
  const basculer = (r: string, m: string) => {
    const suivant = SUIVANT[(droits[r]?.[m] ?? '') as Acces];
    const ligne = { ...droits[r] };
    if (suivant) ligne[m] = suivant; else delete ligne[m];
    setDroits({ ...droits, [r]: ligne });
    setModifie(true);
    setEtat({});
  };
  const barre = !ro && (
    <div className="actions" style={{ justifyContent: 'flex-end', alignItems: 'center', gap: 12, padding: '10px 14px' }}>
      {etat.erreur && <span className="err" role="alert">{etat.erreur}</span>}
      {etat.ok && !modifie && <span className="muted" role="status">Droits enregistrés.</span>}
      {modifie && <button className="btn sm" type="button" disabled={enCours} onClick={() => { setDroits(initial); setModifie(false); }}>Annuler</button>}
      <button className="btn primary sm" type="button" disabled={!modifie || enCours}
        onClick={() => start(async () => { const r = await enregistrer(droits); setEtat(r); if (r.ok) setModifie(false); })}>
        {enCours ? 'Enregistrement…' : 'Enregistrer les droits'}
      </button>
    </div>
  );
  return (
    <>
      <div className="tw"><table className="matrix"><thead><tr><th>Menu</th>{roles.map(r => <th key={r.code} scope="col">{r.libelle}</th>)}</tr></thead>
        <tbody>{menus.map(m => (
          <tr key={m.id}><th scope="row" style={{ fontWeight: 500 }}>{m.t}</th>{roles.map(r => {
            const a = (droits[r.code]?.[m.id] ?? '') as Acces;
            const fige = ro || r.code === 'admin';
            return (
              <td key={r.code}>
                <button type="button" className="case-droit" disabled={fige} onClick={() => basculer(r.code, m.id)}
                  aria-label={`${r.libelle}, ${m.t} : ${NOM[a]}`} title={fige ? NOM[a] : `${NOM[a]} (cliquer pour changer)`}>
                  {a ? <span className={`dot ${a}`} /> : <span className="dot vide" />}
                </button>
              </td>
            );
          })}</tr>
        ))}</tbody>
      </table></div>
      {barre}
    </>
  );
}
