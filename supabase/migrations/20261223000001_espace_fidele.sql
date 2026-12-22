-- Espace fidèle (23 déc. 2026) : compte du fidèle par lien d'invitation, carte de membre
-- sur le téléphone avec un QR renouvelé toutes les 30 secondes, vérifié au pointage.

alter table profil add column fidele_id uuid unique references fidele(id) on delete set null;

-- Le fidèle ne peut pas se rattacher lui-même à une autre fiche.
create or replace function profil_garde_champs() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or peut('admin', 'w') then
    return new;
  end if;
  if new.role_code is distinct from old.role_code
     or new.berger_id is distinct from old.berger_id
     or new.fidele_id is distinct from old.fidele_id
     or new.actif is distinct from old.actif
     or new.eglise_id is distinct from old.eglise_id
     or new.email is distinct from old.email then
    raise exception 'Seul un administrateur peut modifier ce champ.' using errcode = 'P0001';
  end if;
  return new;
end $$;

-- Invitations : lues et utilisées seulement par les fonctions ci-dessous et le serveur (clé secrète).
create table invitation_fidele (
  jeton text primary key default encode(extensions.gen_random_bytes(18), 'hex'),
  eglise_id uuid not null references eglise(id),
  fidele_id uuid not null references fidele(id) on delete cascade,
  cree_par uuid default auth.uid(),
  cree_le timestamptz not null default now(),
  expire_le timestamptz not null default now() + interval '7 days',
  utilise_le timestamptz
);
alter table invitation_fidele enable row level security;

-- Clé de signature des QR, une par église ; jamais lisible par un compte.
create table cle_qr (
  eglise_id uuid primary key references eglise(id),
  cle text not null default encode(extensions.gen_random_bytes(32), 'hex')
);
alter table cle_qr enable row level security;
revoke all on invitation_fidele, cle_qr from anon, authenticated;

create function inviter_fidele(p_fidele uuid) returns text
language plpgsql security definer set search_path = public as $$
declare v_jeton text;
begin
  if not peut('fideles', 'w') then raise exception 'Vous n''avez pas le droit d''inviter un fidèle.'; end if;
  if not exists (select 1 from fidele where id = p_fidele and eglise_id = mon_eglise()) then
    raise exception 'Fidèle introuvable.';
  end if;
  if exists (select 1 from profil where fidele_id = p_fidele) then
    raise exception 'Ce fidèle a déjà un compte.';
  end if;
  update invitation_fidele set expire_le = now() where fidele_id = p_fidele and utilise_le is null and expire_le > now();
  insert into invitation_fidele (eglise_id, fidele_id) values (mon_eglise(), p_fidele) returning jeton into v_jeton;
  return v_jeton;
end $$;

-- Signature d'un matricule pour une tranche de 30 secondes.
create function signature_qr(p_eglise uuid, p_matricule text, p_tranche bigint) returns text
language sql stable security definer set search_path = public as $$
  select substr(encode(extensions.hmac(p_matricule || '.' || p_tranche, c.cle, 'sha256'), 'hex'), 1, 16)
  from cle_qr c where c.eglise_id = p_eglise
$$;
revoke execute on function signature_qr(uuid, text, bigint) from anon, authenticated, public;

-- Carte du fidèle connecté : son nom, son matricule et le QR du moment.
create function ma_carte() returns table (nom text, matricule text, qr text)
language plpgsql security definer set search_path = public as $$
declare v_eglise uuid; v_tranche bigint := floor(extract(epoch from now()) / 30);
begin
  select f.eglise_id into v_eglise from profil p join fidele f on f.id = p.fidele_id where p.id = auth.uid() and p.actif;
  if v_eglise is null then return; end if;
  insert into cle_qr (eglise_id) values (v_eglise) on conflict do nothing;
  return query
    select trim(f.nom || ' ' || coalesce(f.prenoms, '')), f.matricule,
           f.matricule || '.' || v_tranche || '.' || signature_qr(v_eglise, f.matricule, v_tranche)
    from profil p join fidele f on f.id = p.fidele_id where p.id = auth.uid();
end $$;

-- Pointage : un matricule tapé, ou un QR de carte signé de moins d'une minute.
create or replace function pointer_presence(p_matricule text, p_date date, p_culte text) returns text
language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_nom text; v_mat text := upper(trim(p_matricule)); v_parts text[]; v_tranche bigint;
begin
  if not peut('culte', 'w') then raise exception 'Vous n''avez pas le droit de pointer les présences.'; end if;
  v_parts := regexp_match(trim(p_matricule), '^(EMCV-\d+)\.(\d+)\.([0-9a-f]{16})$', 'i');
  if v_parts is not null then
    v_mat := upper(v_parts[1]);
    v_tranche := floor(extract(epoch from now()) / 30);
    if v_parts[2]::bigint not between v_tranche - 2 and v_tranche
       or lower(v_parts[3]) is distinct from signature_qr(mon_eglise(), v_mat, v_parts[2]::bigint) then
      raise exception 'QR expiré ou non valable : demandez au fidèle de rouvrir sa carte.';
    end if;
  end if;
  select id, trim(nom || ' ' || coalesce(prenoms, '')) into v_id, v_nom
  from fidele where eglise_id = mon_eglise() and matricule = v_mat;
  if v_id is null then raise exception 'Matricule inconnu : %.', v_mat; end if;
  insert into presence_culte (eglise_id, date, culte, fidele_id) values (mon_eglise(), p_date, p_culte, v_id);
  return v_nom;
exception when unique_violation then
  raise exception '% est déjà pointé(e) pour ce culte.', v_nom;
end $$;

revoke execute on function inviter_fidele(uuid), ma_carte() from anon, public;
grant execute on function inviter_fidele(uuid), ma_carte() to authenticated;
