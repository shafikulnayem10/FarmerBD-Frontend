import type { ProductUnit } from "@/features/farmer/types";

export type DeliveryStatus = "ASSIGNED" | "PICKED_UP" | "IN_TRANSIT" | "DELIVERED" | "FAILED";

interface DeliveryFields {
  orderNumber?: string;
  fareAmount?: number | string;
  deliveryFee?: number | string;
  distanceKm?: number | string | null;
  deliveryDistanceKm?: number | string | null;
  farmName?: string | null;
  farmerPhone?: string | null;
  pickupUpazila?: string | null;
  pickupDistrict?: string | null;
  dropUpazila?: string | null;
  dropDistrict?: string | null;
  shipping?: {
    recipientName?: string | null;
    phone?: string | null;
    addressLine?: string | null;
    upazila?: string | null;
    district?: string | null;
  } | null;
  items?: { productName: string; unit: ProductUnit; quantity: number | string }[];
  paymentMethod?: string;
  paymentStatus?: string;
  totalAmount?: number | string;
  failureReason?: string | null;
}

/**
 * GET /deliveries/:id, and one item of GET /transporters/me/deliveries.
 * The API document does not list these fields. The names come from the order endpoints and the admin
 * delivery list, so check them against a real answer and delete the ones that are not used.
 */
export interface DeliveryAnswer extends DeliveryFields {
  id: string;
  status: DeliveryStatus;
  assignedAt?: string | null;
  pickedUpAt?: string | null;
  deliveredAt?: string | null;
  order?: DeliveryFields | null;
}

export interface Stop {
  name: string;
  address: string;
  phone: string;
}

export interface Delivery {
  id: string;
  status: DeliveryStatus;
  orderNumber: string;
  fare: number | null;
  distanceKm: number | null;
  pickup: Stop;
  drop: Stop;
  /** The drop without the house address, for a delivery that is over. */
  dropArea: string;
  /** "Paba → Boalia" */
  route: string;
  items: { productName: string; unit: ProductUnit; quantity: number | string }[];
  /** "cash" when the driver collects the order total, "paid" when there is nothing to collect. */
  payment: "cash" | "paid" | null;
  total: number | null;
  failureReason: string;
  assignedAt: string;
  pickedUpAt: string;
  deliveredAt: string;
  /** The newest of the three moments above. */
  date: string;
}

const join = (...parts: (string | null | undefined)[]) => parts.filter(Boolean).join(", ");
const number = (value?: number | string | null) => (value === undefined || value === null ? null : Number(value));

export function readDelivery(answer: DeliveryAnswer): Delivery {
  const row = { ...answer.order, ...answer };
  const { shipping } = row;
  const dropUpazila = row.dropUpazila ?? shipping?.upazila;
  const dropDistrict = row.dropDistrict ?? shipping?.district;
  const isCash = row.paymentMethod === "CASH_ON_DELIVERY" && row.paymentStatus !== "PAID";

  return {
    id: row.id,
    status: row.status,
    orderNumber: row.orderNumber ?? "",
    fare: number(row.fareAmount ?? row.deliveryFee),
    distanceKm: number(row.distanceKm ?? row.deliveryDistanceKm),
    pickup: { name: row.farmName ?? "", address: join(row.pickupUpazila, row.pickupDistrict), phone: row.farmerPhone ?? "" },
    drop: {
      name: shipping?.recipientName ?? "",
      address: join(shipping?.addressLine, dropUpazila, dropDistrict),
      phone: shipping?.phone ?? "",
    },
    dropArea: join(dropUpazila, dropDistrict),
    route: [row.pickupUpazila ?? row.pickupDistrict, dropUpazila ?? dropDistrict].filter(Boolean).join(" → "),
    items: row.items ?? [],
    payment: row.paymentMethod ? (isCash ? "cash" : "paid") : null,
    total: number(row.totalAmount),
    failureReason: row.failureReason ?? "",
    assignedAt: row.assignedAt ?? "",
    pickedUpAt: row.pickedUpAt ?? "",
    deliveredAt: row.deliveredAt ?? "",
    date: row.deliveredAt ?? row.pickedUpAt ?? row.assignedAt ?? "",
  };
}
