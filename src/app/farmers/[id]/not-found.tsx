import { BuyerShell } from "@/features/buyer/BuyerShell";
import { NotFoundMessage } from "@/features/buyer/PageStates";

export default function FarmerNotFound() {
  return (
    <BuyerShell title={{ en: "Farmer page", bn: "কৃষকের পাতা" }}>
      <NotFoundMessage title={{ en: "Farmer not found", bn: "কৃষককে পাওয়া যায়নি" }} />
    </BuyerShell>
  );
}