import { z } from "zod";

export const contactSchema = z.object({
  firstName: z.string().trim().min(2, "Wpisz imię.").max(60),
  lastName: z.string().trim().min(2, "Wpisz nazwisko.").max(80),
  email: z.email("Wpisz poprawny adres e-mail."),
  phone: z.string().trim().min(7, "Wpisz numer telefonu.").max(24),
  topic: z.string().min(2, "Wybierz temat rozmowy."),
  budget: z.string().max(80).optional(),
  message: z.string().trim().min(20, "Napisz przynajmniej 20 znaków.").max(4000),
  consent: z.boolean().refine(Boolean, "Zgoda jest wymagana."),
  website: z.string().max(0).optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;

export const replySchema = z.object({
  messageId: z.uuid(),
  body: z.string().trim().min(2, "Wpisz treść odpowiedzi.").max(5000),
});
