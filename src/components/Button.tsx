import { LuLoaderCircle } from "react-icons/lu";

const VARIANTS = {
  primary: "bg-primary text-white hover:bg-primary-deep",
  secondary: "border border-muted/30 bg-white text-primary hover:bg-primary-soft!",
  ghost: "text-primary hover:bg-primary-soft",
  danger: "bg-danger text-white hover:opacity-90",
};

const SIZES = {
  medium: "min-h-11 px-4 text-base",
  small: "relative min-h-8 px-3 text-sm after:absolute after:inset-x-0 after:-inset-y-[7px]",
};

interface ButtonStyle {
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
  disabled?: boolean;
  className?: string;
}

export function buttonClass({ variant = "primary", size = "medium", disabled = false, className = "" }: ButtonStyle = {}) {
  const look = disabled ? "cursor-not-allowed bg-muted-soft text-muted" : VARIANTS[variant];
  return `inline-flex items-center justify-center gap-2 rounded-control text-center font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${SIZES[size]} ${look} ${className}`;
}

type ButtonProps = React.ComponentProps<"button"> & Omit<ButtonStyle, "disabled"> & { loading?: boolean };

export function Button({
  variant,
  size,
  loading = false,
  disabled,
  className,
  type = "button",
  children,
  ...rest
}: Readonly<ButtonProps>) {
  const off = disabled || loading;
  return (
    <button
      {...rest}
      type={type}
      disabled={off}
      aria-busy={loading || undefined}
      className={buttonClass({ variant, size, disabled: off, className })}
    >
      {loading && <LuLoaderCircle className="h-4 w-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}
