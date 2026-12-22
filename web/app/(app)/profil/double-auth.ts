'use server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

/** Démarre l'activation : renvoie le QR code à scanner (les tentatives inachevées sont effacées). */
export async function demarrerDoubleAuth(): Promise<{ id?: string; qr?: string; secret?: string; erreur?: string }> {
  const supabase = await createClient();
  const { data: f } = await supabase.auth.mfa.listFactors();
  for (const x of f?.all ?? []) if (x.status !== 'verified') await supabase.auth.mfa.unenroll({ factorId: x.id });
  const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Téléphone' });
  if (error || !data) return { erreur: "Activation impossible pour le moment, réessayez." };
  return { id: data.id, qr: data.totp.qr_code, secret: data.totp.secret };
}

export async function confirmerDoubleAuth(factorId: string, code: string): Promise<{ ok?: true; erreur?: string }> {
  if (!/^\d{6}$/.test(code.trim())) return { erreur: 'Saisissez les 6 chiffres du code.' };
  const supabase = await createClient();
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code: code.trim() });
  if (error) return { erreur: 'Code incorrect ou expiré : réessayez avec le code affiché maintenant.' };
  revalidatePath('/profil');
  return { ok: true };
}

export async function desactiverDoubleAuth(factorId: string): Promise<{ ok?: true; erreur?: string }> {
  const supabase = await createClient();
  const { error } = await supabase.auth.mfa.unenroll({ factorId });
  if (error) return { erreur: 'Désactivation impossible, réessayez.' };
  revalidatePath('/profil');
  return { ok: true };
}
