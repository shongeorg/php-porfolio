import type { Metadata } from "next";
import { EmptyState, Pagination } from "@portfolio/ui";
import { formatDateTime } from "@portfolio/utils";
import { api, cookieHeader } from "@/lib/server-api";
import { pageMetadata } from "@/lib/seo";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata({ title: "Журнал дій", path: "/admin/activity", noindex: true });
}

export default async function AdminActivityPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const page = typeof params.page === "string" && params.page ? params.page : "1";
  const cookie = await cookieHeader();
  const data = await api.admin.activity({ page, perPage: 15 }, cookie);

  return (
    <>
      <div className="page-head">
        <div>
          <p className="eyebrow">Адмінка</p>
          <h1>Журнал дій</h1>
          <p className="page-head__lead">
            Усього {data.meta.total} записів. Найновіші — зверху.
          </p>
        </div>
      </div>

      {data.items.length ? (
        <>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Час</th>
                  <th>Хто</th>
                  <th>Дія</th>
                  <th>Сутність</th>
                  <th>Деталі</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((entry) => (
                  <tr key={entry.id}>
                    <td>
                      <time dateTime={entry.created_at}>{formatDateTime(entry.created_at)}</time>
                    </td>
                    <td>{entry.actor}</td>
                    <td>{entry.action}</td>
                    <td>
                      {entry.entity ? (
                        <span className="mini-tag">
                          {entry.entity}
                          {entry.entity_id ? ` #${entry.entity_id}` : ""}
                        </span>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                    <td>{entry.details || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            page={data.meta.page}
            perPage={data.meta.perPage}
            total={data.meta.total}
            totalPages={data.meta.totalPages}
            basePath="/admin/activity"
          />
        </>
      ) : (
        <EmptyState title="Журнал порожній" text="Дії в адмінці з'являться тут автоматично." />
      )}
    </>
  );
}
