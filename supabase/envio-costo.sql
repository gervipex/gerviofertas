-- Costo del envío (en dólares) para las promociones "Con costo de envío".
alter table public.deals add column if not exists ship_cost numeric check (ship_cost is null or ship_cost >= 0);
