import { LuChevronDown } from "react-icons/lu";

interface SelectFieldProps extends React.ComponentProps<"select"> {
  label: string;
}


export function SelectField({ label, children, ...select }: Readonly<SelectFieldProps>) {
  return (
    <label className="flex min-w-0 flex-col gap-1 text-sm font-medium">
      {label}
      <span className="relative">
        <select
          {...select}
          className="h-11 w-full appearance-none truncate rounded-control border border-border bg-white pl-3 pr-9 text-base font-normal"
        >
          {children}
        </select>
        <LuChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          aria-hidden
        />
      </span>
    </label>
  );
}