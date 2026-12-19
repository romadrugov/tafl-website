-- Waitlist isolated from game and billing schemas. The public RPC is server-only.
create schema tafl_waitlist;
revoke all on schema tafl_waitlist from public, anon, authenticated;
grant usage on schema tafl_waitlist to service_role;
create table tafl_waitlist.entries (
 email text primary key check (length(email) between 3 and 254 and email=lower(email)),
 android boolean not null default false, ios boolean not null default false, web boolean not null default false,
 locale text not null check(locale in ('en','ru','es','de','fr','sv','nb','da','pl','uk')),
 source text not null check(source in ('threads','instagram','reddit','facebook','x','discord','telegram','google','direct')),
 created_at timestamptz not null default now(), consent_at timestamptz not null default now(),
 consent_version text not null default '2026-12-12',
 confirmed_at timestamptz, unsubscribed_at timestamptz,
 check(android or ios or web)
);
create table tafl_waitlist.rate_limits(bucket text primary key, hour timestamptz not null, requests integer not null check(requests>=0));
alter table tafl_waitlist.entries enable row level security;
alter table tafl_waitlist.rate_limits enable row level security;
revoke all on all tables in schema tafl_waitlist from public,anon,authenticated;
grant select,insert,update on tafl_waitlist.entries to service_role;
grant select,insert,update,delete on tafl_waitlist.rate_limits to service_role;
create function public.tafl_waitlist_join(p_email text,p_android boolean,p_ios boolean,p_web boolean,p_locale text,p_source text,p_bucket text)
returns boolean language plpgsql security invoker set search_path=pg_catalog,tafl_waitlist as $$
declare n integer; h timestamptz:=date_trunc('hour',clock_timestamp());
begin
 if p_email is null or length(p_email)>254 or p_email<>lower(p_email) or p_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' or not(coalesce(p_android,false) or coalesce(p_ios,false) or coalesce(p_web,false)) or p_locale not in ('en','ru','es','de','fr','sv','nb','da','pl','uk') or p_source not in ('threads','instagram','reddit','facebook','x','discord','telegram','google','direct') or p_bucket !~ '^[a-f0-9]{64}$' then raise exception 'invalid signup'; end if;
 insert into tafl_waitlist.rate_limits values ('global:'||h::text,h,1) on conflict(bucket) do update set requests=tafl_waitlist.rate_limits.requests+1 where tafl_waitlist.rate_limits.requests<120 returning requests into n;
 if n is null then return false; end if;
 insert into tafl_waitlist.rate_limits values (p_bucket||':'||h::text,h,1) on conflict(bucket) do update set requests=tafl_waitlist.rate_limits.requests+1 where tafl_waitlist.rate_limits.requests<8 returning requests into n;
 if n is null then return false; end if;
 delete from tafl_waitlist.rate_limits where hour<h-interval '24 hours';
 insert into tafl_waitlist.entries(email,android,ios,web,locale,source) values(p_email,p_android,p_ios,p_web,p_locale,p_source)
 on conflict(email) do update set android=tafl_waitlist.entries.android or excluded.android,ios=tafl_waitlist.entries.ios or excluded.ios,web=tafl_waitlist.entries.web or excluded.web,consent_at=now()
 where tafl_waitlist.entries.unsubscribed_at is null;
 return true;
end $$;
revoke all on function public.tafl_waitlist_join(text,boolean,boolean,boolean,text,text,text) from public,anon,authenticated;
grant execute on function public.tafl_waitlist_join(text,boolean,boolean,boolean,text,text,text) to service_role;
