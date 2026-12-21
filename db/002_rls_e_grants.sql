-- Pacote 2A — segurança no servidor (GRANT + RLS)
-- Visitante (anonymous): só lê loja ativa e produto ativo da vitrine.
-- Lojista (authenticated): só lê/escreve o que é dele.
-- Testar com token anônimo e com dois lojistas diferentes antes de abrir.

alter table public.lojas enable row level security;
alter table public.produtos enable row level security;

grant usage on schema public to anonymous, authenticated;
grant select on public.lojas, public.produtos to anonymous;
grant select, insert, update, delete on public.lojas, public.produtos
  to authenticated;

-- Vitrine pública
create policy lojas_vitrine_publica on public.lojas
  for select to anonymous, authenticated
  using (ativa);

create policy produtos_vitrine_publica on public.produtos
  for select to anonymous, authenticated
  using (
    ativo and deleted_at is null
    and exists (select 1 from public.lojas l
                where l.id = loja_id and l.ativa)
  );

-- Dono da loja: acesso total às próprias lojas
create policy lojas_do_dono on public.lojas
  for all to authenticated
  using ((select auth.user_id()) = dono_id)
  with check ((select auth.user_id()) = dono_id);

-- Dono da loja: acesso total aos produtos das próprias lojas
create policy produtos_do_dono on public.produtos
  for all to authenticated
  using (exists (select 1 from public.lojas l
                 where l.id = loja_id
                   and l.dono_id = (select auth.user_id())))
  with check (exists (select 1 from public.lojas l
                      where l.id = loja_id
                        and l.dono_id = (select auth.user_id())));
