'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { messageCreationCompte, messageErreur, type Resultat } from '@/lib/erreurs';
import { phone } from '@/lib/format';
import { motDePasseProvisoire } from '@/lib/motdepasse';

export type EtatCompte = { erreur?: string; motDePasse?: string; email?: string };
const txt = (f: FormData, k: string) => { const v = String(f.get(k) ?? '').trim(); return v === '' ? null : v; };

/** Vérifie, avec la session de l'appelant, qu'il est administrateur (avant toute utilisation de la clé secrète). */
async function exigerAdmin() {
  const s = await getSession();
  return s && s.droits.admin === 'w' ? s : null;
}

export async function creerUtilisateur(_: EtatCompte, f: FormData): Promise<EtatCompte> {
  const s = await exigerAdmin();
  if (!s) return { erreur: "Vous n'avez pas le droit de faire cette action." };
  const nom = txt(f, 'nom'), email = txt(f, 'email')?.toLowerCase() ?? null, role = txt(f, 'role_code');
  const manque = [!nom && 'Nom', !email && 'Email', !role && 'Rôle'].filter(Boolean);
  if (manque.length) return { erreur: 'Champ obligatoire : ' + manque.join(', ') + '.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email!)) return { erreur: "L'adresse email n'est pas valide." };
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return { erreur: messageCreationCompte(null, false) };
  const motDePasse = motDePasseProvisoire();
  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.createUser({ email: email!, password: motDePasse, email_confirm: true });
  if (error || !data.user) {
    console.error('creerUtilisateur: refus de Supabase', { status: error?.status, code: error?.code, message: error?.message });
    return { erreur: messageCreationCompte(error, true) };
  }
  const { error: e2 } = await admin.from('profil').insert({
    id: data.user.id, eglise_id: s.profil.eglise_id, nom, email, role_code: role, fonction: txt(f, 'fonction'),
    berger_id: role === 'berger' ? txt(f, 'berger_id') : null, gc_id: role === 'resp_gc' ? txt(f, 'gc_id') : null, departement_id: role === 'resp_dep' ? txt(f, 'departement_id') : null,
  });
  if (e2) { await admin.auth.admin.deleteUser(data.user.id); return { erreur: messageErreur(e2) }; }
  revalidatePath('/admin', 'layout');
  return { motDePasse, email: email! };
}

export async function modifierUtilisateur(_: EtatCompte, f: FormData): Promise<EtatCompte> {
  const id = txt(f, 'id');
  const role = txt(f, 'role_code');
  const supabase = await createClient();
  const { data, error } = await supabase.from('profil').update({
    nom: txt(f, 'nom'), role_code: role, fonction: txt(f, 'fonction'), berger_id: role === 'berger' ? txt(f, 'berger_id') : null, gc_id: role === 'resp_gc' ? txt(f, 'gc_id') : null, departement_id: role === 'resp_dep' ? txt(f, 'departement_id') : null, actif: f.get('actif') === 'on',
  }).eq('id', id).select('id');
  if (error) return { erreur: messageErreur(error) };
  if (!data?.length) return { erreur: "Vous n'avez pas le droit de modifier ce compte." };
  revalidatePath('/', 'layout');
  redirect('/admin/utilisateurs');
}

export async function reinitialiserMotDePasse(_: EtatCompte, f: FormData): Promise<EtatCompte> {
  const s = await exigerAdmin();
  if (!s) return { erreur: "Vous n'avez pas le droit de faire cette action." };
  const id = txt(f, 'id')!;
  const supabase = await createClient();
  const { data: p } = await supabase.from('profil').select('email').eq('id', id).maybeSingle();
  if (!p) return { erreur: 'Compte introuvable.' };
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return { erreur: messageCreationCompte(null, false) };
  const motDePasse = motDePasseProvisoire();
  const { error } = await createAdminClient().auth.admin.updateUserById(id, { password: motDePasse });
  if (error) {
    console.error('reinitialiserMotDePasse: refus de Supabase', { status: error.status, code: error.code, message: error.message });
    return { erreur: messageCreationCompte(error, true).replace('Création du compte impossible', 'Réinitialisation impossible') };
  }
  return { motDePasse, email: p.email ?? undefined };
}

/** Informations de l'église (nom complet, pasteur, contacts, horaires). Seul l'administrateur peut les modifier (règle de la base). */
export async function enregistrerEglise(_: Resultat, f: FormData): Promise<Resultat> {
  const t = (k: string) => String(f.get(k) ?? '').trim() || null;
  const tel = t('telephone');
  const email = t('email');
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { erreur: "L'email n'est pas valide." };
  const supabase = await createClient();
  const { data, error } = await supabase.from('eglise').update({
    nom_complet: t('nom_complet'), pasteur: t('pasteur'), telephone: tel ? phone(tel) : null, adresse: t('adresse'),
    commune: t('commune'), email, horaires: t('horaires'), acces_reserve: f.get('acces_reserve') === 'on',
  }).eq('id', String(f.get('id'))).select('id');
  if (error) return { erreur: messageErreur(error) };
  if (!data?.length) return { erreur: "Vous n'avez pas le droit de modifier les informations de l'église." };
  revalidatePath('/', 'layout');
  return { ok: true };
}

/** Nouveau rôle : le code est tiré du nom (« Chorale et musique » → chorale_et_musique). Accès à l'Accueil seulement. */
export async function creerRole(_: Resultat, f: FormData): Promise<Resultat> {
  const libelle = txt(f, 'libelle');
  if (!libelle) return { erreur: 'Champ obligatoire : Nom du rôle.' };
  const code = libelle.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40);
  if (!code) return { erreur: 'Le nom du rôle doit contenir au moins une lettre.' };
  const supabase = await createClient();
  const { error } = await supabase.from('role').insert({ code, libelle, description: txt(f, 'description'), ordre: 200 });
  if (error) return { erreur: error.code === '23505' ? 'Un rôle porte déjà ce nom.' : messageErreur(error) };
  const { error: e2 } = await supabase.from('role_menu').insert({ role_code: code, menu: 'accueil', acces: 'r' });
  if (e2) return { erreur: messageErreur(e2) };
  revalidatePath('/', 'layout');
  redirect('/admin/roles');
}

