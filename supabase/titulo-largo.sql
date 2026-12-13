-- Títulos de hasta 200 letras (antes 120): los títulos de Amazon suelen ser largos.
alter table public.deals drop constraint if exists deals_title_check;
alter table public.deals add constraint deals_title_check check (char_length(title) between 3 and 200);
