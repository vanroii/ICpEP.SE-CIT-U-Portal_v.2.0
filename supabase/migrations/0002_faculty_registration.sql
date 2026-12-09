-- Support faculty self-registration via auth user metadata
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  acct_type text := coalesce(new.raw_user_meta_data->>'account_type','student');
  claim text := coalesce(new.raw_user_meta_data->>'membership_claim','non_member');
  sn text := nullif(new.raw_user_meta_data->>'student_number','');
  pos text := nullif(new.raw_user_meta_data->>'officer_position','');
  initial_role user_role := case when acct_type = 'faculty' then 'faculty'::user_role else 'non_member'::user_role end;
  match boolean := false;
begin
  insert into public.profiles(id, first_name, last_name, email, student_number, program, year_level, contact, role, officer_position)
  values (new.id,
          coalesce(new.raw_user_meta_data->>'first_name',''),
          coalesce(new.raw_user_meta_data->>'last_name',''),
          new.email, sn,
          coalesce(new.raw_user_meta_data->>'program','BS Computer Engineering'),
          new.raw_user_meta_data->>'year_level',
          new.raw_user_meta_data->>'contact',
          initial_role,
          pos)
  on conflict (id) do nothing;

  if acct_type <> 'faculty' and claim = 'member' then
    select exists(select 1 from public.masterlist_records where kind='member' and student_number = sn) into match;
    insert into public.membership_applications(user_id, student_number, program, year_level, in_masterlist)
    values (new.id, sn, new.raw_user_meta_data->>'program', new.raw_user_meta_data->>'year_level', match);
  end if;
  return new;
end $$;
