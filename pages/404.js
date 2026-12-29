import Link from "next/link";
import Seo from "@components/Seo";

export default function NotFound() {
  return (
    <article className="blogPost notFound">
      <Seo title="Sivua ei löytynyt" description="Sivua ei löytynyt" path="/" />
      <h1>Tätä ruokaa ei löytynyt listalta</h1>
      <p>
        <Link href="/">
          <a>Katso kaikki reseptit</a>
        </Link>
      </p>
    </article>
  );
}
