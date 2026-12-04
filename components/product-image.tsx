import Image, { type ImageProps } from "next/image";
import type { WooImage } from "@/lib/types";

type ProductImageProps = Omit<ImageProps, "src" | "quality"> & {
  src: string | Pick<WooImage, "src" | "thumbnail">;
};

export function ProductImage({ src, alt, ...props }: ProductImageProps) {
  const original = typeof src === "string" ? src : src.src || src.thumbnail;
  if (!original) return null;
  return <Image {...props} src={original} alt={alt} quality={90} />;
}
