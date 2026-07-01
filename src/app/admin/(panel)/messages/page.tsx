import Link from "next/link";
import { deleteMessage } from "@/app/admin/actions";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import { AdminPageHeader } from "@/components/admin/page-header";

export default async function MessagesPage({
  searchParams,
}: {
  searchParams?: Promise<{ deleted?: string }>;
}) {
  const params = searchParams ? await searchParams : {};
  const s = await createSupabaseServerClient();
  const { data } = await s!
    .from("contact_messages")
    .select("id,first_name,last_name,email,topic,status,created_at")
    .order("created_at", { ascending: false });

  return (
    <>
      <AdminPageHeader eyebrow="Relacje z klientami" title="Wiadomości" />
      {params.deleted === "1" && (
        <div className="form-status success" style={{ marginBottom: "1rem" }} role="status">
          Rozmowa została trwale usunięta.
        </div>
      )}
      <section className="admin-card admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Klient</th>
              <th>Temat</th>
              <th>Status</th>
              <th>Data</th>
              <th>Akcje</th>
            </tr>
          </thead>
          <tbody>
            {data?.length ? (
              data.map((m) => (
                <tr key={m.id}>
                  <td>
                    {m.first_name} {m.last_name}
                    <br />
                    <small>{m.email}</small>
                  </td>
                  <td>{m.topic}</td>
                  <td>
                    <span className="badge">{m.status}</span>
                  </td>
                  <td>{formatDate(m.created_at)}</td>
                  <td>
                    <div className="admin-actions">
                      <Link className="admin-button" href={`/admin/messages/${m.id}`}>
                        Otwórz
                      </Link>
                      <form action={deleteMessage}>
                        <input type="hidden" name="id" value={m.id} />
                        <button className="admin-button danger" type="submit">
                          Usuń
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5}>Skrzynka jest pusta. Nowe zapytania pojawią się tutaj.</td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </>
  );
}
