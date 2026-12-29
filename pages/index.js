import { useState } from "react";
import Card from "@components/Card";
import Seo from "@components/Seo";
import { getRecipes } from "lib/recipes";
import { SITE_NAME, SITE_URL } from "lib/site";

export default function Home({ recipes }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(null);

  const categories = [...new Set(recipes.flatMap((r) => r.categories))].sort(
    (a, b) => a.localeCompare(b, "fi")
  );
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const visible = recipes.filter(
    (r) =>
      (!category || r.categories.includes(category)) &&
      words.every((word) => r.searchText.includes(word))
  );

  return (
    <div className="indexPage">
      <Seo
        title={`${SITE_NAME} – helppoja reseptejä arkeen`}
        description="Tatjan ja Artturin herkkuruuat: helppoja reseptejä arkeen ja juhlaan. Pastaa, kanaa, kasvisruokaa ja leivonnaisia selkeillä ohjeilla."
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: SITE_NAME,
          url: `${SITE_URL}/`,
          inLanguage: "fi",
        }}
        path="/"
      />

      <div className="filters">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Hae ruokaa tai ainesosaa"
          aria-label="Hae ruokaa tai ainesosaa"
        />
        <div className="filterButtons">
          {[null, ...categories].map((c) => (
            <button
              key={c || "all"}
              type="button"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
            >
              {c || "Kaikki"}
            </button>
          ))}
        </div>
      </div>

      <div className="postsContainer">
        {visible.map((recipe, i) => (
          <Card recipe={recipe} key={recipe.slug} preload={i === 0} />
        ))}
      </div>
      <p className="noResults" role="status">
        {visible.length === 0 && "Ei osumia. Kokeile toista hakusanaa."}
      </p>
    </div>
  );
}

export async function getStaticProps() {
  const recipes = (await getRecipes()).map(({ content, ...recipe }) => ({
    ...recipe,
    searchText: [recipe.title, recipe.description, content]
      .join(" ")
      .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
      .replace(/[*#\s]+/g, " ")
      .toLowerCase(),
  }));

  return { props: { recipes, showHeaderContent: true } };
}
