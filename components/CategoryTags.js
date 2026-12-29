export default function CategoryTags({ categories, big }) {
  return (
    <div className="categoryTags">
      {categories.map((tag) => (
        <small
          key={tag}
          className={`category ${big ? "big " : ""}${tag.replace(/\s/g, "")}`}
        >
          {tag}
        </small>
      ))}
    </div>
  );
}
