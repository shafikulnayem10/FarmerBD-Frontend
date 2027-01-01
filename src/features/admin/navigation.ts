import {
  LuChartColumn,
  LuCheck,
  LuHouse,
  LuMenu,
  LuMessageSquare,
  LuPackage,
  LuSend,
  LuShoppingCart,
  LuTriangleAlert,
  LuTruck,
  LuUser,
  LuWallet,
} from "react-icons/lu";

/** Admin menu, in the order of the design. `key` is the part of the address after /admin. */
export const ADMIN_LINKS = [
  { key: "", href: "/admin", icon: LuHouse, en: "Dashboard", bn: "ড্যাশবোর্ড" },
  { key: "users", href: "/admin/users", icon: LuUser, en: "Users", bn: "ব্যবহারকারী" },
  { key: "verification", href: "/admin/verification", icon: LuCheck, en: "Verification", bn: "যাচাইকরণ" },
  { key: "products", href: "/admin/products", icon: LuPackage, en: "Products", bn: "পণ্য" },
  { key: "product-reports", href: "/admin/product-reports", icon: LuTriangleAlert, en: "Product reports", bn: "পণ্য অভিযোগ" },
  { key: "reviews", href: "/admin/reviews", icon: LuMessageSquare, en: "Reviews", bn: "রিভিউ" },
  { key: "orders", href: "/admin/orders", icon: LuShoppingCart, en: "Orders", bn: "অর্ডার" },
  { key: "deliveries", href: "/admin/deliveries", icon: LuTruck, en: "Deliveries", bn: "ডেলিভারি" },
  { key: "payments", href: "/admin/payments", icon: LuWallet, en: "Payments", bn: "পেমেন্ট" },
  { key: "settings", href: "/admin/settings", icon: LuMenu, en: "Settings", bn: "সেটিংস" },
  { key: "subscriptions", href: "/admin/subscriptions", icon: LuSend, en: "Subscriptions", bn: "সাবস্ক্রিপশন" },
  { key: "reports", href: "/admin/reports", icon: LuChartColumn, en: "Reports", bn: "রিপোর্ট" },
  { key: "system-status", href: "/admin/system-status", icon: LuTriangleAlert, en: "System status", bn: "সিস্টেম অবস্থা" },
];

/** Phone bottom tabs. */
export const ADMIN_TABS = [
  { key: "", href: "/admin", icon: LuHouse, en: "Home", bn: "হোম" },
  { key: "users", href: "/admin/users", icon: LuUser, en: "Users", bn: "ব্যবহারকারী" },
  { key: "verification", href: "/admin/verification", icon: LuCheck, en: "Verification", bn: "যাচাইকরণ" },
  { key: "orders", href: "/admin/orders", icon: LuPackage, en: "Orders", bn: "অর্ডার" },
  { key: "more", href: "/admin/more", icon: LuMenu, en: "More", bn: "আরও" },
];

/** Pages that are not in the menu. */
export const ADMIN_TITLES: Record<string, { en: string; bn: string }> = {
  analytics: { en: "Platform analytics", bn: "প্ল্যাটফর্ম বিশ্লেষণ" },
  more: { en: "More", bn: "আরও" },
};
