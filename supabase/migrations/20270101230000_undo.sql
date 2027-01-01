-- What is logged with one tap can be taken back.

grant delete on public.quiet_days to authenticated;

create policy "People delete their own quiet days"
  on public.quiet_days for delete to authenticated
  using ((select auth.uid()) = owner_id);

-- Moves a repeat back to the date that was skipped. When it moved again since
-- then, nothing happens, so a payment that was confirmed never comes back.
create function public.unskip_repeat(in_repeat uuid, due_on date)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  update public.repeats
  set next_on = due_on
  where id = in_repeat
    and due_on in (select public.repeat_dates(starts_on, every, due_on))
    and next_on = (
      select min(dates.day)
      from public.repeat_dates(starts_on, every, due_on + 367) as dates (day)
      where dates.day > due_on
    );
  if not found then
    raise exception 'It is not the last date that was skipped.' using errcode = 'PT409';
  end if;
end;
$$;

revoke all on function public.unskip_repeat
  from public, anon, authenticated, service_role;
grant execute on function public.unskip_repeat to authenticated;
