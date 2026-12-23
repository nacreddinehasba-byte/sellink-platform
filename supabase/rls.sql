-- Sellink — Row Level Security (Supabase / PostgreSQL)
-- À exécuter dans Supabase SQL Editor APRÈS création des tables (prisma db push).
-- Principe : chacun ne voit/modifie que ses données ; profils et missions
-- ouvertes sont publics en lecture. auth.uid() = supabaseId de l'utilisateur.
alter table users enable row level security;
alter table companies enable row level security;
alter table sales_reps enable row level security;
alter table opportunities enable row level security;
alter table applications enable row level security;
alter table conversations enable row level security;
alter table messages enable row level security;
alter table saved_profiles enable row level security;
alter table saved_opportunities enable row level security;
alter table notifications enable row level security;
alter table reviews enable row level security;
alter table sales enable row level security;

-- Identifiant interne de l'utilisateur connecté
create or replace function public.current_user_id() returns text
language sql stable as $$
  select id from users where "supabaseId" = auth.uid()::text
$$;

-- Profils publics en lecture, modification par le propriétaire seulement
create policy "profiles public read" on companies for select using (true);
create policy "profiles public read" on sales_reps for select using (true);
create policy "own company write" on companies for all
  using ("userId" = public.current_user_id()) with check ("userId" = public.current_user_id());
create policy "own rep write" on sales_reps for all
  using ("userId" = public.current_user_id()) with check ("userId" = public.current_user_id());
create policy "own user read" on users for select using (id = public.current_user_id());
create policy "own user write" on users for update
  using (id = public.current_user_id()) with check (id = public.current_user_id());

-- Missions ouvertes publiques ; écriture par l'entreprise propriétaire
create policy "open opportunities read" on opportunities for select
  using (status = 'OPEN' or "companyId" in (select id from companies where "userId" = public.current_user_id()));
create policy "own opportunities write" on opportunities for all
  using ("companyId" in (select id from companies where "userId" = public.current_user_id()))
  with check ("companyId" in (select id from companies where "userId" = public.current_user_id()));

-- Candidatures : le commercial et l'entreprise de la mission seulement
create policy "application parties" on applications for all
  using ("repId" in (select id from sales_reps where "userId" = public.current_user_id())
      or "opportunityId" in (select o.id from opportunities o join companies c on c.id = o."companyId"
                             where c."userId" = public.current_user_id()))
  with check ("repId" in (select id from sales_reps where "userId" = public.current_user_id())
      or "opportunityId" in (select o.id from opportunities o join companies c on c.id = o."companyId"
                             where c."userId" = public.current_user_id()));

-- Messages : participants de la conversation seulement
create policy "conversation parties" on conversations for all
  using ("companyId" in (select id from companies where "userId" = public.current_user_id())
      or "repId" in (select id from sales_reps where "userId" = public.current_user_id()))
  with check ("companyId" in (select id from companies where "userId" = public.current_user_id())
      or "repId" in (select id from sales_reps where "userId" = public.current_user_id()));
create policy "message parties" on messages for all
  using ("conversationId" in (select id from conversations
      where "companyId" in (select id from companies where "userId" = public.current_user_id())
         or "repId" in (select id from sales_reps where "userId" = public.current_user_id())))
  with check ("senderId" = public.current_user_id());

-- Favoris et notifications : propriétaire seulement
create policy "own saved profiles" on saved_profiles for all
  using ("saverId" = public.current_user_id()) with check ("saverId" = public.current_user_id());
create policy "own saved opportunities" on saved_opportunities for all
  using ("userId" = public.current_user_id()) with check ("userId" = public.current_user_id());
create policy "own notifications" on notifications for all
  using ("userId" = public.current_user_id()) with check ("userId" = public.current_user_id());

-- Avis publics en lecture, écriture par l'auteur
create policy "reviews public read" on reviews for select using (true);
create policy "own reviews write" on reviews for all
  using ("authorId" = public.current_user_id()) with check ("authorId" = public.current_user_id());

-- Ventes/commissions : le commercial et l'entreprise de la mission seulement.
-- Une commission ne passe à PAID qu'après confirmation de réception (côté app).
create policy "sale parties" on sales for all
  using ("repId" in (select id from sales_reps where "userId" = public.current_user_id())
      or "opportunityId" in (select o.id from opportunities o join companies c on c.id = o."companyId"
                             where c."userId" = public.current_user_id()))
  with check ("repId" in (select id from sales_reps where "userId" = public.current_user_id())
      or "opportunityId" in (select o.id from opportunities o join companies c on c.id = o."companyId"
                             where c."userId" = public.current_user_id()));
