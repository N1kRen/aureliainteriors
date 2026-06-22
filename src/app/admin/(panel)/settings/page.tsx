import { saveSettings } from "@/app/admin/actions";
import { AdminPageHeader } from "@/components/admin/page-header";
import { getSiteSettings } from "@/lib/repository";

export default async function SettingsPage(){
  const values=await getSiteSettings();
  return <><AdminPageHeader eyebrow="Treść i dane firmy" title="Ustawienia"/>
    <form action={saveSettings} className="admin-card admin-form">
      <div className="field full"><span className="admin-kicker">Strona główna</span></div>
      <div className="field full"><label>Tytuł hero</label><input name="hero_title" defaultValue={values.hero_title} required/></div>
      <div className="field full"><label>Opis hero</label><textarea name="hero_subtitle" defaultValue={values.hero_subtitle} required/></div>
      <div className="field"><label>Etykieta głównego CTA</label><input name="hero_cta_label" defaultValue={values.hero_cta_label} required/></div>
      <div className="field"><label>Adres obrazu hero</label><input name="hero_image_url" defaultValue={values.hero_image_url} required/></div>
      <div className="field full"><label>Tytuł sekcji o studio</label><input name="about_title" defaultValue={values.about_title} required/></div>
      <div className="field full"><label>Opis sekcji o studio</label><textarea name="about_body" defaultValue={values.about_body} required/></div>
      <div className="field full"><span className="admin-kicker">Dane kontaktowe</span></div>
      <div className="field"><label>Nazwa studia</label><input name="studio_name" defaultValue={values.studio_name} required/></div>
      <div className="field"><label>E-mail</label><input name="email" type="email" defaultValue={values.email} required/></div>
      <div className="field"><label>Telefon</label><input name="phone" defaultValue={values.phone} required/></div>
      <div className="field"><label>Adres</label><input name="address" defaultValue={values.address} required/></div>
      <div className="field"><label>Godziny otwarcia</label><input name="opening_hours" defaultValue={values.opening_hours} required/></div>
      <div className="field"><label>Instagram</label><input name="instagram_url" type="url" defaultValue={values.instagram_url}/></div>
      <div className="field full"><button className="admin-button primary">Zapisz ustawienia</button></div>
    </form></>;
}
