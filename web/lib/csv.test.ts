import { expect, it } from 'vitest';
import { enCsv } from './csv';
import { decouper } from './import';

it("l'export CSV se relit à l'identique (guillemets, point-virgule, accents)", () => {
  const l = [['Kouassi; "Jean"', 5000], ['Église', null]];
  expect(decouper(enCsv(['Nom', 'Montant'], l))).toEqual([['Nom', 'Montant'], ['Kouassi; "Jean"', '5000'], ['Église', '']]);
});
