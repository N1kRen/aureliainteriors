import { createSupabasePublicClient } from "@/lib/supabase/public";
import { packages as fallbackPackages, projects as fallbackProjects, services as fallbackServices } from "@/lib/content";
import { faqs as fallbackFaqs, testimonials as fallbackTestimonials } from "@/lib/content";

export async function getServices() {
  const supabase = createSupabasePublicClient();
  if (!supabase) return fallbackServices;
  const { data } = await supabase.from("services").select("slug,title,description,price").eq("published", true).order("sort_order");
  return data?.length ? data.map(row => ({ ...row, slug: row.slug ?? row.title.toLowerCase().replace(/\s+/g, "-"), price: row.price ?? "wycena indywidualna" })) : fallbackServices;
}

export async function getPackages() {
  const supabase = createSupabasePublicClient();
  if (!supabase) return fallbackPackages;
  const { data } = await supabase.from("pricing_packages").select("title,description,price,features,featured").eq("published", true).order("sort_order");
  return data?.length ? data.map(row => ({ name: row.title, eyebrow: row.featured ? "Najczęściej wybierany" : "Dopasowany zakres", price: row.price ?? "wycena indywidualna", description: row.description, features: Array.isArray(row.features) ? row.features.map(String) : [] })) : fallbackPackages;
}

export async function getProjects() {
  const supabase = createSupabasePublicClient();
  if (!supabase) return fallbackProjects;
  const { data } = await supabase.from("projects").select("slug,title,description,category,completion_year,featured_image_url").eq("published", true).order("sort_order");
  return data?.length ? data.map((row, i) => ({ slug: row.slug ?? `realizacja-${i + 1}`, title: row.title, description: row.description, category: row.category ?? "Projekt wnętrza", year: String(row.completion_year ?? new Date().getFullYear()), image: row.featured_image_url || fallbackProjects[i % fallbackProjects.length].image })) : fallbackProjects;
}

export async function getSiteSettings() {
  const defaults = { hero_title: "Wnętrze w Twoim rytmie.", hero_subtitle: "Tworzymy kuchnie i wnętrza, w których piękno ma praktyczne znaczenie. Jeden zespół prowadzi Cię od pierwszego pomiaru do spokojnego odbioru.", hero_cta_label: "Porozmawiajmy", hero_image_url: "/images/aurelia-hero.png", about_title: "Mniej chaosu. Więcej dobrych decyzji.", about_body: "Łączymy wrażliwość projektową z rzetelnym prowadzeniem realizacji. Słuchamy, porządkujemy potrzeby i pilnujemy detali, które po latach nadal mają znaczenie.", studio_name: "Aurelia Interiors Studio", email: "studio@aurelia-interiors.pl", phone: "+48 600 120 320", address: "ul. Przykładowa 18, 60-101 Poznań", opening_hours: "Pon.–Pt. 9:00–17:00", instagram_url: "" };
  const supabase = createSupabasePublicClient();
  if (!supabase) return defaults;
  const { data } = await supabase.from("site_settings").select("key,value");
  return { ...defaults, ...Object.fromEntries((data ?? []).map(row => [row.key, row.value])) };
}

export async function getTestimonials() {
  const supabase = createSupabasePublicClient();
  if (!supabase) return fallbackTestimonials;
  const { data } = await supabase.from("testimonials").select("description,author,project_label").eq("published", true).order("sort_order");
  return data?.length ? data.map(row => ({ quote: row.description, author: row.author ?? "Klient studia", project: row.project_label ?? "Realizacja Aurelia" })) : fallbackTestimonials;
}

export async function getFaqs() {
  const supabase = createSupabasePublicClient();
  if (!supabase) return fallbackFaqs;
  const { data } = await supabase.from("faq_items").select("title,description").eq("published", true).order("sort_order");
  return data?.length ? data.map(row => ({ question: row.title, answer: row.description })) : fallbackFaqs;
}
