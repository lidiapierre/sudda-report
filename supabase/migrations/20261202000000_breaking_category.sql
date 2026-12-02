insert into categories (slug, name, description, sort_order) values
  ('breaking', 'Breaking News', 'Developing stories. Facts may change by the time you finish reading this.', 0)
on conflict (slug) do nothing;
