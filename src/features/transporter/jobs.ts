interface Place {
  upazila: string | null;
  district: string | null;
}

/** One item of GET /transporters/me/available-jobs. The names are from availableJobs() in the backend. */
export interface JobAnswer {
  orderId: string;
  orderNumber: string;
  pickup: Place;
  drop: Place;
  distanceKm: number | null;
  fare: number | null;
  /** "Himsagar Mango 10 KG, Miniket Rice 5 KG" */
  itemSummary: string;
}

export interface Job extends Omit<JobAnswer, "pickup" | "drop"> {
  pickup: string;
  drop: string;
}

const place = ({ upazila, district }: Place) => [upazila, district].filter(Boolean).join(", ");

export const readJob = (job: JobAnswer): Job => ({ ...job, pickup: place(job.pickup), drop: place(job.drop) });
