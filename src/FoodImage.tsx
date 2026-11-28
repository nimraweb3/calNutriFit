import { useState } from "react";
import { Utensils } from "lucide-react";

// Deliberately narrow matching: an unrelated meal never inherits a photograph.
export function foodImage(name: string): string | undefined {
  const value = name.trim().toLowerCase();
  if (value === "chicken biryani") return "/food/chicken-biryani.webp";
  if (
    value === "egg, boiled" ||
    value === "boiled egg" ||
    value === "boiled eggs"
  )
    return "/food/eggs.webp";
  if (value === "banana" || value === "banana, raw") return "/food/banana.webp";
  return undefined;
}
export default function FoodImage({
  name,
  src,
  large = false,
}: {
  name: string;
  src?: string;
  large?: boolean;
}) {
  const image = src || foodImage(name),
    [failed, setFailed] = useState<string>();
  return image && failed !== image ? (
    <img
      className={large ? "food-photo food-photo-large" : "food-photo"}
      src={image}
      srcSet={
        !src && image.startsWith("/food/")
          ? `${image.replace(".webp", "-thumb.webp")} 320w, ${image} 1000w`
          : undefined
      }
      sizes={large ? "(max-width: 480px) 100vw, 480px" : "64px"}
      alt={name}
      width={large ? 480 : 72}
      height={large ? 300 : 72}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(image)}
    />
  ) : (
    <span
      className={
        large
          ? "food-photo food-photo-placeholder food-photo-large"
          : "food-photo food-photo-placeholder"
      }
      role="img"
      aria-label={`No photo for ${name}`}
    >
      <Utensils aria-hidden="true" size={large ? 36 : 22} />
      {large && <span>Your kitchen, your recipe</span>}
    </span>
  );
}
