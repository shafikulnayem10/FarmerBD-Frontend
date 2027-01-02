import Link from "next/link";
import { T } from "@/features/buyer/T";

const LINKS = [
  { href: "/marketplace", en: "Marketplace", bn: "মার্কেটপ্লেস" },
  { href: "/login", en: "Log in", bn: "লগ ইন" },
  { href: "/register", en: "Register", bn: "নিবন্ধন" },
];

export function SiteFooter() {
  return (
    <footer className="bg-white">
      <div className="mx-auto w-full max-w-[1280px] px-4 py-6 text-[13px] md:flex md:items-center md:justify-between md:px-8">
        <p className="text-muted">
          <T en="FarmerBD · Farm to buyer marketplace" bn="FarmerBD · খামার থেকে ক্রেতার মার্কেটপ্লেস" />
        </p>
        <nav aria-label="Footer" className="flex gap-5">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="flex min-h-11 items-center font-medium text-primary">
              <T en={link.en} bn={link.bn} />
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}