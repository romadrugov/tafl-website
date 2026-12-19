-- Expand only language allowlists; preserve rows, platform consent and grants.
alter table tafl_waitlist.entries drop constraint entries_locale_check, add constraint entries_locale_check check(locale in ('en','ru','es','de','fr','sv','nb','da','pl','uk'));
create or replace function public.tafl_waitlist_join(p_email text,p_android boolean,p_ios boolean,p_web boolean,p_locale text,p_source text,p_bucket text)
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
