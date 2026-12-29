import { useState } from "react";
import Image from "next/image";
import { placeholderFor } from "lib/format";
import { canOptimize } from "lib/image-loader";

// Recipe cover. Falls back to an illustration if there is no photo or it fails to load.
export default function CoverImage({ recipe, sizes, preload, alt = "" }) {
  const [failed, setFailed] = useState(false);
  const placeholder = placeholderFor(recipe.title);
  const src = recipe.cover && !failed ? recipe.cover : placeholder;

  return (
    <Image
      key={src}
      src={src}
      alt={alt}
      fill
      style={{ objectFit: "cover" }}
      sizes={sizes}
      preload={preload}
      unoptimized={!canOptimize(src)}
      onError={() => setFailed(true)}
    />
  );
}