export async function modifierRole(_: Resultat, f: FormData): Promise<Resultat> {
  const libelle = txt(f, 'libelle');
  if (!libelle) return { erreur: 'Champ obligatoire : Nom du rôle.' };
  const supabase = await createClient();
  const { data, error } = await supabase.from('role').update({ libelle, description: txt(f, 'description') }).eq('code', String(f.get('code'))).select('code');
  if (error) return { erreur: messageErreur(error) };
  if (!data?.length) return { erreur: "Vous n'avez pas le droit de modifier ce rôle." };
  revalidatePath('/', 'layout');
  redirect('/admin/roles');
}

export async function supprimerRole(code: string): Promise<Resultat> {
  const supabase = await createClient();
  const { count } = await supabase.from('profil').select('id', { count: 'exact', head: true }).eq('role_code', code);
  if (count) return { erreur: `${count} compte(s) ont encore ce rôle : changez-leur de rôle avant de le supprimer.` };
  const { error } = await supabase.from('role').delete().eq('code', code);
  if (error) return { erreur: messageErreur(error) };
  revalidatePath('/', 'layout');
  redirect('/admin/roles');
}

/** Droits de tous les rôles, en une fois : { role: { menu: 'r' | 'w' } }. La base vérifie que l'appelant est administrateur. */
export async function enregistrerDroits(droits: Record<string, Record<string, 'r' | 'w'>>): Promise<Resultat> {
  const supabase = await createClient();
  const { error } = await supabase.rpc('enregistrer_droits', { p_droits: droits });
  if (error) return { erreur: messageErreur(error) };
  revalidatePath('/', 'layout');
  return { ok: true };
}

/** Téléphone perdu : l'administration retire la double authentification d'un compte (clé secrète, après vérification du droit). */
export async function retirerDoubleAuth(id: string): Promise<Resultat> {
  const s = await getSession();
  if (!s || s.droits.admin !== 'w') return { erreur: "Vous n'avez pas le droit de faire cette action." };
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return { erreur: messageCreationCompte(null, false) };
  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.mfa.listFactors({ userId: id });
  if (error) return { erreur: 'Opération impossible, réessayez.' };
  for (const f of data?.factors ?? []) {
    const { error: e } = await admin.auth.admin.mfa.deleteFactor({ id: f.id, userId: id });
    if (e) return { erreur: 'Opération impossible, réessayez.' };
  }
  revalidatePath('/admin/utilisateurs');
  return { ok: true };
}
