import Link from "next/link";

const STYLES = {
  primary: "bg-primary text-white hover:bg-primary-deep",
  outline: "border border-border bg-white text-primary hover:bg-primary-soft",
  sun: "bg-sun text-black hover:bg-sun-soft hover:text-text",
};

interface ButtonLinkProps {
  href: string;
  variant?: keyof typeof STYLES;
  className?: string;
  children: React.ReactNode;
}


export function ButtonLink({ href, variant = "primary", className = "", children }: Readonly<ButtonLinkProps>) {
  return (
    <Link
      href={href}
      className={`flex min-h-11 items-center justify-center rounded-control px-5 text-center font-semibold ${STYLES[variant]} ${className}`}
    >
      {children}
    </Link>
  );
}