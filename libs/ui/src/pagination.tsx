import { queryString } from "@portfolio/utils";

export type PaginationProps = {
  page: number;
  perPage: number;
  total: number;
  totalPages: number;
  basePath: string;
  params?: Record<string, string | number>;
};

type Slot = { gap: boolean; page: number };

export function Pagination({ page, perPage, total, totalPages, basePath, params = {} }: PaginationProps) {
  if (totalPages <= 1) return null;

  const visible = [...new Set([1, totalPages, page, page - 1, page + 1])]
    .filter((item) => item >= 1 && item <= totalPages)
    .sort((a, b) => a - b);

  const slots: Slot[] = [];
  let previous = 0;
  for (const item of visible) {
    if (previous && item - previous > 1) slots.push({ gap: true, page: item });
    slots.push({ gap: false, page: item });
    previous = item;
  }

  const linkParams = { ...params, perPage };
  const prevHref = basePath + queryString({ ...linkParams, page: page - 1 });
  const nextHref = basePath + queryString({ ...linkParams, page: page + 1 });
  const pageHref = (target: number) => basePath + queryString({ ...linkParams, page: target });

  return (
    <nav className="pagination" aria-label="Пагінація">
      <p className="pagination__summary">
        Сторінка {page} з {totalPages} · усього {total}
      </p>
      <ul className="pagination__list">
        {page > 1 ? (
          <li>
            <a className="pagination__link pagination__link--nav" href={prevHref} rel="prev">
              ← Назад
            </a>
          </li>
        ) : (
          <li>
            <span className="pagination__link pagination__link--disabled">← Назад</span>
          </li>
        )}
        {slots.map((slot, index) =>
          slot.gap ? (
            <li key={`gap-${slot.page}-${index}`}>
              <span className="pagination__ellipsis">…</span>
            </li>
          ) : (
            <li key={`page-${slot.page}`}>
              <a
                className={`pagination__link${slot.page === page ? " is-current" : ""}`}
                href={pageHref(slot.page)}
                aria-current={slot.page === page ? "page" : undefined}
              >
                {slot.page}
              </a>
            </li>
          ),
        )}
        {page < totalPages ? (
          <li>
            <a className="pagination__link pagination__link--nav" href={nextHref} rel="next">
              Далі →
            </a>
          </li>
        ) : (
          <li>
            <span className="pagination__link pagination__link--disabled">Далі →</span>
          </li>
        )}
      </ul>
    </nav>
  );
}
