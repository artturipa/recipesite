import Image from "next/image";
import Link from "next/link";
import headerBackground from "../public/images/ta2.jpg";

export default function Header({ showHeaderContent }) {
  return (
    <header className={showHeaderContent ? "hero" : "hero heroSmall"}>
      <Image
        src={headerBackground}
        alt=""
        fill
        style={{ objectFit: "cover", objectPosition: "50% 30%" }}
        sizes="100vw"
        preload
      />
      {showHeaderContent ? (
        <h1>Tatjan ja Artturin herkkuruuat! =)</h1>
      ) : (
        <Link href="/" className="homeLink">
          ← Kaikki reseptit
        </Link>
      )}
    </header>
  );
}
