export type DeliveryStatus = "ASSIGNED" | "PICKED_UP" | "IN_TRANSIT" | "DELIVERED" | "FAILED";

interface Contact {
  name: string | null;
  phone: string | null;
  addressLine: string | null;
  upazila: string | null;
  district: string | null;
}

/**
 * GET /deliveries/:id, and one item of GET /transporters/me/deliveries.
 * The names are from toDeliveryResponse() and contactInfo() in the backend.
 */
export interface DeliveryAnswer {
  id: string;
  orderNumber?: string;
  status: DeliveryStatus;
  pickupDistrict: string;
  dropDistrict: string;
  distanceKm: number | null;
  fareAmount: number | null;
  /** "DECLINED" when the driver declined the job. */
  failureReason: string | null;
  declinedReason: string | null;
  assignedAt: string | null;
  pickedUpAt: string | null;
  deliveredAt: string | null;
  /** Only while the delivery is active. */
  contact: {
    pickup: (Contact & { farmName: string | null }) | null;
    drop: Contact;
    /** 0 when the order is already paid. */
    cashToCollect: number;
  } | null;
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
  /** "Rajshahi → Natore" */
  route: string;
  /** 0 when the order is already paid, null when the delivery is over. */
  cashToCollect: number | null;
  declined: boolean;
  /** Why the delivery failed or was declined. */
  reason: string;
  assignedAt: string;
  pickedUpAt: string;
  deliveredAt: string;
  /** The newest of the three moments above. */
  date: string;
}

const join = (...parts: (string | null | undefined)[]) => parts.filter(Boolean).join(", ");

export function readDelivery(answer: DeliveryAnswer): Delivery {
  const { contact, pickupDistrict, dropDistrict } = answer;
  const farmer = contact?.pickup;
  const buyer = contact?.drop;
  const declined = answer.failureReason === "DECLINED";

  return {
    id: answer.id,
    status: answer.status,
    orderNumber: answer.orderNumber ?? "",
    fare: answer.fareAmount,
    distanceKm: answer.distanceKm,
    pickup: {
      name: farmer?.farmName || farmer?.name || "",
      address: join(farmer?.addressLine, farmer?.upazila, pickupDistrict),
      phone: farmer?.phone ?? "",
    },
    drop: {
      name: buyer?.name ?? "",
      address: join(buyer?.addressLine, buyer?.upazila, dropDistrict),
      phone: buyer?.phone ?? "",
    },
    route: `${pickupDistrict} → ${dropDistrict}`,
    cashToCollect: contact?.cashToCollect ?? null,
    declined,
    reason: (declined ? answer.declinedReason : answer.failureReason) ?? "",
    assignedAt: answer.assignedAt ?? "",
    pickedUpAt: answer.pickedUpAt ?? "",
    deliveredAt: answer.deliveredAt ?? "",
    date: answer.deliveredAt ?? answer.pickedUpAt ?? answer.assignedAt ?? "",
  };
}
