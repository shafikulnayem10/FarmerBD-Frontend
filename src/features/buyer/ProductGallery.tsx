"use client";

import Image from "next/image";
import { useState } from "react";
import { LuImage } from "react-icons/lu";
import type { ProductDetails } from "@/features/buyer/types";
import { useLanguage } from "@/lib/language";


export function ProductGallery({ name, images }: Readonly<Pick<ProductDetails, "name" | "images">>) {
  const { t } = useLanguage();
  const [selected, setSelected] = useState(0);
  const image = images[selected];

  return (
    <div className="flex flex-col gap-2">
      <div className="relative flex h-[200px] items-center justify-center overflow-hidden rounded-card bg-primary-soft text-muted md:h-[440px]">
        {image ? (
          <Image
            src={image.url}
            alt={name}
            fill
            preload
            sizes="(min-width: 1024px) 500px, 100vw"
            className="object-cover"
          />
        ) : (
          <LuImage className="h-12 w-12 md:h-16 md:w-16" aria-hidden />
        )}
      </div>
      {images.length > 1 && (
        <ul className="flex gap-2 overflow-x-auto p-0.5">
          {images.map((item, index) => (
            <li key={item.id} className="shrink-0">
              <button
                type="button"
                onClick={() => setSelected(index)}
                aria-label={t(`Photo ${index + 1}`, `ছবি ${index + 1}`)}
                aria-pressed={index === selected}
                className={`relative block h-14 w-14 overflow-hidden rounded-control border-2 ${
                  index === selected ? "border-primary" : "border-border"
                }`}
              >
                <Image src={item.thumbnailUrl} alt="" fill sizes="56px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}