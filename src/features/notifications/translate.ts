import { formatDate, formatDateTime } from "@/features/buyer/format";
import type { AppNotification } from "@/features/notifications/types";
import { placeBn } from "@/lib/locations";

const TITLES: Record<string, string> = {
  "New order": "নতুন অর্ডার",
  "New review": "নতুন রিভিউ",
  "New product report": "পণ্যের নতুন অভিযোগ",
  "Payment received": "পেমেন্ট পাওয়া গেছে",
  "Payment not completed": "পেমেন্ট সম্পন্ন হয়নি",
  "Payment amount mismatch": "পেমেন্টের অঙ্ক মেলেনি",
  "Risky payment on hold": "ঝুঁকিপূর্ণ পেমেন্ট আটকে আছে",
  "Checkout cancelled": "চেকআউট বাতিল",
  "Refund needed": "রিফান্ড দরকার",
  "Refund processed": "রিফান্ড সম্পন্ন",
  "Your farm is verified": "আপনার খামার যাচাই হয়েছে",
  "Your farm verification was rejected": "আপনার খামারের যাচাই বাতিল হয়েছে",
  "Your transporter account is verified": "আপনার পরিবহনকারী অ্যাকাউন্ট যাচাই হয়েছে",
  "Your transporter verification was rejected": "আপনার পরিবহনকারী যাচাই বাতিল হয়েছে",
  "New delivery job assigned": "নতুন ডেলিভারির কাজ পেয়েছেন",
  "Job claimed": "কাজটি নেওয়া হয়েছে",
  "Delivery failed": "ডেলিভারি ব্যর্থ",
  "Delivery declined": "ডেলিভারি প্রত্যাখ্যাত",
  "Delivery job cancelled": "ডেলিভারির কাজ বাতিল",
  "Product blocked": "পণ্য ব্লক করা হয়েছে",
  "Product unblocked": "পণ্য আনব্লক করা হয়েছে",
  "Premium activated": "প্রিমিয়াম চালু হয়েছে",
  "Premium granted": "প্রিমিয়াম দেওয়া হয়েছে",
  "Premium revoked": "প্রিমিয়াম বাতিল করা হয়েছে",
  "Premium ended": "প্রিমিয়াম শেষ হয়েছে",
  "Premium ending soon": "প্রিমিয়াম শিগগির শেষ হবে",
  "Order payment pending": "অর্ডারের পেমেন্ট বাকি",
  "Order pending": "অর্ডার দেওয়া হয়েছে",
  "Order accepted": "অর্ডার গৃহীত",
  "Order rejected": "অর্ডার প্রত্যাখ্যাত",
  "Order preparing": "অর্ডার প্রস্তুত হচ্ছে",
  "Order ready for pickup": "অর্ডার পিকআপের জন্য তৈরি",
  "Order in transit": "অর্ডার পথে আছে",
  "Order delivered": "অর্ডার পৌঁছে গেছে",
  "Order completed": "অর্ডার সম্পন্ন",
  "Order cancelled": "অর্ডার বাতিল",
};

const ORDER_STATUS: Record<string, string> = {
  "is waiting for payment": "পেমেন্টের অপেক্ষায় আছে",
  "was placed": "দেওয়া হয়েছে",
  "was accepted by the farmer": "কৃষক গ্রহণ করেছেন",
  "was rejected by the farmer": "কৃষক প্রত্যাখ্যান করেছেন",
  "is being prepared": "প্রস্তুত করা হচ্ছে",
  "is ready for pickup": "পিকআপের জন্য তৈরি",
  "is on the way": "পথে আছে",
  "was delivered": "পৌঁছে দেওয়া হয়েছে",
  "is completed": "সম্পন্ন হয়েছে",
  "was cancelled": "বাতিল হয়েছে",
};

type Rule = [RegExp, (parts: string[]) => string];

