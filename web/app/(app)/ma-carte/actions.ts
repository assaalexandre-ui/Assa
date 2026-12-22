'use server';
import { createClient } from '@/lib/supabase/server';

export type Carte = { nom: string; matricule: string; qr: string };

/** Carte du fidèle connecté, avec le QR signé du moment (valable environ une minute). */
export async function maCarte(): Promise<Carte | null> {
  const supabase = await createClient();
  const { data } = await supabase.rpc('ma_carte');
  return ((data ?? []) as Carte[])[0] ?? null;
}
