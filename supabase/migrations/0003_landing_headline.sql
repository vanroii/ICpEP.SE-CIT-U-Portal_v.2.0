update public.site_settings
set value = jsonb_set(value, '{headline}', '"Official portal of the CIT-U Computer Engineering organization"')
where key = 'landing'
  and value->>'headline' = 'Official portal of the CIT-U Computer Engineering student organization';
