import Link from "next/link";

export default function Footer() {
  return (
    <footer>
      Sisältö | Artturi ja Tatja
      <br />
      <Link href="/tietosuoja">Tietosuoja</Link>
    </footer>
  );
}
