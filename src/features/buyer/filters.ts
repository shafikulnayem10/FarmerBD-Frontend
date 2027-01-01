import { z } from "zod";
import { BD_LOCATIONS } from "@/lib/locations";



export const DISTRICTS = Object.values(BD_LOCATIONS).flat().sort();

export const SORTS = {
  newest: { en: "Newest", bn: "নতুন আগে" },
  price_asc: { en: "Price: low to high", bn: "দাম: কম থেকে বেশি" },
  price_desc: { en: "Price: high to low", bn: "দাম: বেশি থেকে কম" },
  rating: { en: "Top rated", bn: "সেরা রেটিং" },
};
export type Sort = keyof typeof SORTS;

export const PRICE_PATTERN = /^\d{1,8}(\.\d{1,2})?$/;
const price = z.string().regex(PRICE_PATTERN).catch("");

const filterSchema = z.object({
  search: z.string().trim().max(100).catch(""),
  category: z.string().regex(/^[a-z0-9-]{1,100}$/).catch(""),
  district: z.string().refine((value) => DISTRICTS.includes(value)).catch(""),
  minPrice: price,
  maxPrice: price,
  inStock: z.literal("true").or(z.literal("")).catch(""),
  sort: z.enum(["newest", "price_asc", "price_desc", "rating"]).catch("newest"),
  page: z.coerce.number().int().min(1).max(10000).catch(1),
});
export type Filters = z.infer<typeof filterSchema>;

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export async function readFilters(searchParams: SearchParams): Promise<Filters> {
  return filterSchema.parse(await searchParams);
}


export function marketplaceLink(filters: Filters, change: Partial<Filters> = {}, path = "/marketplace") {
  const next = { ...filters, page: 1, ...change };
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(next)) {
    const isDefault = value === "" || (name === "sort" && value === "newest") || (name === "page" && value === 1);
    if (!isDefault) query.set(name, String(value));
  }
  const text = query.toString();
  return text ? `${path}?${text}` : path;
}