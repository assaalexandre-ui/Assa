import { describe, it, expect } from 'vitest';
import { tx, fixtures } from './helpers';

describe('double authentification', () => {
  it("une fois activée, la base n'accorde aucun droit sans le code (aal2)", () => tx(async db => {
    const u = await fixtures(db);
    expect((await db.as(u.pasteur, `select peut('fideles', 'r') as ok`)).rows[0].ok).toBe(true);
    await db.q(`insert into auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at, secret)
      values (gen_random_uuid(), $1, 'téléphone', 'totp', 'verified', now(), now(), 'x')`, [u.pasteur]);
    expect((await db.as(u.pasteur, `select peut('fideles', 'r') as ok`)).rows[0].ok).toBe(false);
    await db.q('set local role authenticated');
    await db.q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: u.pasteur, role: 'authenticated', aal: 'aal2' })]);
    expect((await db.q(`select peut('fideles', 'r') as ok`)).rows[0].ok).toBe(true);
    await db.q('reset role');
    expect((await db.as(u.admin, 'select * from comptes_double_auth()')).rows.map(r => r.comptes_double_auth)).toEqual([u.pasteur]);
    expect((await db.as(u.membre, 'select * from comptes_double_auth()')).rows).toEqual([]);
  }));
});
