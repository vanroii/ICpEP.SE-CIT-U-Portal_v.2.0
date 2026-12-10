update public.site_settings
set value =
  (value - 'instagram')
  || '{"facebook":"https://www.facebook.com/cituicpep","tiktok":"https://www.tiktok.com/@icpep.se.citu"}'::jsonb
where key = 'organization';
