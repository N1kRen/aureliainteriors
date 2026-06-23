import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import { replyToMessage, updateMessageStatus } from "@/app/admin/actions";
import { AdminPageHeader } from "@/components/admin/page-header";

type Reply = {
  id: string;
  body: string;
  created_at: string;
  direction: "inbound" | "outbound";
  sender_email: string | null;
};

export default async function MessagePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ email?: string }>;
}) {
  const { id } = await params;
  const { email } = await searchParams;
  const supabase = await createSupabaseServerClient();
  const { data: message } = await supabase!
    .from("contact_messages")
    .select("*,message_replies(*)")
    .eq("id", id)
    .single();

  if (!message) notFound();

  const replies = [...(message.message_replies ?? [])].sort(
    (a: Reply, b: Reply) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
  );

  return <>
    <AdminPageHeader eyebrow={`Wiadomość · ${formatDate(message.created_at)}`} title={`${message.first_name} ${message.last_name}`}>
      <form action={updateMessageStatus}>
        <input type="hidden" name="id" value={id}/>
        <select name="status" defaultValue={message.status} className="admin-button">
          <option value="new">Nowa</option><option value="in_progress">W toku</option>
          <option value="answered">Odpowiedziana</option><option value="closed">Zamknięta</option>
        </select>
        <button className="admin-button primary">Zmień status</button>
      </form>
    </AdminPageHeader>

    {email === "failed" && <div className="form-status error" style={{marginBottom:"1rem"}} role="alert">
      Odpowiedź nie została wysłana ani zapisana. Sprawdź w Resend, czy domena nadawcy jest zweryfikowana, a następnie spróbuj ponownie.
    </div>}
    {email === "sent" && <div className="form-status success" style={{marginBottom:"1rem"}} role="status">
      Odpowiedź została zapisana i wysłana na adres klienta.
    </div>}
    {!process.env.RESEND_API_KEY && <div className="form-status error" style={{marginBottom:"1rem"}} role="alert">
      Tryb testowy poczty: brak RESEND_API_KEY. Wiadomości są zapisywane, ale zamiast wysyłki trafiają do logów terminala.
    </div>}

    <div className="admin-grid" style={{gridTemplateColumns:"1fr 2fr"}}>
      <aside className="admin-card"><span className="admin-kicker">Dane klienta</span><p><b>{message.email}</b><br/>{message.phone}</p><p>Temat: {message.topic}<br/>Budżet: {message.budget || "Nie podano"}</p></aside>
      <section>
        <div className="message-thread">
          <article className="message-bubble"><small>{formatDate(message.created_at)}</small><p>{message.message}</p></article>
          {replies.map((reply: Reply) => {
            const isOutbound = reply.direction !== "inbound";
            return <article className={`message-bubble${isOutbound ? " reply" : ""}`} key={reply.id}>
              <small>{isOutbound ? "Odpowiedź studia" : "Odpowiedź klienta"} · {formatDate(reply.created_at)}</small>
              <p>{reply.body}</p>
            </article>;
          })}
        </div>
        <form className="admin-card" action={replyToMessage} style={{marginTop:"1rem"}}>
          <input type="hidden" name="messageId" value={id}/>
          <div className="field"><label htmlFor="reply">Odpowiedź do klienta</label><textarea id="reply" name="body" required minLength={2} placeholder="Dzień dobry…"/></div>
          <button className="admin-button primary" style={{marginTop:"1rem"}}>Zapisz i wyślij e-mail</button>
        </form>
      </section>
    </div>
  </>;
}
