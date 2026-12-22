import { expect, it } from 'vitest';
import { conflits } from './conflits';

const a = (id: string, date: string, heure: string | null, lieu: string | null, date_fin: string | null = null) => ({ id, titre: id, date, date_fin, heure, lieu, assemblee_id: 'E' });

it("repère deux activités au même lieu, même jour et même heure, pas les autres", () => {
  const r = conflits([a('veillee', '2026-12-31', '21h', 'Temple'), a('repetition', '2026-12-31', '21:00', 'temple'), a('culte', '2026-12-31', '9h', 'Temple'), a('retraite', '2026-12-30', null, 'Temple', '2027-01-02'), a('ailleurs', '2026-12-31', '21h', 'Salle B')]);
  expect(r.map(([x, y]) => x.id + '/' + y.id)).toEqual(['veillee/repetition', 'veillee/retraite', 'repetition/retraite', 'culte/retraite']);
});
