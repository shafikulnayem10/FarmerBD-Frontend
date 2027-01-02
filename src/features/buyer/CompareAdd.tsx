import Link from "next/link";
import { buttonClass } from "@/components/Button";
import { compareLink } from "@/features/buyer/CompareTable";
import { formatMoney, UNIT_LABELS } from "@/features/buyer/format";
import { serverGet } from "@/features/buyer/server";
import { T } from "@/features/buyer/T";
import type { PublicProduct } from "@/features/buyer/types";
import { placeBn } from "@/lib/locations";

/** Similar products that can be added to the table. Streamed after the table. */
export async function CompareAdd({ ids }: Readonly<{ ids: string[] }>) {
  let similar: PublicProduct[];
  try {
    similar = (await serverGet<PublicProduct[]>(`/products/${ids[0]}/related?limit=12`)).data;
  } catch {
    return (
      <p role="alert" className="text-sm text-danger">
        <T en="Could not load similar products. Refresh the page to try again." bn="একই ধরনের পণ্য আনা যায়নি। পেজটি রিফ্রেশ করুন।" />
      </p>
    );
  }

  const choices = similar.filter((product) => !ids.includes(product.id)).slice(0, 6);
  if (choices.length === 0) {
    return (
      <p className="text-sm text-muted">
        <T en="There are no other similar products now." bn="এখন একই ধরনের আর কোনো পণ্য নেই।" />
      </p>
    );
  }

  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {choices.map((product) => (
        <li
          key={product.id}
          className="flex items-center justify-between gap-3 rounded-card border border-border bg-white p-3"
        >
          <div className="min-w-0">
            <h3 className="text-sm font-semibold break-words">{product.name}</h3>
            <p className="text-xs text-muted">
              {formatMoney(product.pricePerUnit)} / <T {...UNIT_LABELS[product.unit]} />
              {product.farmer?.district && (
                <T en={` · ${product.farmer.district}`} bn={` · ${placeBn(product.farmer.district)}`} />
              )}
            </p>
          </div>
          <Link
            href={compareLink([...ids, product.id])}
            className={buttonClass({ variant: "secondary", size: "small", className: "shrink-0" })}
          >
            <T en="Add" bn="যোগ করুন" />
            <span className="sr-only"> {product.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
