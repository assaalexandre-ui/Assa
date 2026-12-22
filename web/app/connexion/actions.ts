'use server';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export type EtatConnexion = { erreur?: string };

/** Les fidèles se connectent avec leur matricule : il correspond à cette adresse technique. */
export async function emailFidele(matricule: string) {
  return matricule.trim().toLowerCase() + '@fideles.emcv.local';
}

export async function seConnecter(_: EtatConnexion, form: FormData): Promise<EtatConnexion> {
  const saisie = String(form.get('email') ?? '').trim();
  const email = /^EMCV-\d+$/i.test(saisie) ? await emailFidele(saisie) : saisie;
  const password = String(form.get('password') ?? '');
  if (!email || !password) return { erreur: 'Saisissez votre email (ou matricule) et votre mot de passe.' };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) return { erreur: 'Identifiant ou mot de passe incorrect.' };
  const { data: profil } = await supabase.from('profil').select('actif').eq('id', data.user.id).maybeSingle();
  if (!profil || !profil.actif) {
    await supabase.auth.signOut();
    return { erreur: "Ce compte est désactivé ou n'a pas encore d'accès. Adressez-vous à l'administration de l'église." };
  }
  const { data: eglise } = await supabase.rpc('mon_eglise');
  if (!eglise) {
    await supabase.auth.signOut();
    return { erreur: "L'application est fermée pour le moment. Adressez-vous à l'administration de l'église." };
  }
  redirect('/');
}

export async function seDeconnecter() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/connexion');
}

/** Deuxième étape de la connexion : code à 6 chiffres de l'application d'authentification. */
export async function verifierCode(_: EtatConnexion, form: FormData): Promise<EtatConnexion> {
  const code = String(form.get('code') ?? '').replace(/\s/g, '');
  if (!/^\d{6}$/.test(code)) return { erreur: 'Saisissez les 6 chiffres du code.' };
  const supabase = await createClient();
  const { data: f } = await supabase.auth.mfa.listFactors();
  const facteur = f?.totp.find(x => x.status === 'verified');
  if (!facteur) redirect('/');
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: facteur.id, code });
  if (error) return { erreur: 'Code incorrect ou expiré : réessayez avec le code affiché maintenant.' };
  redirect('/');
}
