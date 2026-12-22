import { phone } from './format';

export type LigneImport = { nom: string; prenoms: string | null; sexe: string | null; date_naissance: string | null; telephone: string | null; commune: string | null; quartier: string | null; statut: string; notes: string | null };
export type Verdict = { ligne: number; fiche: LigneImport; erreurs: string[]; doublon: string | null };

const STATUTS = ['Nouveau', 'Membre', 'Ouvrier', 'Responsable', 'Inactif'];
const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// Titres de colonnes reconnus (après normalisation : sans accents, minuscules).
const ALIAS: Record<string, keyof LigneImport | 'complet'> = {
  'nom': 'nom', 'nom de famille': 'nom', 'prenom': 'prenoms', 'prenoms': 'prenoms',
  'nom et prenoms': 'complet', 'nom prenoms': 'complet', 'nom complet': 'complet', 'nom et prenom': 'complet',
  'sexe': 'sexe', 'genre': 'sexe', 'date de naissance': 'date_naissance', 'naissance': 'date_naissance', 'ne le': 'date_naissance', 'date naissance': 'date_naissance',
  'telephone': 'telephone', 'tel': 'telephone', 'contact': 'telephone', 'numero': 'telephone', 'mobile': 'telephone', 'cel': 'telephone', 'cellulaire': 'telephone',
  'commune': 'commune', 'ville': 'commune', 'quartier': 'quartier', 'habitation': 'quartier', 'lieu d habitation': 'quartier',
  'statut': 'statut', 'notes': 'notes', 'observation': 'notes', 'observations': 'notes', 'remarque': 'notes', 'remarques': 'notes',
};

/** Découpe un texte CSV ou collé depuis Excel (tabulation, point-virgule ou virgule ; guillemets gérés). */
export function decouper(texte: string): string[][] {
  const t = texte.replace(/^\uFEFF/, '');
  const premiere = t.split(/\r?\n/)[0] ?? '';
  const sep = premiere.includes('\t') ? '\t' : premiere.split(';').length >= premiere.split(',').length ? ';' : ',';
  const lignes: string[][] = [];
  let ligne: string[] = [], champ = '', guil = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (guil) {
      if (c === '"' && t[i + 1] === '"') { champ += '"'; i++; } else if (c === '"') guil = false; else champ += c;
    } else if (c === '"' && champ === '') guil = true;
    else if (c === sep) { ligne.push(champ.trim()); champ = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && t[i + 1] === '\n') i++;
      ligne.push(champ.trim()); champ = '';
      if (ligne.some(v => v)) lignes.push(ligne);
      ligne = [];
    } else champ += c;
  }
  ligne.push(champ.trim());
  if (ligne.some(v => v)) lignes.push(ligne);
  return lignes;
}

/** Colonnes reconnues : index → champ ; null si aucun titre ne correspond. */
export function reconnaitre(entetes: string[]) {
  return entetes.map(e => ALIAS[norm(e)] ?? null);
}

function dateIso(v: string): string | null | false {
  if (!v) return null;
  let m = v.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  m = v.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  return false;
}

/** Contrôle chaque ligne et repère les doublons (même téléphone ou même nom complet), dans le fichier et avec les fiches existantes. */
export function analyser(texte: string, existants: { nom: string; prenoms: string | null; telephone: string | null }[]): { colonnes: (string | null)[]; entetes: string[]; verdicts: Verdict[] } {
  const [entetes = [], ...corps] = decouper(texte);
  const colonnes = reconnaitre(entetes);
  const cleNom = (n: string, p: string | null) => norm(`${n} ${p ?? ''}`);
  const tel = (t: string | null) => (t ?? '').replace(/\D/g, '').slice(-10);
  const vusNom = new Map(existants.map(e => [cleNom(e.nom, e.prenoms), 'déjà dans le fichier des fidèles']));
  const vusTel = new Map(existants.filter(e => tel(e.telephone).length === 10).map(e => [tel(e.telephone), 'déjà dans le fichier des fidèles']));
  const verdicts = corps.map((cellules, i): Verdict => {
    const v: Record<string, string> = {};
    colonnes.forEach((c, j) => { if (c && cellules[j]) v[c] = v[c] ? `${v[c]} ${cellules[j]}` : cellules[j]; });
    if (v.complet && !v.nom) { const [n, ...p] = v.complet.split(/\s+/); v.nom = n; v.prenoms = v.prenoms ?? p.join(' '); }
    const erreurs: string[] = [];
    if (!v.nom) erreurs.push('nom manquant');
    const sx = norm(v.sexe ?? '');
    const sexe = !sx ? null : ['h', 'homme', 'm', 'masculin'].includes(sx) ? 'Homme' : ['f', 'femme', 'feminin'].includes(sx) ? 'Femme' : undefined;
    if (sexe === undefined) erreurs.push(`sexe « ${v.sexe} » non reconnu`);
    const d = dateIso(v.date_naissance ?? '');
    if (d === false) erreurs.push(`date « ${v.date_naissance} » non reconnue (jj/mm/aaaa)`);
    const t = v.telephone ? phone(v.telephone) : null;
    if (t && !t.startsWith('+225 ')) erreurs.push(`téléphone « ${v.telephone} » incomplet (10 chiffres)`);
    const statut = v.statut ? STATUTS.find(s => norm(s) === norm(v.statut)) : 'Membre';
    if (!statut) erreurs.push(`statut « ${v.statut} » inconnu`);
    const fiche: LigneImport = {
      nom: v.nom ?? '', prenoms: v.prenoms || null, sexe: sexe ?? null, date_naissance: d || null, telephone: t,
      commune: v.commune || null, quartier: v.quartier || null, statut: statut ?? 'Membre', notes: v.notes || null,
    };
    const kn = cleNom(fiche.nom, fiche.prenoms), kt = tel(t);
    const doublon = (kt.length === 10 && vusTel.get(kt)) || (fiche.nom && vusNom.get(kn)) || null;
    if (!doublon) { vusNom.set(kn, `même nom que la ligne ${i + 2}`); if (kt.length === 10) vusTel.set(kt, `même téléphone que la ligne ${i + 2}`); }
    return { ligne: i + 2, fiche, erreurs, doublon };
  });
  return { colonnes, entetes, verdicts };
}
