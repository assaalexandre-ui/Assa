import { notFound, redirect } from 'next/navigation';
import { ImportFideles } from '@/components/ImportFideles';
import { CarteMembre } from '@/components/CarteMembre';
import { InviterFidele } from '@/components/InviterFidele';
import { importerFideles } from '../actions';
import { PageHead } from '@/components/PageHead';
import { Modal } from '@/components/Modal';
import { FideleForm } from '@/components/FideleForm';
import { Empty, LienFiche, Panel, Pill, SearchBox } from '@/components/ui';
import { requireMenu } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import { chargerRefs, COMMUNES, libelle, STATUTS } from '@/lib/ref';
import { COLONNES_FIDELE, peutModifierFidele, refsFormulaire } from '@/lib/fideles';
import { frDate, fullName, today } from '@/lib/format';

type Fidele = { id: string; nom: string; prenoms: string | null; telephone: string | null; commune: string | null; quartier: string | null; statut: string; berger_id: string | null; cellule_id: string | null; gc_id: string | null; classe: number | null; date_naissance: string | null } & Record<string, string | number | null>;

export default async function Fideles({ params, searchParams }: { params: Promise<{ sous: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const { sous } = await params;
  if (!['liste', 'anniversaires', 'import'].includes(sous)) notFound();
  const sp = await searchParams;
  const s = await requireMenu('fideles');
  const supabase = await createClient();
  const [{ data }, refs] = await Promise.all([supabase.from('fidele').select(COLONNES_FIDELE).order('nom').order('prenoms'), chargerRefs()]);
  const tous = (data ?? []) as Fidele[];
  const ecrit = s.droits.fideles === 'w';
  const base = `/fideles/${sous}`;
  const q = (sp.q ?? '').trim().toLowerCase();
  const garde = Object.fromEntries(['q', 'statut', 'gc', 'commune'].filter(k => sp[k]).map(k => [k, String(sp[k])]));
  const avecQ = (extra: string) => `${base}?${new URLSearchParams({ ...garde, ...Object.fromEntries(new URLSearchParams(extra)) })}`;
  const retour = Object.keys(garde).length ? `${base}?${new URLSearchParams(garde)}` : base;

  let corps: React.ReactNode;
  if (sous === 'import') {
    if (!ecrit) redirect('/fideles/liste');
    corps = <Panel titre="Importer une liste de fidèles"><ImportFideles existants={tous.map(f => ({ nom: f.nom, prenoms: f.prenoms, telephone: f.telephone }))} importer={importerFideles} /></Panel>;
  } else if (sous === 'liste') {
    const fs = sp.statut ?? '', fg = sp.gc ?? '', fc = sp.commune ?? '';
    const rows = tous.filter(f => (!q || [fullName(f), f.telephone, f.commune, f.quartier, f.matricule].join(' ').toLowerCase().includes(q))
      && (!fs || f.statut === fs) && (!fg || f.gc_id === fg) && (!fc || f.commune === fc));
    const filtre = (nom: string, val: string, opts: [string, string][], tout: string) => (
      <label><span className="sr-only">{tout}</span>
        <select name={nom} defaultValue={val}><option value="">{tout}</option>{opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
      </label>
    );
    corps = (
      <>
        <div className="toolbar">
          <SearchBox q={sp.q} placeholder="Rechercher (nom, téléphone, matricule)" cache={{ ...(fs ? { statut: fs } : {}), ...(fg ? { gc: fg } : {}), ...(fc ? { commune: fc } : {}) }} />
          <form className="actions" style={{ gap: 8 }}>
            {q && <input type="hidden" name="q" value={q} />}
            {filtre('statut', fs, STATUTS.map(x => [x, x]), 'Tous les statuts')}
            {filtre('gc', fg, refs.gc.map(([v, l]) => [v, l.split(' · ')[0]]), 'Tous les GC')}
            {filtre('commune', fc, COMMUNES.map(x => [x, x]), 'Toutes les communes')}
            <button className="btn" type="submit">Filtrer</button>
            {(fs || fg || fc) && <a className="btn" href={base}>Effacer</a>}
          </form>
          <div className="actions">{ecrit && <a className="btn primary" href={avecQ('fiche=nouveau')}>+ Nouveau fidèle</a>}</div>
        </div>
        <Panel>
          {rows.length ? (
            <div className="tw"><table>
              <thead><tr><th>Nom et prénoms</th><th>Contact</th><th>Commune</th><th>Berger</th><th>Cellule</th><th>GC</th><th>Classe</th><th>Statut</th></tr></thead>
              <tbody>{rows.map(f => (
                <tr key={f.id}>
                  <td><LienFiche href={avecQ('fiche=' + f.id)}>{fullName(f)}</LienFiche><div className="muted mono" style={{ fontSize: 12 }}>{f.matricule}</div></td>
                  <td className="mono">{f.telephone || '—'}</td>
                  <td>{[f.commune, f.quartier].filter(Boolean).join(', ') || '—'}</td>
                  <td>{f.berger_id ? refs.noms[f.berger_id] ?? '—' : '—'}</td>
                  <td>{f.cellule_id ? refs.noms[f.cellule_id] ?? '—' : '—'}</td>
                  <td>{libelle(refs.gc, f.gc_id).split(' · ')[0]}</td>
                  <td>{f.classe ? 'Classe ' + f.classe : '—'}</td>
                  <td><Pill c={f.statut === 'Inactif' ? 'n' : f.statut === 'Nouveau' ? 'w' : 'a'}>{f.statut}</Pill></td>
                </tr>
              ))}</tbody>
            </table></div>
          ) : <Empty titre={q ? 'Aucun résultat' : "Rien d'enregistré pour le moment"} texte={q ? 'Essayez un autre mot.' : ecrit ? 'Utilisez « + Nouveau fidèle » pour commencer.' : 'Les fiches apparaîtront ici.'} />}
        </Panel>
      </>
    );
  } else {
    const m = today().slice(5, 7);
    const mois = new Date().toLocaleDateString('fr-FR', { month: 'long' });
    const list = tous.filter(f => (f.date_naissance || '').slice(5, 7) === m).sort((a, b) => a.date_naissance!.slice(8).localeCompare(b.date_naissance!.slice(8)));
    corps = (
      <Panel titre={`Anniversaires de ${mois}`} droite={<span className="muted">{list.length}</span>}>
        {list.length ? (
          <div className="tw"><table>
            <thead><tr><th>Jour</th><th>Fidèle</th><th>Contact</th><th>Né(e) le</th></tr></thead>
            <tbody>{list.map(f => (
              <tr key={f.id}>
                <td>{Number(f.date_naissance!.slice(8))} {mois}{f.date_naissance!.slice(5) === today().slice(5) && <> <Pill c="a">Aujourd&apos;hui</Pill></>}</td>
                <td><LienFiche href={avecQ('fiche=' + f.id)}>{fullName(f)}</LienFiche></td>
                <td className="mono">{f.telephone || '—'}</td>
                <td>{frDate(f.date_naissance)}</td>
              </tr>
            ))}</tbody>
          </table></div>
        ) : <Empty titre="Aucun anniversaire ce mois-ci" texte="Renseignez la date de naissance dans la fiche des fidèles." />}
      </Panel>
    );
  }

  const ficheId = sp.fiche;
  const fiche = ficheId && ficheId !== 'nouveau' ? tous.find(f => f.id === ficheId) ?? null : null;
  const ouvrir = ficheId === 'nouveau' ? ecrit : !!fiche;
  const modifiable = ficheId === 'nouveau' ? ecrit : peutModifierFidele(s, fiche);
  let entete: React.ReactNode = null;
  if (fiche) {
    const [{ data: deps }, { data: pres }] = await Promise.all([
      supabase.from('departement').select('nom, membres'),
      supabase.from('presence_culte').select('date, culte').eq('fidele_id', fiche.id).order('date', { ascending: false }).limit(5),
    ]);
    const nomF = fullName(fiche).toLowerCase();
    const sesDeps = (deps ?? []).filter(d => (d.membres as string[]).some(m => m.trim().toLowerCase() === nomF)).map(d => d.nom as string);
    entete = (
      <div style={{ display: 'grid', gap: 8 }}>
        <div className="actions" style={{ alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span className="mono">{fiche.matricule}</span>
          {sesDeps.map(d => <Pill key={d} c="a">{d}</Pill>)}
          <CarteMembre nom={fullName(fiche)} matricule={String(fiche.matricule)} statut={fiche.statut} gc={libelle(refs.gc, fiche.gc_id).split(' · ')[0].replace('—', '')} />
          {ecrit && <InviterFidele id={String(fiche.id)} prenom={String(fiche.prenoms ?? fiche.nom).split(' ')[0]} telephone={fiche.telephone ? String(fiche.telephone) : null} />}
        </div>
        <p className="muted" style={{ margin: 0, fontSize: 13 }}>
          Fiche créée le {frDate(String(fiche.cree_le))}{fiche.origine ? ` (${fiche.origine})` : ''}, modifiée le {frDate(String(fiche.maj_le))}.
          {' '}{pres?.length ? `Dernières présences au culte : ${pres.map(p => frDate(p.date)).join(', ')}.` : 'Aucune présence au culte pointée.'}
        </p>
      </div>
    );
  }
  return (
    <>
      <PageHead id="fideles" sous={sous} />
      {corps}
      {ouvrir && (
        <Modal titre={fiche ? fullName(fiche) : 'Nouveau fidèle'} retour={retour}>
          <FideleForm fiche={fiche} refs={refsFormulaire(refs)} ro={!modifiable} choixBerger={ecrit && s.profil.role_code !== 'berger'} suppression={ecrit} retour={retour} entete={entete} />
        </Modal>
      )}
    </>
  );
}
