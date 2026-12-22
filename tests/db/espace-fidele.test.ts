import { describe, it, expect } from 'vitest';
import { tx, monde, n } from './helpers';

const C = 'Culte du dimanche – 1er service';

describe('espace fidèle', () => {
  it("l'invitation est réservée aux rôles qui modifient les fidèles et reste illisible", () => tx(async db => {
    const m = await monde(db);
    const j = await db.as(m.u.adnh, 'select inviter_fidele($1) as j', [m.f1[0]]);
    expect(j.rows[0].j).toMatch(/^[0-9a-f]{36}$/);
    await expect(db.as(m.u.membre, 'select inviter_fidele($1)', [m.f1[0]])).rejects.toThrow(/droit/);
    await expect(db.as(m.u.adnh, 'select * from invitation_fidele')).rejects.toThrow(/permission denied/);
    await expect(db.as(m.u.adnh, 'select * from cle_qr')).rejects.toThrow(/permission denied/);
    await db.as(m.u.admin, 'update profil set fidele_id = $1 where id = $2', [m.f1[0], m.u.membre]);
    await expect(db.as(m.u.adnh, 'select inviter_fidele($1)', [m.f1[0]])).rejects.toThrow(/déjà un compte/);
  }));

  it('le fidèle lit sa carte, ne change pas de fiche, et le QR signé se pointe une fois', () => tx(async db => {
    const m = await monde(db);
    expect(n(await db.as(m.u.membre, 'select count(*) from ma_carte()'))).toBe(0);
    await db.as(m.u.admin, 'update profil set fidele_id = $1 where id = $2', [m.f1[0], m.u.membre]);
    const carte = (await db.as(m.u.membre, 'select * from ma_carte()')).rows[0];
    expect(carte.qr).toMatch(/^EMCV-\d{5}\.\d+\.[0-9a-f]{16}$/);
    await expect(db.as(m.u.membre, 'update profil set fidele_id = $1 where id = auth.uid()', [m.f1[1]])).rejects.toThrow(/administrateur/);
    const faux = carte.qr.slice(0, -1) + (carte.qr.endsWith('0') ? '1' : '0');
    await expect(db.as(m.u.adnh, `select pointer_presence($1, '2026-12-27', $2)`, [faux, C])).rejects.toThrow(/non valable/);
    const vieux = carte.qr.replace(/\.(\d+)\./, (_: string, t: string) => `.${Number(t) - 10}.`);
    await expect(db.as(m.u.adnh, `select pointer_presence($1, '2026-12-27', $2)`, [vieux, C])).rejects.toThrow(/non valable/);
    expect((await db.as(m.u.adnh, `select pointer_presence($1, '2026-12-27', $2) as nom`, [carte.qr.toUpperCase(), C])).rows[0].nom).toBe('A1');
    await expect(db.as(m.u.adnh, `select pointer_presence($1, '2026-12-27', $2)`, [carte.qr, C])).rejects.toThrow(/déjà pointé/);
  }));
});

describe('accès réservé aux administrateurs', () => {
  it("ferme tout aux autres comptes, l'administrateur garde la main et seul lui peut basculer", () => tx(async db => {
    const m = await monde(db);
    await db.as(m.u.admin, 'update profil set fidele_id = $1 where id = $2', [m.f1[0], m.u.membre]);
    await expect(db.as(m.u.pasteur, 'update eglise set acces_reserve = true returning id')).resolves.toMatchObject({ rowCount: 0 });
    await db.as(m.u.admin, 'update eglise set acces_reserve = true');
    expect(n(await db.as(m.u.berger1, 'select count(*) from fidele'))).toBe(0);
    expect((await db.as(m.u.pasteur, `select peut('fideles', 'r') as p`)).rows[0].p).toBe(false);
    expect(n(await db.as(m.u.membre, 'select count(*) from ma_carte()'))).toBe(0);
    expect(n(await db.as(m.u.admin, 'select count(*) from fidele'))).toBeGreaterThan(0);
    await db.as(m.u.admin, 'update eglise set acces_reserve = false');
    expect(n(await db.as(m.u.berger1, 'select count(*) from fidele'))).toBeGreaterThan(0);
  }));
});
