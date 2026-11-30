-- Розклад терапевта: ім'я клієнта в слоті — посилання на його картку (UX-аудит 2026-11-30, M-4). Функція додає client_id
-- лише для свого клієнта (private.is_own_client — те саме правило, що й політика clients_select_own_for_therapist), тож
-- посилання ніколи не веде на відмову; після початку слоту «Held» ім'я лишається текстом (AC-CARD-14). Email, як і
-- раніше, не віддаємо (AC-HOLD-40).
-- Ризик: drop function — нова колонка в returns table неможлива через create or replace. Даних не зачіпає; обидві
-- функції одразу створюємо знову з тими самими правами.
drop function public.therapist_schedule(timestamptz, timestamptz);
drop function private.therapist_schedule(timestamptz, timestamptz);

create function private.therapist_schedule(p_from timestamptz, p_to timestamptz)
returns table (
  slot_id uuid,
  starts_at timestamptz,
  ends_at timestamptz,
  confirmed_at timestamptz,
  expires_at timestamptz,
  client_name text,
  client_id uuid
)
language sql
stable
security definer
set search_path = ''
as $$
  select s.id, s.starts_at, s.ends_at, h.confirmed_at, h.expires_at, c.full_name,
         case when c.id is not null and private.is_own_client(c.id) then c.id end
  from public.slots as s
  left join public.holds as h
    on h.slot_id = s.id and private.is_active_hold(h.confirmed_at, h.expires_at, now())
  left join public.clients as c on c.id = h.client_id
  where s.therapist_id = (select auth.uid())
    and (select private.has_role('therapist'))
    and s.starts_at >= p_from
    and s.starts_at < p_to
  order by s.starts_at;
$$;

revoke execute on function private.therapist_schedule(timestamptz, timestamptz) from public, anon;
grant execute on function private.therapist_schedule(timestamptz, timestamptz) to authenticated;

-- Схема private не доступна через Data API, тому застосунок викликає цю обгортку.
create function public.therapist_schedule(p_from timestamptz, p_to timestamptz)
returns table (
  slot_id uuid,
  starts_at timestamptz,
  ends_at timestamptz,
  confirmed_at timestamptz,
  expires_at timestamptz,
  client_name text,
  client_id uuid
)
language sql
stable
security invoker
set search_path = ''
as $$
  select * from private.therapist_schedule(p_from, p_to);
$$;

revoke execute on function public.therapist_schedule(timestamptz, timestamptz) from public, anon;
grant execute on function public.therapist_schedule(timestamptz, timestamptz) to authenticated;
