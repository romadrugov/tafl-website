-- Private delivery queue. No backfill of earlier signups.
create table tafl_waitlist.signup_alerts (
 id uuid primary key default gen_random_uuid(),
 email text not null references tafl_waitlist.entries(email) on delete cascade on update cascade,
 platform text not null check(platform in ('android','ios')),
 joined_at timestamptz not null default now(),
 claim_until timestamptz, sent_at timestamptz,
 unique(email,platform)
);
alter table tafl_waitlist.signup_alerts enable row level security;
revoke all on tafl_waitlist.signup_alerts from public,anon,authenticated,service_role;
create index signup_alerts_pending on tafl_waitlist.signup_alerts(joined_at) where sent_at is null;

create function tafl_waitlist.enqueue_signup_alert() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
 if new.unsubscribed_at is not null then return new; end if;
 if new.android and (tg_op='INSERT' or not old.android) then
  insert into tafl_waitlist.signup_alerts(email,platform) values(new.email,'android') on conflict(email,platform) do nothing;
 end if;
 if new.ios and (tg_op='INSERT' or not old.ios) then
  insert into tafl_waitlist.signup_alerts(email,platform) values(new.email,'ios') on conflict(email,platform) do nothing;
 end if;
 return new;
end $$;
revoke all on function tafl_waitlist.enqueue_signup_alert() from public,anon,authenticated,service_role;
create trigger enqueue_signup_alert after insert or update of android,ios on tafl_waitlist.entries
for each row execute function tafl_waitlist.enqueue_signup_alert();
