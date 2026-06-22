"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, Send } from "lucide-react";
import { contactSchema, type ContactInput } from "@/lib/validators/contact";

export function ContactForm(){
  const [status,setStatus]=useState<{type:"success"|"error";message:string}|null>(null);
  const {register,handleSubmit,reset,formState:{errors,isSubmitting}}=useForm<ContactInput>({resolver:zodResolver(contactSchema),defaultValues:{consent:false,website:""}});
  const onSubmit=async(data:ContactInput)=>{
    setStatus(null);
    try{const response=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});const result=await response.json();if(!response.ok)throw new Error(result.error);setStatus({type:"success",message:result.message});reset();}
    catch(error){setStatus({type:"error",message:error instanceof Error?error.message:"Nie udało się wysłać wiadomości."});}
  };
  return <form onSubmit={handleSubmit(onSubmit)} noValidate><div className="form-grid">
    <div className="field"><label htmlFor="firstName">Imię</label><input id="firstName" autoComplete="given-name" {...register("firstName")}/>{errors.firstName&&<span className="field-error">{errors.firstName.message}</span>}</div>
    <div className="field"><label htmlFor="lastName">Nazwisko</label><input id="lastName" autoComplete="family-name" {...register("lastName")}/>{errors.lastName&&<span className="field-error">{errors.lastName.message}</span>}</div>
    <div className="field"><label htmlFor="email">E-mail</label><input id="email" type="email" autoComplete="email" {...register("email")}/>{errors.email&&<span className="field-error">{errors.email.message}</span>}</div>
    <div className="field"><label htmlFor="phone">Telefon</label><input id="phone" type="tel" autoComplete="tel" {...register("phone")}/>{errors.phone&&<span className="field-error">{errors.phone.message}</span>}</div>
    <div className="field"><label htmlFor="topic">Interesuje mnie</label><select id="topic" defaultValue="" {...register("topic")}><option value="" disabled>Wybierz temat</option><option>Kompleksowy remont kuchni</option><option>Projekt wnętrza</option><option>Meble na wymiar</option><option>Konsultacja i pomiar</option><option>Inny temat</option></select>{errors.topic&&<span className="field-error">{errors.topic.message}</span>}</div>
    <div className="field"><label htmlFor="budget">Orientacyjny budżet</label><select id="budget" defaultValue="" {...register("budget")}><option value="">Wolę omówić</option><option>do 30 000 zł</option><option>30 000–60 000 zł</option><option>60 000–100 000 zł</option><option>powyżej 100 000 zł</option></select></div>
    <div className="field full"><label htmlFor="message">Opowiedz o swoim wnętrzu</label><textarea id="message" placeholder="Gdzie znajduje się wnętrze, jaki zakres rozważasz i kiedy chcesz rozpocząć?" {...register("message")}/>{errors.message&&<span className="field-error">{errors.message.message}</span>}</div>
    <div style={{display:"none"}} aria-hidden="true"><label htmlFor="website">Strona</label><input id="website" tabIndex={-1} autoComplete="off" {...register("website")}/></div>
    <div className="field full"><label className="checkbox"><input type="checkbox" {...register("consent")}/><span>Wyrażam zgodę na kontakt w sprawie mojego zapytania i zapoznałem(-am) się z polityką prywatności.</span></label>{errors.consent&&<span className="field-error">{errors.consent.message}</span>}</div>
    {status&&<div className={`field full form-status ${status.type}`} role="status">{status.message}</div>}
    <div className="field full"><button className="button button-dark" disabled={isSubmitting} type="submit">{isSubmitting?<LoaderCircle className="animate-spin" size={17}/>:<Send size={17}/>} {isSubmitting?"Wysyłanie…":"Wyślij wiadomość"}</button></div>
  </div></form>
}
