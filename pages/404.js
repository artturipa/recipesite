import Link from "next/link";
import Seo from "@components/Seo";

export default function NotFound() {
  return (
    <article className="blogPost notFound">
      <Seo title="Sivua ei löytynyt" noindex />
      <h1>Tätä ruokaa ei löytynyt listalta</h1>
      <p>
        <Link href="/">Katso kaikki reseptit</Link>
      </p>
    </article>
  );
}
