'use client';
import { useActionState } from 'react';
import { accepterInvitation, type EtatInvitation } from '../actions';

export function FormInvitation({ jeton }: { jeton: string }) {
  const [etat, action, enCours] = useActionState<EtatInvitation, FormData>(accepterInvitation.bind(null, jeton), {});
  return (
    <form action={action} noValidate>
      <div className="field"><label htmlFor="mdp">Mot de passe (8 caractères au moins)</label><input id="mdp" name="mdp" type="password" autoComplete="new-password" required minLength={8} /></div>
      <div className="field"><label htmlFor="confirmation">Confirmation</label><input id="confirmation" name="confirmation" type="password" autoComplete="new-password" required /></div>
      {etat.erreur && <p className="err" role="alert">{etat.erreur}</p>}
      <button className="btn primary" type="submit" disabled={enCours}>{enCours ? 'Création…' : 'Créer mon compte'}</button>
    </form>
  );
}
