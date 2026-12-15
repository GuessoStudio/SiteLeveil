-- Limite de débit persistante du formulaire newsletter (fonction Netlify `subscribe`).
--
-- Pourquoi en base : l'offre gratuite de Netlify n'autorise que 2 règles de limite
-- de débit par projet, déjà prises par L'Éveil Analytics, et la mémoire d'une
-- fonction repart de zéro à chaque nouvelle instance.
--
-- Données : uniquement des empreintes HMAC calculées par la fonction avec une clé
-- secrète absente de la base. Ce sont des données personnelles PSEUDONYMISÉES
-- (RGPD, art. 4.5), pas anonymes : qui détient la clé peut tester une adresse.
-- Elles ne sont lisibles par aucun rôle d'API, pas même le rôle serveur. Le réseau du visiteur est tronqué (/24 ou /48) avant
-- empreinte ; l'adresse e-mail n'arrive jamais en clair. Les empreintes d'adresse
-- servent à empêcher l'envoi répété de messages de confirmation à un tiers et sont
-- supprimées au plus tard 15 minutes après la fin du jour (Europe/Paris).
-- Schéma séparé de L'Éveil Analytics : chacun peut être coupé ou retiré seul.
--
-- Coupure d'urgence des inscriptions (immédiate, sans redéploiement) :
--   update newsletter_private.settings set mode = 'off' where singleton;
-- Retour arrière complet : docs/exploitation.md, section « Newsletter ».

create schema newsletter_private;
revoke all on schema newsletter_private from public, anon, authenticated, service_role;
grant usage on schema newsletter_private to service_role;

create table newsletter_private.settings (
  singleton boolean primary key default true check (singleton),
  mode text not null default 'on' check (mode in ('on', 'off')),
  per_network integer not null default 5 check (per_network between 1 and 50),
  per_recipient integer not null default 2 check (per_recipient between 1 and 10),
  per_day integer not null default 50 check (per_day between 1 and 1000)
);
-- per_network : essais par réseau et par heure ; per_recipient : essais par adresse
-- et par jour ; per_day : essais pour tout le site et par jour (Europe/Paris).
insert into newsletter_private.settings default values;

create table newsletter_private.buckets (
  kind text not null check (kind in ('network', 'recipient')),
  bucket text not null check (bucket ~ '^[0-9a-f]{64}$'),
  expires timestamptz not null,
  attempts integer not null check (attempts > 0),
  primary key (kind, bucket, expires)
);

create table newsletter_private.daily (
  day date primary key,
  attempts integer not null check (attempts > 0)
);

alter table newsletter_private.settings enable row level security;
alter table newsletter_private.buckets enable row level security;
alter table newsletter_private.daily enable row level security;
revoke all on all tables in schema newsletter_private from public, anon, authenticated, service_role;

-- Renvoie 'ok' (essai compté), 'network', 'recipient' ou 'day' (limite atteinte,
-- rien n'est compté), 'off' (inscriptions coupées) ou 'invalid'.
-- Le verrou sur la ligne de réglages sérialise les appels : contrôle et comptage
-- sont atomiques, quel que soit le nombre d'instances de la fonction.
create function newsletter_private.check_attempt(p_network text, p_recipient text)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  configured newsletter_private.settings%rowtype;
  seen_at timestamptz := statement_timestamp();
  today date := (seen_at at time zone 'Europe/Paris')::date;
  network_expires timestamptz := date_bin('1 hour', seen_at, '2000-01-01 00:00:00+00'::timestamptz) + interval '1 hour';
  recipient_expires timestamptz := ((today + 1)::timestamp at time zone 'Europe/Paris');
begin
  if p_network is null or p_network !~ '^[0-9a-f]{64}$'
    or p_recipient is null or p_recipient !~ '^[0-9a-f]{64}$' or p_network = p_recipient then
    return 'invalid';
  end if;

  select * into configured from newsletter_private.settings where singleton for update;
  if configured.mode is distinct from 'on' then return 'off'; end if;

  if coalesce((select attempts from newsletter_private.daily where day = today), 0) >= configured.per_day then
    return 'day';
  end if;
  if coalesce((select attempts from newsletter_private.buckets
                where kind = 'network' and bucket = p_network and expires = network_expires), 0) >= configured.per_network then
    return 'network';
  end if;
  if coalesce((select attempts from newsletter_private.buckets
                where kind = 'recipient' and bucket = p_recipient and expires = recipient_expires), 0) >= configured.per_recipient then
    return 'recipient';
  end if;

  insert into newsletter_private.buckets as b values ('network', p_network, network_expires, 1)
    on conflict (kind, bucket, expires) do update set attempts = b.attempts + 1;
  insert into newsletter_private.buckets as b values ('recipient', p_recipient, recipient_expires, 1)
    on conflict (kind, bucket, expires) do update set attempts = b.attempts + 1;
  insert into newsletter_private.daily as d values (today, 1)
    on conflict (day) do update set attempts = d.attempts + 1;
  return 'ok';
end
$$;

-- Enveloppe exposée à PostgREST, réservée au rôle serveur (clé secrète Supabase).
create function public.newsletter_check_attempt(p_network text, p_recipient text)
returns text language sql volatile security invoker set search_path = ''
return newsletter_private.check_attempt(p_network, p_recipient);

revoke execute on function newsletter_private.check_attempt(text, text),
  public.newsletter_check_attempt(text, text) from public, anon, authenticated, service_role;
grant execute on function newsletter_private.check_attempt(text, text),
  public.newsletter_check_attempt(text, text) to service_role;

-- Conservation : empreintes supprimées dès leur expiration (au plus tard 15 min
-- après) ; compteurs quotidiens du site, sans aucune empreinte, gardés 30 jours.
create extension if not exists pg_cron;
select cron.schedule('newsletter-purge', '*/15 * * * *', $job$
  delete from newsletter_private.buckets where expires <= statement_timestamp();
  delete from newsletter_private.daily where day < (statement_timestamp() at time zone 'Europe/Paris')::date - 30;
$job$);
