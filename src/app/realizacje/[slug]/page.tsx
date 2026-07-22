import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PublicShell } from "@/components/site/public-shell";
import { Reveal } from "@/components/site/motion";
import { getProjects } from "@/lib/repository";

export const revalidate = 300;
export async function generateStaticParams(){const projects=await getProjects();return projects.map(p=>({slug:p.slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const {slug}=await params;const projects=await getProjects();const p=projects.find(x=>x.slug===slug);return {title:p?.title??"Realizacja",description:p?.description}}
export default async function ProjectPage({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const projects=await getProjects();const p=projects.find(x=>x.slug===slug);if(!p)notFound();return <PublicShell><section className="page-hero"><div className="container"><Reveal><Link href="/realizacje" className="eyebrow"><ArrowLeft size={14}/> Wszystkie realizacje</Link><h1 className="display detail-title">{p.title}</h1><p className="lead">{p.description}</p></Reveal></div></section><section className="section"><div className="container"><Reveal className="detail-image"><Image src={p.image} alt={p.title} fill priority sizes="100vw" style={{objectFit:"cover"}}/></Reveal><div className="intro-grid detail-meta"><Reveal><span className="eyebrow">{p.category} · {p.year}</span></Reveal><Reveal delay={0.1}><h2 className="display section-title" style={{marginTop:0}}>Spójność zamiast dekoracyjnego nadmiaru.</h2><p className="lead">Projekt wyrósł z codziennych potrzeb domowników. Zadbaliśmy o ergonomię, przemyślane przechowywanie i naturalne materiały, które pięknie się starzeją.</p></Reveal></div></div></section></PublicShell>}
