import Link from "next/link";

export default function Footer() {
  return (
    <footer>
      Sisältö | Artturi Patrakka ja Tatja Syrjämäki
      <br />
      <Link href="/tietosuoja">Tietosuoja</Link>
    </footer>
  );
}
