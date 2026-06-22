-- Aurelia Interiors Studio — initial PostgreSQL schema
create extension if not exists "pgcrypto";

create type public.lead_status as enum ('new', 'in_progress', 'answered', 'closed');

create table public.admin_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.site_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique,
  description text not null,
  price text,
  icon text,
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.pricing_packages (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique,
  description text not null,
  price text,
  features jsonb not null default '[]'::jsonb,
  featured boolean not null default false,
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique,
  description text not null,
  price text,
  category text,
  location text,
  completion_year integer,
  featured_image_url text,
  featured boolean not null default false,
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.media_assets (
  id uuid primary key default gen_random_uuid(),
  path text unique not null,
  url text not null,
  alt_text text not null default '',
  mime_type text,
  size_bytes bigint,
  uploaded_by uuid references public.admin_profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.project_media (
  project_id uuid not null references public.projects(id) on delete cascade,
  media_id uuid not null references public.media_assets(id) on delete cascade,
  sort_order integer not null default 0,
  primary key (project_id, media_id)
);

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text,
  description text not null,
  price text,
  author text,
  project_label text,
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.faq_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text,
  description text not null,
  price text,
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  last_name text not null,
  email text not null,
  phone text not null,
  topic text not null,
  budget text,
  message text not null,
  consent boolean not null check (consent),
  status public.lead_status not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.message_replies (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.contact_messages(id) on delete cascade,
  admin_id uuid not null references public.admin_profiles(id) on delete restrict,
  body text not null,
  created_at timestamptz not null default now()
);

create index contact_messages_status_idx on public.contact_messages(status, created_at desc);
create index message_replies_message_idx on public.message_replies(message_id, created_at);

create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.admin_profiles where id = auth.uid() and is_admin = true);
$$;

alter table public.admin_profiles enable row level security;
alter table public.site_settings enable row level security;
alter table public.services enable row level security;
alter table public.pricing_packages enable row level security;
alter table public.projects enable row level security;
alter table public.media_assets enable row level security;
alter table public.project_media enable row level security;
alter table public.testimonials enable row level security;
alter table public.faq_items enable row level security;
alter table public.contact_messages enable row level security;
alter table public.message_replies enable row level security;

create policy "Public can read published services" on public.services for select using (published or public.is_admin());
create policy "Public can read published pricing" on public.pricing_packages for select using (published or public.is_admin());
create policy "Public can read published projects" on public.projects for select using (published or public.is_admin());
create policy "Public can read published testimonials" on public.testimonials for select using (published or public.is_admin());
create policy "Public can read published faq" on public.faq_items for select using (published or public.is_admin());
create policy "Public can read settings" on public.site_settings for select using (true);
create policy "Admins manage profiles" on public.admin_profiles for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage settings" on public.site_settings for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage services" on public.services for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage pricing" on public.pricing_packages for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage projects" on public.projects for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage media" on public.media_assets for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage project media" on public.project_media for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage testimonials" on public.testimonials for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage faq" on public.faq_items for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage messages" on public.contact_messages for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage replies" on public.message_replies for all using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 8388608, array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do nothing;
create policy "Public reads media" on storage.objects for select using (bucket_id = 'media');
create policy "Admins upload media" on storage.objects for insert with check (bucket_id = 'media' and public.is_admin());
create policy "Admins update media" on storage.objects for update using (bucket_id = 'media' and public.is_admin());
create policy "Admins delete media" on storage.objects for delete using (bucket_id = 'media' and public.is_admin());

insert into public.site_settings (key,value) values
('studio_name','Aurelia Interiors Studio'),('email','studio@aurelia-interiors.pl'),('phone','+48 600 120 320'),
('address','ul. Przykładowa 18, 60-101 Poznań'),('opening_hours','Pon.–Pt. 9:00–17:00'),('instagram_url','');

insert into public.site_settings (key,value) values
('hero_title','Wnętrze w Twoim rytmie.'),
('hero_subtitle','Tworzymy kuchnie i wnętrza, w których piękno ma praktyczne znaczenie. Jeden zespół prowadzi Cię od pierwszego pomiaru do spokojnego odbioru.'),
('hero_cta_label','Porozmawiajmy'),('hero_image_url','/images/aurelia-hero.png'),
('about_title','Mniej chaosu. Więcej dobrych decyzji.'),
('about_body','Łączymy wrażliwość projektową z rzetelnym prowadzeniem realizacji. Słuchamy, porządkujemy potrzeby i pilnujemy detali, które po latach nadal mają znaczenie.');

insert into public.services (title,slug,description,price,sort_order) values
('Kompleksowy remont kuchni','remont-kuchni','Od demontażu po ostatni detal. Prowadzimy cały proces i koordynujemy wykonawców.','od 48 000 zł',1),
('Meble kuchenne na wymiar','meble-na-wymiar','Zabudowy wykonywane dla konkretnego wnętrza i codziennych potrzeb.','od 28 000 zł',2),
('Projektowanie wnętrz','projektowanie-wnetrz','Funkcjonalny układ, materiały, światło i pełna dokumentacja wykonawcza.','od 260 zł / m²',3),
('Pomiar i konsultacja','pomiar-konsultacja','Spotkanie na miejscu i praktyczne rekomendacje przed podjęciem decyzji.','od 690 zł',4);

insert into public.pricing_packages (title,slug,description,price,features,featured,sort_order) values
('Konsultacja','konsultacja','Dobry początek i uporządkowanie decyzji.','690 zł','["Wizyta do 90 minut","Pomiar i analiza funkcji","Notatka z rekomendacjami"]',false,1),
('Projekt kuchni','projekt-kuchni','Kompletny projekt gotowy do wyceny i realizacji.','od 7 900 zł','["2 warianty układu","Wizualizacje i materiały","Dokumentacja wykonawcza"]',false,2),
('Realizacja pod klucz','realizacja-pod-klucz','Jeden zespół prowadzący cały proces.','od 68 000 zł','["Projekt i harmonogram","Koordynacja ekip","Meble, montaż i odbiór"]',true,3);

insert into public.faq_items (title,description,sort_order) values
('Ile trwa kompleksowy remont kuchni?','Najczęściej od 8 do 14 tygodni od akceptacji projektu.',1),
('Czy realizujecie projekty poza Poznaniem?','Tak, pracujemy w Poznaniu i w promieniu około 80 km.',2);
