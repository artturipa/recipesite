import { useState } from "react";
import Image from "next/image";
import { placeholderFor } from "lib/format";

const OPTIMIZED = /^(\/(?!images\/)|https:\/\/(raw\.githubusercontent|images\.unsplash)\.com\/)/;

// Recipe cover. Falls back to an illustration if there is no photo or it fails to load.
export default function CoverImage({ recipe, sizes, preload }) {
  const [failed, setFailed] = useState(false);
  const placeholder = placeholderFor(recipe.title);
  const src = recipe.cover && !failed ? recipe.cover : placeholder;

  return (
    <Image
      key={src}
      src={src}
      alt=""
      fill
      style={{ objectFit: "cover" }}
      sizes={sizes}
      preload={preload}
      unoptimized={!OPTIMIZED.test(src)}
      onError={() => setFailed(true)}
    />
  );
}
