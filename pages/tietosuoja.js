import Seo from "@components/Seo";
import { AUTHORS, SITE_NAME } from "lib/site";

export default function Privacy() {
  return (
    <article className="blogPost textPage">
      <Seo title={`Tietosuoja | ${SITE_NAME}`} path="/tietosuoja" />
      <h1>Tietosuoja</h1>
      <p>Tätä perheblogia ylläpitävät {AUTHORS.join(" ja ")}.</p>

      <h2>Kävijätilasto</h2>
      <p>
        Laskemme käynnit <a href="https://www.goatcounter.com/help/privacy">GoatCounterilla</a>,
        jotta näemme, mitkä reseptit kiinnostavat. Tilastossa on esimerkiksi sivu, selain, näytön
        leveys, maa ja sivu, jolta tulit.
      </p>
      <p>
        GoatCounter ei käytä evästeitä eikä tallenna IP-osoitettasi. Se pitää osoitetta muistissa
        enintään kahdeksan tuntia, jotta sama käynti ei laskeudu kahdesti.
      </p>

      <h2>Kommentit</h2>
      <p>
        Kun kommentoit, tallennamme nimen tai nimimerkin, kommentin ja lähetysajan. Ne näkyvät
        sivulla kaikille. Saamme uusista kommenteista myös koosteen. Emme kysy sähköpostiosoitetta.
      </p>
      <p>
        Kommentit säilyvät, kunnes poistamme ne. Jos haluat kommenttisi pois, pyydä sitä uudella
        kommentilla saman reseptin alla. Poistamme molemmat. Poistamme myös asiattomat kommentit.
      </p>

      <h2>Palvelut</h2>
      <p>
        Sivusto ja kommentit ovat Netlifyn palvelussa, ja kommenttien kooste kulkee GitHubin
        kautta. Palvelut käsittelevät IP-osoitetta, jotta sivu toimii ja väärinkäyttö estyy.
        Tiedot voivat sijaita EU:n ulkopuolella.
      </p>
    </article>
  );
}
