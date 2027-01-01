import Image from "next/image";

export function Logo({ size = 36, onDark = false }: Readonly<{ size?: number; onDark?: boolean }>) {
  const width = onDark ? size - 8 : size;
  const image = (
    <Image src="/logo.svg" alt="" width={width} height={Math.round(width * 0.934)} className={onDark ? "" : "logo-mark"} />
  );

  if (!onDark) return image;

  
  return (
    <span className="flex shrink-0 items-center justify-center rounded-full bg-(--color-white)" style={{ width: size, height: size }}>
      {image}
    </span>
  );
}