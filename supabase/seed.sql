insert into public.services (slug, name, description, duration_min, price_cents, sort_order) values
  ('classic-cut', 'Classic Cut', 'Scissor and clipper cut, wash and style.', 45, 4000, 1),
  ('skin-fade', 'Skin Fade', 'Seamless fade down to the skin, finished with a razor line-up.', 60, 5000, 2),
  ('beard-trim', 'Beard Trim & Shape', 'Shape, line-up and hot towel finish.', 30, 2500, 3),
  ('cut-and-beard', 'Cut & Beard', 'Any haircut plus a full beard trim.', 75, 6500, 4),
  ('hot-towel-shave', 'Hot Towel Shave', 'Traditional straight-razor shave with hot towels.', 45, 4500, 5),
  ('kids-cut', 'Kids Cut', 'For ages 12 and under.', 30, 3000, 6)
on conflict (slug) do nothing;

insert into public.barbers (slug, name, title, bio, sort_order) values
  ('marcus-hale', 'Marcus Hale', 'Founder · Fades', 'Twelve years behind the chair. Known for clean skin fades.', 1),
  ('diego-ramos', 'Diego Ramos', 'Senior barber · Scissor work', 'Classic and textured cuts, longer styles.', 2),
  ('theo-brooks', 'Theo Brooks', 'Barber · Beards & shaves', 'Straight-razor shaves and sharp beard work.', 3),
  ('ava-lin', 'Ava Lin', 'Barber · Modern cuts', 'Crops, tapers and kids'' cuts.', 4)
on conflict (slug) do nothing;

insert into public.barber_services (barber_id, service_id)
select b.id, s.id
from (values
  ('marcus-hale', 'classic-cut'),
  ('marcus-hale', 'skin-fade'),
  ('marcus-hale', 'beard-trim'),
  ('marcus-hale', 'cut-and-beard'),
  ('diego-ramos', 'classic-cut'),
  ('diego-ramos', 'beard-trim'),
  ('diego-ramos', 'cut-and-beard'),
  ('diego-ramos', 'kids-cut'),
  ('theo-brooks', 'classic-cut'),
  ('theo-brooks', 'beard-trim'),
  ('theo-brooks', 'cut-and-beard'),
  ('theo-brooks', 'hot-towel-shave'),
  ('ava-lin', 'classic-cut'),
  ('ava-lin', 'skin-fade'),
  ('ava-lin', 'kids-cut')
) as pairs (barber_slug, service_slug)
join public.barbers b on b.slug = pairs.barber_slug
join public.services s on s.slug = pairs.service_slug
on conflict do nothing;

insert into public.working_hours (barber_id, weekday, start_time, end_time)
select b.id, hours.weekday, hours.start_time, hours.end_time
from (values
  ('marcus-hale', 2, time '10:00', time '18:00'),
  ('marcus-hale', 3, time '10:00', time '18:00'),
  ('marcus-hale', 4, time '10:00', time '18:00'),
  ('marcus-hale', 5, time '10:00', time '18:00'),
  ('marcus-hale', 6, time '09:00', time '17:00'),
  ('diego-ramos', 0, time '11:00', time '17:00'),
  ('diego-ramos', 2, time '12:00', time '20:00'),
  ('diego-ramos', 3, time '12:00', time '20:00'),
  ('diego-ramos', 4, time '12:00', time '20:00'),
  ('diego-ramos', 5, time '12:00', time '20:00'),
  ('theo-brooks', 3, time '10:00', time '19:00'),
  ('theo-brooks', 4, time '10:00', time '19:00'),
  ('theo-brooks', 5, time '10:00', time '19:00'),
  ('theo-brooks', 6, time '09:00', time '18:00'),
  ('ava-lin', 0, time '11:00', time '17:00'),
  ('ava-lin', 2, time '10:00', time '18:00'),
  ('ava-lin', 4, time '10:00', time '18:00'),
  ('ava-lin', 5, time '10:00', time '18:00'),
  ('ava-lin', 6, time '10:00', time '18:00')
) as hours (barber_slug, weekday, start_time, end_time)
join public.barbers b on b.slug = hours.barber_slug
on conflict (barber_id, weekday) do nothing;
