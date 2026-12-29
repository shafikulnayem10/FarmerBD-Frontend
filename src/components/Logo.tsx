import Image from "next/image";

// The official FarmerBD mark (public/logo.svg). Use onDark on green backgrounds.
export function Logo({ size = 36, onDark = false }: Readonly<{ size?: number; onDark?: boolean }>) {
  const width = onDark ? size - 8 : size;
  const image = <Image src="/logo.svg" alt="" width={width} height={Math.round(width * 0.934)} />;

  if (!onDark) return image;

  return (
    <span className="flex shrink-0 items-center justify-center rounded-full bg-white" style={{ width: size, height: size }}>
      {image}
    </span>
  );
}
