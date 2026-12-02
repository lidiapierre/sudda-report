-- Starter categories. Rename freely; they are not editorial policy.
insert into categories (slug, name, description, sort_order) values
  ('breaking', 'Breaking News', 'Developing stories. Facts may change by the time you finish reading this.', 0),
  ('surf', 'Surf Scene', 'Line-ups, longboards and the endless search for an uncrowded break.', 1),
  ('wellness', 'Wellness', 'Yoga retreats, sound baths and spiritual awakenings at resort prices.', 2),
  ('expat-life', 'Expat Life', 'Visas, nomads, rent and the people who came for two weeks in 2019.', 3),
  ('influencers', 'Influencers', 'Content, collabs and the golden hour economy.', 4),
  ('tourism', 'Tourism', 'Visitors, their habits, and the island putting up with them.', 5)
on conflict (slug) do nothing;

-- After Lidia signs in once, make her an editor:
-- insert into editors (user_id, email)
--   select id, email from auth.users where email = '<her email>';