const RULES: Rule[] = [
  [/^Order (\S+) (is waiting for payment|was placed|was accepted by the farmer|was rejected by the farmer|is being prepared|is ready for pickup|is on the way|was delivered|is completed|was cancelled)\.$/, ([order, status]) => `অর্ডার ${order} ${ORDER_STATUS[status]}।`],
  [/^New order (\S+): ৳(\S+) of produce \(paid online\)\.$/, ([order, amount]) => `নতুন অর্ডার ${order}: ৳${amount}-এর পণ্য (অনলাইনে পরিশোধিত)।`],
  [/^New order (\S+): ৳(\S+) of produce \(cash on delivery\)\.$/, ([order, amount]) => `নতুন অর্ডার ${order}: ৳${amount}-এর পণ্য (ক্যাশ অন ডেলিভারি)।`],
  [/^We received ৳(\S+) for checkout (\S+)\. Your orders were sent to the farmers\.$/, ([amount, group]) => `চেকআউট ${group}-এর জন্য ৳${amount} পেয়েছি। আপনার অর্ডার কৃষকদের কাছে পাঠানো হয়েছে।`],
  [/^Payment for checkout (\S+) did not go through\. You can try again before (.+)\.$/, ([group, until]) => `চেকআউট ${group}-এর পেমেন্ট হয়নি। ${Number.isNaN(Date.parse(until)) ? "মেয়াদ শেষ হওয়ার" : `${formatDateTime(until, "bn")}-এর`} আগে আবার চেষ্টা করতে পারেন।`],
  [/^Checkout (\S+) was cancelled because payment was not completed in time\. Reserved stock was released\.$/, ([group]) => `সময়মতো পেমেন্ট না হওয়ায় চেকআউট ${group} বাতিল হয়েছে। সংরক্ষিত স্টক ছেড়ে দেওয়া হয়েছে।`],
  [/^৳(\S+) for order (\S+) was refunded \(reference (.+)\)\.$/, ([amount, order, reference]) => `অর্ডার ${order}-এর ৳${amount} ফেরত দেওয়া হয়েছে (রেফারেন্স ${reference})।`],
  [/^Your payment (\S+) of ৳(\S+) was refunded \(reference (.+)\)\.$/, ([payment, amount, reference]) => `আপনার পেমেন্ট ${payment}-এর ৳${amount} ফেরত দেওয়া হয়েছে (রেফারেন্স ${reference})।`],
  [/^Paid order (\S+) was (cancelled|rejected)\. Refund ৳(\S+) from the payment gateway dashboard \(Stripe or SSLCommerz\), then mark it refunded\.$/, ([order, status, amount]) => `পরিশোধিত অর্ডার ${order} ${status === "cancelled" ? "বাতিল" : "প্রত্যাখ্যাত"} হয়েছে। পেমেন্ট গেটওয়ের ড্যাশবোর্ড (Stripe বা SSLCommerz) থেকে ৳${amount} ফেরত দিন, তারপর রিফান্ড হয়েছে বলে চিহ্নিত করুন।`],
  [/^A buyer rated an item from order (\S+) (\d)\/5\.$/, ([order, rating]) => `একজন ক্রেতা অর্ডার ${order}-এর একটি পণ্যে ${rating}/5 রেটিং দিয়েছেন।`],
  [/^A product was reported \((.+)\)\.$/, ([reason]) => `একটি পণ্যের বিরুদ্ধে অভিযোগ এসেছে (${reason})।`],
  [/^An Admin has verified your farm profile\.$/, () => "অ্যাডমিন আপনার খামারের প্রোফাইল যাচাই করেছেন।"],
  [/^An Admin rejected your farm profile\. Reason: ([\s\S]*)$/, ([reason]) => `অ্যাডমিন আপনার খামারের প্রোফাইল বাতিল করেছেন। কারণ: ${reason}`],
  [/^An Admin has verified your licence and vehicle\. You can now take jobs\.$/, () => "অ্যাডমিন আপনার লাইসেন্স ও গাড়ি যাচাই করেছেন। এখন কাজ নিতে পারেন।"],
  [/^An Admin rejected your licence or vehicle\. Reason: ([\s\S]*)$/, ([reason]) => `অ্যাডমিন আপনার লাইসেন্স বা গাড়ি বাতিল করেছেন। কারণ: ${reason}`],
  [/^Order (\S+) from (.+) to (.+) was assigned to you\. Fare ৳(\S+)\.$/, ([order, from, to, fare]) => `${placeBn(from)} থেকে ${placeBn(to)}-এর অর্ডার ${order} আপনাকে দেওয়া হয়েছে। ভাড়া ৳${fare}।`],
  [/^Order (\S+) was claimed by a transporter\.$/, ([order]) => `একজন পরিবহনকারী অর্ডার ${order} নিয়েছেন।`],
  [/^Delivery of order (\S+) failed: ([\s\S]*)\. Re-assign or cancel it\.$/, ([order, reason]) => `অর্ডার ${order}-এর ডেলিভারি ব্যর্থ: ${reason}। আবার বরাদ্দ করুন বা বাতিল করুন।`],
  [/^The transporter declined order (\S+?)(?:: ([\s\S]*))?\. It is available again\.$/, ([order, reason]) => `পরিবহনকারী অর্ডার ${order} নেননি${reason ? `: ${reason}` : ""}। অর্ডারটি আবার খালি আছে।`],
  [/^Order (\S+) is no longer assigned to you\.$/, ([order]) => `অর্ডার ${order} আর আপনার দায়িত্বে নেই।`],
  [/^"([\s\S]+)" was blocked by FarmerBD and is hidden from buyers\. Reason: ([\s\S]*)$/, ([name, reason]) => `FarmerBD "${name}" ব্লক করেছে, ক্রেতারা এটি দেখতে পাবেন না। কারণ: ${reason}`],
  [/^"([\s\S]+)" is visible to buyers again\.$/, ([name]) => `ক্রেতারা আবার "${name}" দেখতে পাচ্ছেন।`],
  [/^Your FarmerBD Premium runs from (\S+) to (\S+)\.$/, ([from, to]) => `আপনার FarmerBD প্রিমিয়াম ${formatDate(from, "bn")} থেকে ${formatDate(to, "bn")} পর্যন্ত চলবে।`],
  [/^FarmerBD granted you (\d+) days of Premium\.$/, ([days]) => `FarmerBD আপনাকে ${days} দিনের প্রিমিয়াম দিয়েছে।`],
  [/^Your Premium subscription was revoked: ([\s\S]*)$/, ([reason]) => `আপনার প্রিমিয়াম বাতিল করা হয়েছে: ${reason}`],
  [/^Your FarmerBD Premium has ended\. Renew any time from the subscription page\.$/, () => "আপনার FarmerBD প্রিমিয়াম শেষ হয়েছে। সাবস্ক্রিপশন পেজ থেকে যেকোনো সময় নবায়ন করতে পারেন।"],
  [/^Your FarmerBD Premium ends on (\S+)\. Renew to keep premium analytics\.$/, ([date]) => `আপনার FarmerBD প্রিমিয়াম ${formatDate(date, "bn")} তারিখে শেষ হবে। প্রিমিয়াম বিশ্লেষণ রাখতে নবায়ন করুন।`],
];

function messageBn(message: string) {
  for (const [pattern, write] of RULES) {
    const match = pattern.exec(message);
    if (match) return write(match.slice(1));
  }
  return message;
}

export function notificationText({ title, message }: AppNotification, lang: "en" | "bn") {
  if (lang === "en") return { title, message };
  return { title: TITLES[title] ?? title, message: messageBn(message) };
}
