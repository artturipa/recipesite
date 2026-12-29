import { createElement } from "react";
import Markdown from "marked-react";
import CategoryTags from "@components/CategoryTags";
import CoverImage from "@components/CoverImage";
import Seo from "@components/Seo";
import { getRecipes } from "lib/recipes";
import { formatDate } from "lib/format";

const renderer = {
  // The recipe title is the only h1 on the page, so headings in the text go one level down.
  heading(children, level) {
    return createElement(
      `h${Math.min(level + 1, 6)}`,
      { key: this.elementId },
      children
    );
  },
};

export default function RecipePage({ recipe }) {
  return (
    <article className="blogPost">
      <Seo
        title={`${recipe.title} | Ruokavinkit / T&A`}
        description={recipe.description}
        path={`/blog/${encodeURIComponent(recipe.slug)}`}
        image={recipe.cover}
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
          sizes="(max-width: 1000px) 100vw, 900px"
          priority
        />
      </div>

      <div className="postMarkdown">
        <Markdown renderer={renderer}>{recipe.content}</Markdown>
      </div>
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

export async function getStaticProps({ params: { slug } }) {
  const recipe = (await getRecipes()).find((r) => r.slug === slug);
  return recipe ? { props: { recipe } } : { notFound: true };
}
