import { BuyerShell } from "@/features/buyer/BuyerShell";
import { NotFoundMessage } from "@/features/buyer/PageStates";

export default function ProductNotFound() {
  return (
    <BuyerShell title={{ en: "Product details", bn: "পণ্যের বিবরণ" }}>
      <NotFoundMessage title={{ en: "Product not found", bn: "পণ্যটি পাওয়া যায়নি" }} />
    </BuyerShell>
  );
}