import Link from "next/link";
import CategoryTags from "./CategoryTags";
import CoverImage from "./CoverImage";
import { formatDate } from "lib/format";

export default function Card({ recipe, priority }) {
  return (
    <Link href={`/blog/${encodeURIComponent(recipe.slug)}`}>
      <a className="card">
        <div className="img">
          <CoverImage
            recipe={recipe}
            sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 400px"
            priority={priority}
          />
        </div>
        <div className="cardContent">
          <CategoryTags categories={recipe.categories} />
          <h2>{recipe.title}</h2>
          {recipe.date && (
            <time className="publishDate" dateTime={recipe.date}>
              Lisätty: {formatDate(recipe.date)}
            </time>
          )}
          <p>{recipe.description}</p>
          <span className="readMore">Tsekkaa tämä</span>
        </div>
      </a>
    </Link>
  );
}
