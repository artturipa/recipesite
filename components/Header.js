import Image from "next/image";
import Link from "next/link";
import headerBackground from "../public/images/ta2.jpg";
import { imageLoader } from "lib/image-loader";

export default function Header({ showHeaderContent }) {
  return (
    <header className={showHeaderContent ? "hero" : "hero heroSmall"}>
      <Image
        src={headerBackground}
        loader={imageLoader}
        alt=""
        layout="fill"
        objectFit="cover"
        objectPosition="50% 30%"
        sizes="100vw"
        priority
      />
      {showHeaderContent ? (
        <h1>Tatjan ja Artturin herkkuruuat! =)</h1>
      ) : (
        <Link href="/">
          <a className="homeLink">← Kaikki reseptit</a>
        </Link>
      )}
    </header>
  );
}
