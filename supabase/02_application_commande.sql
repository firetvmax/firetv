-- =====================================================================
-- FireTV — Manager : définir / changer l'application d'une commande
-- À lancer UNE SEULE FOIS : Supabase → SQL Editor → coller → Run.
-- Ne modifie aucune donnée existante. Ajoute une seule fonction, réservée à l'équipe active.
-- Permet de choisir l'application d'une commande qui n'en a pas (ou dont le client a mis
-- autre chose), pour pouvoir ensuite livrer un accès du stock compatible.
-- =====================================================================
create or replace function public.staff_set_order_player(p_order uuid, p_player text)
returns void language plpgsql security definer set search_path = public as $$
declare o public.orders;
begin
  if not exists (select 1 from public.staff s where s.user_id = auth.uid() and s.active) then
    raise exception 'Accès réservé à l’équipe.';
  end if;
  if p_player not in ('Smarters Player Lite', 'iRON TV Max') then raise exception 'Application inconnue.'; end if;
  select * into o from public.orders where id = p_order for update;
  if not found then raise exception 'Commande introuvable.'; end if;
  if o.status not in ('pending', 'paid', 'preparing') then raise exception 'Cette commande n’est plus modifiable.'; end if;
  if exists (select 1 from public.accesses a where a.order_id = o.id) then raise exception 'Un accès est déjà attribué à cette commande.'; end if;
  update public.orders set player = p_player, updated_at = now() where id = o.id;
  begin   -- historique de la commande (sans bloquer si la table diffère)
    insert into public.order_events (order_id, event, note) values (o.id, 'Application définie par l’équipe', p_player);
  exception when others then null;
  end;
end $$;
revoke all on function public.staff_set_order_player(uuid, text) from public;
grant execute on function public.staff_set_order_player(uuid, text) to authenticated;
