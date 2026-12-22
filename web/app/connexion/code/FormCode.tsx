'use client';
import { useActionState } from 'react';
import { verifierCode, type EtatConnexion } from '../actions';

export function FormCode() {
  const [etat, action, enCours] = useActionState<EtatConnexion, FormData>(verifierCode, {});
  return (
    <form action={action} noValidate>
      <div className="field"><label htmlFor="code">Code</label><input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required autoFocus /></div>
      {etat.erreur && <p className="err" role="alert">{etat.erreur}</p>}
      <button className="btn primary" type="submit" disabled={enCours}>{enCours ? 'Vérification…' : 'Valider'}</button>
    </form>
  );
}
