import type { ProductUnit } from "@/features/farmer/types";

interface Place {
  upazila?: string | null;
  district?: string | null;
}

/**
 * One item of GET /transporters/me/available-jobs.
 * The API document does not list these fields. The names come from the order and delivery endpoints,
 * so check them against a real answer and delete the ones that are not used.
 */
export interface JobAnswer {
  id?: string;
  orderId?: string;
  orderNumber: string;
  fareAmount?: number | string;
  deliveryFee?: number | string;
  distanceKm?: number | string | null;
  deliveryDistanceKm?: number | string | null;
  pickupUpazila?: string | null;
  pickupDistrict?: string | null;
  dropUpazila?: string | null;
  dropDistrict?: string | null;
  shipping?: Place | null;
  items?: { productName: string; unit: ProductUnit; quantity: number | string }[];
}

export interface Job {
  orderId: string;
  orderNumber: string;
  fare: number | null;
  distanceKm: number | null;
  pickup: string;
  drop: string;
  items: { productName: string; unit: ProductUnit; quantity: number | string }[];
}

const place = (upazila?: string | null, district?: string | null) => [upazila, district].filter(Boolean).join(", ");
const number = (value?: number | string | null) => (value === undefined || value === null ? null : Number(value));

export function readJob(job: JobAnswer): Job {
  return {
    orderId: job.orderId ?? job.id ?? "",
    orderNumber: job.orderNumber,
    fare: number(job.fareAmount ?? job.deliveryFee),
    distanceKm: number(job.distanceKm ?? job.deliveryDistanceKm),
    pickup: place(job.pickupUpazila, job.pickupDistrict),
    drop: place(job.dropUpazila ?? job.shipping?.upazila, job.dropDistrict ?? job.shipping?.district),
    items: job.items ?? [],
  };
}
