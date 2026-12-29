import CategoryTags from "@components/CategoryTags";
import Comments from "@components/Comments";
import CookingMode from "@components/CookingMode";
import CoverImage from "@components/CoverImage";
import RecipeText from "@components/RecipeText";
import Seo from "@components/Seo";
import { getRecipes } from "lib/recipes";
import { formatDate, placeholderFor } from "lib/format";
import imageLoader, { canOptimize } from "lib/image-loader";
import { metaDescription, readContent, toJsonLd } from "lib/recipe-data";
import { SITE_NAME, SITE_URL } from "lib/site";

export default function RecipePage({ recipe, seo }) {
  return (
    <article className="blogPost">
      <Seo
        title={`${recipe.title} – resepti | ${SITE_NAME}`}
        path={`/blog/${encodeURIComponent(recipe.slug)}`}
        type="article"
        {...seo}
      />
      <CategoryTags categories={recipe.categories} big />
      <h1 className="postTitle">{recipe.title}</h1>
      <p className="postPublished">
        {recipe.date && (
          <>
            Raapustettu <time dateTime={recipe.date}>{formatDate(recipe.date)}</time>
            {" / "}
          </>
        )}
        <span className="author">Artturi & Tatja</span>
      </p>

      <div className="img">
        <CoverImage
          recipe={recipe}
          alt={recipe.title}
          sizes="(max-width: 1000px) 100vw, 900px"
          preload
        />
      </div>

      <CookingMode recipe={recipe} key={recipe.slug} />

      <div className="postMarkdown">
        <RecipeText content={recipe.content} />
      </div>

      <Comments slug={recipe.slug} key={`comments-${recipe.slug}`} />
    </article>
  );
}

export async function getStaticPaths() {
  const recipes = await getRecipes();
  return {
    paths: recipes.map(({ slug }) => ({ params: { slug } })),
    fallback: false,
  };
}

// Search engines and messaging apps need a full address and do not show SVG images.
function shareImage(recipe) {
  const { cover } = recipe;
  if (!cover) return SITE_URL + placeholderFor(recipe.title).replace(/svg$/, "jpg");
  return canOptimize(cover) && process.env.USE_NETLIFY_IMAGES
    ? SITE_URL + imageLoader({ src: cover, width: 1200 })
    : cover;
}

export async function getStaticProps({ params: { slug } }) {
  const recipe = (await getRecipes()).find((r) => r.slug === slug);
  if (!recipe) return { notFound: true };

  const parts = readContent(recipe.content);
  if (!parts.ingredients.length || !parts.steps.length)
    console.warn(`[recipes] ${slug}: no ingredients or steps found for search engines`);
  const description = metaDescription(recipe, parts);
  const image = shareImage(recipe);
  const jsonLd = toJsonLd(recipe, parts, { description, image });
  return { props: { recipe, seo: { description, image, jsonLd } } };
}
