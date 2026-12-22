import { describe, it, expect } from 'vitest';
import { tx, monde, n } from './helpers';

const C = 'Culte du dimanche – 1er service';

describe('matricule et présences au culte', () => {
  it('chaque fidèle reçoit un matricule unique qui ne change pas', () => tx(async db => {
    const m = await monde(db);
    const r = await db.q('select matricule from fidele where id = any($1)', [m.f1]);
    expect(r.rows.every(x => /^EMCV-\d{5}$/.test(x.matricule))).toBe(true);
    expect(new Set(r.rows.map(x => x.matricule)).size).toBe(3);
    await db.q(`update fidele set matricule = 'X', nom = 'A1bis' where id = $1`, [m.f1[0]]);
    expect((await db.q('select matricule from fidele where id = $1', [m.f1[0]])).rows[0].matricule).toMatch(/^EMCV-/);
  }));

  it("l'accueil pointe par matricule, le doublon est refusé, le berger voit ses brebis", () => tx(async db => {
    const m = await monde(db);
    const mat = (await db.q('select matricule from fidele where id = $1', [m.f1[0]])).rows[0].matricule as string;
    const nom = await db.as(m.u.adnh, `select pointer_presence($1, '2026-12-27', $2) as nom`, [mat.toLowerCase(), C]);
    expect(nom.rows[0].nom).toBe('A1');
    await expect(db.as(m.u.adnh, `select pointer_presence($1, '2026-12-27', $2)`, [mat, C])).rejects.toThrow(/déjà pointé/);
    await expect(db.as(m.u.adnh, `select pointer_presence('EMCV-99999', '2026-12-27', $1)`, [C])).rejects.toThrow(/inconnu/);
    await expect(db.as(m.u.membre, `select pointer_presence($1, '2026-12-28', $2)`, [mat, C])).rejects.toThrow(/droit/);
    expect(n(await db.as(m.u.adnh, `select count(*) from presents_culte('2026-12-27', $1)`, [C]))).toBe(1);
    expect(n(await db.as(m.u.berger1, 'select count(*) from presence_culte'))).toBe(1);
    expect(n(await db.as(m.u.berger2, 'select count(*) from presence_culte'))).toBe(0);
    await expect(db.as(m.u.adnh, `insert into presence_culte (date, culte, fidele_id) values ('2026-12-28', $1, $2)`, [C, m.f1[1]])).rejects.toThrow(/row-level security/);
  }));
});
