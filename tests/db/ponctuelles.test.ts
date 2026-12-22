import { describe, it, expect } from 'vitest';
import { tx, monde, n } from './helpers';

describe('améliorations ponctuelles', () => {
  it("un témoignage public n'est lu hors de l'équipe qu'après validation par l'équipe de prière", () => tx(async db => {
    const m = await monde(db);
    const id = (await db.as(m.u.membre, `insert into priere (date, demandeur, visibilite, sujet, statut, temoignage, temoignage_valide)
      values ('2026-12-20', 'Fidèle', 'Publique', 'Emploi', 'Exaucée', 'J''ai trouvé un emploi', true) returning id`)).rows[0].id;
    expect((await db.q('select temoignage_valide from priere where id = $1', [id])).rows[0].temoignage_valide).toBe(false);
    expect(n(await db.as(m.u.berger1, 'select count(*) from priere where id = $1', [id]))).toBe(0);
    await expect(db.as(m.u.membre, 'update priere set temoignage_valide = true where id = $1', [id])).rejects.toThrow(/équipe de prière/);
    await db.as(m.u.intercession, 'update priere set temoignage_valide = true where id = $1', [id]);
    expect(n(await db.as(m.u.berger1, 'select count(*) from priere where id = $1', [id]))).toBe(1);
    await db.as(m.u.membre, `update priere set temoignage = 'Texte changé' where id = $1`, [id]);
    expect(n(await db.as(m.u.berger1, 'select count(*) from priere where id = $1', [id]))).toBe(0);
  }));
});
