-- GerviOfertas: «Envío gratis si tienes Prime» se dejó de usar. Pasa esas promociones a «Elegible para envío gratis».
-- Corre este archivo una vez en Supabase > SQL Editor. Se puede volver a correr.
update public.deals set shipping = 'gratis' where shipping = 'prime';
