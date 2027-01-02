import Link from "next/link";
import { buttonClass } from "@/components/Button";
import { formatDate, formatMoney, formatQuantity, UNIT_LABELS } from "@/features/buyer/format";
import { T } from "@/features/buyer/T";
import type { PublicProduct } from "@/features/buyer/types";
import { placeBn } from "@/lib/locations";

/** The address of the compare page. The ids are in the address, so it can be shared. */
export const compareLink = (ids: string[]) => `/compare?ids=${ids.join(",")}`;

const HEAD = "sticky left-0 z-10 w-24 bg-white px-3 py-2.5 text-left text-xs font-medium text-muted";
const CELL = "min-w-28 px-2 py-2.5 text-left align-top text-sm";

interface Row {
  en: string;
  bn: string;
  value: (product: PublicProduct) => React.ReactNode;
}

/** One column for every product. With 3 or 4 products the table scrolls sideways on a phone. */
export function CompareTable({ products }: Readonly<{ products: PublicProduct[] }>) {
  const ids = products.map((product) => product.id);
  const unit = UNIT_LABELS[products[0].unit];
  const sameUnit = products.every((product) => product.unit === products[0].unit);
  const amount = (quantity: number, product: PublicProduct) => (
    <>
      {formatQuantity(quantity)} <T {...UNIT_LABELS[product.unit]} />
    </>
  );

  const rows: Row[] = [
    {
      en: sameUnit ? `Price / ${unit.en}` : "Price",
      bn: sameUnit ? `দাম / ${unit.bn}` : "দাম",
      value: (product) => (
        <>
          {formatMoney(product.pricePerUnit)}
          {!sameUnit && (
            <>
              {" / "}
              <T {...UNIT_LABELS[product.unit]} />
            </>
          )}
        </>
      ),
    },
    {
      en: "Available",
      bn: "মজুদ",
      value: (product) =>
        product.status === "ACTIVE" ? (
          amount(product.availableQuantity, product)
        ) : (
          <T en="Out of stock" bn="স্টক শেষ" />
        ),
    },
    { en: "Min order", bn: "সর্বনিম্ন অর্ডার", value: (product) => amount(product.minOrderQuantity, product) },
    {
      en: "Rating",
      bn: "রেটিং",
      value: (product) =>
        product.ratingCount > 0 ? `★ ${product.ratingAvg.toFixed(1)} (${product.ratingCount})` : "—",
    },
    { en: "District", bn: "জেলা", value: ({ farmer }) => (farmer?.district ? <T en={farmer.district} bn={placeBn(farmer.district)} /> : "—") },
    {
      en: "Harvest",
      bn: "সংগ্রহ",
      value: ({ harvestDate }) =>
        harvestDate ? <T en={formatDate(harvestDate, "en")} bn={formatDate(harvestDate, "bn")} /> : "—",
    },
  ];

  return (
    <div
      role="region"
      aria-labelledby="compare-title"
      tabIndex={0}
      className="overflow-x-auto rounded-card border border-border bg-white"
    >
      <table className="w-full border-collapse">
        <caption id="compare-title" className="sr-only">
          <T en="Compare products" bn="পণ্য তুলনা" />
        </caption>
        <thead>
          <tr>
            <td className={HEAD} />
            {products.map((product) => (
              <th key={product.id} scope="col" className={`${CELL} font-bold break-words`}>
                {product.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.en}>
              <th scope="row" className={HEAD}>
                <T en={row.en} bn={row.bn} />
              </th>
              {products.map((product) => (
                <td key={product.id} className={CELL}>
                  {row.value(product)}
                </td>
              ))}
            </tr>
          ))}
          <tr>
            <td className={HEAD} />
            {products.map((product) => (
              <td key={product.id} className={CELL}>
                <Link
                  href={compareLink(ids.filter((id) => id !== product.id))}
                  className={buttonClass({ variant: "ghost", size: "small", className: "-ml-3" })}
                >
                  <T en="Remove" bn="সরান" />
                  <span className="sr-only"> {product.name}</span>
                </Link>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
