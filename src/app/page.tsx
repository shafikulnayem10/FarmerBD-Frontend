import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/features/buyer/ButtonLink";
import { HomeListings } from "@/features/buyer/HomeListings";
import { HomeSearch } from "@/features/buyer/HomeSearch";
import { SiteFooter } from "@/features/buyer/SiteFooter";
import { SiteHeader } from "@/features/buyer/SiteHeader";
import { T } from "@/features/buyer/T";



const CONTAINER = "mx-auto w-full max-w-[1280px] px-4 py-7 md:px-8 md:py-12";
const HEADING = "mb-4 text-[22px] font-bold md:mb-6 md:text-3xl";

const CATEGORIES = [
  { href: "/marketplace?category=rice-and-grains", image: "/images/rice.jpg", en: "Rice and Grains", bn: "চাল ও শস্য" },
  { href: "/marketplace?category=fruits", image: "/images/fruits.jpg", en: "Fruits", bn: "ফল" },
  { href: "/marketplace?category=vegetables", image: "/images/vegetables.jpg", en: "Vegetables", bn: "সবজি" },
  { href: "/marketplace", image: "/images/field.jpg", en: "All products", bn: "সব পণ্য" },
];

const STEPS = [
  {
    title: { en: "Find your produce", bn: "পণ্য খুঁজুন" },
    text: {
      en: "Search by name, category or district and compare listings.",
      bn: "নাম, ক্যাটাগরি বা জেলা দিয়ে খুঁজুন এবং পণ্য তুলনা করুন।",
    },
  },
  {
    title: { en: "Order your way", bn: "নিজের মতো অর্ডার করুন" },
    text: {
      en: "Pay with cash on delivery or by card through Stripe.",
      bn: "ক্যাশ অন ডেলিভারি অথবা Stripe-এ কার্ড দিয়ে পেমেন্ট করুন।",
    },
  },
  {
    title: { en: "Follow the delivery", bn: "ডেলিভারি অনুসরণ করুন" },
    text: {
      en: "A transporter takes the job and you can follow the order status.",
      bn: "একজন পরিবহনকারী কাজটি নেন এবং আপনি অর্ডারের অবস্থা দেখতে পারেন।",
    },
  },
];

const REASONS = [
  {
    title: { en: "Verified farms only", bn: "শুধু যাচাইকৃত খামার" },
    text: {
      en: "Unverified farms cannot list in the marketplace.",
      bn: "যাচাই ছাড়া কোনো খামার মার্কেটপ্লেসে পণ্য দিতে পারে না।",
    },
  },
  {
    title: { en: "Reviews from real orders", bn: "আসল অর্ডারের রিভিউ" },
    text: {
      en: "You can review an item only after the order is completed.",
      bn: "অর্ডার সম্পন্ন হওয়ার পরেই শুধু রিভিউ দেওয়া যায়।",
    },
  },
  {
    title: { en: "Costs shown upfront", bn: "খরচ আগেই দেখুন" },
    text: {
      en: "Delivery fees are shown in your cart before checkout.",
      bn: "চেকআউটের আগেই কার্টে ডেলিভারি খরচ দেখানো হয়।",
    },
  },
  {
    title: { en: "Report a listing", bn: "পণ্য রিপোর্ট করুন" },
    text: {
      en: "Flag a product that looks wrong and an admin reviews it.",
      bn: "কোনো পণ্য ভুল মনে হলে জানান, অ্যাডমিন যাচাই করবেন।",
    },
  },
];

