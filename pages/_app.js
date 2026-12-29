import Header from "@components/Header";
import Footer from "@components/Footer";
import Analytics from "@components/Analytics";
import "@fontsource-variable/roboto/wght.css";
import "@styles/globals.css";

export default function Application({ Component, pageProps }) {
  return (
    <>
      <Header showHeaderContent={Boolean(pageProps.showHeaderContent)} />
      <main>
        <Component {...pageProps} />
      </main>
      <Footer />
      <Analytics />
    </>
  );
}
