
-- Grants
GRANT SELECT ON public.products TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT ALL ON public.products TO service_role;

-- Add missing columns
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS gender text NOT NULL DEFAULT 'unisex',
  ADD COLUMN IF NOT EXISTS fabric text,
  ADD COLUMN IF NOT EXISTS care text,
  ADD COLUMN IF NOT EXISTS is_new boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_sale boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_bestseller boolean NOT NULL DEFAULT false;

-- Convert colors from text[] to jsonb (safe: table empty)
ALTER TABLE public.products DROP COLUMN colors;
ALTER TABLE public.products ADD COLUMN colors jsonb NOT NULL DEFAULT '[]'::jsonb;

-- Seed products (only if empty)
INSERT INTO public.products (slug, name, description, price, compare_at_price, category, gender, images, sizes, colors, stock, featured, is_new, is_sale, is_bestseller, fabric, care) VALUES
('eclipse-oversized-hoodie', 'Eclipse Oversized Hoodie',
 'A weighted, boxed-shoulder hoodie cut from heavyweight loopback cotton. Dropped shoulders, ribbed cuffs, and a soft brushed interior for a considered everyday silhouette.',
 4890, 6200, 'hoodies', 'unisex',
 ARRAY['/assets/collection-2.jpg','/assets/hero.jpg','/assets/collection-1.jpg'],
 ARRAY['S','M','L','XL'],
 '[{"name":"Onyx","hex":"#0b0b0b"},{"name":"Cream","hex":"#efe7d6"}]'::jsonb,
 25, true, true, true, true,
 '480 GSM brushed loopback cotton', 'Cold machine wash. Do not tumble dry. Iron inside out.'),

('atelier-cashmere-coat', 'Atelier Cashmere Coat',
 'A tailored longline overcoat in a wool-cashmere blend. Notched lapel, single-button closure, dropped shoulder, and a fluid A-line drape.',
 24900, NULL, 'oversized', 'women',
 ARRAY['/assets/hero.jpg','/assets/collection-1.jpg','/assets/collection-3.jpg'],
 ARRAY['XS','S','M','L'],
 '[{"name":"Cream","hex":"#efe7d6"},{"name":"Camel","hex":"#a68b5b"}]'::jsonb,
 12, true, true, false, false,
 '90% wool, 10% cashmere', 'Dry clean only.'),

('monolith-cargo-trouser', 'Monolith Cargo Trouser',
 'Utility silhouette reworked. Bellow pockets, articulated knee, and a tapered leg finished with a raw hem.',
 5490, NULL, 'cargo', 'unisex',
 ARRAY['/assets/collection-3.jpg','/assets/collection-1.jpg','/assets/hero.jpg'],
 ARRAY['28','30','32','34','36'],
 '[{"name":"Sand","hex":"#c9b48a"},{"name":"Onyx","hex":"#0b0b0b"}]'::jsonb,
 30, false, false, false, true,
 'Heavyweight ripstop cotton', 'Machine wash cold. Line dry.'),

('aurum-ribbed-tee', 'Aurum Ribbed Tee',
 'A second-skin ribbed tank with a scooped neckline and elongated hem. Made to layer.',
 2290, NULL, 'tshirts', 'women',
 ARRAY['/assets/collection-1.jpg','/assets/collection-3.jpg','/assets/hero.jpg'],
 ARRAY['XS','S','M','L'],
 '[{"name":"Cream","hex":"#efe7d6"},{"name":"Bone","hex":"#dfd6c1"}]'::jsonb,
 40, false, true, false, false,
 'Rib-knit modal cotton', 'Cold wash inside out. Reshape and lay flat.'),

('noir-crewneck', 'Noir Heavyweight Crewneck',
 'The house crewneck. Boxy body, dropped shoulder, garment-dyed for a lived-in hand.',
 4290, NULL, 'hoodies', 'men',
 ARRAY['/assets/collection-2.jpg','/assets/hero.jpg','/assets/collection-3.jpg'],
 ARRAY['S','M','L','XL','XXL'],
 '[{"name":"Onyx","hex":"#0b0b0b"}]'::jsonb,
 35, true, false, false, true,
 '440 GSM garment-dyed fleece', 'Cold machine wash.'),

('gilded-chain-necklace', 'Gilded Chain Necklace',
 'A weighted curb chain finished in 18k gold plating. Signature RAEVN clasp.',
 3490, NULL, 'accessories', 'unisex',
 ARRAY['/assets/collection-2.jpg','/assets/hero.jpg','/assets/collection-1.jpg'],
 ARRAY['One size'],
 '[{"name":"Gold","hex":"#c9a25a"}]'::jsonb,
 20, false, true, false, false,
 '18k gold-plated brass', 'Store away from moisture. Wipe with a soft cloth.'),

('silhouette-wide-leg', 'Silhouette Wide-Leg Trouser',
 'High-rise tailored trouser with a fluid wide leg and a clean, unbroken hem.',
 6890, NULL, 'oversized', 'women',
 ARRAY['/assets/hero.jpg','/assets/collection-1.jpg','/assets/collection-3.jpg'],
 ARRAY['XS','S','M','L'],
 '[{"name":"Onyx","hex":"#0b0b0b"}]'::jsonb,
 18, false, false, false, false,
 'Wool suiting', 'Dry clean recommended.'),

('prism-boxy-tee', 'Prism Boxy Tee',
 'A boxy, mid-weight tee with a slightly dropped shoulder and clean neckline.',
 1990, 2690, 'tshirts', 'unisex',
 ARRAY['/assets/collection-1.jpg','/assets/collection-2.jpg','/assets/collection-3.jpg'],
 ARRAY['S','M','L','XL'],
 '[{"name":"Cream","hex":"#efe7d6"},{"name":"Onyx","hex":"#0b0b0b"},{"name":"Sand","hex":"#c9b48a"}]'::jsonb,
 50, false, false, true, false,
 '220 GSM combed cotton', 'Machine wash cold.')
ON CONFLICT (slug) DO NOTHING;
