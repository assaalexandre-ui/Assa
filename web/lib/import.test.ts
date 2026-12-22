import { describe, expect, it } from 'vitest';
import { analyser, decouper } from './import';

describe('import des fidèles', () => {
  it('découpe un CSV à point-virgule avec guillemets', () => {
    expect(decouper('Nom;Notes\r\nKouassi;"a; b"\n')).toEqual([['Nom', 'Notes'], ['Kouassi', 'a; b']]);
  });
  it('reconnaît les colonnes, normalise et signale erreurs et doublons', () => {
    const texte = 'Nom et prénoms\tSexe\tTéléphone\tNé le\nKouassi Jean Marc\tH\t0707070707\t3/2/1990\nYao Awa\tX\t0102\t\nKouassi Jean Marc\tH\t\t\nBamba Ali\t\t05 05 05 05 05\t';
    const { verdicts } = analyser(texte, [{ nom: 'Bamba', prenoms: 'Ali', telephone: null }]);
    expect(verdicts[0]).toMatchObject({ erreurs: [], doublon: null, fiche: { nom: 'Kouassi', prenoms: 'Jean Marc', sexe: 'Homme', telephone: '+225 07 07 07 07 07', date_naissance: '1990-02-03', statut: 'Membre' } });
    expect(verdicts[1].erreurs).toHaveLength(2);
    expect(verdicts[2].doublon).toBe('même nom que la ligne 2');
    expect(verdicts[3].doublon).toBe('déjà dans le fichier des fidèles');
  });
});
