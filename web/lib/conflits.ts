type Act = { id: string; titre: string; date: string; date_fin: string | null; heure: string | null; lieu: string | null; assemblee_id: string | null };

const lieu = (x: Act) => (x.lieu ?? '').trim().toLowerCase();
const memeLieu = (a: Act, b: Act) => (!!a.assemblee_id && a.assemblee_id === b.assemblee_id && (!lieu(a) || !lieu(b) || lieu(a) === lieu(b))) || (!!lieu(a) && lieu(a) === lieu(b));
const heure = (h: string | null) => { const m = (h ?? '').match(/(\d{1,2})\D*(\d{2})?/); return m ? `${Number(m[1])}:${m[2] ?? '00'}` : (h ?? '').trim(); };

/** Paires d'activités au même endroit dont les dates se chevauchent et dont l'heure est la même (ou non précisée). */
export function conflits(acts: Act[]): [Act, Act][] {
  const res: [Act, Act][] = [];
  for (let i = 0; i < acts.length; i++) for (let j = i + 1; j < acts.length; j++) {
    const a = acts[i], b = acts[j];
    const chevauche = a.date <= (b.date_fin || b.date) && b.date <= (a.date_fin || a.date);
    const memeHeure = !a.heure || !b.heure || heure(a.heure) === heure(b.heure);
    if (chevauche && memeHeure && memeLieu(a, b)) res.push([a, b]);
  }
  return res;
}
