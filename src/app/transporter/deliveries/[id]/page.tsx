"use client";

import { useParams } from "next/navigation";
import { DeliveryView } from "@/features/transporter/DeliveryView";

export default function DeliveryPage() {
  const { id } = useParams<{ id: string }>();
  return <DeliveryView key={id} id={id} />;
}