const ROLES = [
  {
    href: "/marketplace",
    title: { en: "For buyers", bn: "ক্রেতাদের জন্য" },
    text: {
      en: "Households, retailers and wholesalers order directly from farms.",
      bn: "পরিবার, খুচরা ও পাইকারি বিক্রেতা সরাসরি খামার থেকে অর্ডার করেন।",
    },
    button: { en: "Shop now", bn: "কেনাকাটা করুন" },
  },
  {
    href: "/register",
    title: { en: "For farmers", bn: "কৃষকদের জন্য" },
    text: {
      en: "List your harvest, manage orders and follow your sales.",
      bn: "ফসল তালিকাভুক্ত করুন, অর্ডার সামলান এবং বিক্রি দেখুন।",
    },
    button: { en: "Register as farmer", bn: "কৃষক হিসেবে নিবন্ধন" },
  },
  {
    href: "/register",
    title: { en: "For transporters", bn: "পরিবহনকারীদের জন্য" },
    text: {
      en: "Accept delivery jobs and update each delivery as you go.",
      bn: "ডেলিভারির কাজ নিন এবং প্রতিটি ধাপ আপডেট করুন।",
    },
    button: { en: "Register as transporter", bn: "পরিবহনকারী হিসেবে নিবন্ধন" },
  },
];

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="bg-primary-soft">
          <div className="mx-auto grid w-full max-w-[1280px] gap-6 px-4 py-7 md:grid-cols-2 md:items-center md:gap-12 md:px-8 md:py-16">
            <div className="flex flex-col gap-4">
              <h1 className="text-[30px] font-bold leading-[1.6] md:text-5xl md:leading-[1.4]">
                <T en="Fresh produce, straight from verified farmers" bn="যাচাইকৃত কৃষকের কাছ থেকে সরাসরি তাজা পণ্য" />
              </h1>
              <p className="text-[15px] text-muted md:text-lg">
                <T
                  en="Buy rice, fruits and vegetables directly from farms across Bangladesh. See the price, the farm and the delivery fee before you order."
                  bn="সারা বাংলাদেশের খামার থেকে সরাসরি চাল, ফল ও সবজি কিনুন। অর্ডারের আগেই দাম, খামার ও ডেলিভারি খরচ দেখুন।"
                />
              </p>
              <HomeSearch />
              <div className="flex gap-3">
                <ButtonLink href="/marketplace" className="flex-[3] !px-3 md:flex-none md:!px-6">
                  <T en="Browse marketplace" bn="মার্কেটপ্লেস দেখুন" />
                </ButtonLink>
                <ButtonLink href="/register" variant="outline" className="flex-[2] !px-3 md:flex-none md:!px-6">
                  <T en="Start selling" bn="বিক্রি শুরু করুন" />
                </ButtonLink>
              </div>
            </div>
            <div className="relative h-[180px] overflow-hidden rounded-panel md:h-[380px]">
              <Image src="/images/field.jpg" alt="" fill preload sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            </div>
          </div>
        </section>

        <section className={CONTAINER}>
          <h2 className={HEADING}>
            <T en="Shop by category" bn="ক্যাটাগরি অনুযায়ী কিনুন" />
          </h2>
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {CATEGORIES.map((category) => (
              <li key={category.href}>
                <Link
                  href={category.href}
                  className="relative flex h-[72px] items-center justify-center overflow-hidden rounded-card md:h-32"
                >
                  <Image src={category.image} alt="" fill sizes="(min-width: 768px) 25vw, 50vw" className="object-cover" />
                  <span className="absolute inset-0 bg-black/45" />
                  <span className="relative px-2 text-center text-[15px] font-semibold text-white md:text-lg">
                    <T en={category.en} bn={category.bn} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <HomeListings />

        <section className="bg-white">
          <div className={CONTAINER}>
            <h2 className={HEADING}>
              <T en="How it works" bn="যেভাবে কাজ করে" />
            </h2>
            <ol className="grid gap-4 md:grid-cols-3 md:gap-8">
              {STEPS.map((step, index) => (
                <li key={step.title.en}>
                  <span
                    aria-hidden
                    className="mb-2 flex h-9 w-9 items-center justify-center rounded-card bg-primary font-bold text-white"
                  >
                    {index + 1}
                  </span>
                  <h3 className="text-lg font-semibold">
                    <T {...step.title} />
                  </h3>
                  <p className="mt-1 text-sm text-muted">
                    <T {...step.text} />
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className={CONTAINER}>
          <h2 className={HEADING}>
            <T en="Why buy on FarmerBD" bn="কেন FarmerBD থেকে কিনবেন" />
          </h2>
          <ul className="grid gap-3 md:grid-cols-4 md:gap-4">
            {REASONS.map((reason) => (
              <li key={reason.title.en} className="rounded-card border border-border bg-white p-4">
                <h3 className="font-semibold">
                  <T {...reason.title} />
                </h3>
                <p className="mt-1 text-sm text-muted">
                  <T {...reason.text} />
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-white">
          <div className={CONTAINER}>
            <h2 className={HEADING}>
              <T en="One marketplace, three ways to join" bn="এক মার্কেটপ্লেস, যোগ দেওয়ার তিন উপায়" />
            </h2>
            <ul className="grid gap-3 md:grid-cols-3 md:gap-4">
              {ROLES.map((role) => (
                <li key={role.title.en} className="flex flex-col rounded-panel border border-border bg-bg p-5">
                  <h3 className="text-xl font-bold">
                    <T {...role.title} />
                  </h3>
                  <p className="mb-3 mt-2 flex-1 text-sm text-muted">
                    <T {...role.text} />
                  </p>
                  <ButtonLink href={role.href} variant="outline">
                    <T {...role.button} />
                  </ButtonLink>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="bg-primary-deep px-4 py-8 text-center text-white md:py-12">
          <h2 className="mb-4 text-2xl font-bold md:text-3xl">
            <T en="Ready to buy fresh?" bn="তাজা পণ্য কিনতে প্রস্তুত?" />
          </h2>
          <div className="flex justify-center gap-3">
            <ButtonLink href="/register" variant="sun">
              <T en="Create account" bn="অ্যাকাউন্ট খুলুন" />
            </ButtonLink>
            <ButtonLink href="/login" variant="outline">
              <T en="Log in" bn="লগ ইন" />
            </ButtonLink>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}