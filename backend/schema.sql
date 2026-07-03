-- À coller une seule fois dans Supabase > SQL Editor > New query > Run.
-- Crée les tables et les remplit avec les mêmes données que web/data/products.mock.json,
-- pour que l'app affiche tout de suite du contenu réel une fois le backend branché.

create table if not exists products (
  id text primary key,
  name text not null,
  category text not null,
  emoji text not null
);

create table if not exists offers (
  id bigint generated always as identity primary key,
  product_id text not null references products(id) on delete cascade,
  country text not null,
  flag text not null,
  store text not null,
  price numeric(10,2) not null,
  currency text not null default 'EUR',
  stock text not null check (stock in ('in', 'low', 'out')),
  url text not null
);

insert into products (id, name, category, emoji) values
  ('ps5-slim-825', 'PlayStation 5 Slim (825 Go)', 'Consoles', '🎮'),
  ('switch-2', 'Nintendo Switch 2', 'Consoles', '🕹️'),
  ('clim-reversible-2500w', 'Climatiseur réversible 2500W', 'Électroménager', '❄️'),
  ('lave-linge-hublot-9kg', 'Lave-linge hublot 9kg', 'Électroménager', '🧺'),
  ('carte-graphique-rtx', 'Carte graphique RTX (dernière génération)', 'Informatique', '🖥️')
on conflict (id) do nothing;

insert into offers (product_id, country, flag, store, price, currency, stock, url) values
  ('ps5-slim-825', 'FR', '🇫🇷', 'Amazon.fr', 549.99, 'EUR', 'out', 'https://www.amazon.fr/'),
  ('ps5-slim-825', 'FR', '🇫🇷', 'Fnac', 549.99, 'EUR', 'out', 'https://www.fnac.com/'),
  ('ps5-slim-825', 'DE', '🇩🇪', 'Amazon.de', 559.00, 'EUR', 'in', 'https://www.amazon.de/'),
  ('ps5-slim-825', 'DE', '🇩🇪', 'MediaMarkt', 554.00, 'EUR', 'in', 'https://www.mediamarkt.de/'),
  ('ps5-slim-825', 'BE', '🇧🇪', 'Coolblue', 559.99, 'EUR', 'low', 'https://www.coolblue.be/'),
  ('ps5-slim-825', 'NL', '🇳🇱', 'Bol.com', 549.00, 'EUR', 'in', 'https://www.bol.com/'),
  ('ps5-slim-825', 'ES', '🇪🇸', 'Amazon.es', 559.99, 'EUR', 'out', 'https://www.amazon.es/'),
  ('ps5-slim-825', 'IT', '🇮🇹', 'Amazon.it', 559.99, 'EUR', 'out', 'https://www.amazon.it/'),

  ('switch-2', 'FR', '🇫🇷', 'Cdiscount', 469.99, 'EUR', 'out', 'https://www.cdiscount.com/'),
  ('switch-2', 'FR', '🇫🇷', 'Darty', 469.99, 'EUR', 'out', 'https://www.darty.com/'),
  ('switch-2', 'DE', '🇩🇪', 'Saturn', 469.00, 'EUR', 'out', 'https://www.saturn.de/'),
  ('switch-2', 'BE', '🇧🇪', 'Vanden Borre', 479.00, 'EUR', 'in', 'https://www.vandenborre.be/'),
  ('switch-2', 'NL', '🇳🇱', 'Coolblue', 469.00, 'EUR', 'in', 'https://www.coolblue.nl/'),
  ('switch-2', 'ES', '🇪🇸', 'PcComponentes', 475.00, 'EUR', 'low', 'https://www.pccomponentes.com/'),
  ('switch-2', 'IT', '🇮🇹', 'Unieuro', 479.90, 'EUR', 'out', 'https://www.unieuro.it/'),

  ('clim-reversible-2500w', 'FR', '🇫🇷', 'Boulanger', 399.00, 'EUR', 'out', 'https://www.boulanger.com/'),
  ('clim-reversible-2500w', 'FR', '🇫🇷', 'Darty', 419.00, 'EUR', 'out', 'https://www.darty.com/'),
  ('clim-reversible-2500w', 'DE', '🇩🇪', 'Otto', 409.00, 'EUR', 'in', 'https://www.otto.de/'),
  ('clim-reversible-2500w', 'BE', '🇧🇪', 'MediaMarkt', 415.00, 'EUR', 'in', 'https://www.mediamarkt.be/'),
  ('clim-reversible-2500w', 'NL', '🇳🇱', 'Coolblue', 405.00, 'EUR', 'low', 'https://www.coolblue.nl/'),

  ('lave-linge-hublot-9kg', 'FR', '🇫🇷', 'Boulanger', 449.00, 'EUR', 'in', 'https://www.boulanger.com/'),
  ('lave-linge-hublot-9kg', 'DE', '🇩🇪', 'MediaMarkt', 439.00, 'EUR', 'in', 'https://www.mediamarkt.de/'),
  ('lave-linge-hublot-9kg', 'ES', '🇪🇸', 'El Corte Inglés', 459.00, 'EUR', 'out', 'https://www.elcorteingles.es/'),

  ('carte-graphique-rtx', 'FR', '🇫🇷', 'LDLC', 899.00, 'EUR', 'out', 'https://www.ldlc.com/'),
  ('carte-graphique-rtx', 'DE', '🇩🇪', 'Amazon.de', 909.00, 'EUR', 'out', 'https://www.amazon.de/'),
  ('carte-graphique-rtx', 'IT', '🇮🇹', 'MediaWorld', 919.00, 'EUR', 'in', 'https://www.mediaworld.it/'),
  ('carte-graphique-rtx', 'NL', '🇳🇱', 'Bol.com', 899.99, 'EUR', 'low', 'https://www.bol.com/');
