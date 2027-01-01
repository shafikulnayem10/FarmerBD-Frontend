import Link from "next/link";
import { marketplaceLink, type Filters } from "@/features/buyer/filters";
import { T } from "@/features/buyer/T";
import type { PageMeta } from "@/types/api";

const BUTTON = "flex min-h-[34px] items-center justify-center rounded-control border px-3 font-semibold";
const NORMAL = `${BUTTON} border-border bg-white text-primary-deep hover:bg-primary-soft`;


function pageNumbers(page: number, total: number) {
  const pages: number[] = [];
  for (let number = 1; number <= total; number++) {
    if (number === 1 || number === total || Math.abs(number - page) <= 1) pages.push(number);
    else if (pages.at(-1) !== 0) pages.push(0);
  }
  return pages;
}

function Step({ href, en, bn }: Readonly<{ href: string | null; en: string; bn: string }>) {
  if (!href) {
    return (
      <span aria-disabled className={`${BUTTON} border-transparent bg-muted-soft text-muted`}>
        <T en={en} bn={bn} />
      </span>
    );
  }
  return (
    <Link href={href} className={NORMAL}>
      <T en={en} bn={bn} />
    </Link>
  );
}

export function Pagination({ filters, meta }: Readonly<{ filters: Filters; meta: PageMeta }>) {
  const { page, limit, total, totalPages } = meta;
  const link = (number: number) => marketplaceLink(filters, { page: number });
  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-3 text-sm md:justify-between md:text-[13px]">
      <p className="hidden text-muted md:block">
        <T en={`Showing ${from}-${to} of ${total} results`} bn={`${total}টির মধ্যে ${from}-${to} দেখানো হচ্ছে`} />
      </p>
      <div className="flex items-center gap-3 md:gap-2">
        <Step href={page > 1 ? link(page - 1) : null} en="Previous" bn="আগের" />
        <span className="font-medium md:hidden">
          <T en={`Page ${page} of ${totalPages}`} bn={`পাতা ${page} / ${totalPages}`} />
        </span>
        <span className="hidden gap-2 md:flex">
          {pageNumbers(page, totalPages).map((number, index) =>
            number === 0 ? (
              <span key={`gap-${index}`} className={`${BUTTON} border-border bg-white`}>…</span>
            ) : (
              <Link
                key={number}
                href={link(number)}
                aria-current={number === page ? "page" : undefined}
                className={number === page ? `${BUTTON} border-primary bg-primary text-white` : NORMAL}
              >
                {number}
              </Link>
            ),
          )}
        </span>
        <Step href={page < totalPages ? link(page + 1) : null} en="Next" bn="পরের" />
      </div>
    </nav>
  );
}